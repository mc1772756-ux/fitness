// Limite diário da análise do prato, na tela. Uso: node tests/navegador/limite.cjs
const A = require('assert');
const { abrir, rodar } = require('./lib.cjs');

async function estourar(erro, status = 429) {
  const p = await abrir({ aba: 'dieta' });
  p.enviados = [];
  await p.route('**/api/prato', r => {
    p.enviados.push(JSON.parse(r.request().postData()));
    return r.fulfill({ status, json: { erro } });
  });
  await p.click('#noPhoto');
  await p.fill('#scanTxt', 'arroz e feijão');
  await p.click('#scanGo');
  await p.waitForSelector('#scan [role=alert]');
  return p;
}
const aviso = p => p.textContent('#scan [role=alert]');

const caso = (erro, texto, status) => async () => {
  const p = await estourar(erro, status);
  try {
    A.match(await aviso(p), texto);
    await p.click('#scanMao');
    await p.click('#fl .fchip');
    await p.click('#scanSave');
    A.equal(await p.locator('#scan .panel').count(), 0);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};

rodar({
  'limite do aparelho explica e deixa anotar à mão': caso('limite_dia', /Você já usou.*à mão/),
  'limite da rede explica e deixa anotar à mão': caso('limite_rede', /Esta rede.*à mão/),
  'cota da IA esgotada também deixa anotar à mão': caso('cota', /limite gratuito.*à mão/, 503),
  'outra falha não oferece anotar à mão': async () => {
    const p = await estourar('falha', 502);
    try {
      A.equal(await p.locator('#scanMao').count(), 0);
    } finally {
      await p.context().close();
    }
  },
  'o código do aparelho se repete no dia e muda no outro': async () => {
    const p = await estourar('limite_dia');
    try {
      await p.click('#scanGo');
      await p.waitForTimeout(300);
      await p.clock.fastForward('25:00:00');
      await p.click('#scanGo');
      await p.waitForTimeout(300);
      const [a, b, c] = p.enviados.map(x => x.aparelho);
      A.match(a, /^[0-9a-f-]{36}$/);
      A.equal(a, b);
      A.notEqual(b, c);
    } finally {
      await p.context().close();
    }
  },
});
