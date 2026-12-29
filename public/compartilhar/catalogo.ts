/* Treinos prontos, escritos à mão. Séries e repetições saem do nível e da saúde da pessoa;
   dias e prazo são escolhidos como num treino recebido. */
const CATALOGO_TREINOS: { nome: string; onde: string; ids: string[] }[] = [
  {
    nome: 'Primeiros passos',
    onde: 'em casa, bem leve',
    ids: ['cadeira', 'parede', 'ponte', 'panturrilha', 'perdigueiro'],
  },
  {
    nome: 'Corpo todo',
    onde: 'em casa',
    ids: ['agachamento', 'joelhos', 'remada', 'ponte', 'inseto'],
  },
  {
    nome: 'Pernas e glúteos',
    onde: 'em casa',
    ids: ['agachamento', 'ponte', 'afundo', 'terra', 'panturrilha'],
  },
  {
    nome: 'Peito, costas e ombros',
    onde: 'em casa',
    ids: ['joelhos', 'remada', 'desenvolvimento', 'parede', 'perdigueiro'],
  },
  {
    nome: 'Abdômen e lombar',
    onde: 'em casa',
    ids: ['inseto', 'perdigueiro', 'pranchaj', 'prancha', 'ponte'],
  },
  {
    nome: 'Corpo todo na academia',
    onde: 'na academia',
    ids: ['legpress', 'supino', 'puxada', 'remadabaixa', 'extensora', 'flexora'],
  },
];

function prontoComDose(i: number): TreinoLido {
  const { nome, ids } = CATALOGO_TREINOS[i];
  const { sets, reps, sec } = dose();
  return { nome, itens: ids.map(id => ({ id, sets, reps, sec })), ignorados: 0 };
}

$('prontosLista').innerHTML = CATALOGO_TREINOS.map(
  (t, i) =>
    `<div class="item"><span><b>${t.nome}</b><br><span class="dim">${t.ids.length} ` +
    `exercícios, ${t.onde}</span></span><button class="link" style="min-width:44px" data-pronto="${i}" ` +
    `aria-label="Ver ${t.nome}">Ver</button></div>`,
).join('');
$('prontosLista').onclick = (e: MouseEvent) => {
  const i = e.target!.closest('[data-pronto]')?.dataset.pronto;
  if (i === undefined || !ready()) return;
  receberTreino(prontoComDose(+i), () => $('dlg').close(), true);
};
