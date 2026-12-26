// Virada do dia: registro feito perto da meia-noite fica no dia certo, e a tela muda de dia.
// Uso: node tests/navegador/virada-dia.cjs  (leva cerca de 1 minuto)
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

rodar({
  'à meia-noite a tela passa para o novo dia e o copo de ontem fica em ontem': async () => {
    const p = await abrir({ aba: 'dieta', agora: '2026-12-23T23:59' });
    try {
      await p.clock.resume();
      await p.click('#wPlus');
      A.equal(
        await p.textContent('#waterTxt'),
        '1 copo de 250 ml, de uma meta de 11.'.replace(
          /, de uma meta de 11\./,
          ', de uma meta de 11.',
        ),
      );
      // espera passar da meia-noite; o app confere a data a cada 30 s
      await p.waitForFunction(() => new Date().getDate() === 24, null, { timeout: 90000 });
      await p.waitForTimeout(35000);
      const txt = await p.textContent('#waterTxt');
      A.ok(txt.startsWith('0 copos'), 'depois da meia-noite a água ainda mostra: ' + txt);
      const ontem = await p.evaluate(
        () =>
          JSON.parse(localStorage.getItem('passo-prato-v1') || '{}').docs?.['agua-2026-12-23']?.n,
      );
      A.equal(ontem, 1, 'o copo de ontem sumiu do registro');
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    } finally {
      await p.context().close();
    }
  },
});
