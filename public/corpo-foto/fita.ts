// Medidas pela fita, com esquerdo e direito para braço, coxa e panturrilha.
(() => {
  const LADOS = ['bicep', 'thigh', 'calf'];
  const COMO: Record<string, string> = {
    chest: 'Na altura dos mamilos, sem apertar.',
    waist: 'Na altura do umbigo, soltando o ar.',
    hip: 'Na parte mais larga do bumbum.',
    bicep: 'Braço solto, no meio entre ombro e cotovelo.',
    forearm: 'Na parte mais grossa, perto do cotovelo.',
    thigh: 'No meio da coxa, em pé.',
    calf: 'Na parte mais grossa, em pé.',
  };
  const ler = (v: string) => +v.replace(',', '.');
  const campo = (id: string, rotulo: string, v: number | undefined) =>
    `<label>${rotulo}<input inputmode="decimal" autocomplete="off" data-cf="${id}"
      value="${v ? String(v).replace('.', ',') : ''}"></label>`;

  function html(quais: string[], g: CorpoGuardado) {
    const { NOMES } = window.CorpoContas!;
    return quais
      .filter(m => m in COMO)
      .map(m => {
        const titulo = `<b>${NOMES[m]}</b><p class="small dim">${COMO[m]}</p>`;
        if (!LADOS.includes(m)) return titulo + campo(m, 'cm', g.fita?.[m]);
        const l = g.lados?.[m];
        return (
          titulo +
          `<div class="two">${campo(m + '-e', 'Esquerdo (cm)', l?.[0] || g.fita?.[m])}
            ${campo(m + '-d', 'Direito (cm)', l?.[1] || g.fita?.[m])}</div>`
        );
      })
      .join('');
  }

  /* devolve o que foi escrito, ou o nome do campo fora da faixa */
  function colher(caixa: HTMLElement, g: CorpoGuardado) {
    const fita = { ...g.fita },
      lados = { ...g.lados },
      v: Record<string, number> = {};
    for (const i of caixa.querySelectorAll<HTMLInputElement>('[data-cf]')) {
      const n = ler(i.value);
      if (i.value && !(n >= 10 && n <= 200)) return { erro: i.dataset.cf! };
      v[i.dataset.cf!] = i.value ? n : 0;
    }
    for (const [id, n] of Object.entries(v)) {
      const [m, lado] = id.split('-') as [string, string?];
      if (m === 'shoulder' || !lado) {
        if (n) fita[id] = n;
        continue;
      }
      const e = v[m + '-e'] || 0,
        d = v[m + '-d'] || 0;
      if (!e && !d) continue;
      fita[m] = e && d ? Math.round((e + d) * 5) / 10 : e || d;
      if (e && d) lados[m] = [e, d];
      else delete lados[m];
    }
    return { fita, lados };
  }

  /* diferença entre os lados medida com a fita: só mostra, sem diagnóstico */
  function diferencas(g: CorpoGuardado) {
    return Object.entries(g.lados || {})
      .filter(([, [e, d]]) => Math.abs(e - d) >= 1)
      .map(([m, [e, d]]) => ({
        m,
        cm: Math.round(Math.abs(e - d) * 10) / 10,
        menor: e < d ? 'esquerdo' : 'direito',
      }));
  }

  window.CorpoFita = { html, colher, diferencas };
})();
