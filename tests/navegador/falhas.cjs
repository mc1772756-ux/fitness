// Falhas menores da revisão de 24/12.
const A = require('node:assert/strict');
const { abrir, rodar } = require('./lib.cjs');

rodar({
  'caminhada: Continuar retoma a música onde estava': async () => {
    const p = await abrir();
    const r = await p.evaluate(async () => {
      const chamadas = [];
      let tocando = { chave: 'caminhada' };
      window.Musicas = {
        tocando: () => tocando,
        parar: () => (tocando = null),
        suspender: () => {
          tocando = null;
          return () => chamadas.push('retomar');
        },
        caminhar: () => chamadas.push('do começo'),
        pintar: () => {},
      };
      telaCaminhada(today(), 30);
      $('camPausa').click();
      $('camPausa').click();
      return chamadas;
    });
    A.deepEqual(r, ['retomar']);
    await p.context().close();
  },
  'música da banda: retomar segue na mesma faixa e no mesmo compasso': async () => {
    const p = await abrir();
    await p.click('#musAbrir');
    await p.locator('#musApp summary').first().click();
    await p.locator('#musApp [data-faixa]').nth(1).click();
    await p.waitForTimeout(3500);
    const r = await p.evaluate(async () => {
      const antes = Musicas.tocando().nome;
      const voltar = Musicas.suspender();
      const parada = Musicas.tocando() ?? null;
      voltar();
      return { antes, parada, depois: Musicas.tocando().nome };
    });
    A.equal(r.parada, null);
    A.equal(r.depois, r.antes);
    A.deepEqual(p.erros, []);
    await p.context().close();
  },
  'proteína: tudo vetado mostra explicação, sem lista vazia': async () => {
    const evitar =
      'frango, peixe, carne, sardinha, ovo, queijo, iogurte, leite, feijão, arroz, lentilha, ' +
      'tofu, amendoim';
    const p = await abrir({ aba: 'dieta', prof: { obj: 'musculo', doe: [], dieta: [], evitar } });
    const html = await p.evaluate(() => $('protPrato').innerHTML);
    A.match(html, /não consegui montar um exemplo/);
    A.doesNotMatch(html, /<ul><\/ul>/);
    await p.context().close();
  },
  'aviso de versão espera quem está digitando': async () => {
    const fonte = require('fs').readFileSync(
      __dirname + '/../../gerado/aparelho/versao.js',
      'utf8',
    );
    A.match(fonte, /digitando\(\) \|\|/);
  },
  'boneco 3D com número quebrado cai no desenho': async () => {
    const p = await abrir({ boneco3d: true });
    await p.waitForFunction(() => Boneco3D.estado() == 'pronto', null, { timeout: 60000 });
    const r = await p.evaluate(() => {
      const el = $('heroFig');
      const real = B3D.Esqueleto.prototype.matrizes;
      B3D.Esqueleto.prototype.matrizes = function (m) {
        real.call(this, m);
        m[0] = NaN;
      };
      pintaFig(el);
      const caiu = !el.parentNode.querySelector('canvas.boneco3d') && el.innerHTML.length > 0;
      B3D.Esqueleto.prototype.matrizes = real;
      pintaFig(el);
      return { caiu, voltou: !!el.parentNode.querySelector('canvas.boneco3d') };
    });
    A.deepEqual(r, { caiu: true, voltou: true });
    await p.context().close();
  },
  'desligar e religar o 3D monta de novo sem erros': async () => {
    const p = await abrir({ boneco3d: true });
    await p.waitForFunction(() => Boneco3D.estado() == 'pronto', null, { timeout: 60000 });
    await p.evaluate(() => Boneco3D.usar(false));
    await p.evaluate(() => Boneco3D.usar(true));
    await p.waitForFunction(() => Boneco3D.estado() == 'pronto', null, { timeout: 60000 });
    A.deepEqual(p.erros, []);
    await p.context().close();
  },
});
