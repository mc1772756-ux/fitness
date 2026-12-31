// Meu prato e a correção do nome na foto. Uso: node tests/navegador/meu-prato.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const FOTO = __dirname + '/foto.png';
const FRANGO = 'Frango com molho cremoso';
const com = async (opts, fn) => {
  const p = await abrir({ aba: 'dieta', ...opts });
  try {
    p.doadas = [];
    p.pedidos = [];
    await p.route('**/api/prato', r => {
      p.pedidos.push(r.request().postData());
      return r.fulfill({
        json: { comida: true, itens: [{ nome: FRANGO, gramas: 200, kcal: 300, proteina: 30 }] },
      });
    });
    await p.route('**/api/foto', r => {
      p.doadas.push(r.request().postData());
      return r.fulfill({ json: {} });
    });
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const ler = async p => {
  await p.setInputFiles('#gal', FOTO);
  await p.click('#scanGo');
  await p.waitForSelector('#scanSave');
};
const salvar = async p => {
  await p.click('#scanSave');
  await p.waitForTimeout(150);
};
const trocarPor = async (p, texto, nome) => {
  await p.click('[data-nome="0"]');
  await p.fill('#tq', texto);
  await p.click(`[data-novo="${nome}"]`);
};
const cadastrar = async (p, nome) => {
  await p.click('#abrePrato');
  await p.fill('#mpNome', nome);
  await p.fill('#mpBusca', 'camarão cozido');
  await p.click('[data-mpal="0"]');
  await p.fill('#mpQtd', '150');
  await p.selectOption('#mpMedida', 'gramas');
  await p.fill('#mpQtd', '150');
  await p.click('#mpMais');
  await p.fill('#mpBusca', 'dendê da feira');
  await p.click('#mpSolto');
  await p.click('#mpSalvar');
};

rodar({
  'troca o nome, mantém os gramas e sugere da outra vez sem trocar sozinho': () =>
    com({}, async p => {
      await ler(p);
      await trocarPor(p, 'sururu', 'Sururu, cozido');
      A.match(await p.innerText('#scan'), /Sururu, cozido[\s\S]*200 g, 296 kcal/);
      await salvar(p);
      await ler(p);
      const t = await p.innerText('#scan');
      A.match(t, /Frango com molho cremoso/);
      A.match(t, /Da outra vez era Sururu cozido/);
      await p.click('[data-sug="0"]');
      A.match(await p.innerText('#scan'), /Sururu, cozido[\s\S]*200 g/);
      A.ok(
        p.pedidos.every(x => !/ururu/.test(x)),
        'a correção não vai à IA',
      );
    }),
  'sugestão ignorada 2 vezes some': () =>
    com({}, async p => {
      await ler(p);
      await trocarPor(p, 'sururu', 'Sururu, cozido');
      await salvar(p);
      for (let i = 0; i < 2; i++) {
        await ler(p);
        A.match(await p.innerText('#scan'), /Da outra vez/);
        await salvar(p);
      }
      await ler(p);
      A.doesNotMatch(await p.innerText('#scan'), /Da outra vez/);
    }),
  'cadastra o prato, acha na tabela, apaga e desfaz': () =>
    com({}, async p => {
      await cadastrar(p, 'Moqueca da vó');
      await p.abrirTabela();
      await p.fill('#tabBusca', 'moqueca');
      A.match(
        await p.innerText('#tabResultados'),
        /Moqueca da vó\s*meu prato\s*calorias incompletas/,
      );
      await p.click('[data-apaga]');
      /* a base tem outras moquecas: o que some é o prato dela */
      A.doesNotMatch(await p.innerText('#tabResultados'), /Moqueca da vó/);
      await p.click('button:visible:text-is("Desfazer")');
      A.match(await p.innerText('#tabResultados'), /Moqueca da vó/);
    }),
  'cadastrar mostra os pratos salvos, com editar, apagar e desfazer': () =>
    com({}, async p => {
      await cadastrar(p, 'Moqueca da vó');
      await p.click('#outrosModos > summary').catch(() => {});
      await p.click('#abrePrato');
      await p.click('#mpMeus summary');
      A.match(await p.innerText('#mpPratos'), /Moqueca da vó/);
      await p.click('#mpPratos [data-apaga]');
      A.equal(await p.locator('#mpPratos').count(), 0);
      await p.click('button:visible:text-is("Desfazer")');
      A.match(await p.innerText('#mpPratos'), /Moqueca da vó/);
      await p.click('#mpPratos [data-edita]');
      A.equal(await p.inputValue('#mpNome'), 'Moqueca da vó');
      A.equal(await p.locator('#mpMeus summary').count(), 0);
    }),
  'alergia: avisa na busca e na foto, e não volta como atalho': () =>
    com({ prof: { temAlergia: 'sim', alergias: ['frutos'] } }, async p => {
      await cadastrar(p, 'Moqueca da vó');
      await p.abrirTabela();
      await p.fill('#tabBusca', 'moqueca');
      await p.click('[data-al="0"]');
      A.match(await p.innerText('#tabEscolha'), /Não sei se dendê da feira/);
      A.match(await p.innerText('#tabEscolha'), /Atenção, alergia/);
      await p.click('#tabMais');
      await p.click('#tabSalvar');
      await p.waitForTimeout(200);
      A.doesNotMatch(await p.innerText('#dieta'), /Repetir Almoço: Moqueca/);
      A.equal(await p.locator('#repList [data-rep]').count(), 0);
      await ler(p);
      await trocarPor(p, 'moqueca', 'Moqueca da vó');
      A.match(await p.innerText('#scan'), /Atenção, alergia/);
    }),
  'sugestão não aceita avisa pelo nome da IA e pelo sugerido': () =>
    com({ prof: { temAlergia: 'sim', alergias: ['frutos'] } }, async p => {
      await ler(p);
      await trocarPor(p, 'sururu', 'Sururu, cozido');
      await salvar(p);
      await ler(p);
      const t = await p.innerText('#scan');
      A.match(t, /pode conter camarão e frutos do mar/);
      A.doesNotMatch(t, /Da outra vez/);
    }),
  'foto doada leva os ingredientes, nunca o nome do prato': () =>
    com({}, async p => {
      await cadastrar(p, 'Moqueca secreta');
      await ler(p);
      await trocarPor(p, 'moqueca', 'Moqueca secreta');
      await p.click('#scan .doar summary');
      await p.check('#doa');
      await salvar(p);
      await p.waitForTimeout(300);
      A.equal(p.doadas.length, 1);
      const corpo = JSON.parse(p.doadas[0]);
      A.doesNotMatch(JSON.stringify(corpo.itens), /secreta/);
      A.match(corpo.itens[0].nome, /Camarão/);
      A.equal(corpo.itens[0].gramas, 200);
    }),
  'cadastra a partir da troca e volta com o prato escolhido': () =>
    com({}, async p => {
      await ler(p);
      await p.click('[data-nome="0"]');
      await p.fill('#tq', 'Ensopado da casa');
      await p.click('[data-cad]');
      await p.fill('#mpBusca', 'sururu');
      await p.click('[data-mpal="0"]');
      await p.click('#mpMais');
      await p.click('#mpSalvar');
      A.match(await p.innerText('#scan'), /Ensopado da casa/);
    }),
});
