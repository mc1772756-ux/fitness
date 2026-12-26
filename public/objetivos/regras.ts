// Regras dos planos por objetivo: quem pode começar e como o plano avança.
(() => {
  const DIA = 864e5;
  const num = (d: string) => Date.parse(d + 'T12:00:00Z') / DIA;
  const dias = (de: string, ate: string) => Math.round(num(ate) - num(de));
  const DATA = /^\d{4}-\d{2}-\d{2}$/;
  const achar = (id: string | null) => (globalThis.ObjPlanos || []).find(x => x.id === id);
  const sessoes = (plano: PlanoObjetivo, e: EstadoPrograma) =>
    plano.sessoesDe ? plano.sessoesDe(e.regiao) : plano.sessoes;
  const semanasDoParto = (e: { parto?: string }, hoje: string) =>
    DATA.test(e.parto || '') ? Math.floor(dias(e.parto!, hoje) / 7) : null;

  // Só vale o que a pessoa respondeu: perfil pendente ou sem idade não conta.
  const informouMulher = (p: Perfil) => p.sexo === 'f' && !p.pend;

  // Motivo que impede o plano, ou '' quando pode. p é o perfil com p.care.
  function impede(plano: PlanoObjetivo, p: Perfil) {
    if (plano.parto && !informouMulher(p)) {
      return 'Para este plano, responda o Perfil e marque o sexo feminino.';
    }
    const c = p.care,
      idade = +p.idade;
    if (!plano.parto && (p.pend || !idade)) {
      return 'Antes de começar, responda o Perfil (idade e saúde).';
    }
    if (c.block) {
      return 'Pelo seu perfil, peça a liberação do médico e marque na aba Perfil antes.';
    }
    if (c.d.gest && !plano.parto) {
      return 'Na gravidez ou amamentação, use o plano Pós-parto ou siga o pré-natal.';
    }
    if (idade && idade < plano.idadeMin) {
      return `Este plano é para quem tem ${plano.idadeMin} anos ou mais.`;
    }
    if (plano.perdaDePeso) {
      if (p.pend || !idade) return 'Responda o Perfil antes de começar este programa.';
      if (c.d.ta) return 'Com transtorno alimentar, este programa não é indicado.';
      if (imc(p) && imc(p) < 18.5) {
        return 'Seu peso está abaixo do recomendado. Este programa não é indicado.';
      }
    }
    return '';
  }

  const imc = (p: Perfil) => (+p.peso && +p.altura ? p.peso / (p.altura / 100) ** 2 : 0);

  /* Corrida e saltos: idade, peso ou doença pedem avaliação antes.
     ACSM, triagem antes do exercício, 2015 (doi 10.1249/MSS.0000000000000664);
     os cortes de 65 anos e IMC 35 são uma margem de cuidado do app. */
  function riscoImpacto(p: Perfil) {
    const d = p.care?.d || {},
      m = p.care?.m || {};
    return +p.idade >= 65 || imc(p) >= 35 || !!(d.has || d.cardio || d.dm1 || d.dm2 || m.betab);
  }

  const precisaLiberar = (plano: PlanoObjetivo, p: Perfil) =>
    !!plano.libera ||
    (p.lim || []).some((x: string) => plano.cuidaCom.includes(x)) ||
    (!!plano.impacto && riscoImpacto(p));

  // Doenças e remédios que pedem avaliação antes de corrida e saltos.
  function riscos(p: Perfil) {
    const d = p.care?.d || {},
      m = p.care?.m || {};
    const lista = ['has', 'cardio', 'dm1', 'dm2'].filter(x => d[x]);
    return m.betab ? [...lista, 'betab'] : lista;
  }

  // Surgiu doença depois de começar um plano com impacto, e não há liberação para ela.
  const faltaLiberar = (plano: PlanoObjetivo, e: EstadoPrograma, p: Perfil) =>
    !!plano.impacto && riscos(p).some(x => !e.liberado?.includes(x));

  // Guarda para quais condições o profissional liberou.
  const liberar = (e: EstadoPrograma, p: Perfil) => ({ ...e, liberado: riscos(p) });

  // Confere o formulário de início. Devolve o estado novo ou a mensagem de erro.
  function iniciar(
    plano: PlanoObjetivo,
    p: Perfil,
    form: { [k: string]: FormDataEntryValue },
    hoje: string,
    alerta?: boolean,
  ): { erro: string; estado?: undefined } | { estado: EstadoPrograma; erro?: undefined } {
    const erro = (m: string) => ({ erro: m });
    const motivo = impede(plano, p);
    if (motivo) return erro(motivo);
    if ((alerta || precisaLiberar(plano, p)) && !form.lib) {
      return erro('Só dá para começar com a liberação de um profissional de saúde.');
    }
    if (plano.antes && form.antes !== 'nao') {
      return erro(
        form.antes === 'sim'
          ? 'Não comece agora. Procure um profissional de saúde primeiro.'
          : 'Responda à pergunta sobre os sintomas.',
      );
    }
    const e: EstadoPrograma = { passo: 0 };
    if (plano.parto) {
      const s = semanasDoParto({ parto: form.parto as string }, hoje);
      if (s === null || s < 0 || s > 104) return erro('Informe a data do parto.');
      if (s < 2) return erro('O plano começa 2 semanas depois do parto. Até lá, descanse.');
      e.parto = form.parto as string;
    }
    if (plano.regioes) {
      if (!plano.regioes.some(([id]) => id === form.regiao)) return erro('Escolha o local.');
      e.regiao = form.regiao as string;
    }
    return { estado: form.lib ? liberar(e, p) : e };
  }

  // A sessão de hoje. trava = semanas que faltam para a próxima fase.
  // confirmar = falta dizer que pontos e cortes cicatrizaram.
  function atual(plano: PlanoObjetivo, e: EstadoPrograma, hoje: string) {
    const lista = sessoes(plano, e);
    if (e.passo >= lista.length) return { fim: true, total: lista.length };
    let i = e.passo,
      trava = 0,
      confirmar = false;
    if (plano.parto) {
      const s = semanasDoParto(e, hoje);
      const aberta = (x: SessaoObjetivo) => x.semanas! <= s! && (!x.semanas || e.cicatrizado);
      if (!aberta(lista[i])) {
        trava = Math.max(0, lista[i].semanas! - s!);
        confirmar = !trava;
        while (i > 0 && !aberta(lista[i])) i--;
      }
    }
    const falta = e.ult ? Math.max(0, plano.folga - dias(e.ult, hoje)) : 0;
    return { sessao: lista[i], indice: i, total: lista.length, trava, confirmar, falta };
  }

  // resultado: 'ok', 'dor' (acima de 3 de 10) ou 'alerta' (sinal de perigo).
  function registrar(plano: PlanoObjetivo, e: EstadoPrograma, resultado: string, hoje: string) {
    const novo = { ...e, ult: hoje };
    const a = atual(plano, e, hoje);
    if (a.fim) return novo;
    if (resultado === 'alerta') return { ...novo, pausa: true };
    if (resultado === 'dor') return { ...novo, passo: Math.max(0, a.indice! - 1) };
    // Com a próxima fase travada, repete sem pular adiante.
    return { ...novo, passo: a.trava || a.confirmar ? e.passo : e.passo + 1 };
  }

  const voltar = (e: EstadoPrograma, n = 1) => ({ ...e, passo: Math.max(0, e.passo - n) });
  const retomar = (e: EstadoPrograma, lib: boolean) =>
    lib ? { ...voltar(e, 3), pausa: false } : e;

  // Guarda os testes preenchidos. Devolve o estado novo ou a mensagem de erro.
  function anotar(
    e: EstadoPrograma,
    sessao: SessaoObjetivo,
    valores: Record<string, string>,
    hoje: string,
  ) {
    const novos = [];
    for (const t of sessao.testes || []) {
      const texto = String(valores[t.id] ?? '')
        .trim()
        .replace(',', '.');
      if (!texto) continue;
      const v = Number(texto);
      if (!(v >= t.min && v <= t.max)) {
        return { erro: `${t.rotulo}: use um número de ${t.min} a ${t.max}.` };
      }
      novos.push({ id: t.id, rotulo: t.rotulo, un: t.un, v, data: hoje });
    }
    return { estado: novos.length ? { ...e, testes: [...(e.testes || []), ...novos] } : e };
  }

  globalThis.ObjRegras = {
    anotar,
    achar,
    informouMulher,
    sessoes,
    dias,
    semanasDoParto,
    impede,
    precisaLiberar,
    faltaLiberar,
    liberar,
    iniciar,
    atual,
    registrar,
    voltar,
    retomar,
  };
})();
