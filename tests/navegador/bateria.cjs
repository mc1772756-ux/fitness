// O boneco só é redesenhado quando alguém está vendo, para gastar menos bateria.
// Uso: node tests/navegador/bateria.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const HERO = 'document.getElementById("heroFig")';
/* quantas vezes o tempo do desenho mudou em 2 segundos */
const mudancas = async (p, seletor = HERO) => {
  const ler = () => p.evaluate(s => eval(s)?.dataset.t, seletor);
  let antes = await ler(),
    n = 0;
  for (let i = 0; i < 8; i++) {
    await p.clock.runFor(250);
    const agora = await ler();
    if (agora !== antes) n++;
    antes = agora;
  }
  return n;
};
const caso = (fn, opcoes) => async () => {
  const p = await abrir(opcoes);
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const LISTA = 'document.querySelector("#exList svg[data-live]")';
const abrirExercicio = p =>
  p.evaluate(() => {
    let d = document.querySelector('#exList svg[data-live]').closest('details');
    for (; d; d = d.parentElement.closest('details')) d.open = true;
    document.querySelector('#exList svg[data-live]').scrollIntoView({ block: 'center' });
  });

rodar({
  'na tela, o boneco se mexe': caso(async p => {
    A.ok((await mudancas(p)) >= 6);
  }),
  'rolado para fora, para; de volta, continua': caso(async p => {
    await p.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await p.clock.runFor(300);
    A.equal(await mudancas(p), 0);
    await p.evaluate(() => scrollTo(0, 0));
    await p.clock.runFor(300);
    A.ok((await mudancas(p)) >= 6);
  }),
  'atrás de uma janela, para': caso(async p => {
    await p.evaluate(() => {
      const d = document.body.appendChild(document.createElement('dialog'));
      d.id = 'janela';
      d.showModal();
    });
    await p.clock.runFor(300);
    A.equal(await mudancas(p), 0);
    await p.evaluate(() => document.getElementById('janela').remove());
    await p.clock.runFor(300);
    A.ok((await mudancas(p)) >= 6);
  }),
  'na lista: anima aberto e para quando fecha': caso(async p => {
    await abrirExercicio(p);
    await p.clock.runFor(300);
    A.ok((await mudancas(p, LISTA)) >= 6);
    await p.evaluate(() => document.querySelectorAll('#exList details').forEach(d => (d.open = 0)));
    await p.clock.runFor(300);
    A.equal(await mudancas(p, LISTA), 0);
  }),
  'com "reduzir movimento" fica parado, e volta se desligar': caso(async p => {
    await p.emulateMedia({ reducedMotion: 'reduce' });
    await p.clock.runFor(300);
    A.equal(await mudancas(p), 0);
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.clock.runFor(300);
    A.ok((await mudancas(p)) >= 6);
  }),
});
