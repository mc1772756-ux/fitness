/* ---------- Pausa ativa: 2 minutos para quem fica sentado, sem suar ---------- */
/* Buffey e colegas, 2022 (doi 10.1007/s40279-022-01649-4): levantar e andar de leve por poucos
   minutos, no meio do tempo sentado, ajuda o açúcar no sangue. A escolha dos 4 movimentos é do app */
const PAUSA_SEG = 30;
const PAUSA_ATIVA = ['marcha', 'cadeira', 'panturrilha', 'alongapeito'];
const pausaMovimentos = () => {
  const r = PAUSA_ATIVA.filter(id => podeEx(id) && !doeu(id) && !pf().fora.includes(id));
  return r.length ? r : ['marchasentada'];
};
function fazerPausa() {
  const ids = pausaMovimentos();
  const cada = Math.round((PAUSA_SEG * PAUSA_ATIVA.length) / ids.length);
  let i = 0;
  let fim = 0;
  const passo = () => {
    const id = ids[i];
    $('play').innerHTML =
      '<div class="row" style="justify-content:flex-end">' +
      '<button class="link" id="quit">Sair</button></div>' +
      '<svg class="stage" data-live id="pf" role="img"></svg>' +
      `<div class="in"><h2>${EX[id].n}</h2><p>Devagar, sem suar. ${i + 1} de ${ids.length}.</p>` +
      '<div class="clock" id="clk" role="timer"></div></div>';
    setFig($('pf'), id);
    $('quit').onclick = () => $('dlg').close();
    fim = Date.now() + cada * 1000;
    $('clk').textContent = String(cada);
  };
  clearInterval(iv);
  passo();
  $('dlg').showModal();
  window.Extra?.acordar(true);
  iv = setInterval(() => {
    const falta = Math.ceil((fim - Date.now()) / 1000);
    if (falta > 0) return void ($('clk').textContent = String(falta));
    if (somLig) som('marca');
    if (++i < ids.length) return passo();
    $('dlg').close();
    toast('Pausa feita. Até a próxima.');
  }, 250);
}
const PAUSA_CHAVE = 'passo-lembretes';
function pausaNaTela(p: ReturnType<typeof pf>) {
  $('pausaS').hidden = !!p.care.block;
  $('pausaAviso').checked = !!Guardado.lerJson<Record<string, boolean>>(PAUSA_CHAVE, {}).pausa;
}
$('pausaIr').onclick = fazerPausa;
$('pausaAviso').onchange = (e: Event) => {
  const antes = Guardado.lerJson<Record<string, boolean>>(PAUSA_CHAVE, {});
  Guardado.gravarJson(PAUSA_CHAVE, { ...antes, pausa: (e.target as HTMLInputElement).checked });
};
$('pausaIcs').hidden = !!window.claude;
$('pausaIcs').onclick = () => $('ics').click();
