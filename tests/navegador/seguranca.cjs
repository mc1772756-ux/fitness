// Segurança e privacidade, com os cabeçalhos do site. Uso: node tests/navegador/seguranca.cjs
const A = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const SAUDE = {
  doe: ['has', 'dm2'],
  rem: ['glp1'],
  outra: 'segredo-doenca',
  lesao: 'segredo-lesao',
};

// Guarda tudo o que o app tenta pedir pela rede e as violações da política de segurança.
async function espiar(p) {
  p.pedidos = [];
  p.on('request', r => p.pedidos.push({ url: r.url(), corpo: r.postData() || '' }));
  await p.evaluate(() => {
    window.VIOLACOES = [];
    document.addEventListener('securitypolicyviolation', e => window.VIOLACOES.push(e.blockedURI));
  });
}
const t = (opcoes, fn) => async () => {
  const p = await abrir(opcoes);
  try {
    await espiar(p);
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const fora = p => p.pedidos.filter(r => !/^(http:\/\/localhost:8199|blob:|data:)/.test(r.url));

rodar({
  'abrir todas as abas não pede nada a outros sites': t({ prof: SAUDE }, async p => {
    for (const aba of ['dieta', 'agenda', 'dormir', 'perfil', 'exercicio']) await p.ir(aba);
    await p.reload();
    await p.waitForTimeout(400);
    A.deepEqual(fora(p), []);
    A.ok(await p.evaluate(() => document.fonts.check('900 20px Archivo')));
  }),
  'o navegador barra o envio de dados a outro site': t({}, async p => {
    const r = await p.evaluate(() =>
      fetch('https://example.com/x', { method: 'POST', body: 'dado' }).then(
        () => 'enviou',
        () => 'barrado',
      ),
    );
    A.equal(r, 'barrado');
  }),
  'análise do prato não leva doenças nem remédios': t({ prof: SAUDE, aba: 'dieta' }, async p => {
    await p.route('**/api/prato', r => r.fulfill({ json: { comida: false, itens: [] } }));
    await p.click('#noPhoto');
    await p.fill('#scanTxt', 'arroz e feijão');
    await p.click('#scanGo');
    await p.waitForTimeout(400);
    const envio = p.pedidos.find(r => r.url.endsWith('/api/prato'));
    const corpo = JSON.parse(envio.corpo);
    A.deepEqual(Object.keys(corpo).sort(), [
      'aparelho',
      'dieta',
      'imagem',
      'objetivo',
      'semNumeros',
      'texto',
    ]);
    A.equal(corpo.semNumeros, false);
    A.ok(!/segredo|has|dm2|glp1/.test(envio.corpo));
  }),
  'condição de saúde não muda o que vai para a IA': t(
    { prof: { doe: ['renal'] }, aba: 'dieta' },
    async p => {
      await p.route('**/api/prato', r => r.fulfill({ json: { comida: false, itens: [] } }));
      await p.click('#noPhoto');
      await p.fill('#scanTxt', 'arroz e feijão');
      await p.click('#scanGo');
      await p.waitForTimeout(400);
      const envio = p.pedidos.find(r => r.url.endsWith('/api/prato'));
      A.equal(JSON.parse(envio.corpo).semNumeros, false);
    },
  ),
  'apagar tudo leva as preferências pessoais': t({ aba: 'ajustes' }, async p => {
    await p.evaluate(() => {
      localStorage.setItem('passo-lembretes', '{"agua":true}');
      localStorage.setItem('passo-prato-musica', '["a"]');
      localStorage.setItem('passo-prato-fotos', '[]');
    });
    await p.click('#wipe');
    await p.click('#wipe');
    await p.waitForTimeout(200);
    const chaves = await p.evaluate(() => Object.keys(localStorage));
    A.ok(!chaves.includes('passo-lembretes') && !chaves.includes('passo-prato-musica'));
    A.ok(chaves.includes('passo-prato-fotos'));
  }),
  'texto malicioso vindo de um backup não roda código': t({ aba: 'perfil' }, async p => {
    const mal = '"\' autofocus onfocus=window.__x=1 x="';
    const item = { n: mal, por: mal, kcal: 1, p: 1, gr: mal, q: mal };
    await p.evaluate(
      ({ mal, item }) => {
        const d = JSON.parse(localStorage.getItem('passo-prato-v1'));
        Object.assign(d.prof, { outra: mal, lesao: mal, outrem: mal, hora: mal, idade: mal });
        d.docs = {
          m1: { type: 'meal', date: '2026-12-23', meal: mal, items: [item] },
          t1: { type: 'treino', date: '2026-12-23', kind: mal, fb: mal, ids: [] },
          d1: { type: 'med', date: '2026-12-23', k: mal, a: 1 },
        };
        localStorage.setItem('passo-prato-v1', JSON.stringify(d));
      },
      { mal, item },
    );
    await p.reload();
    await p.waitForTimeout(300);
    p.erros.length = 0; // tipos errados podem dar erro de tela; aqui só importa não executar
    for (const aba of ['dieta', 'agenda', 'exercicio', 'perfil'])
      await p.click(`nav a[href="#${aba}"]`);
    await p.waitForTimeout(300);
    p.erros.length = 0;
    A.equal(await p.evaluate(() => window.__x), undefined);
    A.equal(await p.locator('[onfocus]').count(), 0);
  }),
});
