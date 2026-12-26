// Minha rotina: horários ocupados e refeições que não dá para fazer ou mudar. Só contas.
(() => {
  const DIA = 1440;
  const MARGEM = 60; // o treino termina pelo menos 1 hora antes de dormir
  const CURTO = 15;

  const min = (hm?: string) => {
    const [h, m] = String(hm || '').split(':');
    return h === undefined || m === undefined ? NaN : +h * 60 + +m;
  };
  const hora = (m: number) =>
    `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;

  // Intervalos ocupados no dia da semana, com deslocamento e o que sobrou da noite anterior.
  function ocupado(compromissos: Compromisso[] | null, wd: number) {
    const cortes = [];
    for (const c of compromissos || []) {
      const de = min(c.de);
      let ate = min(c.ate);
      if (Number.isNaN(de) || Number.isNaN(ate) || de === ate) continue;
      if (ate < de) ate += DIA; // vira a noite
      const ida = +c.ida! || 0;
      for (const d of [wd, (wd + 6) % 7]) {
        if (!c.dias.map(Number).includes(d)) continue;
        const desvio = d === wd ? 0 : DIA;
        const a = Math.max(0, de - ida - desvio),
          b = Math.min(DIA, ate + ida - desvio);
        if (b > a) cortes.push([a, b]);
      }
    }
    cortes.sort((x, y) => x[0] - y[0]);
    return cortes.reduce((l, [a, b]) => {
      const u = l.at(-1);
      if (u && a <= u[1]) u[1] = Math.max(u[1], b);
      else l.push([a, b]);
      return l;
    }, [] as number[][]);
  }

  // Começo mais perto do horário preferido em que o treino inteiro cabe. null se não couber.
  function encaixar(
    cortes: number[][],
    duracao: number,
    pref: number,
    inicio: number,
    fim: number,
  ) {
    let melhor = null;
    let de = inicio;
    for (const [a, b] of [...cortes, [fim, fim]]) {
      const ate = Math.min(a, fim);
      const primeiro = Math.ceil(de / 15) * 15,
        ultimo = Math.floor((ate - duracao) / 15) * 15;
      if (ultimo >= primeiro) {
        const t =
          pref >= de && pref + duracao <= ate ? pref : Math.min(ultimo, Math.max(primeiro, pref));
        if (melhor === null || Math.abs(t - pref) < Math.abs(melhor - pref)) melhor = t;
      }
      de = Math.max(de, b);
    }
    return melhor;
  }

  // { h: 'HH:MM', curto, mudou } para o dia, ou null quando não há nenhuma brecha.
  function livre({ compromissos, wd, duracao, pref, acorda, dorme }: PedidoHorario) {
    const cortes = ocupado(compromissos, wd);
    const p = min(pref);
    if (!cortes.length) return { h: pref, curto: false, mudou: false };
    const inicio = Number.isNaN(min(acorda)) ? 360 : min(acorda);
    let fim = Number.isNaN(min(dorme)) ? 1380 : min(dorme);
    if (fim <= inicio) fim = DIA;
    fim -= MARGEM;
    for (const [d, curto] of [[duracao, false] as const, [CURTO, true] as const]) {
      const t = encaixar(cortes, d, p, inicio, fim);
      if (t !== null) return { h: hora(t), curto, mudou: t !== p };
    }
    return null;
  }

  /* refeições do app: 0 café, 1 almoço, 2 lanche, 3 jantar */
  const refeicao = (lista: RefeicaoFixa[] | null, i: number, wd: number) =>
    (lista || []).find(r => +r.i === i && r.dias.map(Number).includes(wd)) || null;

  /* estimativas do app para a refeição fixa: [kcal, proteína em g] */
  const PORTES = {
    principal: { leve: [450, 20], medio: [650, 30], grande: [850, 40] },
    pequena: { leve: [150, 5], medio: [300, 12], grande: [500, 20] },
  };
  const estimar = (porte: string, i: number) => {
    const t: Record<string, number[]> = PORTES[i % 2 ? 'principal' : 'pequena'];
    return t[porte] || t.medio;
  };

  globalThis.Rotina = { ocupado, livre, refeicao, estimar };
})();
