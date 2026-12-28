/* ---------- Cardápio: um botão cheio por refeição e o resto em "Mais" ---------- */
const maisAberto = new Set<number>();

/* a refeição do cardápio que já foi anotada hoje */
function anotada(i: number, prato: string) {
  return Object.keys(docs).find(k => {
    const v = docs[k];
    if (v?.type != 'meal' || v.date != today() || v.name != MENU[i][0]) return false;
    return (v.items as ItemRefeicao[])[0]?.n == prato;
  });
}

function botoesRefeicao(i: number, prato: string, outros: string) {
  const feito = !!anotada(i, prato),
    aberto = maisAberto.has(i);
  return (
    `<div class="row par"><button class="btn${feito ? ' feito' : ''}" data-eat="${i}">` +
    `${feito ? '✓ Anotado' : 'Comi isso'}</button>` +
    `<button class="ghost" data-mais="${i}" aria-expanded="${aberto}">Mais</button></div>` +
    `<div class="row mais"${aberto ? '' : ' hidden'}>${outros}</div>`
  );
}

function abrirMais(b: HTMLElement) {
  const i = +b.dataset.mais!,
    abre = !maisAberto.has(i);
  if (abre) maisAberto.add(i);
  else maisAberto.delete(i);
  b.setAttribute('aria-expanded', String(abre));
  (b.parentElement!.nextElementSibling as HTMLElement).hidden = !abre;
}
