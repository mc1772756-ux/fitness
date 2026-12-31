/* ---------- Aba Exercício: a semana e os fatos do plano ---------- */
const seguidas = () => {
  const tr = treinosFeitos(),
    na = (x: string) => tr.some(t => t.date! >= x && t.date! <= somaD(x, 6));
  let n = 0,
    w = segD(today());
  if (na(w)) n++;
  while (na((w = somaD(w, -7)))) n++;
  return n;
};
function semanaNaTela({ W }: DiaEx) {
  const f = document.activeElement?.dataset?.wd;
  $('week').innerHTML = [1, 2, 3, 4, 5, 6, 0]
    .map(w => {
      const x = planOf(dateOf(w), W),
        ok = docs['treino-' + dateOf(w)];
      return (
        `<button data-wd="${w}" aria-pressed="${w == sel}" aria-label="` +
        `${DN[w]}: ${TIPO_DIA[x.k]}` +
        `${ok ? ', feito' : ''}"><span>${DS[w]}</span><svg class="` +
        `${ok ? 'ok' : ''}" viewBox="0 0 24 24">${IC[ok ? 'ok' : x.k]}</svg>` +
        `</button>`
      );
    })
    .join('');
  if (f) $('week').querySelector(`[data-wd="${f}"]`)?.focus();
  $('weekSum').textContent =
    `${[0, 1, 2, 3, 4, 5, 6].filter(w => docs['treino-' + dateOf(w)]).length} de ` +
    `${W.n} treinos feitos${seguidas() > 1 ? ` · ${seguidas()} semanas seguidas` : ''}`;
}
function fatosDoPlano({ p, W, dt, D }: DiaEx) {
  const days = [...p.dias]
      .map(Number)
      .sort((a, b) => (a || 7) - (b || 7))
      .map(x => DN[x]),
    eqW =
      p.local == 'casa' ? p.eqcasa : p.local == 'academia' ? p.eqacad : [...p.eqcasa, ...p.eqacad];
  window.Porque?.mostrar($('porque'), p);
  $('facts').innerHTML = [
    ['Força', `${days.length} vezes por semana (${days.join(', ')}), às ${p.hora}.`],
    [
      'Seu objetivo',
      `${ON[p.obj][0].toUpperCase() + ON[p.obj].slice(1)}` +
        (`` +
          (p.sug
            ? prof?.idade
              ? ', sugerido pelas suas respostas.'
              : '. Responda ao perfil para receber uma sugestão.'
            : '.')),
    ],
    [
      'Caminhada',
      W.walk
        ? `${W.walk} minutos por semana, em blocos de ${W.min}, ` +
          `${eqW.includes('esteira') ? 'na rua ou na esteira' : 'na rua'}` +
          `${eqW.includes('bike') ? ', ou pedale na bicicleta' : ''}. ` +
          (`` +
            (p.nivel == 'ini'
              ? 'É um começo: o app sobe aos poucos até 150, a cada semana com treino.'
              : 'A meta da OMS é de 150 a 300.'))
        : 'Encaixe caminhadas curtas ao longo do dia.',
    ],
    ['Séries', `Começam em ${D.sets} por exercício. O descanso muda conforme o exercício.`],
    ['Carga certa', 'As duas últimas repetições devem ser difíceis, mas com boa técnica.'],
    [
      'Evolução',
      `Depois de cada treino, diga como foi. Com ${lento(p) ? 4 : 2} ` +
        `treinos fáceis seguidos, o app aumenta as repetições, depois as ` +
        `séries. Se ficar difícil, doer ou você parar por 10 dias, ele ` +
        `diminui.`,
    ],
  ]
    .map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`)
    .join('');
}
