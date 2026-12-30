/* ---------- Treino guiado: trocar ou pular um exercício ---------- */
function aplicarTroca(g: Guiado, de: string, x: string) {
  const q = g.dose(x);
  for (let j = g.i; j < g.steps.length; j++)
    if (g.steps[j].id == de) {
      const meia = g.steps[j].leve ? 2 : 1;
      const sec = EX[x].time ? Math.round(q.sec / meia) : 0;
      g.steps[j] = { ...g.steps[j], id: x, sec, falta: 0, lado: 1 };
    }
  /* o novo exercício pode ter menos séries: tira as que sobram, com o descanso */
  for (let j = g.steps.length - 1; j > g.i; j--)
    if (g.steps[j].id == x && g.steps[j].s! > q.sets) g.steps.splice(j - 1, 2);
  mostrarPasso(g);
}
/* Aparelho ocupado ou dor: troca só neste treino */
function trocarExercicio(g: Guiado) {
  clearInterval(iv);
  parar();
  window.Voz?.parar();
  retomar = null;
  if ($('clk')) {
    const [m, q] = $('clk').textContent.split(':');
    g.steps[g.i] = { ...g.steps[g.i], falta: +m * 60 + +q };
  }
  const de = g.steps[g.i].id!,
    usados = g.steps.map(t => t.id!),
    semPeso = (x: string) => (comPeso(de) && !comPeso(x) ? ' (não precisa de peso)' : ''),
    op = ([[-1, 'Mais fácil'], ...(lento(pf()) ? [] : [[1, 'Mais difícil']])] as [number, string][])
      .map(([k, t]) => [viz(de, k, usados), t])
      .filter(([x]) => x && !((g.curto as OpcoesCurto | undefined)?.semPeso && comPeso(x)));
  outras(de, usados).forEach(x => op.push([x, 'Outra opção']));
  $('play').innerHTML =
    `<div class="row" style="justify-content:flex-end"><button ` +
    `class="link" id="volta">Voltar ao treino</button></div><div ` +
    `class="in" style="align-content:center;justify-items:stretch"><h2>` +
    `Trocar ${EX[de].n.toLowerCase()}</h2><p>Se doeu, escolha o mais ` +
    `fácil ou pule.</p>${op
      .map(
        ([x, t]) =>
          `<button class="ghost" data-x="` +
          x +
          `">` +
          t +
          `: ` +
          EX[x].n +
          semPeso(x) +
          `</button>`,
      )
      .join('')}<button ` +
    `class="btn" id="pula">Pular este exercício</button></div>`;
  painelMotivo(de);
  $('volta').onclick = () => mostrarPasso(g);
  $('play')
    .querySelectorAll('[data-x]')
    .forEach(b => (b.onclick = () => aplicarTroca(g, de, b.dataset.x!)));
  $('pula').onclick = () => {
    /* guarda o pulo, para perguntar o motivo se virar costume */
    const m = $('play').querySelector<HTMLInputElement>('[name="mot"]:checked')?.value;
    if (ready())
      save('pulo-' + today() + '-' + de, {
        type: 'pulo',
        date: today(),
        id: de,
        at: Date.now(),
        ...(m ? { m } : {}),
      });
    const resto = g.steps
      .slice(g.i)
      .filter(t => t.id != de)
      .filter((t, j, a) => !t.rest || (j > 0 && !a[j - 1].rest && !a[j + 1]?.cool));
    g.steps.splice(g.i, g.steps.length - g.i, ...resto);
    if (g.i > 0 && g.steps[g.i].cool && g.steps[g.i - 1].rest) {
      g.steps.splice(g.i - 1, 1);
      g.i--;
    }
    mostrarPasso(g);
  };
}
