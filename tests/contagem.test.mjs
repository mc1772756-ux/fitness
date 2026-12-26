// Testa a contagem pura (public/camera/contagem.js) com poses sintéticas de um corpo filmado de lado.
// Cada exercício tem a sua pose. Os ossos têm comprimento fixo e os ângulos são montados a partir
// deles, então a medida do teste é exatamente a que a câmera calcula. Graus com y para baixo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

new Function(readFileSync(new URL('../gerado/camera/contagem.js', import.meta.url), 'utf8'))();
const C = globalThis.Contagem;

const L = 0.2; // comprimento de cada osso (braço, antebraço, coxa, canela)
const B = 0.3; // comprimento do tronco e do corpo deitado
const rad = g => (g * Math.PI) / 180;
const ponto = (p, g, r = L) => ({ x: p.x + r * Math.cos(rad(g)), y: p.y + r * Math.sin(rad(g)) });
const direcao = (p, q) => (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
// Ponto que forma com `pai`, visto de `meio`, o ângulo `a`. `lado` (1 ou -1) escolhe o lado.
const filho = (meio, pai, a, lado = 1, r = L) => ponto(meio, direcao(meio, pai) + lado * a, r);

// Perna com o pé no chão: o joelho tem ângulo a; `lean` inclina a coxa (0 = vertical).
function perna(a, lean = -10, pe = { x: 0.5, y: 0.9 }) {
  const th = -90 + lean;
  const d = 2 * L * Math.sin(rad(a / 2));
  const H = ponto(pe, th, d);
  const m = { x: (H.x + pe.x) / 2, y: (H.y + pe.y) / 2 };
  const h = Math.sqrt(Math.max(0, L * L - (d / 2) ** 2));
  const n = { x: -Math.sin(rad(th)), y: Math.cos(rad(th)) };
  return { quadril: H, joelho: { x: m.x + h * n.x, y: m.y + h * n.y }, tornozelo: pe };
}
// Braço solto ao lado do corpo, a partir do ombro O.
const solto = O => {
  const E = ponto(O, 90);
  return { cotovelo: E, punho: ponto(E, 90) };
};
const emPe = () => {
  const Q = { x: 0.5, y: 0.5 },
    O = ponto(Q, -90, B),
    K = ponto(Q, 90);
  return { ombro: O, cotovelo: O, punho: O, quadril: Q, joelho: K, tornozelo: ponto(K, 90) };
};

// Família de pose de cada exercício. `a` traz os ângulos medidos (joelho, cotovelo, quadril,
// braco, linha); `v` traz as variações de postura (tronco, coxa, dq, lean).
const FAMILIA = {
  agachamento: 'perna',
  goblet: 'perna',
  cadeira: 'perna',
  afundo: 'perna',
  agachaafastado: 'perna',
  agachaparede: 'parede',
  flexajoelho: 'curl',
  extensaojoelho: 'extensao',
  flexao: 'empurra',
  joelhos: 'empurra',
  parede: 'empurra',
  flexaoinclinada: 'empurra',
  supino: 'supino',
  supinochao: 'supino',
  mergulho: 'mergulho',
  rosca: 'rosca',
  triceps: 'triceps',
  elevacaofrontal: 'frontal',
  desenvolvimento: 'desenv',
  anjoparede: 'anjo',
  remada: 'remada',
  remadaunilateral: 'remada',
  remadabaixa: 'puxada',
  puxada: 'puxada',
  pullover: 'pullover',
  ponte: 'ponte',
  ponte1: 'ponte',
  pelvica: 'ponte',
  terra: 'terra',
  bomdia: 'terra',
  coice: 'coice',
  prancha: 'prancha',
  pranchaj: 'prancha',
  pranchaalta: 'prancha',
};

function esqueleto(id, a = {}, v = {}) {
  switch (FAMILIA[id]) {
    case 'perna': {
      // em pé, de lado: agachamentos, afundo, goblet
      const leg = perna(a.joelho ?? 170, v.lean ?? -10);
      const O = ponto(leg.quadril, -90 + (v.tronco ?? 20), B);
      return { ombro: O, ...solto(O), ...leg };
    }
    case 'parede': {
      // agachamento na parede: costas encostadas, coxas quase paralelas ao chão
      const leg = perna(a.joelho ?? 90, 0);
      const O = ponto(leg.quadril, -90 + (v.tronco ?? 0), B);
      return { ombro: O, ...solto(O), ...leg };
    }
    case 'curl': {
      // em pé num pé só: calcanhar até o glúteo; coxa vertical salvo `coxa`
      const Q = { x: 0.5, y: 0.5 },
        K = ponto(Q, 90 - (v.coxa ?? 0));
      const O = ponto(Q, -90, B);
      return {
        ombro: O,
        ...solto(O),
        quadril: Q,
        joelho: K,
        tornozelo: filho(K, Q, a.joelho ?? 170, -1),
      };
    }
    case 'extensao': {
      // sentado: estica a perna para a frente
      const Q = { x: 0.4, y: 0.6 },
        K = ponto(Q, 0),
        O = ponto(Q, -90 + (v.tronco ?? 0), B);
      return {
        ombro: O,
        ...solto(O),
        quadril: Q,
        joelho: K,
        tornozelo: filho(K, Q, a.joelho ?? 95, -1),
      };
    }
    case 'empurra': {
      // flexões: deitado (T = pé ou joelho) ou com o corpo inclinado
      const dirB = id === 'flexaoinclinada' ? -150 : id === 'parede' ? -120 : 180;
      const T = dirB === 180 ? { x: 0.8, y: 0.45 } : { x: 0.75, y: 0.85 };
      const Q0 = ponto(T, dirB, B),
        S = ponto(Q0, dirB, B);
      const E = ponto(S, 90);
      return {
        ombro: S,
        cotovelo: E,
        punho: filho(E, S, a.cotovelo ?? 165, 1),
        // dq afasta o quadril do corpo, perpendicular à linha ombro-pé (positivo = para o chão)
        quadril: {
          x: Q0.x + (v.dq ?? 0) * Math.sin(rad(dirB)),
          y: Q0.y - (v.dq ?? 0) * Math.cos(rad(dirB)),
        },
        joelho: T,
        tornozelo: T,
      };
    }
    case 'supino': {
      // deitado de costas, braços para cima
      const S = { x: 0.3, y: 0.5 },
        Q = { x: 0.5, y: 0.5 },
        K = ponto(Q, -45),
        E = ponto(S, -90);
      return {
        ombro: S,
        cotovelo: E,
        punho: filho(E, S, a.cotovelo ?? 165, -1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'mergulho': {
      // paralelas ou cadeira: cotovelo para trás, corpo na vertical
      const Q = { x: 0.5, y: 0.6 },
        O = ponto(Q, -90, B),
        E = ponto(O, 110);
      const K = ponto(Q, 90);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 165, 1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'rosca': {
      // em pé: braço junto ao corpo (`braco`), antebraço sobe
      const Q = { x: 0.5, y: 0.6 },
        O = ponto(Q, -90 + (v.tronco ?? 0), B);
      const E = filho(O, Q, a.braco ?? 10, -1);
      const K = ponto(Q, 90);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 165, 1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'triceps': {
      // braço acima da cabeça, cotovelo apontando para o teto
      const Q = { x: 0.5, y: 0.6 },
        O = ponto(Q, -90 + (v.tronco ?? 0), B);
      const E = filho(O, Q, a.braco ?? 160, -1);
      const K = ponto(Q, 90);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 165, 1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'frontal': {
      // elevação frontal: braço sobe à frente (`braco`)
      const Q = { x: 0.5, y: 0.6 },
        O = ponto(Q, -90 + (v.tronco ?? 0), B);
      const E = filho(O, Q, a.braco ?? 15, -1);
      const K = ponto(Q, 90);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 165, 1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'desenv': {
      // de frente: cotovelo ao lado, mão acima do cotovelo
      const Q = { x: 0.5, y: 0.6 },
        O = ponto(Q, -90 + (v.tronco ?? 0), B),
        E = ponto(O, 180);
      const K = ponto(Q, 90);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 85, -1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'anjo': {
      // de frente: braços sobem pelos lados
      const Q = { x: 0.5, y: 0.6 },
        O = ponto(Q, -90, B),
        E = filho(O, Q, a.braco ?? 60, -1);
      const K = ponto(Q, 90);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, 165, 1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'remada': {
      // inclinado para a frente, braço cai e puxa para trás
      const Q = { x: 0.5, y: 0.6 },
        O = ponto(Q, -90 + (v.tronco ?? 60), B),
        E = ponto(O, 90);
      const K = ponto(Q, 90);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 160, -1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'puxada': {
      // sentado: puxa a barra para baixo
      const Q = { x: 0.4, y: 0.6 },
        K = ponto(Q, 0),
        O = ponto(Q, -90 + (v.tronco ?? 0), B);
      const E = ponto(O, -40);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 160, -1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'pullover': {
      // deitado num banco: braços vão para trás da cabeça
      const Q = { x: 0.5, y: 0.5 },
        O = ponto(Q, 180, 0.2),
        E = filho(O, Q, a.braco ?? 95, -1);
      const K = ponto(Q, 0);
      return {
        ombro: O,
        cotovelo: E,
        punho: filho(E, O, a.cotovelo ?? 165, 1),
        quadril: Q,
        joelho: K,
        tornozelo: ponto(K, 90),
      };
    }
    case 'ponte': {
      // deitado de costas: quadril sobe (`quadril` é o ângulo no quadril)
      const Q = { x: 0.5, y: 0.7 },
        O = ponto(Q, 180, B),
        K = filho(Q, O, a.quadril ?? 130, 1);
      return { ombro: O, cotovelo: O, punho: O, quadril: Q, joelho: K, tornozelo: ponto(K, 90) };
    }
    case 'terra': {
      // em pé, joelho pouco dobrado: dobra o quadril (`quadril`) e os joelhos
      const leg = perna(a.joelho ?? 160, 0);
      const O = filho(leg.quadril, leg.joelho, a.quadril ?? 170, -1);
      return { ombro: O, ...solto(O), ...leg };
    }
    case 'coice': {
      // de quatro: perna sai para trás (`quadril`)
      const Q = { x: 0.5, y: 0.5 },
        O = ponto(Q, 180, B),
        K = filho(Q, O, a.quadril ?? 100, -1);
      return { ombro: O, cotovelo: O, punho: O, quadril: Q, joelho: K, tornozelo: ponto(K, 20) };
    }
    case 'prancha': {
      // prancha: `dq` desloca o quadril (positivo = cai, negativo = sobe)
      const O = { x: 0.3, y: 0.5 },
        T = { x: 0.7, y: 0.5 },
        Q = { x: 0.5, y: 0.5 + (v.dq ?? 0) };
      return { ombro: O, cotovelo: O, punho: O, quadril: Q, joelho: T, tornozelo: T };
    }
    default:
      throw new Error('sem família para ' + id);
  }
}

// 33 pontos da câmera: os dois lados iguais (ou o lado 1 escondido, se `vis` pedir).
function montar(lados, vis = [1, 1]) {
  const IDX = [
    { ombro: 11, cotovelo: 13, punho: 15, quadril: 23, joelho: 25, tornozelo: 27 },
    { ombro: 12, cotovelo: 14, punho: 16, quadril: 24, joelho: 26, tornozelo: 28 },
  ];
  const pts = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0 }));
  lados.forEach((j, k) => {
    for (const [nome, i] of Object.entries(IDX[k]))
      pts[i] = { x: j[nome].x, y: j[nome].y, visibility: vis[k] };
  });
  return pts;
}
const pose = (id, ang = {}, v = {}, vis = [1, 1]) => {
  const j = esqueleto(id, ang, v);
  return montar([j, j], vis);
};
const deslocar = (j, dx) =>
  Object.fromEntries(Object.entries(j).map(([k, p]) => [k, { x: p.x + dx, y: p.y }]));

// Sessão com um quadro a cada 100 ms. faz(a) devolve os 33 pontos para o valor a.
function sessao(id, faz) {
  const c = C.criar(id);
  const s = { t: 0, n: 0, seg: 0, avisos: [] };
  s.quadro = pts => {
    const r = c.quadro(pts, s.t, 1);
    s.t += 100;
    s.n = r.n;
    s.seg = r.seg;
    s.avisos.push(r.aviso);
    return r;
  };
  s.rodar = lista => {
    for (const a of lista) s.quadro(faz(a));
    return s;
  };
  return s;
}
const rampa = (de, ate, passos) =>
  Array.from({ length: passos + 1 }, (_, i) => de + ((ate - de) * i) / passos);
const repetir = (vezes, a) => Array(vezes).fill(a);
// Repetição completa: sai de de, passa um pouco de ate e volta. Pausa de 4 quadros no fundo.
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
const ritmoNormal = (de, ate) => {
  const alvo = ate + 0.1 * (ate - de);
  return [
    ...repetir(3, de),
    ...rampa(de, alvo, 5),
    ...repetir(2, alvo),
    ...rampa(alvo, de, 5),
    ...repetir(3, de),
  ];
};
const tremor = (a, n, amplitude = 3) =>
  Array.from({ length: n }, (_, i) => a + (i % 2 ? amplitude : -amplitude));

const todos = Object.keys(C.REGRAS);
const repetidos = todos.filter(id => !C.REGRAS[id].tempo);
const tempos = todos.filter(id => C.REGRAS[id].tempo);
const porRep = id => a => pose(id, { [C.REGRAS[id].med]: a });
const dicaDe = av => av.dica ?? 'Suba o quadril';

// Para cada aviso: a postura errada, a certa, e a dica esperada.
function casosDoAviso(av) {
  switch (av.tipo) {
    case 'troncoMax':
      return { ruim: { v: { tronco: av.lim + 15 } }, certo: { v: { tronco: av.lim - 15 } } };
    // Negativo inclina para trás; o certo aqui é a mesma inclinação para a frente.
    case 'troncoAtras':
      return { ruim: { v: { tronco: -(av.lim + 15) } }, certo: { v: { tronco: av.lim + 15 } } };
    case 'troncoMin':
      return { ruim: { v: { tronco: av.lim - 15 } }, certo: { v: { tronco: av.lim + 15 } } };
    case 'min':
      return {
        ruim: { ang: { [av.med]: av.lim - 15 } },
        certo: { ang: { [av.med]: av.lim + 15 } },
      };
    case 'max':
      return {
        ruim: { ang: { [av.med]: av.lim + 15 } },
        certo: { ang: { [av.med]: av.lim - 15 } },
      };
    case 'coxa':
      return { ruim: { v: { coxa: av.lim + 15 } }, certo: { v: { coxa: av.lim - 15 } } };
    case 'linha':
      return { ruim: { v: { dq: 0.1 } }, certo: { v: { dq: 0 } } };
    default:
      throw new Error('aviso desconhecido ' + av.tipo);
  }
}

test('todo exercício tem família de pose e regra', () => {
  for (const id of todos) assert.ok(FAMILIA[id], `${id} sem família`);
  for (const id of Object.keys(FAMILIA)) assert.ok(C.REGRAS[id], `${id} sem regra`);
});

test('cada pose de repetição sai da posição inicial com o ângulo pedido', () => {
  for (const id of repetidos) {
    const { med, de } = C.REGRAS[id];
    const j = esqueleto(id, { [med]: de });
    const ang = {
      joelho: ['quadril', 'joelho', 'tornozelo'],
      cotovelo: ['ombro', 'cotovelo', 'punho'],
      quadril: ['ombro', 'quadril', 'joelho'],
      braco: ['quadril', 'ombro', 'cotovelo'],
    }[med];
    const g = C.angulo(...ang.map(x => j[x]));
    assert.ok(Math.abs(g - de) < 0.01, `${id}: ${med} = ${g}, esperado ${de}`);
  }
});

for (const id of repetidos) {
  test(`${id}: repetição completa conta 1`, () => {
    const { de, ate } = C.REGRAS[id];
    const s = sessao(id, porRep(id)).rodar(repeticao(de, ate));
    assert.equal(s.n, 1);
  });
  test(`${id}: três repetições seguidas somam 3`, () => {
    const { de, ate } = C.REGRAS[id];
    const s = sessao(id, porRep(id)).rodar([
      ...repeticao(de, ate),
      ...repeticao(de, ate),
      ...repeticao(de, ate),
    ]);
    assert.equal(s.n, 3);
  });
  test(`${id}: repetição parcial não conta e avisa que está curta`, () => {
    const { de, ate, curto } = C.REGRAS[id];
    const s = sessao(id, porRep(id)).rodar(parcial(de, ate));
    assert.equal(s.n, 0);
    assert.ok(s.avisos.includes(curto), `avisos: ${[...new Set(s.avisos)]}`);
  });
  test(`${id}: repetição em ritmo de 1 segundo conta`, () => {
    const { de, ate } = C.REGRAS[id];
    assert.equal(sessao(id, porRep(id)).rodar(ritmoNormal(de, ate)).n, 1);
  });
  test(`${id}: parado na posição inicial não conta`, () => {
    const { de } = C.REGRAS[id];
    assert.equal(sessao(id, porRep(id)).rodar(repetir(40, de)).n, 0);
  });
}

for (const id of tempos.filter(x => FAMILIA[x] === 'prancha')) {
  test(`${id}: segundos somam só quando alinhado`, () => {
    const s = sessao(id, dq => pose(id, {}, { dq })).rodar([
      ...repetir(30, 0),
      ...repetir(20, 0.1),
      ...repetir(30, 0),
    ]);
    // O relógio só para quando o aviso aparece, depois de 500 ms fora da linha.
    assert.ok(Math.abs(s.seg - 6.4) < 0.05, `seg = ${s.seg}`);
  });
}

// Avisos de postura: cada um dispara com a postura errada, não dispara com a certa,
// e não dispara com o ponto pouco visível.
for (const id of todos) {
  const R = C.REGRAS[id];
  R.avisos.forEach((av, i) => {
    const dica = dicaDe(av);
    const { ruim, certo } = casosDoAviso(av);
    test(`${id}: aviso "${dica}" aparece depois de 500 ms na postura errada`, () => {
      const s = sessao(id, () => pose(id, ruim.ang, ruim.v)).rodar(repetir(8, 0));
      assert.equal(s.avisos[4], '', 'não deveria avisar aos 400 ms');
      assert.equal(s.avisos[5], dica, `avisos: ${[...new Set(s.avisos)]}`);
    });
    test(`${id}: aviso "${dica}" não aparece na postura certa`, () => {
      const s = sessao(id, () => pose(id, certo.ang, certo.v)).rodar(repetir(8, 0));
      assert.ok(!s.avisos.includes(dica), `avisos: ${[...new Set(s.avisos)]}`);
    });
    test(`${id}: aviso "${dica}" não dispara com ponto de visibilidade baixa`, () => {
      const s = sessao(id, () => pose(id, ruim.ang, ruim.v, [0.3, 0.3])).rodar(repetir(8, 0));
      assert.ok(!s.avisos.includes(dica));
      assert.ok(
        s.avisos.every(x => x === 'Apareça por inteiro na câmera'),
        [...new Set(s.avisos)].join(),
      );
    });
    if (i === 0) {
      test(`${id}: postura errada de pouco tempo, interrompida, não avisa`, () => {
        const s = sessao(id, k =>
          k === 1 ? pose(id, certo.ang, certo.v) : pose(id, ruim.ang, ruim.v),
        ).rodar([0, 0, 0, 1, 0, 0, 0]);
        assert.ok(
          s.avisos.every(x => x !== dica),
          [...new Set(s.avisos)].join(),
        );
      });
    }
  });
}

for (const id of todos.filter(x => C.REGRAS[x].deitado || C.REGRAS[x].inclinado)) {
  test(`${id}: parado em pé não conta nem soma tempo`, () => {
    const R = C.REGRAS[id];
    if (R.tempo) {
      assert.equal(sessao(id, () => montar([emPe(), emPe()])).rodar(repetir(40, 0)).seg, 0);
    } else {
      assert.equal(sessao(id, () => montar([emPe(), emPe()])).rodar(repeticao(R.de, R.ate)).n, 0);
    }
  });
}

test('agachamento na parede: segundos somam na postura certa e não somam com o tronco inclinado', () => {
  const certo = sessao('agachaparede', () =>
    pose('agachaparede', { joelho: 90 }, { tronco: 0 }),
  ).rodar(repetir(31, 0));
  assert.ok(Math.abs(certo.seg - 3) < 0.05, `seg = ${certo.seg}`);
  const torto = sessao('agachaparede', () =>
    pose('agachaparede', { joelho: 90 }, { tronco: 40 }),
  ).rodar(repetir(31, 0));
  // Só os primeiros 500 ms contam, até o aviso aparecer.
  assert.ok(torto.seg <= 0.5, `seg = ${torto.seg}`);
});

test('visibilidade abaixo de 0,5 conta como invisível (agachamento)', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const s = sessao('agachamento', a => pose('agachamento', { joelho: a }, {}, [0.4, 0.4])).rodar(
    repeticao(de, ate),
  );
  assert.equal(s.n, 0);
  assert.ok(s.avisos.every(x => x === 'Apareça por inteiro na câmera'));
});

test('com um só lado visível, a contagem continua (agachamento)', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const s = sessao('agachamento', a => pose('agachamento', { joelho: a }, {}, [1, 0])).rodar(
    repeticao(de, ate),
  );
  assert.equal(s.n, 1);
});

test('tremida no fundo da repetição não conta duas vezes', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const alvo = ate + 0.1 * (ate - de);
  const s = sessao('agachamento', porRep('agachamento')).rodar([
    ...repeticao(de, ate),
    ...tremor(alvo, 30),
  ]);
  assert.equal(s.n, 1);
});

test('tremida em pé, sem descer, não conta', () => {
  const { de } = C.REGRAS.agachamento;
  assert.equal(
    sessao('agachamento', porRep('agachamento')).rodar([...repetir(5, de), ...tremor(de, 40)]).n,
    0,
  );
});

test('tremida perto do limite de início não entra numa repetição', () => {
  const { de, ate } = C.REGRAS.agachamento;
  const perto = de + 0.3 * (ate - de);
  const s = sessao('agachamento', porRep('agachamento')).rodar([
    ...repetir(5, de),
    ...tremor(perto, 40, 1),
  ]);
  assert.equal(s.n, 0);
  assert.ok(!s.avisos.some(x => x), 'não deveria avisar nada');
});

test('de frente para a câmera, pede para ficar de lado', () => {
  const j = esqueleto('agachamento', { joelho: 170 }),
    k = deslocar(j, 0.5);
  const s = sessao('agachamento', () => montar([j, k])).rodar(repetir(3, 0));
  assert.equal(s.avisos.at(-1), 'Fique de lado para a câmera');
});

test('de frente, o desenvolvimento não pede para ficar de lado', () => {
  const j = esqueleto('desenvolvimento', { cotovelo: 85 }),
    k = deslocar(j, 0.5);
  const s = sessao('desenvolvimento', () => montar([j, k])).rodar(repetir(3, 85));
  assert.ok(s.avisos.every(x => x !== 'Fique de lado para a câmera'));
});

test('afundo: a perna mais dobrada conta, mesmo com a outra esticada', () => {
  const { de, ate } = C.REGRAS.afundo;
  const dobrada = esqueleto('afundo', { joelho: de });
  const esticada = perna(170);
  const s = sessao('afundo', a => {
    const d = perna(a);
    return montar([
      { ...dobrada, ...d },
      { ...dobrada, ...esticada },
    ]);
  }).rodar(repeticao(de, ate));
  assert.equal(s.n, 1);
});

test('desenvolvimento: mão abaixo do cotovelo não conta e pede a posição inicial', () => {
  const baixo = a => {
    const j = esqueleto('desenvolvimento', { cotovelo: a });
    j.punho = { x: j.cotovelo.x, y: j.cotovelo.y + 0.1 };
    return montar([j, j]);
  };
  const s = sessao('desenvolvimento', baixo).rodar(repeticao(85, 155));
  assert.equal(s.n, 0);
  assert.equal(s.avisos.at(-1), 'Comece com as mãos na altura dos ombros');
});

test('prancha: o quadril caído avisa Suba e o quadril alto avisa Baixe', () => {
  const caido = sessao('prancha', dq => pose('prancha', {}, { dq })).rodar(repetir(8, 0.1));
  assert.equal(caido.avisos[5], 'Suba o quadril');
  const alto = sessao('prancha', dq => pose('prancha', {}, { dq })).rodar(repetir(8, -0.1));
  assert.equal(alto.avisos[5], 'Baixe o quadril');
});

test('prancha alinhada e segurada soma os segundos certos', () => {
  const s = sessao('prancha', dq => pose('prancha', {}, { dq })).rodar(repetir(31, 0));
  assert.ok(Math.abs(s.seg - 3) < 0.05, `seg = ${s.seg}`);
});

test('exercício sem regra devolve nulo', () => {
  assert.equal(C.criar('inexistente'), null);
});

test('ângulo: 90 graus e 180 graus', () => {
  assert.ok(Math.abs(C.angulo({ x: 1, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 1 }) - 90) < 1e-9);
  assert.ok(Math.abs(C.angulo({ x: -1, y: 0 }, { x: 0, y: 0 }, { x: 1, y: 0 }) - 180) < 1e-9);
});
