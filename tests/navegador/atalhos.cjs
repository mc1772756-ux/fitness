// Atalhos do ícone e linha do alimento. Uso: node tests/navegador/atalhos.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert'),
  fs = require('fs');

const manifesto = JSON.parse(fs.readFileSync(__dirname + '/../../gerado/manifest.webmanifest'));
const RESPOSTA = {
  comida: true,
  itens: [{ nome: 'Misto quente', gramas: 150, kcal: 380, proteina: 12 }],
};
const com = async (opts, fn) => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const ESPERADO = { Treinar: 'go', 'Fotografar o prato': 'Tirar foto', 'Registrar água': 'wPlus' };

rodar({
  'cada atalho do ícone abre com o botão certo em foco': () =>
    com({ novasTelas: true }, async p => {
      A.equal(manifesto.shortcuts.length, 3);
      for (const s of manifesto.shortcuts) {
        await p.goto(new URL(s.url, 'http://localhost:8199/').href);
        await p.waitForTimeout(700);
        const foco = await p.evaluate(() => {
          const e = document.activeElement;
          const r = e.getBoundingClientRect();
          return [e.id || e.textContent.trim(), r.top >= 0 && r.bottom <= innerHeight];
        });
        A.deepEqual(foco, [ESPERADO[s.name], true], s.name);
        A.equal(new URL(p.url()).search, '', 'o atalho sai do endereço');
      }
    }),
  'o nome do alimento usa a linha toda e os botões ficam embaixo': () =>
    com({ aba: 'dieta', largura: 320, prof: { grande: 'sim' } }, async p => {
      await p.route('**/api/prato', r => r.fulfill({ json: RESPOSTA }));
      await p.setInputFiles('#gal', __dirname + '/foto.png');
      await p.click('#scanGo');
      await p.waitForSelector('#scanSave');
      const m = await p.evaluate(() => {
        const [texto, botoes] = [...document.querySelector('#scan .item').children].map(e =>
          e.getBoundingClientRect(),
        );
        const linha = document.querySelector('#scan .item').getBoundingClientRect();
        return {
          largo: texto.width / linha.width,
          embaixo: botoes.top >= texto.bottom,
          sobra: document.documentElement.scrollWidth - innerWidth,
        };
      });
      A.ok(m.largo > 0.99 && m.embaixo && m.sobra <= 0, JSON.stringify(m));
    }),
});
