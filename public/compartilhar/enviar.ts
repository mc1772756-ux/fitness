/* Enviar um treino: o da pessoa (A ou B), um recebido ou um montado só para compartilhar. */

/* o treino A ou B da pessoa, como ela faz hoje */
function meuTreino(v: string): ItemManual[] {
  const p = pf();
  const dias = [...p.dias].map(Number).sort((a, b) => (a || 7) - (b || 7));
  const meu = manualDe(v, p);
  const ids = meu?.map(x => x.id) || session(v, dias[v == 'A' ? 0 : 1] ?? sel);
  return ids
    .filter((id: string) => EX[id] && !CARDIO.includes(id))
    .map((id: string) => {
      const q = meu
        ? doseManual(
            id,
            meu.find(x => x.id == id),
          )
        : dose();
      return { id, sets: q.sets, reps: q.reps, sec: q.sec };
    });
}

function mostrarQr(itens: ItemManual[], nome: string, voltar: () => void) {
  telaTreino(
    'Mostrar ou enviar',
    '<p class="small">Vai só o treino: nada de saúde, medidas ou o seu nome.</p>' +
      `<label>Nome do treino (opcional)<input id="ctNome" maxlength="30" autocomplete="off">` +
      '</label><canvas id="ctQr" role="img" aria-label="QR do treino" ' +
      'style="width:min(100%,260px);justify-self:center;border-radius:12px"></canvas>' +
      '<p id="ctAviso" role="status" class="small"></p>' +
      '<button class="btn" id="ctEnviar">Enviar o link</button>' +
      `<details class="quanto"><summary><h3>Ver o treino</h3></summary>` +
      `${listaTreino(itens)}</details>`,
    voltar,
  );
  ($('ctNome') as unknown as HTMLInputElement).value = nome;
  const link = () => CodigoTreino.link(CodigoTreino.escrever($('ctNome').value, itens));
  const desenhar = () =>
    QrTreino.desenhar($('ctQr') as unknown as HTMLCanvasElement, link).catch((e: unknown) => {
      Erros.anotar('compartilhar/enviar.qr', e);
      if ($('ctAviso')) $('ctAviso').textContent = 'Não consegui fazer o QR. Envie o link.';
    });
  desenhar();
  $('ctNome').oninput = desenhar;
  $('ctEnviar').onclick = () => enviarLink(link());
}

async function enviarLink(link: string) {
  try {
    if (navigator.share) return await navigator.share({ title: 'Treino', url: link });
    await navigator.clipboard.writeText(link);
    $('ctAviso').textContent = 'Link copiado. Cole na conversa.';
  } catch (e) {
    /* fechar a folha de compartilhar não é erro */
    if ((e as Error)?.name == 'AbortError') return;
    Erros.anotar('compartilhar/enviar.link', e);
    $('ctAviso').textContent = 'Copie o link: ' + link;
  }
}
