// Falhas achadas pela simulação de 10 mil pessoas fictícias.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregar } from './simulador/app.mjs';

const app = carregar();
const perfil = extra => ({
  ...app.DEF,
  idade: '30',
  peso: '70',
  altura: '170',
  ...extra,
});

test('aparelho do exercício extra vale também na troca salva', () => {
  app.estado(perfil({ local: 'casa', eqcasa: [] }), {});
  app.ver(1);
  assert.equal(app.temAparelho('pelvica'), false);
  assert.equal(app.temAparelho('bicicleta'), false);
  assert.equal(app.temAparelho('rosca'), true);
});

test('aos 70+ ou com IMC 40+ a troca não oferece nível difícil', () => {
  for (const extra of [{ idade: '74' }, { peso: '120' }]) {
    app.estado(perfil(extra), {});
    for (const { opcoes } of app.trocas(1, ['ponte', 'cadeira', 'parede']))
      for (const id of opcoes) assert.ok(app.nivelEx(id) <= 2, id);
  }
});

test('corrida e futebol pedem liberação aos 65+, IMC 35+, pressão alta ou diabetes', () => {
  const R = app.regras();
  const casos = [{ idade: '70' }, { peso: '110' }, { doe: ['has'] }, { doe: ['dm2'] }];
  for (const plano of app.planos().filter(p => p.impacto)) {
    for (const extra of casos) {
      app.estado(perfil(extra), {});
      const p = app.ver(1).p;
      assert.ok(R.iniciar(plano, p, { antes: 'nao' }, '2026-01-05').erro, plano.id);
      assert.ok(R.iniciar(plano, p, { antes: 'nao', lib: 'on' }, '2026-01-05').estado, plano.id);
    }
    app.estado(perfil({}), {});
    assert.ok(R.iniciar(plano, app.ver(1).p, { antes: 'nao' }, '2026-01-05').estado, plano.id);
  }
});

test('com obesidade, ganhar músculo não aumenta as calorias', () => {
  app.estado(perfil({ sexo: 'm', idade: '40', peso: '150', altura: '185', obj: 'musculo' }), {});
  app.ver(1);
  const ganhar = app.metas().kcal;
  app.estado(perfil({ sexo: 'm', idade: '40', peso: '150', altura: '185', obj: 'saude' }), {});
  app.ver(1);
  assert.equal(ganhar, app.metas().kcal);
});
