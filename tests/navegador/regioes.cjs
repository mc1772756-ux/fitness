// QA dos cardápios regionais. Uso: node tests/navegador/regioes.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const com = async (prof, fn) => {
  const p = await abrir({ aba: 'dieta', prof });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const semana = p =>
  p.evaluate(() => {
    const { dias, planos, total } = semana();
    const prot = dias.map((d, n) => {
      const pratos = d.reduce((a, o, i) => a + (o ? o.x[2] * planos[n].f[i] : 0), 0);
      return planos[n].extras.reduce((a, o) => a + o.x[2], pratos);
    });
    return {
      total,
      meta: goals().p,
      prot,
      regioes: [
        ...new Set(
          dias
            .flat()
            .map(o => o?.x[7])
            .filter(Boolean),
        ),
      ],
      ing: dias.flat().flatMap(o => (o ? o.f : [])),
      vazias: dias.flat().filter(o => !o).length,
    };
  });
const T = {
  'sem região não entra prato regional': () =>
    com({}, async p => {
      A.deepEqual((await semana(p)).regioes, []);
    }),
};
for (const r of ['n', 'ne', 'co', 'se', 's']) {
  T[`região ${r}: só pratos dela, semana completa`] = () =>
    com({ regiao: r }, async p => {
      const s = await semana(p);
      A.deepEqual(s.regioes, [r]);
      A.equal(s.vazias, 0);
      A.match(await p.textContent('#menuSub'), /DIEESE/);
    });
  T[`região ${r}: ovo e peixe vetados não aparecem`] = () =>
    com({ regiao: r, evitar: 'ovo, peixe' }, async p => {
      const s = await semana(p);
      A.ok(
        !s.ing.some(k => ['ovo', 'ovof', 'peixe', 'pintado', 'atum', 'sardinha'].includes(k)),
        s.ing.join(),
      );
    });
}
for (const [nome, prof] of [
  ['com doença', { doe: ['dm2', 'has'] }],
  ['com 65 anos', { idade: '65' }],
]) {
  T[`proteína ${nome} fica perto da meta`] = () =>
    com({ regiao: 'ne', ...prof }, async p => {
      const s = await semana(p);
      A.ok(
        s.prot.every(x => x <= s.meta * 1.2),
        s.prot.join() + ' meta ' + s.meta,
      );
    });
}
T['"não como fruta" tira também as frutas regionais'] = () =>
  com({ regiao: 'n', evitar: 'fruta' }, async p => {
    const s = await semana(p);
    A.ok(
      !s.ing.some(k => ['goiaba', 'caju', 'cupuacu', 'acai', 'banana', 'mamao'].includes(k)),
      s.ing.join(),
    );
  });
T['escolher região no Perfil fica salvo'] = () =>
  com({}, async p => {
    await p.ir('perfil');
    await p.evaluate(() => document.querySelectorAll('#f details').forEach(d => (d.open = true)));
    await p.evaluate(() => {
      const r = document.getElementById('regiao-s');
      r.click();
    });
    await p.click('#f button[type=submit]');
    A.equal((await p.dados()).prof.regiao, 's');
  });
rodar(T);
