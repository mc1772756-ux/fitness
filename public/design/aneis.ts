// Anéis do dia: treino, proteína e sono, que se fecham conforme o dia anda.
(() => {
  const caixa = document.createElement('section');
  caixa.className = 'b aneis';
  caixa.id = 'aneis';
  $('remarca').after(caixa);
  const anel = (r: number, frac: number, cor: string) => {
    const c = 2 * Math.PI * r,
      f = clamp(frac, 0, 1);
    return (
      `<circle cx="70" cy="70" r="${r}" class="trilho"/>` +
      (f
        ? `<circle cx="70" cy="70" r="${r}" class="arco" stroke="${cor}" ` +
          `stroke-dasharray="${f * c} ${c}"/>`
        : '')
    );
  };
  Design.aoPintar(() => {
    const hj = today(),
      p = pf(),
      dia = planOf(hj);
    const feito = !!docs['treino-' + hj],
      folga = dia.k == 'descanso';
    const comido = sum(mealsOf(hj).flatMap(m => m[1].items)).p,
      meta = goals().p || 0;
    const s = docs['sono-' + hj];
    const horas =
      s?.h || (s?.como == 'bem' ? 8 : s?.como == 'medio' ? 6 : s?.como == 'mal' ? 4 : 0);
    const semNum = p.nums == 'nao';
    const itens: [string, string, string, number, string][] = [
      [
        '#exercicio',
        'Treino',
        folga ? 'Descanso' : feito ? 'Feito' : 'Falta fazer',
        folga || feito ? 1 : 0,
        '#ff4a1c',
      ],
      [
        '#dieta',
        'Proteína',
        semNum || !meta
          ? comido
            ? 'Anotada'
            : 'Sem registro'
          : `${Math.round(comido)} de ${meta} g`,
        meta ? comido / meta : comido ? 1 : 0,
        '#12a878',
      ],
      [
        '#dormir',
        'Sono',
        s?.h
          ? `${s.h} h`
          : s?.como
            ? ({ bem: 'Bem', medio: 'Médio', mal: 'Mal' } as Record<string, string>)[s.como]
            : Sono.perguntando(hj)
              ? 'Sem resposta'
              : 'Normal',
        s || Sono.perguntando(hj) ? horas / 8 : 1,
        '#6a5cf0',
      ],
    ];
    const resumo = itens.map(i => `${i[1]}: ${i[2]}`).join('. ');
    caixa.innerHTML =
      `<h2>Hoje</h2><div class="aneis-linha"><svg viewBox="0 0 140 140" ` +
      `role="img" aria-label="${resumo}">` +
      itens.map((i, n) => anel(60 - n * 17, i[3], i[4])).join('') +
      '</svg><ul>' +
      itens
        .map(
          i =>
            `<li><a href="${i[0]}"><i style="background:${i[4]}"></i><span><b>` +
            `${i[1]}</b>${i[2]}</span></a></li>`,
        )
        .join('') +
      '</ul></div>';
  });
})();
