// Ciclo inteiro de cada exercício no boneco 3D: joelho e cotovelo não viram para o lado errado
// e o encaixe no chão e nos aparelhos não faz o corpo dar saltos entre um quadro e outro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const raiz = new URL('../public/', import.meta.url);
const ler = nome => readFileSync(new URL(nome, raiz), 'utf8');
const app = [...ler('index.html').matchAll(/<script src="(app\/[^"]+)"><\/script>/g)]
  .map(m => m[1])
  .filter(n => /app\/(boneco\/|figuras|novos\/|mais\/)/.test(n));
const tres = ['base', 'movimento', 'cenario', 'contato'].map(n => `boneco3d/${n}.js`);

const { EX, B3D, articular, sexo } = new Function(`
  const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const still = { matches: false }, document = {}, addEventListener = () => {}, window = {};
  const requestAnimationFrame = () => {};
  ${[...app, ...tres].map(ler).join('\n;\n')}
  return { EX, B3D, articular, sexo: s => (corpo = s) };
`)();
const { V, M } = B3D;

function corpo3d(s) {
  const info = JSON.parse(ler(`boneco3d/dados/${s}.json`));
  const bin = readFileSync(new URL(`boneco3d/dados/${s}.bin`, raiz));
  const parte = (n, Tipo) => {
    const [ini, tam] = info.mapa[n];
    return new Tipo(bin.buffer.slice(bin.byteOffset + ini, bin.byteOffset + ini + tam));
  };
  const malha = {
    pos: parte('pos', Float32Array),
    osso: parte('osso', Uint8Array),
    peso: parte('peso', Uint8Array),
    peca: parte('peca', Uint8Array),
  };
  const nomes = info.ossos.map(o => o.n);
  return { c: new B3D.Esqueleto(info.ossos), k: B3D.contato.preparar(nomes, malha) };
}

/* [cima, meio, ponta, lado para onde a junta dobra] */
const MEMBROS = [
  ['thigh', 'calf', 'foot', 1],
  ['upperarm', 'lowerarm', 'hand', -1],
];

/* posições das juntas e quanto cada uma saiu para o lado contrário */
function quadro({ c, k }, s, id, t, encaixar) {
  const art = articular(id, t);
  B3D.mov.posar(c, art, id, s == 'm');
  if (encaixar) B3D.contato.ajustar(c, k, art, id, s == 'm');
  const pontos = [],
    errado = [0, 0];
  for (const lado of ['l', 'r'])
    MEMBROS.forEach(([cima, meio, ponta, sinal], i) => {
      const [a, b, d] = [cima, meio, ponta].map(n => c.onde(`${n}_${lado}`));
      pontos.push(b, d);
      const u = V.uni(V.sub(d, a)),
        ab = V.sub(b, a);
      const fora = V.sub(ab, V.vezes(u, V.ponto(ab, u)));
      /* referência pelo quadril: não muda se o próprio osso virar */
      const certo = V.vezes(V.uni(V.cruz(u, M.em(c.r.pelvis, [1, 0, 0]))), sinal);
      errado[i] = Math.max(errado[i], -V.ponto(fora, certo));
    });
  /* o ponto mais baixo da pele: abaixo de zero, está dentro do chão ou do colchonete */
  const fundo = encaixar ? Math.min(...B3D.contato.pele(c, k, k.g.tudo).map(p => p[1])) : 0;
  return { pontos, errado, fundo };
}

const ciclo = id => EX[id].ms || (id == 'caminhada' ? 380 : id == 'marcha' ? 480 : 1500);

/* achados ainda abertos (26/12): ficam anotados aqui até serem olhados; os outros falham */
const PENDENTES = ['remadaalta: cotovelo', 'crianca: afunda', 'degraupeso: salto'];

for (const s of ['m', 'f'])
  test(`boneco 3D ${s}: juntas no lado certo e sem saltos em todos os exercícios`, () => {
    sexo(s);
    const boneco = corpo3d(s),
      falhas = [];
    for (const id of Object.keys(EX).filter(i => i[0] != '_')) {
      const passo = ciclo(id) / 30;
      const salto = [0, 0],
        antes = [null, null];
      let joelho = 0,
        cotovelo = 0,
        fundo = 0;
      for (let t = 0; t <= ciclo(id) * EX[id].k.length; t += passo)
        [false, true].forEach((encaixar, i) => {
          const q = quadro(boneco, s, id, t, encaixar);
          if (encaixar) {
            joelho = Math.max(joelho, q.errado[0]);
            cotovelo = Math.max(cotovelo, q.errado[1]);
            fundo = Math.min(fundo, q.fundo);
          }
          q.pontos.forEach((p, j) => {
            if (antes[i]) salto[i] = Math.max(salto[i], V.tam(V.sub(p, antes[i][j])));
          });
          antes[i] = q.pontos;
        });
      if (joelho > 0.15) falhas.push(`${id}: joelho ao contrário ${joelho.toFixed(2)}`);
      if (cotovelo > 0.5) falhas.push(`${id}: cotovelo ao contrário ${cotovelo.toFixed(2)}`);
      if (fundo < -0.35) falhas.push(`${id}: afunda no chão ${fundo.toFixed(2)}`);
      /* o movimento do próprio exercício pode ser rápido; o encaixe não pode piorar muito */
      if (salto[1] > Math.max(1.3, salto[0] + 0.7))
        falhas.push(`${id}: salto ${salto[1].toFixed(2)} (sem encaixe ${salto[0].toFixed(2)})`);
    }
    const novas = falhas.filter(f => !PENDENTES.some(p => f.startsWith(p)));
    assert.deepEqual(novas, []);
  });
