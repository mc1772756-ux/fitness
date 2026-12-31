/* Montar um treino só para compartilhar. Não mexe no plano de quem monta. */
let montado: ItemManual[] = [];

function montarTreino(voltar: () => void) {
  const fora = new Set(montado.map(x => x.id));
  const livres = Object.keys(EX)
    .filter(id => !CARDIO.includes(id) && !fora.has(id))
    .sort((a, b) => EX[a].n.localeCompare(EX[b].n, 'pt'));
  const linhas = montado
    .map((x, i) => {
      const t = EX[x.id].time;
      return (
        `<div class="item" style="flex-wrap:wrap;gap:8px"><span style="flex:1 1 100%">` +
        `<b>${EX[x.id].n}</b></span><label>Séries<select data-i="${i}" data-c="sets">` +
        `${opcoes(1, 5, 1, x.sets)}</select></label><label>` +
        `${t ? 'Segundos' : 'Repetições'}<select data-i="${i}" data-c="${t ? 'sec' : 'reps'}">` +
        `${t ? opcoes(10, 60, 5, x.sec) : opcoes(5, 20, 1, x.reps)}</select></label>` +
        `<button type="button" class="x" data-tira="${i}" ` +
        `aria-label="Tirar ${EX[x.id].n}">×</button></div>`
      );
    })
    .join('');
  const cheio = montado.length >= CodigoTreino.MAX_ITENS;
  telaTreino(
    'Montar treino',
    linhas +
      (cheio
        ? ''
        : pesquisaHTML('Incluir exercício', true) +
          '<label>Incluir exercício<select id="ctMais"><option value="">Escolher…</option>' +
          livres.map(id => `<option value="${id}">${EX[id].n}</option>`).join('') +
          '</select></label>') +
      `<button class="btn" id="ctPronto"${montado.length ? '' : ' disabled'}>Gerar o QR</button>`,
    voltar,
  );
  const tela = $('play').querySelector('.in') as HTMLElement;
  tela.onchange = (e: Event) => {
    const el = e.target!;
    if (el.id == 'ctMais' && el.value) {
      const q = dose();
      montado.push({ id: el.value, sets: q.sets, reps: q.reps, sec: q.sec });
      montarTreino(voltar);
    } else if (el.dataset.c) {
      montado[+el.dataset.i][el.dataset.c as 'sets' | 'reps' | 'sec'] = +el.value;
    }
  };
  tela.onclick = (e: MouseEvent) => {
    const i = e.target!.closest('[data-tira]')?.dataset.tira;
    if (i === undefined) return;
    montado.splice(+i, 1);
    montarTreino(voltar);
  };
  $('ctPronto').onclick = () => mostrarQr(montado, '', () => montarTreino(voltar));
}
