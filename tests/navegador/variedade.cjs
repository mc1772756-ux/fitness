// A música muda: estilos misturados, outra a cada dia de treino e caminhada na faixa seguinte
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

rodar({
  'cada dia de treino toca outra música, de estilos misturados': async () => {
    const p = await abrir();
    const r = await p.evaluate(() => {
      const dias = ['2026-12-28', '2026-12-30', '2027-01-01', '2027-01-04', '2027-01-06'];
      return dias.map(d => {
        const m = Banda.faixaDe('agachamento', d);
        return [m.nome, m.genero ?? 'rock'];
      });
    });
    A.equal(new Set(r.map(x => x[0])).size, 5, 'repetiu: ' + r);
    A.ok(new Set(r.map(x => x[1])).size > 1, 'um estilo só');
    A.deepEqual(p.erros, []);
    await p.context().close();
  },
  'a mesma música durante o dia inteiro': async () => {
    const p = await abrir();
    const n = await p.evaluate(
      () =>
        new Set([1, 2, 3].map(() => Banda.faixaDe('agachamento', '2026-12-28').nome)).size,
    );
    A.equal(n, 1);
    await p.context().close();
  },
  'ver outro dia e voltar não troca a música': async () => {
    const p = await abrir();
    const [antes, depois] = await p.evaluate(() => {
      const hoje = () => Banda.faixaDe('agachamento', '2026-12-28').nome;
      const a = hoje();
      Banda.faixaDe('agachamento', '2026-12-30');
      return [a, hoje()];
    });
    A.equal(depois, antes);
    await p.context().close();
  },
  'a caminhada seguinte começa na faixa seguinte': async () => {
    const p = await abrir();
    await p.waitForFunction(() => Gravadas.tem('caminhada'));
    const nomes = await p.evaluate(() =>
      [1, 2, 3].map(() => {
        Gravadas.tocar('caminhada', 600, () => {});
        const { nome } = Gravadas.tocando();
        Gravadas.parar();
        return nome;
      }),
    );
    A.deepEqual(nomes, ['Passeio', 'Maré Boa', 'Viola']);
    A.deepEqual(p.erros, []);
    await p.context().close();
  },
});
