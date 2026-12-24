// Valida as músicas cadastradas em public/musicas/
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
rodar({
  'músicas cadastradas seguem o formato': async () => {
    const p = await abrir();
    const { acervo, ids } = await p.evaluate(() => ({
      acervo: Banda.ACERVO,
      ids: [...document.scripts]
        .map(s => s.textContent)
        .join('')
        .match(/^([a-z0-9]+):\{n:'/gm)
        .map(x => x.split(':')[0]),
    }));
    // exercícios que estão chegando pelo branch claude/project-thread-o5j6o5
    ids.push(
      ...(
        'agachaparede degrau agachaafastado pelvica coice flexajoelho extensaojoelho marchasentada bicicleta ' +
        'flexaoinclinada supinochao mergulho rosca triceps elevacaofrontal superman remadaunilateral pullover ' +
        'bomdia anjoparede pranchaalta escalador abdominal abdominalinverso'
      ).split(' '),
    );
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
});
