// Meus padrões: a lista fechada de padrões, as ideias de teste e as travas de saúde.
(() => {
  const TEXTOS: Record<number, TextoPadrao> = {
    1: {
      nome: 'Noites ruins e treinos pesados',
      lados: ['Depois de noite ruim', 'Depois de noite boa'],
      conta: 'treinos pesados',
      ideia: 'deitar',
    },
    2: {
      nome: 'Noites ruins e dias de cansaço',
      lados: ['Depois de noite ruim', 'Depois de noite boa'],
      conta: 'dias de cansaço',
      ideia: 'deitar',
    },
    3: {
      nome: 'Dias sem treino e noites ruins',
      lados: ['Depois de dia sem treino', 'Depois de dia com treino'],
      conta: 'noites ruins',
      ideia: 'caminhada',
    },
    4: {
      nome: 'Comida perto de deitar e noites ruins',
      lados: ['Com comida anotada perto de deitar', 'Sem anotação nesse horário'],
      conta: 'noites ruins',
      ideia: 'jantar',
    },
    5: {
      nome: 'Proteína abaixo da meta e treinos pesados',
      lados: ['Depois de dia abaixo da meta', 'Depois de dia na meta'],
      conta: 'treinos pesados',
      ideia: 'proteina',
    },
  };
  const IDEIAS: Record<string, { nome: string; ver: string; marca: string }> = {
    deitar: { nome: 'Deitar 30 minutos mais cedo', ver: 'como você fica', marca: 'noites' },
    caminhada: {
      nome: 'Caminhada leve nos dias sem treino',
      ver: 'como ficam as noites',
      marca: 'dias',
    },
    jantar: { nome: 'Jantar mais cedo', ver: 'como ficam as noites', marca: 'noites' },
    proteina: {
      nome: 'Chegar à meta de proteína do app',
      ver: 'como ficam os treinos',
      marca: 'dias',
    },
  };

  const permitida = (ideia: string, s: TravasPadroes) =>
    !s.semIdeias &&
    !(ideia === 'jantar' && (s.hipo || s.semNum)) &&
    !(ideia === 'proteina' && s.semProteina);

  // No máximo um padrão (o de menor chance de acaso) e, se couber, uma ideia.
  function escolher(docs: Record<string, Registro>, c: PedidoPadroes) {
    const nada = { padrao: null as Par | null, ideia: null as string | null, dor: false };
    if (c.travas.semIdeias) return nada;
    const corte = SonoAnalise.somaDia(c.hoje, -83);
    // o aviso de dor vale com ou sem padrão
    nada.dor = Object.values(docs).some(
      t => t.type === 'treino' && t.fb === 'dor' && t.date! >= corte,
    );
    const C = PadroesContas;
    const pedido = {
      de: SonoAnalise.somaDia(c.hoje, -83),
      ate: c.hoje,
      meta: c.travas.semProteina ? 0 : c.meta,
      deitar: c.deitar,
    };
    const acaso = (x: Par) => C.fisher(x.a, x.n, x.b, x.m);
    const padrao = C.pares(docs, pedido)
      .filter(C.vale)
      .sort((a, b) => acaso(a) - acaso(b))[0];
    if (!padrao) return nada;
    const comDor = [1, 5].includes(padrao.id);
    // a ideia só vale no sentido que a fonte estudou, e dor não entra na conta
    const semDor = comDor ? C.pares(docs, { ...pedido, semDor: true })[padrao.id - 1] : padrao;
    const id = TEXTOS[padrao.id].ideia;
    const mem = c.memoria;
    const cabe =
      C.diferenca(padrao) > 0 &&
      C.diferenca(semDor) >= 0.3 - 1e-9 &&
      permitida(id, c.travas) &&
      !mem.nunca?.includes(id) &&
      !(mem.depois?.[id]! > c.hoje);
    return { padrao, ideia: cabe ? id : null, dor: nada.dor };
  }

  // O teste de 7 dias, ao lado da semana anterior. O efeito aparece no dia seguinte.
  function teste(docs: Record<string, Registro>, c: PedidoPadroes) {
    const t = c.memoria.teste;
    // registro incompleto (cópia restaurada) é ignorado
    if (!t || !IDEIAS[t.id] || !TEXTOS[t.padrao] || !Array.isArray(t.feitos)) return null;
    if (!permitida(t.id, c.travas)) return null;
    const dia = Math.round((Date.parse(c.hoje) - Date.parse(t.ini)) / 864e5) + 1;
    // teste esquecido há mais de 2 semanas não volta
    if (!(dia <= 21)) return null;
    const ontem = SonoAnalise.somaDia(c.hoje, -1);
    const semana = (de: number) =>
      PadroesContas.pares(docs, {
        de: SonoAnalise.somaDia(t.ini, de),
        ate: SonoAnalise.somaDia(t.ini, de + 6),
        meta: c.meta,
        deitar: c.deitar,
      })[t.padrao - 1];
    return {
      ...t,
      dia: Math.min(dia, 7),
      fim: dia > 7,
      // o dia de ontem ainda pode ser marcado
      podeMarcar: ontem >= t.ini && dia <= 8 && !t.feitos.includes(ontem),
      ontem,
      antes: semana(-6),
      agora: semana(1),
    };
  }

  globalThis.PadroesIdeias = { TEXTOS, IDEIAS, escolher, teste };
})();
