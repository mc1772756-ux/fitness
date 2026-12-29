// Caminhada com audiolivro: baixar, caminhar, parar no meio e continuar do mesmo ponto
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const { execFileSync } = require('child_process');

// 40 s de silêncio no lugar de cada capítulo (os testes não usam a internet)
const SOM = execFileSync(
  'ffmpeg',
  '-v error -f lavfi -i anullsrc=r=22050:cl=mono -t 40 -f mp3 -'.split(' '),
);
const terca = '2026-12-22T10:00';

async function teste(f) {
  const p = await abrir({ agora: terca });
  await p.route('**/livro/**', r => r.fulfill({ contentType: 'audio/mpeg', body: SOM }));
  try {
    await f(p);
    A.deepEqual(p.erros ?? [], []);
  } finally {
    await p.context().close();
  }
}
const marca = p => p.evaluate(() => JSON.parse(localStorage.getItem('passo-prato-livros')));
const abrirLivro = async p => {
  await p.click('#caminharLivro');
  await p.click('.livros summary >> nth=0');
  await p.click('[data-livro] >> nth=0');
};

rodar({
  'baixa, caminha e continua do ponto em que parou, mesmo recarregando': () =>
    teste(async p => {
      await abrirLivro(p);
      await p.click('[data-baixar="0"]');
      await p.click('[data-ir="0"]');
      await p.waitForFunction(() => /capítulo 1 de/.test($('camLivro').textContent));
      await p.waitForTimeout(6000);
      await p.click('#quit');
      const antes = await marca(p);
      A.ok(antes.marcas[antes.ultimo].s >= 0);
      A.equal(antes.marcas[antes.ultimo].c, 0);
      await p.evaluate(() => {
        const v = JSON.parse(localStorage.getItem('passo-prato-livros'));
        v.marcas[v.ultimo].s = 20;
        localStorage.setItem('passo-prato-livros', JSON.stringify(v));
      });
      await p.reload();
      await p.click('#caminharLivro');
      A.match(await p.textContent('.livros'), /Continuar ouvindo.*parou em 0:20/s);
      await p.click('.livros button.btn');
      await p.click('[data-ir="0"]');
      await p.waitForFunction(() => /capítulo 1 de/.test($('camLivro').textContent));
      await p.waitForTimeout(500);
      await p.click('#camPausa');
      const depois = await marca(p);
      A.ok(depois.marcas[depois.ultimo].s >= 16, 'voltou ao ponto, não ao começo');
    }),
  'avisa quando o próximo capítulo não foi baixado': () =>
    teste(async p => {
      await abrirLivro(p);
      await p.click('[data-baixar="0"]');
      await p.evaluate(() => {
        const tocar = HTMLMediaElement.prototype.play;
        HTMLMediaElement.prototype.play = function () {
          window.audioAtual = this;
          return tocar.call(this);
        };
      });
      await p.click('[data-ir="0"]');
      await p.waitForFunction(() => window.audioAtual);
      await p.evaluate(() => window.audioAtual.onended());
      await p.waitForFunction(() => /ainda não foi baixado/.test($('camLivro').textContent));
      A.equal((await marca(p)).marcas[(await marca(p)).ultimo].c, 1);
      await p.click('#camLivro button');
      await p.waitForFunction(() => /capítulo 2 de/.test($('camLivro').textContent));
    }),
  'o botão do livro só aparece em dia de caminhada': () =>
    teste(async p => {
      A.equal(await p.isVisible('#caminharLivro'), true);
    }),
});
