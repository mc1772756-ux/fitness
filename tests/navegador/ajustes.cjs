// Tela Ajustes: engrenagem, vibração, descanso entre as séries e o aviso mensal.
const { abrir, rodar } = require('./lib.cjs');
const A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const descanso = p => p.evaluate(() => dose().rest);
const T = {
  'a engrenagem abre os Ajustes e outro toque volta': () =>
    com({ aba: 'dieta' }, async p => {
      await p.click('#engrenagem');
      A.equal(await p.isVisible('#ajustes #somOn'), true);
      A.equal(await p.locator('#perfil #somOn').count(), 0);
      await p.click('#engrenagem');
      await p.waitForFunction(() => !document.getElementById('dieta').hidden);
    }),
  'vibração desligada não vibra e fica guardada': () =>
    com({ aba: 'ajustes' }, async p => {
      await p.evaluate(() => {
        window.V = [];
        navigator.vibrate = x => window.V.push(x);
      });
      await p.evaluate(() => Vibrar(200));
      await p.uncheck('#vibraOn');
      await p.evaluate(() => Vibrar(300));
      A.deepEqual(await p.evaluate(() => window.V), [200]);
      await p.reload();
      A.equal(await p.isChecked('#vibraOn'), false);
    }),
  'descanso curto, normal e longo': () =>
    com({ aba: 'ajustes' }, async p => {
      const normal = await descanso(p);
      await p.check('#descanso input[value=longo]');
      A.equal(await descanso(p), normal + 30);
      await p.check('#descanso input[value=curto]');
      A.equal(await descanso(p), normal - 15);
      A.match(await p.textContent('#descansoT'), new RegExp(`${normal - 15} segundos`));
    }),
  'com pressão alta não há descanso curto': () =>
    com({ aba: 'ajustes', prof: { doe: ['has'], ok: ['1'] } }, async p => {
      A.equal(await p.isVisible('#descanso input[value=curto] + span'), false);
      await p.evaluate(() => localStorage.setItem('passo-prato-descanso', 'curto'));
      A.equal(await descanso(p), 90);
    }),
  'com insulina ou betabloqueador não há descanso curto': async () => {
    for (const rem of ['insulina', 'betab'])
      await com({ aba: 'ajustes', prof: { rem: [rem], ok: ['1'] } }, async p => {
        A.equal(await p.isVisible('#descanso input[value=curto] + span'), false, rem);
      });
  },
  'sem perfil não há descanso curto': () =>
    com({ aba: 'ajustes', prof: null }, async p => {
      A.equal(await p.isVisible('#descanso input[value=curto] + span'), false);
    }),
  'o aviso do perfil aparece depois de um mês': () =>
    com({ aba: 'inicio' }, async p => {
      A.equal(await p.isVisible('#emDia'), false);
      await p.evaluate(() => localStorage.setItem('passo-prato-conferido', '2026-11-20'));
      await p.reload();
      A.equal(await p.isVisible('#emDia'), true);
      await p.click('#emDiaIgual');
      A.equal(await p.isVisible('#emDia'), false);
      await p.reload();
      A.equal(await p.isVisible('#emDia'), false);
    }),
  'Atualizar perfil leva ao Perfil': () =>
    com({ aba: 'inicio' }, async p => {
      await p.evaluate(() => localStorage.setItem('passo-prato-conferido', '2026-11-20'));
      await p.reload();
      await p.click('#emDiaAbrir');
      await p.waitForFunction(() => !document.getElementById('perfil').hidden);
    }),
};
rodar(T);
