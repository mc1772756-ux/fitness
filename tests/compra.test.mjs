// Compra da semana: ingredientes fixos por 7 dias e cardápio refeito todo dia só com eles.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const DIA = 864e5;
const T0 = Date.parse('2026-01-05T12:00:00');
const abrir = (perfil = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const base = { ...app.DEF, sexo: 'f', idade: '40', peso: '70', altura: '165' };
  app.dia = n => app.relogio(T0 + n * DIA);
  app.perfil = p => app.estado({ ...base, ...perfil, ...p }, {});
  app.dia(0);
  app.perfil();
  return app;
};
const nomes = s => Array.from(s.dias, d => Array.from(d, o => o?.x[0] || ''));
const fora = (app, s, itens) => {
  const usados = s.dias.flatMap((d, n) => [...d, ...s.planos[n].extras]).filter(Boolean);
  return Array.from(usados.flatMap(o => Object.keys(app.Compra.usa(o.x)))).filter(
    k => k !== 'azeite' && !itens[k],
  );
};
const PERFIS = [
  {},
  { gasto: 'eco', obj: 'emagrecer' },
  { sexo: 'm', peso: '90', altura: '180', obj: 'musculo' },
  { doe: ['dm2', 'has'] },
  { dieta: ['e'] },
  { regiao: 'ne' },
];

for (const perfil of PERFIS)
  test(`a semana inteira sai da mesma compra: ${JSON.stringify(perfil)}`, () => {
    const app = abrir(perfil);
    const s0 = app.virarSemana();
    const itens = { ...s0.r.itens };
    for (let n = 1; n < 7; n++) {
      app.dia(n);
      const s = app.virarSemana();
      assert.equal(s.dias.length, 7 - n);
      assert.deepEqual({ ...s.r.itens }, itens, 'a compra não muda');
      assert.deepEqual(fora(app, s, itens), [], `dia ${n}: usa o que não foi comprado`);
      assert.deepEqual(nomes(s)[0], nomes(s0)[n], `dia ${n}: segue o previsto`);
    }
  });

test('no primeiro dia a lista acompanha as trocas; copiar fixa', () => {
  const app = abrir();
  app.virarSemana();
  app.trocar(1);
  const s = app.virarSemana();
  assert.equal(s.r.firme, undefined);
  const antes = nomes(s)[0];
  app.Compra.fixar();
  assert.deepEqual(nomes(app.virarSemana())[0], antes);
  assert.equal(app.Compra.ativa().firme, true);
});

test('a troca de um prato só oferece o que dá com a compra e continua depois', () => {
  const app = abrir();
  app.virarSemana();
  app.dia(2);
  const itens = app.virarSemana().r.itens;
  for (let n = 0; n < 6; n++) {
    app.trocar(1);
    const s = app.virarSemana();
    /* fora da compra, só com o aviso do que falta comprar */
    for (const o of s.dias.flat().filter(Boolean)) {
      const faltam = Object.keys(app.Compra.usa(o.x)).filter(k => !(k in itens) && k != 'azeite');
      const semAviso = faltam.filter(k => !Array.from(o.falta || []).includes(k));
      assert.deepEqual(semAviso, [], o.x[0]);
    }
  }
  const hoje = nomes(app.virarSemana())[0];
  /* reabrir o app perde a memória, não a troca */
  app.Compra.escolha = null;
  assert.deepEqual(nomes(app.virarSemana())[0], hoje);
});

test('a porção acompanha a meta do dia sem mudar a compra', () => {
  const app = abrir({ meta: 'eu', mkcal: '2100', mprot: '90' });
  app.virarSemana();
  app.dia(1);
  const itens = { ...app.virarSemana().r.itens };
  const total = s => {
    const { f, extras } = s.planos[0];
    return (
      s.dias[0].reduce((t, o, i) => t + (o ? o.x[1] * f[i] : 0), 0) +
      extras.reduce((t, o) => t + o.x[1], 0)
    );
  };
  app.perfil({ mkcal: '1300', mprot: '70' });
  const menos = app.virarSemana();
  assert.ok(total(menos) <= 1300 * 1.12, `ficou em ${total(menos)}`);
  assert.deepEqual({ ...menos.r.itens }, itens);
});

test('restrição nova no meio da semana tira o alimento, mesmo comprado', () => {
  const app = abrir();
  const s0 = app.virarSemana();
  assert.ok(s0.r.itens.ovo, 'o teste precisa de ovo na compra');
  app.dia(2);
  app.perfil({ evitar: 'ovo' });
  const s = app.virarSemana();
  const usa = s.dias.flatMap((d, n) => [...d, ...s.planos[n].extras]).filter(Boolean);
  assert.ok(!usa.some(o => o.f.some(k => /^ovof?$/.test(k))));
  assert.ok(
    s.dias.every(d => d.every(Boolean)),
    'refeição sem prato',
  );
  assert.ok(app.CompraTela.sairam(s.r).includes('ovo'));
});

test('restrição nova tira o alimento da lista e deixa o resto igual', () => {
  const casos = [
    [{ evitar: 'ovo' }, /^Ovos/],
    [{ evitar: 'espinafre, legumes' }, /^(Espinafre|Legumes)/],
    [{ evitar: 'azeite' }, /^Azeite/],
    [{ dieta: ['v'] }, /frango|carne|peixe|atum|sardinha|porco/i],
    [{ dieta: ['g'] }, /pão|macarrão|aveia/i],
    [{ doe: ['gest'] }, /^(Atum|Queijo)/],
  ];
  for (const [mudou, ruim] of casos) {
    const app = abrir();
    app.virarSemana();
    app.dia(2);
    const linhas = r => Array.from(app.CompraTela.lista(r), l => Array.from(l).join(': '));
    const antes = linhas(app.virarSemana().r);
    assert.ok(
      antes.some(l => ruim.test(l)),
      `o teste precisa de ${ruim} na compra: ${antes}`,
    );
    app.perfil(mudou);
    const depois = linhas(app.virarSemana().r);
    assert.ok(!depois.some(l => ruim.test(l)), `${ruim}: ${depois}`);
    assert.ok(
      depois.every(l => antes.includes(l)),
      'só tira, sem trocar nem somar',
    );
    assert.ok(depois.length > 5, 'a lista ficou vazia');
  }
});

test('próxima compra já copiada também perde o que uma restrição nova proíbe', () => {
  const app = abrir();
  app.virarSemana();
  app.dia(5);
  const { r } = app.virarSemana();
  app.Compra.gravar({ ...r, prox: { ...r.prox, copiada: true } });
  app.perfil({ evitar: 'ovo' });
  const nova = app.virarSemana().r;
  assert.ok(nova.prox.itens.ovo, 'o teste precisa de ovo na compra copiada');
  assert.ok(!app.CompraTela.lista(nova.prox).some(([n]) => n === 'Ovos'));
  assert.doesNotMatch(app.CompraTela.bloco(nova), /Ovos/);
});

test('nos dois últimos dias sai a próxima compra, com poucos alimentos novos', () => {
  for (const perfil of PERFIS) {
    const app = abrir(perfil);
    app.virarSemana();
    app.dia(4);
    assert.equal(app.virarSemana().r.prox, null);
    app.dia(5);
    const { prox } = app.virarSemana().r;
    assert.equal(prox.de, '2026-01-12');
    assert.ok(prox.mudou.novos.length <= 3, `novos: ${prox.mudou.novos.map(x => x[0])}`);
    app.dia(6);
    assert.deepEqual({ ...app.virarSemana().r.prox.itens }, { ...prox.itens });
    app.dia(7);
    const nova = app.virarSemana().r;
    assert.equal(nova.de, '2026-01-12');
    assert.deepEqual({ ...nova.itens }, { ...prox.itens }, 'a compra anunciada é a que vale');
  }
});

test('quem some por semanas volta com lista nova, a partir de hoje', () => {
  const app = abrir();
  const a = app.virarSemana().r;
  app.dia(30);
  assert.equal(app.virarSemana().r.de, '2026-02-04');
  /* a quantidade de alimento novo varia com o dia: vale a média de vários começos */
  const contas = [0, 3, 6, 9, 12, 15, 18, 21].map(n => {
    const outro = abrir();
    outro.dia(n);
    const antes = outro.virarSemana().r.itens;
    outro.dia(n + 30);
    return Object.keys(outro.virarSemana().r.itens).filter(k => !antes[k]).length;
  });
  const media = contas.reduce((s, n) => s + n, 0) / contas.length;
  assert.ok(
    Object.keys(a.itens).length && media <= 6 && Math.max(...contas) <= 10,
    `novos: ${contas}`,
  );
});

test('refazer a lista vale a partir de hoje', () => {
  const app = abrir();
  app.virarSemana();
  app.dia(3);
  app.virarSemana();
  app.Compra.refazer();
  const r = app.virarSemana().r;
  assert.equal(r.de, '2026-01-08');
  assert.equal(r.ate, '2026-01-14');
});

test('dado guardado estragado não quebra o cardápio', () => {
  const app = abrir();
  for (const texto of ['{', '[]', '{"v":1}', '{"v":2,"itens":{}}']) {
    app.guardar('passo-prato-compra', texto);
    assert.equal(app.virarSemana().dias.length, 7);
  }
});

test('trocar um prato por outro da semana inverte os dias e não deixa faltar comida', () => {
  const app = abrir();
  app.virarSemana();
  app.dia(1);
  const plano = nomes(app.virarSemana()).map(d => d[1]);
  app.trocar(1);
  const s = app.virarSemana(),
    novo = nomes(s).map(d => d[1]);
  assert.notEqual(novo[0], plano[0]);
  assert.ok(plano.includes(novo[0]), 'a primeira troca vem de outro dia da semana');
  assert.deepEqual([...novo].sort(), [...plano].sort(), 'os mesmos pratos, em outra ordem');
  assert.ok(!s.dias.flat().some(o => o?.falta?.length));
  app.dia(2);
  assert.deepEqual(
    nomes(app.virarSemana()).map(d => d[1]),
    novo.slice(1),
  );
});
