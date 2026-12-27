// Treino que cabe no tempo, troca de dia, desfazer e frases de hoje
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

async function teste(opcoes, f) {
  const p = await abrir(opcoes);
  try {
    await f(p);
    A.deepEqual(p.erros ?? [], []);
  } finally {
    await p.context().close();
  }
}
const quarta = '2026-12-23T10:00';
const aula = { n: 'Aula', dias: [3], de: '10:20', ate: '12:00', ida: '0' };
const feito = (date, extra = {}) => ({
  type: 'treino',
  date,
  kind: 'forca',
  min: 30,
  ids: ['ponte'],
  fb: 'bom',
  at: 1,
  ...extra,
});

rodar({
  'compromisso em 20 minutos: o treino abre com 20 minutos': () =>
    teste({ agora: quarta, prof: { compromissos: [aula] } }, async p => {
      A.equal(await p.textContent('#go'), 'Começar treino de 20 min');
      A.equal(await p.textContent('#inteiro'), 'Treino completo');
      A.match(await p.textContent('#exFrase'), /São 20 minutos/);
    }),
  'sem compromisso perto, o botão é o de sempre': () =>
    teste({ agora: quarta }, async p => {
      A.equal(await p.textContent('#go'), 'Começar treino');
      A.equal(await p.locator('#inteiro').count(), 0);
    }),
  'mudar de dia troca os dois e o desfazer volta': () =>
    teste({ agora: quarta }, async p => {
      await p.click('.mudaDia summary');
      await p.click('[data-para="4"]');
      let d = (await p.dados()).docs;
      A.equal(d['dia-2026-12-24'].k, 'forca');
      A.equal(d['dia-2026-12-23'].k, 'caminhada');
      await p.click('#toast button');
      d = (await p.dados()).docs;
      A.equal(d['dia-2026-12-23'], undefined);
      A.equal(d['dia-2026-12-24'], undefined);
    }),
  'arrastar um dia sobre o outro também troca': () =>
    teste({ agora: quarta }, async p => {
      const meio = async w => {
        const c = await p.locator(`#week [data-wd="${w}"]`).boundingBox();
        return [c.x + c.width / 2, c.y + c.height / 2];
      };
      await p.locator('#week').scrollIntoViewIfNeeded();
      await p.mouse.move(...(await meio(3)));
      await p.mouse.down();
      await p.mouse.move(...(await meio(4)), { steps: 5 });
      await p.mouse.up();
      A.equal((await p.dados()).docs['dia-2026-12-24'].k, 'forca');
      A.equal(await p.locator('#week [data-wd="3"]').getAttribute('aria-pressed'), 'true');
    }),
  'frase do começo, e a da volta depois de parar': async () => {
    await teste({ agora: quarta }, async p => {
      A.match(await p.textContent('#exFrase'), /escolhendo filme/);
    });
    const docs = { 'treino-2026-12-01': feito('2026-12-01') };
    await teste({ agora: quarta, docs }, async p => {
      A.match(await p.textContent('#exFrase'), /lembrou a senha/);
    });
  },
  'com dor na semana, sem piada': () =>
    teste(
      { agora: quarta, docs: { 'treino-2026-12-21': feito('2026-12-21', { fb: 'dor' }) } },
      async p => A.equal(await p.isVisible('#exFrase'), false),
    ),
  'marcar e pular a pergunta: dá para desfazer': () =>
    teste({ agora: quarta, docs: { 'treino-2026-12-21': feito('2026-12-21') } }, async p => {
      await p.click('#mark');
      await p.click('#quit');
      await p.click('#toast button');
      A.equal((await p.dados()).docs['treino-2026-12-23'], undefined);
    }),
});
