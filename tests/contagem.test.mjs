// Testa a contagem pura (public/camera/contagem.js) com pontos sintéticos de um corpo filmado de lado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

new Function(readFileSync(new URL('../public/camera/contagem.js', import.meta.url), 'utf8'))();
const C = globalThis.Contagem;

// geometria: graus com y para baixo (como na imagem); r é o comprimento do segmento
const dir = (p, g, r) => ({
  x: p.x + r * Math.cos((g * Math.PI) / 180),
  y: p.y + r * Math.sin((g * Math.PI) / 180),
});
const R = 0.2;
const IDX = [
  { ombro: 11, cotovelo: 13, punho: 15, quadril: 23, joelho: 25, tornozelo: 27 },
  { ombro: 12, cotovelo: 14, punho: 16, quadril: 24, joelho: 26, tornozelo: 28 },
];
// 33 pontos; lados = [articulações do lado esquerdo, do direito]; vis = visibilidade de cada lado
function montar(lados, vis = [1, 1]) {
  const pts = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0 }));
  lados.forEach((j, k) => {
    for (const [nome, i] of Object.entries(IDX[k]))
      pts[i] = { x: j[nome].x, y: j[nome].y, visibility: vis[k] };
  });
  return pts;
}
const deslocar = (j, dx) =>
  Object.fromEntries(Object.entries(j).map(([k, p]) => [k, { x: p.x + dx, y: p.y }]));

// Agachamento, afundo, goblet e cadeira: joelho com ângulo a; tronco inclinado em graus
function joelho(a, tronco = 0) {
  const J = { x: 0.5, y: 0.6 },
    Q = dir(J, -90, R),
    ombro = dir(Q, -90 + tronco, R);
  return {
    ombro,
    cotovelo: ombro,
    punho: ombro,
    quadril: Q,
    joelho: J,
    tornozelo: dir(J, -90 + a, R),
  };
}
// Flexão, joelhos, parede, supino, remada e puxada: cotovelo com ângulo a; corpo deitado e reto
function cotovelo(a) {
  const S = { x: 0.2, y: 0.45 },
    E = { x: 0.2, y: 0.65 };
  return {
    ombro: S,
    cotovelo: E,
    punho: dir(E, -90 + a, R),
    quadril: { x: 0.5, y: 0.45 },
    joelho: { x: 0.8, y: 0.45 },
    tornozelo: { x: 0.8, y: 0.45 },
  };
}
// Ponte e terra: quadril com ângulo a
function quadril(a, id) {
  const Q = { x: 0.5, y: 0.5 },
    fo = id === 'terra' ? -90 : 180,
    J = dir(Q, fo + a, R);
  return {
    ombro: dir(Q, fo, 0.3),
    cotovelo: Q,
    punho: Q,
    quadril: Q,
    joelho: J,
    tornozelo: dir(J, fo + a + 180 + 170, R),
  };
}
// Prancha: ombro, quadril e tornozelo formam o ângulo a
function prancha(a) {
  const Q = { x: 0.5, y: 0.5 },
    O = dir(Q, 180, R),
    T = dir(Q, 180 - a, R);
  return { ombro: O, cotovelo: O, punho: O, quadril: Q, joelho: T, tornozelo: T };
}
// Desenvolvimento: cotovelo com ângulo a e punho sempre acima do cotovelo; tronco em pé
function desenvolvimento(a) {
  const E = { x: 0.5, y: 0.5 },
    P = dir(E, -10, R),
    O = dir(E, -10 - a, R),
    Q = dir(O, 90, 0.3);
  return {
    ombro: O,
    cotovelo: E,
    punho: P,
    quadril: Q,
    joelho: dir(Q, 90, 0.2),
    tornozelo: dir(Q, 90, 0.4),
  };
}

const FAMILIA = {
  joelho: ['agachamento', 'goblet', 'cadeira', 'afundo'],
  cotovelo: ['flexao', 'joelhos', 'parede', 'supino', 'remada', 'remadabaixa', 'puxada'],
  quadril: ['ponte', 'terra'],
  desenvolvimento: ['desenvolvimento'],
  prancha: ['prancha', 'pranchaj'],
};
function poseDe(id, a, extra = {}) {
  if (FAMILIA.joelho.includes(id)) return joelho(a, extra.tronco);
  if (FAMILIA.cotovelo.includes(id)) return cotovelo(a);
  if (FAMILIA.quadril.includes(id)) return quadril(a, id);
  if (FAMILIA.desenvolvimento.includes(id)) return desenvolvimento(a);
  if (FAMILIA.prancha.includes(id)) return prancha(a);
  throw new Error('sem pose para ' + id);
}
const todos = Object.keys(C.REGRAS);
const repetidos = todos.filter(id => !C.REGRAS[id].tempo);

// Sessão com um quadro a cada 100 ms. faz(a) devolve os 33 pontos para o ângulo a.
function sessao(id, faz = a => montar([poseDe(id, a), poseDe(id, a)])) {
  const c = C.criar(id);
  const s = { t: 0, n: 0, seg: 0, avisos: [], faz };
  s.quadro = pts => {
    const r = c.quadro(pts, s.t, 1);
    s.t += 100;
    s.n = r.n;
    s.seg = r.seg;
    s.avisos.push(r.aviso);
    return r;
  };
  s.angulos = lista => {
    for (const a of lista) s.quadro(s.faz(a));
    return s;
  };
  return s;
}
const rampa = (de, ate, passos) =>
  Array.from({ length: passos + 1 }, (_, i) => de + ((ate - de) * i) / passos);
const repetir = (vezes, a) => Array(vezes).fill(a);
// Repetição completa: parte de de, vai até um pouco além de ate e volta. Com a suavização, a pausa no fundo é de 4 quadros.
const repeticao = (de, ate) => {
  const alvo = ate + 0.1 * (ate - de);
  return [
    ...repetir(5, de),
    ...rampa(de, alvo, 10),
    ...repetir(4, alvo),
    ...rampa(alvo, de, 10),
    ...repetir(5, de),
  ];
};
const parcial = (de, ate) => {
  const meio = de + 0.7 * (ate - de);
  return [
    ...repetir(5, de),
    ...rampa(de, meio, 10),
    ...repetir(3, meio),
    ...rampa(meio, de, 10),
    ...repetir(5, de),
  ];
};
const tremor = (a, n, amplitude = 3) =>
  Array.from({ length: n }, (_, i) => a + (i % 2 ? amplitude : -amplitude));

test('todo exercício de repetição conta uma repetição completa', () => {
  for (const id of repetidos) {
    const { de, ate } = C.REGRAS[id];
    const s = sessao(id).angulos(repeticao(de, ate));
    assert.equal(s.n, 1, `${id} deveria contar 1 e contou ${s.n}`);
  }
});

test('repetições seguidas somam', () => {
  for (const id of repetidos) {
    const { de, ate } = C.REGRAS[id];
    const s = sessao(id).angulos([
      ...repeticao(de, ate),
      ...repeticao(de, ate),
      ...repeticao(de, ate),
    ]);
    assert.equal(s.n, 3, id);
  }
});

test('repetição parcial não conta e avisa que está curta', () => {
  for (const id of repetidos) {
    const { de, ate, curto } = C.REGRAS[id];
    const s = sessao(id).angulos(parcial(de, ate));
    assert.equal(s.n, 0, `${id} não deveria contar a parcial`);
    assert.ok(
      s.avisos.includes(curto),
      `${id} deveria avisar "${curto}"; avisos: ${[...new Set(s.avisos)]}`,
    );
  }
});

// Cerca de 1 s por repetição (5 quadros de 100 ms para cada lado): ritmo normal, não de competição.
test('repetição em ritmo normal (cerca de 1 segundo) também conta', () => {
  for (const id of repetidos) {
    const { de, ate } = C.REGRAS[id];
    const alvo = ate + 0.1 * (ate - de);
    const rapida = [
      ...repetir(3, de),
      ...rampa(de, alvo, 5),
      ...repetir(2, alvo),
      ...rampa(alvo, de, 5),
      ...repetir(3, de),
    ];
    const s = sessao(id).angulos(rapida);
    assert.equal(s.n, 1, `${id} não contou uma repetição de 1 s`);
  }
});

test('tremida no fundo da repetição não conta duas vezes', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const alvo = ate + 0.1 * (ate - de);
  const s = sessao('agachamento').angulos([...repeticao(de, ate), ...tremor(alvo, 30)]);
  assert.equal(s.n, 1);
});

test('tremida em pé, sem descer, não conta', () => {
  const { de } = C.REGRAS.agachamento;
  const s = sessao('agachamento').angulos([...repetir(5, de), ...tremor(de, 40)]);
  assert.equal(s.n, 0);
});

test('tremida perto do limite de início não entra numa repetição', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const perto = de + 0.3 * (ate - de); // p = 0,3: passou do início (0,25), mas não chega a 0,4
  const s = sessao('agachamento').angulos([...repetir(5, de), ...tremor(perto, 40, 1)]);
  assert.equal(s.n, 0);
  assert.ok(!s.avisos.some(x => x), 'não deveria avisar nada');
});

test('pontos invisíveis não contam nem liberam a contagem', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const s = sessao('agachamento', a =>
    montar([poseDe('agachamento', a), poseDe('agachamento', a)], [0, 0]),
  );
  s.angulos(repeticao(de, ate));
  assert.equal(s.n, 0);
  assert.ok(
    s.avisos.every(x => x === 'Apareça por inteiro na câmera'),
    [...new Set(s.avisos)].join(),
  );
});

test('visibilidade abaixo de 0,5 conta como invisível', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const s = sessao('agachamento', a =>
    montar([poseDe('agachamento', a), poseDe('agachamento', a)], [0.4, 0.4]),
  );
  s.angulos(repeticao(de, ate));
  assert.equal(s.n, 0);
});

test('com um só lado visível, a contagem continua', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const s = sessao('agachamento', a =>
    montar([poseDe('agachamento', a), poseDe('agachamento', a)], [1, 0]),
  );
  s.angulos(repeticao(de, ate));
  assert.equal(s.n, 1);
});

test('aviso de postura só aparece depois de 500 ms seguidos', () => {
  const s = sessao('agachamento', () => montar([joelho(170, 70), joelho(170, 70)]));
  s.angulos(repetir(7, 0));
  assert.equal(s.avisos[4], '', 'aos 400 ms ainda não avisa');
  assert.equal(s.avisos[5], 'Levante o peito', 'aos 500 ms avisa');
});

test('postura ruim de pouco tempo, interrompida, não avisa', () => {
  const ruim = () => montar([joelho(170, 70), joelho(170, 70)]);
  const certa = () => montar([joelho(170, 0), joelho(170, 0)]);
  const s = sessao('agachamento', a => (a === 1 ? certa() : ruim()));
  s.angulos([0, 0, 0, 1, 0, 0, 0]);
  assert.ok(
    s.avisos.every(x => x === ''),
    [...new Set(s.avisos)].join(),
  );
});

test('prancha soma segundos só quando alinhada', () => {
  const s = sessao('prancha', a => montar([poseDe('prancha', a), poseDe('prancha', a)]));
  s.angulos([...repetir(30, 170), ...repetir(20, 120), ...repetir(30, 170)]);
  assert.ok(Math.abs(s.seg - 5.9) < 0.05, `seg = ${s.seg}`);
});

test('prancha torta avisa o alinhamento só depois de 500 ms', () => {
  const s = sessao('prancha', a => montar([poseDe('prancha', a), poseDe('prancha', a)]));
  s.angulos([...repetir(30, 170), ...repetir(10, 120)]);
  assert.equal(s.avisos[34], '');
  assert.equal(s.avisos[35], 'Alinhe o quadril com o corpo');
  assert.equal(s.seg > 2.9 && s.seg < 3.1, true, `seg = ${s.seg}`);
});

test('pranchaj (joelho no chão) soma segundos alinhada', () => {
  const s = sessao('pranchaj', a => montar([poseDe('pranchaj', a), poseDe('pranchaj', a)]));
  s.angulos(repetir(30, 170));
  assert.ok(s.seg > 2.8 && s.seg < 3.0, `seg = ${s.seg}`);
});

test('de frente para a câmera, pede para ficar de lado', () => {
  const esq = joelho(170),
    dir2 = deslocar(joelho(170), 0.5);
  const s = sessao('agachamento', () => montar([esq, dir2]));
  s.angulos(repetir(3, 0));
  assert.equal(s.avisos.at(-1), 'Fique de lado para a câmera');
});

test('de frente, o desenvolvimento não pede para ficar de lado', () => {
  const j = desenvolvimento(85),
    k = deslocar(desenvolvimento(85), 0.5);
  const s = sessao('desenvolvimento', () => montar([j, k]));
  s.angulos(repetir(3, 85));
  assert.ok(s.avisos.every(x => x !== 'Fique de lado para a câmera'));
});

test('afundo: a perna mais dobrada conta, mesmo que a outra esteja esticada', () => {
  const { de, ate } = C.REGRAS.afundo;
  const s = sessao('afundo', a => montar([joelho(a), joelho(170)]));
  s.angulos(repeticao(de, ate));
  assert.equal(s.n, 1);
});

test('desenvolvimento: mão abaixo do cotovelo não conta e pede a posição inicial', () => {
  const baixo = a => {
    const j = desenvolvimento(a);
    j.punho = { x: j.cotovelo.x, y: j.cotovelo.y + 0.1 };
    return montar([j, j]);
  };
  const s = sessao('desenvolvimento', baixo);
  s.angulos(repeticao(85, 155));
  assert.equal(s.n, 0);
  assert.equal(s.avisos.at(-1), 'Comece com as mãos na altura dos ombros');
});

test('terra: joelho dobrado demais (menos de 115 graus) avisa depois de 500 ms', () => {
  // quadril em pé, joelho com 90 graus: o aviso é do joelho, não da contagem
  const Q = { x: 0.5, y: 0.5 },
    J = dir(Q, 60, R);
  const j = {
    ombro: dir(Q, -90, 0.3),
    cotovelo: Q,
    punho: Q,
    quadril: Q,
    joelho: J,
    tornozelo: dir(J, 150 + 90, R),
  };
  const s = sessao('terra', () => montar([j, j]));
  s.angulos(repetir(7, 0));
  assert.equal(s.avisos[4], '');
  assert.equal(s.avisos[5], 'Dobre menos os joelhos');
});

test('todo exercício tem pose sintética (cobertura da família)', () => {
  for (const id of todos) assert.doesNotThrow(() => poseDe(id, 120), id);
});

test('exercício sem regra devolve nulo', () => {
  assert.equal(C.criar('inexistente'), null);
});

test('ângulo: 90 graus e 180 graus', () => {
  assert.ok(Math.abs(C.angulo({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }) - 90) < 1e-9);
  assert.ok(Math.abs(C.angulo({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }) - 180) < 1e-9);
});
