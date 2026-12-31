// Entrada: o que as respostas gravam no Perfil e o que a saúde muda. A saúde vale acima do perfil.
(() => {
  /* minutos de um treino de cada perfil, só para achar o horário */
  const DURA: Record<string, number> = {
    iniciante: 15,
    saude: 30,
    musculo: 45,
    peso: 30,
    forca: 50,
    corredor: 35,
  };
  const DIAS: Record<IdPerfil, number[]> = {
    iniciante: [1, 3, 5],
    saude: [2, 5],
    musculo: [1, 2, 4, 5],
    peso: [1, 3, 5],
    forca: [1, 3, 5],
    corredor: [2, 4],
  };
  const OBJ: Record<IdPerfil, [string, string]> = {
    iniciante: ['saude', ''],
    saude: ['saude', ''],
    musculo: ['musculo', ''],
    peso: ['emagrecer', ''],
    forca: ['musculo', 'forca'],
    corredor: ['saude', 'folego'],
  };

  const novo = (): RascunhoEntrada => ({
    perfil: 'iniciante',
    sexo: '',
    nome: '',
    idade: '',
    peso: '',
    altura: '',
    tem: '',
    doe: [],
    rem: [],
    lim: [],
    temAlergia: '',
    alergias: [],
    alergiaOutra: '',
    ok: false,
    resp: {},
    frase: '',
    horas: null,
    comida: {},
    treino: {},
  });

  const LIMITES: ['idade' | 'peso' | 'altura', number, number, string][] = [
    ['idade', 12, 110, 'sua idade'],
    ['peso', 25, 350, 'seu peso em quilos'],
    ['altura', 100, 230, 'sua altura em centímetros'],
  ];
  /* "1,75" vira 175 */
  function numero(k: string, v: string) {
    const n = +v.trim().replace(',', '.');
    return k == 'altura' && n > 0 && n < 3 ? Math.round(n * 100) : n;
  }
  const dentro = (d: RascunhoEntrada, [k, a, b]: (typeof LIMITES)[number]) => {
    const n = numero(k, d[k]);
    return n >= a && n <= b;
  };
  function erroCorpo(d: RascunhoEntrada) {
    const l = LIMITES.find(x => !dentro(d, x));
    return l ? `Confira ${l[3]}: use um valor entre ${l[1]} e ${l[2]}.` : '';
  }

  const temAlergia = (d: RascunhoEntrada) =>
    d.alergias.length > 0 || /\p{L}{2}/u.test(d.alergiaOutra);
  const marcou = (d: RascunhoEntrada) => d.doe.length + d.rem.length + d.lim.length > 0;
  const sensivel = (d: RascunhoEntrada) => marcou(d) || d.temAlergia == 'sim';
  function erroSaude(d: RascunhoEntrada) {
    if (!d.tem) return 'Responda Sim ou Não.';
    if (d.tem == 'sim' && !marcou(d)) return 'Marque o que se aplica ou escolha Não.';
    if (!d.temAlergia) return 'Responda se tem alergia: Sim ou Não.';
    if (d.temAlergia == 'sim' && !temAlergia(d)) return 'Marque a sua alergia ou escolha Não.';
    if (sensivel(d) && !d.ok) return 'Para usar os dados de saúde, marque a autorização acima.';
    return '';
  }

  const doencas = (d: RascunhoEntrada) => (d.sexo == 'm' ? d.doe.filter(x => x != 'gest') : d.doe);
  const imc = (d: RascunhoEntrada) => {
    const p = numero('peso', d.peso),
      a = numero('altura', d.altura);
    return p && a ? p / (a / 100) ** 2 : 0;
  };
  /* o rascunho com cara de Perfil, para as regras de saúde do app */
  const comoPerfil = (d: RascunhoEntrada) => {
    const p = {
      ...DEF,
      sexo: d.sexo,
      idade: d.idade,
      peso: numero('peso', d.peso),
      altura: numero('altura', d.altura),
      doe: doencas(d),
      rem: d.rem,
      lim: d.lim,
    } as unknown as Perfil;
    p.care = care(p);
    return p;
  };

  function cuidados(d: RascunhoEntrada): Cuidados {
    const p = comoPerfil(d),
      idade = +d.idade,
      doe = p.doe;
    const semMeta =
      (!!idade && idade < 18) ||
      doe.includes('ta') ||
      doe.includes('gest') ||
      (d.perfil == 'peso' && !!imc(d) && imc(d) < 18.5);
    const trava = !!p.care.block;
    const textos: string[] = [];
    if (trava) textos.push('Treino só depois da liberação do seu médico.');
    if (semMeta) textos.push('Sem meta de peso nem corte de comida: o plano cuida da saúde.');
    else if (doe.length || d.rem.length)
      textos.push('Treino e comida já consideram o que você marcou.');
    if (d.perfil == 'corredor' && window.ObjRegras) {
      const plano = window.ObjRegras.achar(d.resp.jacorre == 'sim' ? 'dez' : 'corrida');
      if (plano && window.ObjRegras.precisaLiberar(plano, p))
        textos.push('Corrida só depois de avaliação. Até lá, caminhada.');
    }
    if (d.lim.length) textos.push('Onde há dor, sem exercício que force.');
    if (d.temAlergia == 'sim') textos.push('Nenhum prato com o que dá alergia.');
    const calmo = (!!idade && idade < 18) || doe.length + d.rem.length + d.lim.length > 0;
    return { trava, semMeta, calmo, textos };
  }

  /* sem meta de peso, "Perder peso" pergunta como o de saúde */
  function perguntas(d: RascunhoEntrada) {
    const id = d.perfil == 'peso' && cuidados(d).semMeta ? 'saude' : d.perfil;
    return window.EntradaPerfis.achar(id)?.perguntas || [];
  }

  /* os campos que as duas perguntas do perfil gravam */
  function dasPerguntas(d: RascunhoEntrada) {
    const o: Record<string, string> = {};
    for (const q of perguntas(d)) {
      const v = d.resp[q.id];
      if (v === undefined || q.id == 'jacorre' || q.id == 'quando') continue;
      o[q.id] = v;
    }
    if (d.resp.cuidar == 'folego') o.obj2 = 'folego';
    return o;
  }
  /* corrida: força nos dias em que não corre */
  function diasDe(d: RascunhoEntrada) {
    if (d.perfil != 'corredor' || !d.resp.quando) return DIAS[d.perfil || 'iniciante'];
    return d.resp.quando.startsWith('1') ? [2, 4] : [1, 3];
  }

  function doPerfil(d: RascunhoEntrada): Partial<Perfil> {
    if (!d.perfil) return { obj: 'naosei' };
    const [obj, obj2] = OBJ[d.perfil];
    const semMeta = cuidados(d).semMeta;
    return {
      perfilEntrada: d.perfil,
      perfilEm: today(),
      obj: semMeta ? 'saude' : obj,
      obj2,
      dias: diasDe(d),
      ...(d.perfil == 'iniciante' ? { nivel: 'ini', ritmo: 'leve' } : {}),
      ...dasPerguntas(d),
    };
  }

  function gostos(d: RascunhoEntrada) {
    const food: Record<string, number> = {};
    for (const [k, v] of Object.entries(d.comida)) if (v) food[k] = v;
    const marcados = Object.entries(d.treino);
    return {
      food,
      gosta: marcados.filter(([, v]) => v > 0).map(([k]) => k),
      fora: marcados.filter(([, v]) => v < 0).map(([k]) => k),
    };
  }

  function respostas(d: RascunhoEntrada, saude: boolean): Partial<Perfil> {
    const o: Record<string, unknown> = {};
    const nome = window.Nomes?.arrumar(d.nome);
    if (nome) o.nome = nome;
    if (d.sexo) o.sexo = d.sexo;
    for (const l of LIMITES) if (dentro(d, l)) o[l[0]] = String(numero(l[0], d[l[0]]));
    Object.assign(o, doPerfil(d));
    Object.assign(o, gostos(d));
    if (d.horas) Object.assign(o, window.EntradaRotina.campos(d.horas, duracao(d)));
    /* dados de saúde só com a autorização */
    if (d.ok && (!sensivel(d) || !erroSaude(d))) {
      const sim = d.temAlergia == 'sim';
      Object.assign(o, {
        doe: doencas(d),
        rem: d.rem,
        lim: d.lim,
        temAlergia: d.temAlergia,
        alergias: sim ? d.alergias : [],
        alergiaOutra: sim ? d.alergiaOutra.trim() : '',
        ok: ['1'],
      });
    }
    if (saude) {
      if (!sensivel(d)) Object.assign(o, { doe: [], rem: [], lim: [], ok: [] });
      if (d.temAlergia == 'nao') o.temAlergia = 'nao';
      o.semrem = d.tem == 'nao' ? ['1'] : [];
    }
    o.pendente = saude ? '' : '1';
    return o as Partial<Perfil>;
  }

  const duracao = (d: RascunhoEntrada) =>
    +(d.resp.tempo || 0) || DURA[d.perfil || 'iniciante'] || 30;

  /* escolher um perfil depois: só muda o que veio de fábrica ou o que o perfil pergunta */
  function trocar(p: Perfil, d: RascunhoEntrada): Partial<Perfil> {
    const novo = doPerfil(d) as Record<string, unknown>;
    const fabrica = DEF as unknown as Record<string, unknown>;
    const tem = p as unknown as Record<string, unknown>;
    if (String(tem.dias) != String(fabrica.dias)) delete novo.dias;
    if (tem.nivel != fabrica.nivel) delete novo.nivel;
    if (tem.ritmo) delete novo.ritmo;
    return novo as Partial<Perfil>;
  }

  /* ideia 126: os mesmos pontos da barra do Início (memoria/conhece.ts) */
  function barra(d: RascunhoEntrada) {
    const h = d.horas || [];
    const refs = h.some(x => /Café|Almoço|Jantar/.test(x.n));
    const base = [!!d.perfil, false, !!d.horas, !!d.resp.local, refs].filter(Boolean).length;
    const dados = gostos(d);
    return window.Conhece.conta({
      hoje: today(),
      docs: {},
      salvo: true,
      base,
      nDias: 3,
      dias: [],
      hora: '18:30',
      sugestoes: [],
      exercicios: dados.gosta.length + dados.fora.length,
      pratos: Object.keys(dados.food).length,
      respostas: 0,
      fora: [],
    }).total;
  }

  window.EntradaRegras = {
    novo,
    cuidados,
    perguntas,
    respostas,
    erroCorpo,
    erroSaude,
    trocar,
    barra,
  };
})();
