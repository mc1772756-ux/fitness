// Frases: nenhuma se repete em 7 dias, mesmo com a mesma situação todo dia.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ASSUNTOS = ['treino', 'comida', 'recomeco', 'retro', 'recado', 'perguntas', 'inicio'];
const guardado = {};
function abrir() {
  const ctx = {
    Guardado: {
      lerJson: (k, p) => JSON.parse(guardado[k] || 'null') || p,
      gravarJson: (k, v) => !!(guardado[k] = JSON.stringify(v)),
    },
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of ['rodizio', ...ASSUNTOS]) {
    vm.runInContext(
      readFileSync(new URL(`../gerado/frases/${f}.js`, import.meta.url), 'utf8'),
      ctx,
    );
  }
  return ctx;
}
const dia = n => new Date(Date.UTC(2026, 11, 20) + n * 864e5).toISOString().slice(0, 10);
const { lista } = abrir().Frases;

test('toda situação tem 7 frases ou mais, todas diferentes e curtas', () => {
  for (const [chave, l] of Object.entries(lista)) {
    assert.ok(l.length >= 7, chave);
    assert.equal(new Set(l).size, l.length, chave);
    for (const t of l) assert.ok(t.length <= 95, `${chave}: ${t}`);
  }
});

test('60 dias seguidos, fechando e abrindo o app: 7 dias sem repetir', () => {
  for (const chave of Object.keys(lista)) {
    delete guardado['passo-frases'];
    const saiu = [];
    for (let n = 0; n < 60; n++) {
      const { Frases } = abrir();
      const t = Frases.dizer(chave, {}, { hoje: dia(n) });
      assert.equal(Frases.dizer(chave, {}, { hoje: dia(n) }), t, 'redesenhar não muda');
      assert.ok(!saiu.slice(-6).includes(t), `${chave} repetiu no dia ${n}`);
      saiu.push(t);
    }
  }
});

test('2 treinos por dia: a frase do fim também não se repete na semana', () => {
  delete guardado['passo-frases'];
  const { Frases } = abrir();
  const saiu = [];
  for (let n = 0; n < 40; n++) {
    saiu.push(Frases.dizer('treino.fim', {}, { hoje: dia(n >> 1), ocasiao: 'n' + n }));
  }
  for (let i = 0; i < saiu.length; i++) assert.ok(!saiu.slice(i + 1, i + 14).includes(saiu[i]));
});

test('os campos entram na frase', () => {
  delete guardado['passo-frases'];
  const t = abrir().Frases.dizer('treino.comecar', { n: 20 }, { hoje: dia(0) });
  assert.match(t, /São 20 minutos/);
});

test('nenhuma frase cobra por comida ou peso', () => {
  for (const [chave, l] of Object.entries(lista)) {
    if (!/^(treino|comida)\./.test(chave)) continue;
    for (const t of l) assert.doesNotMatch(t, /balança|peso|calori|gord|multa|juros/i, chave);
  }
});

test('nome que abre a frase sai com maiúscula', () => {
  for (let i = 0; i < 7; i++) {
    const t = abrir().Frases.dizer('recado.reps', { ex: 'remada' }, { hoje: dia(100 + i) });
    assert.match(t, /^[A-ZÀ-Ú]/);
  }
});
