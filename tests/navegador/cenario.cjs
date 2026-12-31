// Cenários do treino: hora do dia, troca, desligar e alto contraste.
const { abrir, rodar } = require('./lib.cjs');
const A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
/* o padrão é cor lisa; aqui o cenário vem no automático, sem apagar o que o teste escolheu */
const treino = async p => {
  await p.evaluate(() => {
    if (!localStorage.getItem('passo-prato-cenario'))
      localStorage.setItem('passo-prato-cenario', 'auto');
  });
  await p.click('#go');
  await p.waitForTimeout(150);
};
const cenario = p => p.getAttribute('#pf', 'data-cenario');
const casos = {};
for (const [hora, esperado] of [
  ['07:00', 'praia-manha'],
  ['14:00', 'parque-tarde'],
  ['18:00', 'praia-entardecer'],
  ['22:00', 'praia-noite'],
]) {
  casos[`automático às ${hora}`] = () =>
    com({ agora: `2026-12-23T${hora}` }, async p => {
      await treino(p);
      A.equal(await cenario(p), esperado);
      A.match(await p.$eval('#pf', e => e.style.backgroundImage), /data:image\/svg/);
    });
}
rodar({
  ...casos,
  'tocar no botão troca, desliga e a escolha fica guardada': () =>
    com({ agora: '2026-12-23T14:00', http: true }, async p => {
      await treino(p);
      for (const nome of ['academia-tarde', 'praia-tarde', 'parque-tarde', '', 'parque-tarde']) {
        await p.click('#cen');
        A.equal(await cenario(p), nome);
      }
      await p.click('#cen');
      await p.reload();
      await treino(p);
      A.equal(await cenario(p), 'academia-tarde');
    }),
  'o cenário continua no passo seguinte e cada desenho é um SVG válido': () =>
    com({}, async p => {
      for (const v of ['academia', 'praia', 'parque']) {
        await p.evaluate(x => localStorage.setItem('passo-prato-cenario', x), v);
        await treino(p);
        await p.click('#nx');
        await p.waitForTimeout(150);
        A.match(await cenario(p), new RegExp(v));
        const ok = await p.$eval('#pf', e => {
          const url = e.style.backgroundImage.slice(5, -2);
          return new Promise(res => {
            const i = new Image();
            i.onload = () => res(true);
            i.onerror = () => res(false);
            i.src = url;
          });
        });
        A.ok(ok, v + ' não carrega');
        await p.click('#quit');
      }
    }),
  'alto contraste desliga o cenário': () =>
    com({}, async p => {
      await p.evaluate(() => document.documentElement.toggleAttribute('data-contraste', true));
      await treino(p);
      A.equal(await cenario(p), '');
    }),
  'o Perfil também escolhe': () =>
    com({ aba: 'ajustes' }, async p => {
      await p.check('#cenarioS input[value=academia]');
      await p.ir('exercicio');
      await treino(p);
      A.match(await cenario(p), /^academia/);
    }),
});
