/* ---------- Exercício: gostar, não querer ver e trocar numa linha só ---------- */
const trocarAberto = new Set<string>();
const icone = (d: string) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONE = {
  gosto: icone('M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6z'),
  nao: icone('M5.6 5.6l12.8 12.8M12 3a9 9 0 1 0 .01 0'),
  trocar: icone('M4 8h14l-4-4M20 16H6l4 4'),
};

function acoesHTML(id: string, trocas: string) {
  const gosto = gostoHTML(id),
    aberto = trocarAberto.has(id);
  const trocar = trocas
    ? `<button class="ghost" data-trocar="${id}" aria-expanded="${aberto}">` +
      `${ICONE.trocar}Trocar</button>`
    : '';
  return (
    `<div class="acoes">${gosto}${trocar}</div>` +
    (trocas ? `<div class="trocas"${aberto ? '' : ' hidden'}>${trocas}</div>` : '')
  );
}

$('exList').addEventListener('click', (e: MouseEvent) => {
  const b = e.target!.closest('[data-trocar]') as HTMLElement | null;
  if (!b) return;
  const id = b.dataset.trocar!,
    abre = !trocarAberto.has(id);
  if (abre) trocarAberto.add(id);
  else trocarAberto.delete(id);
  b.setAttribute('aria-expanded', String(abre));
  (b.parentElement!.nextElementSibling as HTMLElement).hidden = !abre;
});
