import test from 'node:test';
import assert from 'node:assert/strict';

for (const f of [
  'corrida',
  'forca',
  'posparto',
  'lesao',
  'barriga',
  'dez',
  'flexao',
  'postura',
  'escada',
  'regras',
  'relogio',
]) {
  await import(`../gerado/objetivos/${f}.js`);
}
const R = globalThis.ObjRegras;
const P = globalThis.ObjPlanos;
const perfil = (x = {}, care = {}) => ({
  idade: '30',
  sexo: 'f',
  lim: [],
  ...x,
  care: { block: false, d: {}, T: [], ...care },
});
const hoje = '2026-12-24';

test('há dez planos, cada um com fontes https e sinais de alerta', () => {
  assert.deepEqual(
    P.map(p => p.id),
    [
      'corrida',
      'barra',
      'futebol',
      'posparto',
      'lesao',
      'barriga',
      'dez',
      'flexao',
      'postura',
      'escada',
    ],
  );
  for (const p of P) {
    assert.ok(p.sinais.length && p.sessoes.length, p.id);
    assert.ok(
      p.fontes.every(([n, u]) => n && u.startsWith('https://')),
      p.id,
    );
    assert.ok(
      p.sessoes.every(s => s.titulo && s.itens.every(Boolean)),
      p.id,
    );
  }
});

test('pós-parto é recusado no perfil masculino', () => {
  assert.ok(R.impede(R.achar('posparto'), perfil({ sexo: 'm' })));
  assert.equal(R.impede(R.achar('posparto'), perfil({ sexo: 'f' })), '');
});

test('pós-parto é recusado sem sexo informado ou com perfil sem resposta', () => {
  const p = R.achar('posparto');
  assert.ok(R.impede(p, perfil({ sexo: '' })));
  assert.ok(R.impede(p, perfil({ pend: true })));
});

test('5 km: 36 sessões; as 27 primeiras têm a duração do NHS', () => {
  const p = R.achar('corrida');
  const min = p.sessoes.map(s => s.blocos.reduce((t, b) => t + b[1], 0) / 60);
  assert.equal(min.length, 36);
  assert.deepEqual(
    [0, 3, 6, 9, 12, 13, 14, 15, 16, 17, 18, 21, 24].map(i => min[i]),
    [28.5, 29, 25, 31.5, 31, 31, 30, 34, 33, 35, 35, 38, 40],
  );
});

test('pós-parto e lesão exigem liberação e resposta sobre sintomas', () => {
  for (const id of ['posparto', 'lesao']) {
    const p = R.achar(id);
    const base = { parto: '2026-11-01', regiao: 'joelho' };
    assert.ok(R.iniciar(p, perfil(), { ...base, antes: 'nao' }, hoje).erro);
    assert.ok(R.iniciar(p, perfil(), { ...base, lib: 'on' }, hoje).erro);
    assert.ok(R.iniciar(p, perfil(), { ...base, lib: 'on', antes: 'sim' }, hoje).erro);
    assert.ok(R.iniciar(p, perfil(), { ...base, lib: 'on', antes: 'nao' }, hoje).estado);
  }
});

test('data do parto no futuro, vazia ou antiga demais é recusada', () => {
  const p = R.achar('posparto');
  for (const parto of ['', '2027-01-01', '2020-01-01', 'abc', '2026-12-20']) {
    assert.ok(R.iniciar(p, perfil(), { lib: 'on', antes: 'nao', parto }, hoje).erro, parto);
  }
});

test('perfil bloqueado, gravidez e idade impedem o plano', () => {
  const c = R.achar('corrida');
  assert.ok(R.impede(c, perfil({}, { block: true })));
  assert.ok(R.impede(c, perfil({}, { d: { gest: 1 } })));
  assert.ok(R.impede(c, perfil({ idade: '10' })));
  assert.equal(R.impede(c, perfil()), '');
  assert.equal(R.impede(R.achar('posparto'), perfil({}, { d: { gest: 1 } })), '');
});

test('limitação no perfil pede liberação nos planos que usam a região', () => {
  assert.ok(R.iniciar(R.achar('corrida'), perfil({ lim: ['joelho'] }), {}, hoje).erro);
  assert.ok(R.iniciar(R.achar('corrida'), perfil({ lim: ['ombro'] }), {}, hoje).estado);
  assert.ok(R.iniciar(R.achar('barra'), perfil({ lim: ['ombro'] }), {}, hoje).erro);
});

test('avança, repete com dor, para no alerta e volta com liberação', () => {
  const p = R.achar('corrida');
  let e = { passo: 5 };
  assert.equal(R.registrar(p, e, 'ok', hoje).passo, 6);
  assert.equal(R.registrar(p, e, 'dor', hoje).passo, 4);
  e = R.registrar(p, e, 'alerta', hoje);
  assert.equal(e.pausa, true);
  assert.equal(R.retomar(e, false).pausa, true);
  assert.deepEqual([R.retomar(e, true).pausa, R.retomar(e, true).passo], [false, 2]);
});

test('descanso entre sessões e fim do plano', () => {
  const p = R.achar('corrida');
  assert.equal(R.atual(p, { passo: 1, ult: hoje }, hoje).falta, 2);
  assert.equal(R.atual(p, { passo: 1, ult: '2026-12-23' }, hoje).falta, 1);
  assert.equal(R.atual(p, { passo: 1, ult: '2026-12-22' }, hoje).falta, 0);
  assert.ok(R.atual(p, { passo: 36 }, hoje).fim);
});

test('pós-parto não passa de fase antes das semanas', () => {
  const p = R.achar('posparto');
  const e = { passo: 6, parto: '2026-12-01' };
  const a = R.atual(p, e, hoje);
  assert.equal(a.indice, 5);
  assert.equal(a.trava, 3);
  assert.equal(R.registrar(p, e, 'ok', hoje).passo, 6);
  assert.equal(R.atual(p, e, '2027-01-15').confirmar, true);
  assert.equal(R.atual(p, { ...e, cicatrizado: true }, '2027-01-15').indice, 6);
});

test('lesão usa os exercícios do local escolhido', () => {
  const p = R.achar('lesao');
  assert.match(R.sessoes(p, { regiao: 'ombro' })[0].itens[0], /braço/);
  assert.match(R.sessoes(p, { regiao: 'x' })[0].itens[0], /coxa/);
});

test('cronômetro acha o trecho certo', () => {
  const b = [
    ['Corra', 60],
    ['Caminhe', 90],
  ];
  const { posicao, tempo } = globalThis.ObjRelogio;
  assert.deepEqual(posicao(b, 0), { i: 0, resta: 60 });
  assert.deepEqual(posicao(b, 60), { i: 1, resta: 90 });
  assert.equal(posicao(b, 150).i, 2);
  assert.equal(tempo(90), '1:30');
});

test('depois de um alerta, qualquer plano novo exige liberação', () => {
  const c = R.achar('corrida');
  assert.ok(R.iniciar(c, perfil(), {}, hoje, true).erro);
  assert.ok(R.iniciar(c, perfil(), { lib: 'on' }, hoje, true).estado);
});

test('programas de 12 semanas: 36 sessões e um teste no fim de cada fase', () => {
  const onde = id => R.achar(id).sessoes.flatMap((s, i) => (s.testes ? [i] : []));
  for (const id of ['corrida', 'barra', 'barriga']) {
    const p = R.achar(id);
    assert.equal(p.sessoes.length, 36, id);
    assert.match(p.sessoes[0].titulo, /^Semana 1 de 12/);
    assert.match(p.sessoes[35].titulo, /^Semana 12 de 12/);
  }
  assert.deepEqual(onde('corrida'), [11, 23, 35]);
  assert.deepEqual(onde('barra'), [5, 11, 17, 23, 29, 35]);
  assert.deepEqual(onde('barriga'), [0, 11, 23, 35]);
  for (const id of ['dez', 'flexao', 'postura', 'escada']) {
    const s = R.achar(id).sessoes;
    assert.equal(s.length, 36, id);
    assert.match(s[0].titulo, /^Semana 1 de 12/);
    assert.match(s[35].titulo, /^Semana 12 de 12/);
  }
  assert.deepEqual(onde('dez'), [11, 23, 35]);
  assert.deepEqual(onde('flexao'), [5, 11, 17, 23, 29, 35]);
  assert.deepEqual(onde('postura'), [0, 11, 23, 35]);
  assert.deepEqual(onde('escada'), [0, 11, 23, 35]);
});

test('teste: aceita vírgula, ignora vazio e recusa valor fora da faixa', () => {
  const s = R.achar('corrida').sessoes[35];
  const ok = R.anotar({ passo: 35 }, s, { t5k: '38,5', km: '' }, hoje);
  assert.deepEqual(
    ok.estado.testes.map(t => [t.id, t.v]),
    [['t5k', 38.5]],
  );
  assert.ok(R.anotar({ passo: 35 }, s, { t5k: '5' }, hoje).erro);
  assert.ok(R.anotar({ passo: 35 }, s, { km: 'abc' }, hoje).erro);
});

test('barriga: recusa menor, abaixo do peso, transtorno alimentar e perfil vazio', () => {
  const p = R.achar('barriga');
  const corpo = { peso: '80', altura: '175' };
  assert.equal(R.impede(p, perfil(corpo)), '');
  assert.ok(R.impede(p, perfil({ ...corpo, idade: '17' })));
  assert.ok(R.impede(p, perfil({ peso: '50', altura: '175' })));
  assert.ok(R.impede(p, perfil(corpo, { d: { ta: 1 } })));
  assert.ok(R.impede(p, perfil({ ...corpo, pend: true })));
});

test('barriga pede liberação para quem tem risco no exercício', () => {
  const p = R.achar('barriga');
  const risco = perfil({ peso: '80', altura: '175' }, { d: { dm2: 1 } });
  assert.ok(R.iniciar(p, risco, {}, hoje).erro);
  assert.ok(R.iniciar(p, risco, { lib: 'on' }, hoje).estado);
});

test('doença que surge depois do começo pede liberação nos planos com impacto', () => {
  const sao = perfil();
  const doente = perfil({}, { d: { has: 1 } });
  for (const id of ['corrida', 'futebol', 'barriga', 'dez', 'escada']) {
    const plano = R.achar(id);
    assert.equal(R.faltaLiberar(plano, { passo: 3 }, sao), false, id);
    assert.equal(R.faltaLiberar(plano, { passo: 3 }, doente), true, id);
    assert.equal(R.faltaLiberar(plano, R.liberar({ passo: 3 }, doente), doente), false, id);
  }
  assert.equal(R.faltaLiberar(R.achar('barra'), { passo: 3 }, doente), false);
});

test('a liberação vale só para as condições que existiam quando foi dada', () => {
  const plano = R.achar('corrida');
  const e = R.liberar({ passo: 3 }, perfil({}, { d: { has: 1 } }));
  assert.equal(R.faltaLiberar(plano, e, perfil({}, { d: { has: 1, dm2: 1 } })), true);
  assert.equal(R.faltaLiberar(plano, e, perfil({}, { d: { has: 1 }, m: { betab: 1 } })), true);
});
