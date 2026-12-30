// Whey e creatina: quem vê a pergunta e quem recebe a recomendação.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
const perfil = extra => ({
  ...app.DEF,
  sexo: 'm',
  idade: '30',
  peso: '80',
  altura: '175',
  obj: 'musculo',
  nivel: 'int',
  local: 'academia',
  temAlergia: 'nao',
  ...extra,
});
/* o "hoje" do simulador é 05/01/2026 */
const com = (extra, f) => {
  app.estado(perfil(extra), {});
  const S = app.Suplementos,
    p = app.pf();
  return f(S, p);
};
const indica = extra => com(extra, (S, p) => S.indicaCreatina(p));
const pode = extra => com(extra, (S, p) => S.pode(p).join());
const pergunta = extra => com(extra, (S, p) => S.pergunta(p));

test('creatina só com musculação pesada', () => {
  assert.ok(indica({}));
  assert.ok(!indica({ nivel: 'ini', gasto: 'livre' }));
  assert.ok(!indica({ local: 'casa', eqcasa: [], gasto: 'livre' }));
  assert.ok(indica({ local: 'casa', eqcasa: ['halteres'] }));
});

test('gasto e ganho esperado decidem a recomendação', () => {
  assert.ok(!indica({ gasto: 'eco' }));
  assert.ok(!indica({ sexo: 'f' }));
  assert.ok(indica({ sexo: 'f', gasto: 'livre' }));
  assert.ok(indica({ sexo: 'f', dieta: ['v'] }));
  assert.ok(!indica({ obj: 'saude' }));
});

test('quem não pode não vê nada', () => {
  for (const extra of [{ idade: '18' }, { doe: ['renal'] }, { doe: ['ta'] }, { idade: '' }]) {
    assert.equal(pode(extra), '', JSON.stringify(extra));
    assert.ok(!indica(extra));
  }
  assert.equal(pode({ sexo: 'f', doe: ['gest'] }), '');
});

test('alergia a leite ou soja e dieta vegana tiram o whey', () => {
  for (const a of ['leite', 'soja'])
    assert.equal(pode({ temAlergia: 'sim', alergias: [a] }), 'creatina');
  assert.equal(pode({ dieta: ['e'] }), 'creatina');
  assert.equal(pode({ dieta: ['l'] }), 'whey,creatina');
  const tirado = { temAlergia: 'sim', alergias: ['leite'], supl: ['whey'] };
  assert.equal(
    com(tirado, (S, p) => S.ativos(p).join()),
    '',
  );
});

test('"não" nunca volta; "sim" volta depois de 3 meses', () => {
  assert.equal(pergunta({}), 'nova');
  assert.equal(pergunta({ temAlergia: '' }), '');
  assert.equal(pergunta({ suplVisto: '2025-01-01' }), '');
  assert.equal(pergunta({ suplVisto: '2025-12-01', supl: ['whey'] }), '');
  assert.equal(pergunta({ suplVisto: '2025-09-01', supl: ['whey'] }), 'rever');
});

test('sem opção para mostrar, não pergunta', () => {
  assert.equal(pergunta({ dieta: ['e'], gasto: 'eco' }), '');
});

test('"alterno os dois" sem dia de academia nem halteres não conta como pesado', () => {
  assert.ok(!indica({ local: 'ambos', acad: [], eqcasa: [], gasto: 'livre' }));
});
