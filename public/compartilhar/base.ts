/* Peças comuns das telas de compartilhar: a janela e o resumo de um treino. */
function telaTreino(titulo: string, corpo: string, voltar?: () => void) {
  QrTreino.parar();
  $('play').innerHTML =
    '<div class="row" style="justify-content:space-between">' +
    `${voltar ? '<button class="link" id="ctVoltar">Voltar</button>' : '<span></span>'}` +
    '<button class="link" id="quit">Fechar</button></div>' +
    `<div class="in" style="justify-items:stretch;align-content:start"><h2>${titulo}</h2>${corpo}</div>`;
  $('quit').onclick = () => $('dlg').close();
  if (voltar) $('ctVoltar').onclick = voltar;
  if (!$('dlg').open) $('dlg').showModal();
}
const quantoTreino = (x: ItemManual) => `${x.sets} × ${EX[x.id].time ? x.sec + ' s' : x.reps}`;
const listaTreino = (itens: ItemManual[], nota: (x: ItemManual) => string = () => '') =>
  itens
    .map(
      x => `<div class="item"><span>${EX[x.id].n}${nota(x)}</span><b>${quantoTreino(x)}</b></div>`,
    )
    .join('');
$('dlg').addEventListener('close', () => QrTreino.parar());
