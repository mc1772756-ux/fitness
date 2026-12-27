/* Treino que se ajusta à pessoa: divisão para hipertrofia, apoio com IMC alto e rodízio.
   Roda dentro do session(); saúde, aparelhos e dor continuam valendo acima de tudo. */
(() => {
  'use strict';

  /* Trocas com mais apoio para IMC 30 ou mais em quem não é avançado.
     Escolha do app (não vem de estudo): menos peso num joelho só e menos apoio no chão.
     A força e a caminhada continuam, como recomenda a EASO (DOI 10.1111/obr.13273). */
  const APOIO: Record<string, string> = {
    afundo: 'agachamento',
    bulgaro: 'agachamento',
    passada: 'agachamento',
    afundoparado: 'agachamento',
    passadapeso: 'agachahalter',
    recuopeso: 'agachahalter',
    bulgaropeso: 'agachahalter',
    passadajoelho: 'agachamento',
    flexao: 'flexaoinclinada',
    prancha: 'pranchaj',
  };

  const pesado = (p: Perfil) => !p.pend && imc(p) >= 30 && p.nivel != 'adv';
  const hipertrofia = (p: Perfil) =>
    !p.pend && p.obj == 'musculo' && p.nivel != 'ini' && !p.care.d.gest;

  /* Superior e inferior: só com 4 ou mais dias de força. */
  const podeDividir = (p: Perfil) => hipertrofia(p) && p.dias.length >= 4;

  function superior(p: Perfil, cs: boolean) {
    const peito = cs ? 'supino' : 'flexao';
    const costas = cs ? 'remadabaixa' : 'remada';
    /* dois empurrões: o peito fica perto de 10 séries por semana */
    return [peito, costas, 'desenvolvimento', 'joelhos', 'rosca', 'triceps', 'elevacaolateral'];
  }

  function inferior(p: Perfil, cs: boolean) {
    const nucleo = p.care.d.has || p.care.d.cardio ? 'inseto' : 'prancha';
    return cs
      ? ['legpress', 'terra', 'afundo', 'panturrilha', nucleo]
      : ['goblet', 'terra', 'afundo', 'panturrilha', nucleo];
  }

  /* Só divide se os dois dias ficam com pelo menos 3 exercícios possíveis. */
  /* com 70 anos ou mais, ou IMC 40 ou mais, nada de nível difícil (como nas trocas) */
  const semDificil = (p: Perfil, serve: Serve) =>
    +p.idade >= 70 || imc(p) >= 40 ? (id: string) => serve(id) && PESO_NIVEL(id) <= 2 : serve;

  const dividido = (p: Perfil, cs: boolean, serve: Serve) =>
    podeDividir(p) &&
    [superior, inferior].every(f => f(p, cs).filter(semDificil(p, serve)).length >= 3);

  /* Lista base do dia para ganhar músculo. */
  function dividir(lista: string[], v: string, cs: boolean, serve: Serve) {
    const p = pf();
    if (!hipertrofia(p)) return lista;
    const cabe = semDificil(p, serve);
    if (dividido(p, cs, serve)) {
      return (v == 'A' ? superior(p, cs) : inferior(p, cs)).filter(cabe);
    }
    const direto = v == 'A' ? ['rosca', 'elevacaolateral'] : ['triceps', 'elevacaolateral'];
    const r = [...lista];
    for (const id of direto) {
      if (r.length < 7 && !r.includes(id) && cabe(id)) r.push(id);
    }
    return r;
  }

  /* Datas de força desde a última pausa de 21 dias ou mais (a mesma que zera a evolução). */
  function sequencia(hoje: string) {
    const datas = treinosFeitos()
      .filter(t => t.kind == 'forca')
      .map(t => t.date!)
      .sort();
    let depois = hoje;
    let i = datas.length;
    while (i > 0 && Date.parse(depois) - Date.parse(datas[i - 1]) < 21 * 864e5) {
      depois = datas[--i];
    }
    return datas.slice(i);
  }

  /* Ciclo de 4 semanas (8 para quem evolui devagar). Parado no plano de 12 semanas,
     para a dose de uma semana continuar comparável com a da anterior. */
  function ciclo(p: Perfil, hoje: string) {
    const pl = plano();
    const datas = sequencia(hoje);
    if ((pl && !pl.fim) || !datas.length) return 0;
    /* de segunda a segunda: o treino não muda no meio da semana */
    const semanas = Math.round((Date.parse(segD(hoje)) - Date.parse(segD(datas[0]))) / 6048e5);
    return Math.max(0, Math.floor(semanas / (lento(p) ? 8 : 4)));
  }

  /* Variações do mesmo movimento: mesma família, músculo principal e tipo (tempo ou repetição). */
  function variacoes(id: string, p: Perfil, serve: Serve) {
    const familia = FAMILIAS.find(f => f.includes(id));
    if (!familia) return [];
    const base = NV[id] || 1;
    const teto = p.nivel == 'ini' ? base : Math.max(base, L[p.nivel] + 1);
    const piso = p.nivel == 'ini' ? 1 : base - 1;
    return familia.filter(
      x =>
        x != id &&
        EX[x] &&
        !CARDIO.includes(x) &&
        (NV[x] || 1) <= teto &&
        (NV[x] || 1) >= piso &&
        !!EX[x].time == !!EX[id].time &&
        (HL[x] || '')[0] == (HL[id] || '')[0] &&
        !(pesado(p) && (APOIO[x] || INFO[x]?.evitar.includes('impacto'))) &&
        serve(x),
    );
  }

  function girar(lista: string[], p: Perfil, n: number, serve: Serve) {
    const escolhidos = new Set([...Object.values(p.troca || {}), ...(p.gosta || [])]);
    const r: string[] = [];
    lista.forEach((id, i) => {
      const fixo = escolhidos.has(id) || CARDIO.includes(id);
      const opcoes = fixo ? [id] : [id, ...variacoes(id, p, serve)];
      const livres = opcoes.filter(x => !r.includes(x) && (x == id || !lista.includes(x)));
      r.push(livres.length ? livres[n % livres.length] : lista[i]);
    });
    return r;
  }

  /* Ajuste final: apoio com IMC alto e variação por ciclo. Gestante segue a lista própria. */
  function ajustar(lista: string[], serve: Serve, hoje: string) {
    const p = pf();
    if (p.pend || p.care.d.gest) return lista;
    let r = lista;
    if (pesado(p)) {
      /* o que a própria pessoa escolheu trocar fica como está */
      const dela = new Set(Object.values(p.troca || {}));
      r = r.map((id: string) => {
        const t = APOIO[id];
        return t && !dela.has(id) && serve(t) ? t : id;
      });
      r = [...new Set(r)].filter(id => dela.has(id) || !INFO[id]?.evitar.includes('impacto'));
    }
    return girar(r, p, ciclo(p, hoje), serve);
  }

  globalThis.Inteligente = { APOIO, pesado, hipertrofia, dividido, dividir, ciclo, ajustar };
})();
