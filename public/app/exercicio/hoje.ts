/* ---------- Aba Exercício: a frase de hoje, o treino que cabe no tempo e a troca de dia ---------- */

/* começo ou volta: só no treino de força de hoje; com dor ou bloqueio, fica calado */
function fraseDeHoje({ p, dt, d, done, isT, M }: DiaEx) {
  let el = document.getElementById('exFrase');
  if (!el) {
    el = document.createElement('p');
    el.id = 'exFrase';
    el.className = 'small';
    $('exSub').after(el);
  }
  const desde = somaD(today(), -7);
  const doeu = treinosFeitos().some(t => t.date! >= desde && t.fb == 'dor');
  const F = window.Frases;
  el.hidden = !F || !isT || !!done || d.k != 'forca' || !!p.care.block || doeu;
  if (el.hidden) return;
  el.textContent = window.Pausa?.volta(dt)
    ? F!.dizer('treino.volta', {}, { hoje: dt })
    : window.Perfis?.frase('comecar', { hoje: dt }) ||
      F!.dizer('treino.comecar', { n: $('go')?.dataset.min || M }, { hoje: dt });
}

/* compromisso chegando: o treino já abre menor, com cerca de 5 minutos por exercício */
function cabeNoTempo({ p, dt, d, done, isT, ids, M }: DiaEx) {
  const go = $('go');
  if (!go || !isT || done || d.k != 'forca') return;
  const agora = new Date();
  const livre = tempoAte(p, agora.getHours() * 60 + agora.getMinutes(), D8(dt).getDay());
  if (livre === null || livre < 10 || livre >= M) return;
  const poucos = ids.slice(0, Math.max(2, Math.floor(livre / 5)));
  go.dataset.min = String(livre);
  go.textContent = `Começar treino de ${livre} min`;
  go.onclick = () => (p.care.check ? precheck(poucos, dt, true) : play(poucos, dt, true));
  go.insertAdjacentHTML('afterend', '<button class="link" id="inteiro">Treino completo</button>');
  $('inteiro').onclick = () => (p.care.check ? precheck(ids, dt) : play(ids, dt));
}

/* troca o conteúdo de dois dias desta semana; um treino feito não se mexe */
const podeMudar = (dt: string) => dt >= today() && !docs['treino-' + dt];
function trocarDias(de: string, para: string, aoDesfazer?: () => void) {
  if (de == para || !podeMudar(de) || !podeMudar(para) || !ready()) return;
  const W = weekPlan(),
    a = planOf(de, W),
    b = planOf(para, W);
  if (a.k == b.k && a.v == b.v) return;
  const antes = [docs['dia-' + de], docs['dia-' + para]];
  const gravar = (dt: string, x: DiaPlano) =>
    save('dia-' + dt, {
      type: 'dia',
      date: dt,
      k: x.k,
      ...(x.v ? { v: x.v } : {}),
      ...(x.min ? { min: x.min } : {}),
    });
  gravar(de, b);
  gravar(para, a);
  /* olha os vizinhos, mesmo de outra semana */
  const colados = [de, para].some(d =>
    [-2, -1, 0].some(i => [0, 1, 2].every(j => planOf(somaD(d, i + j)).k == 'forca')),
  );
  toast(
    colados ? 'Dia trocado. Ficaram 3 dias de força seguidos.' : 'Dia trocado.',
    'Desfazer',
    () => {
      save('dia-' + de, antes[0] || null);
      save('dia-' + para, antes[1] || null);
      aoDesfazer?.();
    },
  );
}

/* arrastar um dia da semana sobre outro */
let arrastado = false;
function arrastarDias() {
  const semana = $('week');
  let de: HTMLElement | null = null,
    x = 0;
  const dia = (e: PointerEvent) =>
    document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('#week [data-wd]');
  const solta = () => {
    de?.classList.remove('arrasta');
    de = null;
  };
  semana.addEventListener('pointerdown', (e: PointerEvent) => {
    arrastado = false;
    de = (e.target as HTMLElement).closest<HTMLElement>('[data-wd]');
    x = e.clientX;
  });
  semana.addEventListener('pointermove', (e: PointerEvent) => {
    if (!de || Math.abs(e.clientX - x) < 12) return;
    arrastado = true;
    de.classList.add('arrasta');
  });
  semana.addEventListener('pointercancel', solta);
  addEventListener('pointerup', e => {
    const para = arrastado && de ? dia(e) : null,
      origem = de;
    solta();
    if (para && origem) trocarDias(dateOf(+origem.dataset.wd!), dateOf(+para.dataset.wd!));
  });
  /* o clique que sobra do arrasto não troca o dia mostrado */
  semana.addEventListener(
    'click',
    (e: Event) => {
      if (!arrastado) return;
      arrastado = false;
      e.stopImmediatePropagation();
    },
    true,
  );
}

/* a mesma troca sem arrastar: um link abre os dias possíveis */
function mudarDeDia({ dt, d, done, W }: DiaEx) {
  if (done || d.k != 'forca' || !podeMudar(dt)) return;
  const outros = [1, 2, 3, 4, 5, 6, 0].filter(w => {
    const x = dateOf(w),
      o = planOf(x, W);
    return x != dt && podeMudar(x) && (o.k != d.k || o.v != d.v);
  });
  if (!outros.length) return;
  $('exBtns').insertAdjacentHTML(
    'beforeend',
    '<details class="mudaDia"><summary class="link">Mudar de dia</summary><div class="chips">' +
      outros
        .map(w => `<button type="button" class="ghost" data-para="${w}">${DS[w]}</button>`)
        .join('') +
      '</div></details>',
  );
  $('exBtns')
    .querySelectorAll('[data-para]')
    .forEach(b => (b.onclick = () => trocarDias(dt, dateOf(+b.dataset.para!))));
}
arrastarDias();
