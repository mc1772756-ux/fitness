// Toques ao acaso em telas de celular, com perfis variados: procura erros de script e páginas que estouram a largura.
const { abrir, rodar } = require('./lib.cjs');
const assert = require('assert');
let s = Number(process.env.SEMENTE || 1);
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
  um = l => l[Math.floor(rnd() * l.length)];
const PERFIS = {
  padrao: {},
  casa_iniciante: { nivel: 'ini', sexo: 'f', dias: [2, 4] },
  vegano_restrito: { dieta: ['e', 'g'], evitar: 'aveia, banana, lentilha, amendoim' },
  diabetico: {
    doe: ['dm2', 'has'],
    rem: ['insulina', 'glp1'],
    gi: ['enjoo'],
    lib: 'sim',
    ok: ['1'],
  },
  gestante: { sexo: 'f', doe: ['gest'], lib: 'sim', ok: ['1'] },
  menor: { idade: '13', peso: '40', altura: '160', obj: 'emagrecer' },
  idoso: {
    idade: '88',
    peso: '50',
    altura: '150',
    lim: ['joelho', 'ombro', 'coluna'],
    nivel: 'adv',
    local: 'academia',
  },
  sem_numeros: { doe: ['ta'], nums: 'nao', ok: ['1'] },
  renal: { doe: ['renal'], ok: ['1'] },
  novo: null,
};
const T = {};
for (const [n, prof] of Object.entries(PERFIS))
  for (const largura of [320, 390])
    T[n + ' ' + largura] = async () => {
      const p = await abrir({ prof, largura, http: true });
      for (let i = 0; i < 25; i++) {
        if (i % 6 === 0) {
          await p.evaluate(
            a => (location.hash = a),
            um(['exercicio', 'dieta', 'agenda', 'perfil']),
          );
          await p.waitForTimeout(30);
        }
        const alvos = await p.$$(
          'button:visible, summary:visible, input[type=radio]+span:visible, input[type=checkbox]+span:visible',
        );
        if (!alvos.length) continue;
        const a = um(alvos);
        await a.click({ timeout: 150 }).catch(() => {});
        if (rnd() < 0.1) {
          const c = await p.$$(
            'input:visible:not([type=radio]):not([type=checkbox]):not([type=file]):not([type=time])',
          );
          if (c.length)
            await um(c)
              .fill(
                um(['', '0', '-5', 'abc', '99999', '1,5', '<img src=x onerror=alert(1)>', '130']),
              )
              .catch(() => {});
        }
        if (rnd() < 0.05) await p.clock.fastForward(um([1000, 60000, 36e5]));
      }
      for (const aba of ['exercicio', 'dieta', 'agenda', 'perfil']) {
        await p.evaluate(a => {
          document.querySelector('dialog[open]')?.close();
          location.hash = a;
        }, aba);
        await p.waitForTimeout(60);
        const sobra = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        assert(sobra <= 1, `aba ${aba} estoura ${sobra}px`);
      }
      assert.deepStrictEqual(p.erros, []);
      await p.context().close();
    };
rodar(T);
