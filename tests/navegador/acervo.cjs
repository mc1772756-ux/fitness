// Valida as músicas cadastradas em public/musicas/
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
rodar({
  'músicas cadastradas seguem o formato': async () => {
    const p = await abrir();
    const { acervo, ids } = await p.evaluate(() => ({
      acervo: Banda.ACERVO,
      ids: Object.keys(EX),
    }));
    const num = (x, a, b) => typeof x === 'number' && x >= a && x <= b;
    const todas = Object.entries(acervo).flatMap(([id, l]) => l.map(m => [id, m]));
    const nomes = todas.map(([, m]) => m.nome);
    A.equal(new Set(nomes).size, nomes.length, 'nomes de música repetidos');
    for (const [id, m] of todas) {
      A.ok(ids.includes(id), id + ': exercício não existe');
      A.ok(m.nome && m.frase && m.frase.length <= 60, id + ': nome/frase');
      A.ok(num(m.tom, 38, 45), id + ': tom');
      for (const k of ['a', 'b']) {
        A.ok(m[k].length >= 1 && m[k].length <= 4, id + ': ' + k);
        for (const c of m[k])
          for (const [q, s, d] of c)
            A.ok(
              num(q, 0, 3.99) && num(s, -5, 12) && num(d, 0.1, 4),
              `${id}: riff ${k} ${[q, s, d]}`,
            );
      }
      A.ok(m.refrao.length >= 1 && m.refrao.every(x => num(x, -7, 12)), id + ': refrão');
      for (const c of m.solo)
        for (const [q, s, d] of c)
          A.ok(num(q, 0, 3.99) && num(s, 0, 17) && num(d, 0.1, 4), `${id}: solo ${[q, s, d]}`);
      for (const k of ['a', 'refrao']) {
        const b = m.bateria[k];
        A.ok(
          b.bu.every(x => num(x, 0, 3.99)) &&
            b.cx.every(x => num(x, 0, 3.99)) &&
            [42, 46, 51].includes(b.chimbal),
          id + ': bateria ' + k,
        );
      }
    }
    console.log(todas.length + ' músicas; faltam: ' + ids.filter(i => !acervo[i]).join(', '));
    A.deepEqual(p.erros, []);
  },
  'rock anos 80: os dez estilos tocam, sem estourar': async () => {
    const p = await abrir();
    const r = await p.evaluate(async () => {
      const sr = 22050;
      const saidas = [];
      for (const arranjo of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) {
        const id = Object.keys(Banda.ACERVO).find(k =>
          Banda.ACERVO[k].some(m => m.genero === 'anos80' && m.arranjo === arranjo),
        );
        const versao = Banda.lista(id).findIndex(m => m.genero === 'anos80');
        const c = new OfflineAudioContext(2, sr * 25, sr);
        await Banda.carregar(c);
        /* dois trechos: estrofe com refrão e o último compasso com virada */
        let t = 0;
        for (let n = 0; n < 16; n++)
          t += Banda.compasso(c, c.destination, t, { id, versao, dia: '2026-12-23', n, bpm: 160 });
        const d = (await c.startRendering()).getChannelData(0);
        let pico = 0;
        let soma = 0;
        for (const x of d) {
          pico = Math.max(pico, Math.abs(x));
          soma += x * x;
        }
        saidas.push({ arranjo, pico, medio: Math.sqrt(soma / d.length) });
      }
      const total = Object.values(Banda.ACERVO)
        .flat()
        .filter(m => m.genero === 'anos80').length;
      return { saidas, total, exercicios: Object.keys(Banda.ACERVO).length };
    });
    console.log(r);
    A.equal(r.total, r.exercicios, 'falta música anos 80 em algum exercício');
    for (const x of r.saidas) {
      A.ok(x.medio > 0.02, `arranjo ${x.arranjo} quase mudo`);
      A.ok(x.pico < 2.5, `arranjo ${x.arranjo} alto demais`);
    }
    A.deepEqual(p.erros, []);
  },
});
