// Pesquisa nas listas de exercícios: preferidos, editar treino e montar treino.
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const t = fn => async () => {
  const p = await abrir({});
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const perfil = async p => (await p.dados()).prof;

rodar({
  'pesquisa: marca um preferido sem acento e por músculo': t(async p => {
    await p.click('#gostos summary');
    const campo = p.locator('#gostosLista .pesquisa input');
    await campo.fill('zzzz');
    A.match(await p.innerText('#gostosLista .pesquisa'), /Nada encontrado/);
    await campo.fill('gluteo');
    A.ok((await p.locator('#gostosLista [data-acha]').count()) > 1);
    await campo.fill('ponte');
    await p.click('#gostosLista [data-acha="ponte"]');
    A.deepEqual((await perfil(p)).gosta, ['ponte']);
  }),
  'pesquisa: inclui no editar treino': t(async p => {
    await p.click('#editar');
    await p.locator('#play .pesquisa input').nth(1).fill('ponte com uma');
    await p.click('[data-acha="ponte1"]');
    await p.click('#edSalvar');
    A.ok((await perfil(p)).manual.B.some(x => x.id == 'ponte1'));
  }),
  'pesquisa: "biceps" acha as três roscas': t(async p => {
    await p.click('#compartilhar');
    await p.click('#ctMontar');
    await p.locator('#play .pesquisa input').fill('biceps');
    const ids = await p.$$eval('[data-acha]', b => b.map(x => x.dataset.acha));
    for (const id of ['rosca', 'roscaalterna', 'roscaconcentrada']) A.ok(ids.includes(id), id);
  }),
  'pesquisa: inclui no treino para compartilhar': t(async p => {
    await p.click('#compartilhar');
    await p.click('#ctMontar');
    await p.locator('#play .pesquisa input').fill('ponte');
    await p.click('[data-acha="ponte"]');
    A.match(await p.textContent('#play .item'), /Ponte/);
  }),
});
