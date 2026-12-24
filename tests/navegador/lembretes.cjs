// Lembretes de água e sono no .ics
const A = require('assert');
const fs = require('fs');
const { abrir, rodar } = require('./lib.cjs');

const baixar = async (p) => {
  const [arquivo] = await Promise.all([p.waitForEvent('download'), p.click('#ics')]);
  return fs.readFileSync(await arquivo.path(), 'utf8');
};
const conta = (texto, trecho) => texto.split(trecho).length - 1;
const marcar = async (p) => {
  await p.getByLabel('Avisar para beber água').check();
  await p.getByLabel('Avisar a hora de dormir').check();
};

rodar({
  'desmarcado: só os treinos': async () => {
    const p = await abrir({ aba: 'agenda' });
    const t = await baixar(p);
    A.equal(conta(t, 'BEGIN:VEVENT'), 3 + conta(t, 'SUMMARY:Caminhada'));
    A.equal(conta(t, 'FREQ=DAILY'), 0);
    A.deepEqual(p.erros, []);
  },
  'marcado: 5 copos e 1 aviso de sono': async () => {
    const p = await abrir({ aba: 'agenda' });
    await marcar(p);
    const t = await baixar(p);
    A.equal(conta(t, 'SUMMARY:Beber água'), 5);
    A.ok(t.includes('T083000\r\nDURATION:PT5M'));
    A.ok(t.includes('T223000\r\nDURATION:PT5M'));
  },
  'dormir depois da meia-noite': async () => {
    const p = await abrir({ aba: 'agenda', prof: { hdorme: '00:15' } });
    await marcar(p);
    const t = await baixar(p);
    A.ok(t.includes('T234500'));
  },
  'limite de líquidos: sem aviso de água': async () => {
    const p = await abrir({ aba: 'agenda', prof: { doe: ['renal'] } });
    await marcar(p);
    const t = await baixar(p);
    A.equal(conta(t, 'SUMMARY:Beber água'), 0);
    A.equal(conta(t, 'SUMMARY:Hora de se preparar para dormir'), 1);
  },
});
