// "Meu dia", replanejar, frase livre, "e se" e o que o app aprendeu.
const assert = require('assert');
const { abrir, rodar } = require('./lib.cjs');

const HOJE = '2026-12-23'; // quarta
const soma = n => new Date(Date.parse(HOJE + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const docs = () => {
  const d = { ['sono-' + HOJE]: { type: 'sono', date: HOJE, como: 'bem', h: 8 } };
  for (let i = 1; i <= 56; i++) {
    const dt = soma(-i);
    if ([1, 3, 5].includes(new Date(dt + 'T12:00Z').getUTCDay()))
      d['treino-' + dt] = { type: 'treino', kind: 'forca', date: dt, ids: ['remada'], fb: 'bom' };
  }
  d.conselhos = {
    type: 'conselhos',
    l: [1, 2, 3, 4, 5, 6].map(i => ({ id: 'planob', d: soma(-i), r: 1, ok: i > 1 ? 1 : 0 })),
  };
  return d;
};
const prof = { hora: '18:30', hacorda: '07:00', hdorme: '23:00' };
/* o "Meu dia" do Início chega fechado */
const ir = async (o = {}) => {
  const p = await abrir({ aba: 'inicio', prof, docs: docs(), ...o });
  await p.evaluate(() => (document.getElementById('diaR').open = true));
  return p;
};
const sem = p => assert.deepStrictEqual(p.erros, []);
const FOTO = process.env.TELAS;
const foto = async (p, nome, sel) => {
  if (!FOTO) return;
  const alvo = sel ? p.locator(sel) : p;
  await alvo.screenshot({ path: `${FOTO}/${nome}.png` });
};
const lupa = async (p, texto) => {
  await p.click('#lupa');
  await p.fill('#buscaQ', texto);
};

rodar({
  'Meu dia abre, propõe o resto do dia, aceita e desfaz': async () => {
    const p = await ir({ agora: HOJE + 'T19:40' });
    await p.click('#meuDia > summary');
    await foto(p, '1-meu-dia', '#meuDia');
    await p.click('#meuDia [data-md="mudou"]');
    await p.click('#meuDia [data-md="m:atraso"]');
    await foto(p, '2-replanejar', '#meuDia');
    await p.click('#meuDia [data-md="aceitar"]');
    const chave = 'replano-' + HOJE;
    assert.ok((await p.dados()).docs[chave]);
    await p.click('#toast button');
    assert.ok(!(await p.dados()).docs[chave]);
    sem(p);
  },
  'treino marcado perto de deitar ganha um aviso': async () => {
    const p = await ir({ prof: { ...prof, hora: '23:00' }, agora: HOJE + 'T12:00' });
    await p.click('#meuDia > summary');
    assert.match(await p.textContent('#meuDia'), /perto da hora de deitar/);
    sem(p);
  },
  'frase livre anota várias coisas e um Desfazer volta tudo': async () => {
    const p = await ir({ docs: {}, agora: HOJE + 'T12:30' });
    await lupa(p, 'comi pão, ovo e café e dormi mal');
    await foto(p, '3-frase-livre', '#busca');
    await p.click('#pergR button:has-text("Anotar tudo")');
    let d = (await p.dados()).docs;
    assert.strictEqual(d['sono-' + HOJE].como, 'mal');
    assert.ok(Object.values(d).some(x => x.type == 'meal'));
    await p.click('#toast button');
    d = (await p.dados()).docs;
    assert.ok(!d['sono-' + HOJE] && !Object.values(d).some(x => x.type == 'meal'));
    sem(p);
  },
  'e se eu treinar 4 vezes': async () => {
    const p = await ir();
    await lupa(p, 'e se eu treinar 4 vezes?');
    assert.match(await p.textContent('#pergR'), /treinos de força em 4 semanas/);
    await foto(p, '4-futuro', '#busca');
    sem(p);
  },
  'o que o app aprendeu mostra a contagem, em 320 px': async () => {
    const p = await ir({ largura: 320 });
    await p.click('#padroes summary');
    assert.match(await p.textContent('#aprendeu'), /Deu certo em 5 de 6/);
    await foto(p, '5-aprendeu', '#aprendeu');
    await p.click('#meuDia > summary');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    sem(p);
  },
});
