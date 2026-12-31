/* ---------- Aba Exercício: botões do dia, remarcação e avisos ---------- */
/* Botões do dia: um principal; os treinos curtos ficam atrás de "Tenho pouco tempo" */
function botoesDoDia(
  p: Perfil,
  d: DiaPlano,
  { done, fut, isT }: Pick<DiaEx, 'done' | 'fut' | 'isT'>,
) {
  if (done) return '<button class="ghost" id="unmark">Desmarcar</button>';
  if (fut || d.k == 'descanso') return '';
  if (d.k == 'forca') {
    const treinar =
      '<button class="btn" id="go">Começar treino</button>' +
      '<button class="ghost" id="pouco" aria-expanded="false">Tenho pouco tempo</button>' +
      '<div class="row" id="poucoOp" hidden><button class="ghost" id="rapido">Treino de ' +
      `15 min</button>${Viagem.botoes()}</div>` +
      Dupla.botoes();
    return (p.care.block ? '' : treinar) + '<button class="ghost" id="mark">Já fiz</button>';
  }
  const guiada = d.k == 'caminhada' && isT && !p.care.block;
  return (
    (guiada
      ? '<button class="btn" id="caminhar">Começar caminhada</button>' +
        '<button class="ghost" id="caminharLivro">Caminhar com um livro</button>'
      : '') + `<button class="${guiada ? 'ghost' : 'btn'}" id="mark">Anotar caminhada</button>`
  );
}
function botoesNaTela({ p, dt, d, done, isT, fut, ids }: DiaEx) {
  $('exBtns').innerHTML =
    botoesDoDia(p, d, { done, fut, isT }) +
    (prof?.idade || !loaded ? '' : '<a class="link" href="#perfil">Ajustar para mim</a>');
  $('pouco') &&
    ($('pouco').onclick = () => {
      const op = $('poucoOp');
      op.hidden = !op.hidden;
      $('pouco').setAttribute('aria-expanded', !op.hidden as unknown as string);
    });
  window.Comecar?.botao($('exBtns'));
  $('lug').hidden = p.local != 'ambos' || d.k != 'forca';
  $('lug')
    .querySelectorAll('input')
    .forEach(x => (x.checked = x.value == onde()));
  $('blk').hidden = !p.care.block;
  $('blk').textContent = p.care.block
    ? 'Pelo que você informou, peça a liberação do seu médico antes de ' +
      'começar a treinar. Depois, marque a liberação na aba Perfil.'
    : '';
  /* Modo viagem / sem tempo (viagem.js): conta como o treino do dia */
  $('exBtns')
    .querySelectorAll('[data-viagem]')
    .forEach(
      b =>
        (b.onclick = () => {
          const t = Viagem.montar(+b.dataset.viagem, {
            nivel: L[p.nivel],
            cuidado: !!(p.care.d.has || p.care.d.cardio || +p.idade >= 70),
            pode: (x: string) =>
              podeEx(x) && !doeu(x) && !p.fora.includes(x) && (!p.pend || LEVE.includes(x)),
            dose: (x: string) => doseDe(x),
            EX,
          });
          if (!t.ids.length) {
            return toast(
              'O que caberia neste treino curto doeu antes. Faça só um alongamento leve ' +
                'e procure um profissional.',
            );
          }
          p.care.check ? precheck(t.ids, dt, t.opcoes) : play(t.ids, dt, t.opcoes);
        }),
    );
  $('go') && ($('go').onclick = () => (p.care.check ? precheck(ids, dt) : play(ids, dt)));
  Dupla.ligar((armar: () => void) => {
    const comecar = () => {
      armar();
      play(ids, dt);
    };
    p.care.check ? precheck(ids, dt, undefined, comecar) : comecar();
  });
  $('rapido') &&
    ($('rapido').onclick = () =>
      p.care.check ? precheck(ids.slice(0, 3), dt, true) : play(ids.slice(0, 3), dt, true));
}
function remarcarNaTela({ p, W }: DiaEx) {
  const rm = remarcar(
      today(),
      (x: string) => planOf(x, W),
      (x: string) => !!docs['treino-' + x],
    ),
    antes = rm && treinosFeitos().some(t => t.date! < rm.de),
    rb = $('remarca');
  rb.hidden = (!antes || p.care.block) as boolean;
  if (!rb.hidden) {
    const nome = (x: string) => DN[new Date(x + 'T12:00Z').getUTCDay()];
    const treino = esc(window.Recebidos?.nome(rm!.v) ?? rm!.v);
    rb.innerHTML = rm!.para
      ? `<p>O treino ${treino} de ${nome(rm!.de)} ficou para trás.</p><button ` +
        `class="ghost" id="rmOk">Remarcar para ` +
        `${rm!.para == today() ? 'hoje' : nome(rm!.para)}</button>`
      : `<p>O treino ${treino} de ${nome(rm!.de)} ficou para trás. Não há dia ` +
        `livre sem juntar três treinos de força, então siga o plano sem ` +
        `acumular.</p>`;
    $('rmOk') &&
      ($('rmOk').onclick = () => {
        if (ready()) {
          save('remarca-' + rm!.para, { type: 'remarca', date: rm!.para, from: rm!.de, v: rm!.v });
          toast('Treino remarcado.', 'Desfazer', () => save('remarca-' + rm!.para, null));
        }
      });
  }
}
function avisosDoDia({ p, d }: DiaEx) {
  const fora: string[] = d.k == 'forca' ? tirados : [];
  const avisos = [...p.care.T];
  if (fora.length) {
    avisos.push(
      `Tiramos do treino o que doeu 2 vezes ou mais nos últimos 60 dias: ${nomes(fora)}. ` +
        'Se a dor continuar, procure um profissional.',
    );
  }
  if (d.k == 'forca' && poupados.length) {
    avisos.push(`Doeu há pouco, então poupamos por 2 semanas: ${nomes(poupados)}.`);
  }
  careBox('careT', avisos, 'Cuidados no seu treino', true);
}
function marcarDia({ dt, d, ids, M }: DiaEx) {
  $('caminhar') && ($('caminhar').onclick = () => caminhadaGuiada(dt, M));
  $('caminharLivro') && ($('caminharLivro').onclick = () => telaLivros(dt, M));
  $('mark') && ($('mark').onclick = () => marcarFeito(dt, d.k, M, ids));
  $('unmark') &&
    ($('unmark').onclick = () => {
      if (!ready()) return;
      const antes = docs['treino-' + dt];
      save('treino-' + dt, null);
      toast('Treino desmarcado.', 'Desfazer', () => save('treino-' + dt, antes));
    });
}
/* marcado sem querer: se a pergunta for pulada, dá para desfazer */
function marcarFeito(dt: string, k: string, m: number, ids: string[]) {
  const fila = base().depois;
  finish(dt, k, m, ids);
  if (!docs['treino-' + dt]) return;
  const desfazer = () => {
    save('treino-' + dt, null);
    if (fila?.length) save('perfil', { ...(prof || {}), depois: fila });
  };
  $('dlg').addEventListener(
    'close',
    () => {
      const feito = docs['treino-' + dt];
      if (feito && !feito.fb) toast('Treino anotado.', 'Desfazer', desfazer);
    },
    { once: true },
  );
}
