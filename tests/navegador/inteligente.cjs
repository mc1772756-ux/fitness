// Treino inteligente: divisão para hipertrofia, apoio com IMC alto e variação por ciclo.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const ACAD = ['halteres', 'banco', 'legpress', 'extensora', 'flexora', 'puxada', 'remadacabo'];
const perfil = mais => ({ local: 'academia', eqacad: ACAD, ...mais });
const treino = (p, v, d) => p.evaluate(([v, d]) => session(v, d), [v, d]);
const antigo = date => ({ type: 'treino', kind: 'forca', date, ids: ['cadeira'] });

rodar({
  'ganhar músculo em 3 dias acrescenta braços e ombros': async () => {
    const p = await abrir({ prof: perfil({ obj: 'musculo' }) });
    const a = await treino(p, 'A', 1);
    A.ok(a.includes('rosca') && a.includes('elevacaolateral'), a.join());
  },

  'ganhar músculo em 5 dias alterna superior e inferior': async () => {
    const p = await abrir({ prof: perfil({ obj: 'musculo', dias: [1, 2, 4, 5, 6] }) });
    const a = await treino(p, 'A', 1),
      b = await treino(p, 'B', 2);
    A.ok(a.includes('supino') && !a.includes('legpress'), a.join());
    A.ok(b.includes('legpress') && !b.includes('supino'), b.join());
  },

  'iniciante não muda para hipertrofia': async () => {
    const p = await abrir({ prof: perfil({ obj: 'musculo', nivel: 'ini' }) });
    A.ok(!(await treino(p, 'A', 1)).includes('rosca'));
  },

  'IMC 32 troca passada por apoio e não tem salto': async () => {
    const p = await abrir({ prof: perfil({ peso: 98, local: 'casa' }) });
    const ids = [...(await treino(p, 'A', 1)), ...(await treino(p, 'B', 3))];
    A.ok(!ids.includes('afundo') && !ids.includes('prancha'), ids.join());
  },

  'depois de um ciclo o treino varia, só com exercício permitido': async () => {
    const docs = { 'treino-2026-11-02': antigo('2026-11-02') };
    const novo = await abrir({ prof: perfil({ obj: 'saude' }) });
    const velho = await abrir({ prof: perfil({ obj: 'saude' }), docs });
    const x = await treino(novo, 'A', 1),
      y = await treino(velho, 'A', 1);
    A.notDeepStrictEqual(x, y);
    const ok = await velho.evaluate(ids => ids.every(id => EX[id] && podeEx(id)), y);
    A.ok(ok, y.join());
  },

  'joelho, ombro e pressão continuam valendo depois de meses': async () => {
    const docs = { 'treino-2026-06-01': antigo('2026-06-01') };
    for (const d of [1, 3, 5]) {
      const prof = perfil({ obj: 'musculo', lim: ['joelho', 'ombro'], doe: ['has'] });
      const p = await abrir({ prof, docs });
      const ids = await treino(p, d == 3 ? 'B' : 'A', d);
      const ruins = await p.evaluate(l => l.filter(id => !podeEx(id)), ids);
      A.deepStrictEqual(ruins, []);
    }
  },
});
