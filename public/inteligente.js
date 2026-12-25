/* Treino que se ajusta à pessoa: divisão para hipertrofia, apoio com IMC alto e rodízio.
   Roda dentro do session(); saúde, aparelhos e dor continuam valendo acima de tudo. */
(() => {
  'use strict';

  /* Trocas com mais apoio para IMC 30 ou mais em quem não é avançado.
     Escolha do app (não vem de estudo): menos peso num joelho só e menos apoio no chão.
     A força e a caminhada continuam, como recomenda a EASO (DOI 10.1111/obr.13273). */
  const APOIO = {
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

  const pesado = p => !p.pend && imc(p) >= 30 && p.nivel != 'adv';
  const hipertrofia = p => !p.pend && p.obj == 'musculo' && p.nivel != 'ini' && !p.care.d.gest;

  /* Superior e inferior: só com 4 ou mais dias de força. */
  const dividido = p => hipertrofia(p) && p.dias.length >= 4;

  function superior(p, cs) {
    const peito = cs ? 'supino' : 'flexao';
    const costas = cs ? 'remadabaixa' : 'remada';
    /* dois empurrões: o peito fica perto de 10 séries por semana */
    return [peito, costas, 'desenvolvimento', 'joelhos', 'rosca', 'triceps', 'elevacaolateral'];
  }

  function inferior(p, cs) {
    const nucleo = p.care.d.has || p.care.d.cardio ? 'inseto' : 'prancha';
    return cs
      ? ['legpress', 'terra', 'afundo', 'panturrilha', nucleo]
      : ['goblet', 'terra', 'afundo', 'panturrilha', nucleo];
  }

  /* Lista base do dia para ganhar músculo. */
  function dividir(lista, v, cs, serve) {
    const p = pf();
    if (!hipertrofia(p)) return lista;
    /* com 70 anos ou mais, ou IMC 40 ou mais, nada de nível difícil (como nas trocas) */
    if (+p.idade >= 70 || imc(p) >= 40) {
      const antes = serve;
      serve = id => antes(id) && PESO_NIVEL(id) <= 2;
    }
    if (dividido(p)) {
      const nova = (v == 'A' ? superior(p, cs) : inferior(p, cs)).filter(serve);
      return nova.length >= 3 ? nova : lista;
    }
    const direto = v == 'A' ? ['rosca', 'elevacaolateral'] : ['triceps', 'elevacaolateral'];
    const r = [...lista];
    for (const id of direto) {
      if (r.length < 7 && !r.includes(id) && serve(id)) r.push(id);
    }
    return r;
  }

  /* Ciclo de 4 semanas (8 para quem evolui devagar), contado do primeiro treino. */
  function ciclo(p, hoje) {
    const datas = treinosFeitos()
      .filter(t => t.kind == 'forca' || t.ids)
      .map(t => t.date)
      .sort();
    if (!datas.length) return 0;
    const semanas = Math.floor((Date.parse(hoje) - Date.parse(datas[0])) / 6048e5);
    return Math.max(0, Math.floor(semanas / (lento(p) ? 8 : 4)));
  }

  /* Variações do mesmo movimento: mesma família, músculo principal e tipo (tempo ou repetição). */
  function variacoes(id, p, serve) {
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

  function girar(lista, p, n, serve) {
    const escolhidos = new Set(Object.values(p.troca || {}));
    const r = [];
    lista.forEach((id, i) => {
      const fixo = escolhidos.has(id) || CARDIO.includes(id);
      const opcoes = fixo ? [id] : [id, ...variacoes(id, p, serve)];
      const livres = opcoes.filter(x => !r.includes(x) && (x == id || !lista.includes(x)));
      r.push(livres.length ? livres[n % livres.length] : lista[i]);
    });
    return r;
  }

  /* Ajuste final: apoio com IMC alto e variação por ciclo. Gestante segue a lista própria. */
  function ajustar(lista, serve, hoje) {
    const p = pf();
    if (p.pend || p.care.d.gest) return lista;
    let r = lista;
    if (pesado(p)) {
      r = r.map(id => {
        const t = APOIO[id];
        return t && serve(t) ? t : id;
      });
      r = [...new Set(r)].filter(id => !INFO[id]?.evitar.includes('impacto'));
    }
    return girar(r, p, ciclo(p, hoje), serve);
  }

  globalThis.Inteligente = { APOIO, pesado, hipertrofia, dividido, dividir, ciclo, ajustar };
})();
