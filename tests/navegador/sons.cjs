// Sons dos botões e dos momentos importantes (sem estalo) e fim suave das faixas de caminhada
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

/* gera cada som fora do aparelho e mede o pico e o maior salto entre amostras */
const medir = p =>
  p.evaluate(async () => {
    const out = {};
    const Real = window.AudioContext;
    for (const nome of ['toque', 'marca', 'desmarca', 'serie', 'recorde', 'fim']) {
      const c = new OfflineAudioContext(1, 44100 * 2, 44100);
      c.resume = async () => {};
      AC = c;
      som(nome);
      const d = (await c.startRendering()).getChannelData(0);
      let pico = 0;
      let salto = 0;
      for (let i = 1; i < d.length; i++) {
        pico = Math.max(pico, Math.abs(d[i]));
        salto = Math.max(salto, Math.abs(d[i] - d[i - 1]));
      }
      out[nome] = { pico, salto };
    }
    AC = null;
    return out;
  });

rodar({
  'botão soa baixo e momento importante soa mais': async () => {
    const p = await abrir();
    const s = await medir(p);
    for (const [nome, m] of Object.entries(s)) {
      A.ok(m.pico > 0.01 && m.pico < 0.9, nome + ' pico ' + m.pico);
      A.ok(m.salto < 0.2, nome + ' salto ' + m.salto);
    }
    for (const nome of ['serie', 'recorde', 'fim']) A.ok(s[nome].pico > s.toque.pico * 2, nome);
    A.deepEqual(p.erros, []);
  },
  'trocar de aba toca um som e botão toca outro': async () => {
    const p = await abrir();
    await p.evaluate(() => {
      window.tocados = [];
      const antes = som;
      som = n => {
        tocados.push(n);
        antes(n);
      };
    });
    await p.click('nav a[href="#dieta"]');
    await p.click('nav a[href="#exercicio"]');
    await p.click('#sonoAviso [data-como="bem"]');
    A.deepEqual(await p.evaluate(() => tocados), ['aba', 'aba', 'toque']);
  },
});
