// Modo viagem: treinos de 5 e 10 minutos, sem aparelho (quarta = dia de força, em casa)
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

const q = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? null, s);
const passo = p => q(p, '#play h2');
const desc = p => q(p, '#play .in p');
const texto = p => p.evaluate(() => document.getElementById('play').textContent);
// Nomes que indicam peso ou aparelho
const PESO_NOME = /peso|remada|terra|desenvolvimento|supino|leg|puxada/i;
const COM_PESO = [
  'remada',
  'terra',
  'desenvolvimento',
  'goblet',
  'supino',
  'legpress',
  'puxada',
  'remadabaixa',
];
// Histórico de uma semana antes: todos os exercícios, feitos com "Fácil"
const TODOS = [
  'agachamento',
  'cadeira',
  'afundo',
  'parede',
  'joelhos',
  'flexao',
  'ponte',
  'ponte1',
  'pranchaj',
  'prancha',
  'inseto',
  'panturrilha',
  'perdigueiro',
  'marcha',
  'remada',
  'desenvolvimento',
  'terra',
  'goblet',
  'supino',
  'legpress',
  'puxada',
  'remadabaixa',
];
const ANTES = {
  'treino-2026-12-16': {
    type: 'treino',
    date: '2026-12-16',
    kind: 'forca',
    min: 30,
    ids: TODOS,
    fb: 'facil',
    at: 1,
  },
};

// t: abre o app, roda o teste, fecha e confere erros JS
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};

// Anda pelo treino até "Como foi" e guarda as séries, os nomes e as opções de troca
async function percorrer(p, trocar = false) {
  const r = { totais: [], nomes: [], opcoes: [] };
  for (let n = 0; n < 80 && !(await texto(p)).includes('Como foi'); n++) {
    const h = await passo(p),
      d = (await desc(p)) || '',
      s = d.match(/Série (\d) de (\d)/);
    r.nomes.push(h);
    if (h != 'Descanse' && s) r.totais.push(s[1] + '/' + s[2]);
    // Trocar só aparece em série; abre, lê as opções e volta
    if (trocar && h != 'Descanse' && s && (await p.locator('#tr').count())) {
      await p.click('#tr');
      r.opcoes.push(...(await p.$$eval('#play [data-x]', b => b.map(x => x.dataset.x))));
      await p.click('#volta');
    }
    await p.click('#nx');
  }
  return r;
}

rodar({
  '01 botões sem aparelho aparecem no dia de força, com 5 e 10 minutos': t({}, async p => {
    A.equal(await q(p, '#exBtns [data-viagem="5"]'), 'Sem aparelho, 5 min');
    A.equal(await q(p, '#exBtns [data-viagem="10"]'), 'Sem aparelho, 10 min');
  }),
  '02 5 minutos: aquecimento, exercícios de 1 série e alongamento': t({}, async p => {
    await p.evaluate(() => (window.poucoOp.hidden = false));
    await p.click('#exBtns [data-viagem="5"]');
    A.equal(await passo(p), 'Marcha no lugar');
    const r = await percorrer(p);
    A.ok(r.totais.length >= 2, 'poucos exercícios: ' + r.totais);
    A.ok(
      r.totais.every(x => x == '1/1'),
      'mais de uma série: ' + r.totais,
    );
  }),
  '03 10 minutos: 2 séries por exercício': t({}, async p => {
    await p.evaluate(() => (window.poucoOp.hidden = false));
    await p.click('#exBtns [data-viagem="10"]');
    const r = await percorrer(p);
    A.ok(
      r.totais.some(x => x == '2/2'),
      'sem segunda série: ' + r.totais,
    );
    A.ok(
      r.totais.every(x => x.endsWith('/2')),
      'série fora de 2: ' + r.totais,
    );
  }),
  '04 sem peso nem aparelho, inclusive em Trocar ou pular': t({}, async p => {
    await p.evaluate(() => (window.poucoOp.hidden = false));
    await p.click('#exBtns [data-viagem="10"]');
    const r = await percorrer(p, true);
    A.ok(r.opcoes.length > 0, 'Trocar não foi testado');
    A.deepEqual(
      r.opcoes.filter(x => COM_PESO.includes(x)),
      [],
      'troca com peso',
    );
    A.deepEqual(
      r.nomes.filter(x => PESO_NOME.test(x)),
      [],
      'passo com peso',
    );
  }),
  '05 terminar salva treino com curto:1 e conta na semana': t({}, async p => {
    await p.evaluate(() => (window.poucoOp.hidden = false));
    await p.click('#exBtns [data-viagem="5"]');
    await percorrer(p);
    await p.click('[data-fb="bom"]');
    await p.waitForTimeout(50);
    const d = (await p.dados()).docs['treino-2026-12-23'];
    A.ok(d, 'treino não salvo');
    A.equal(d.type, 'treino');
    A.equal(d.curto, 1);
    A.ok(d.ids.length >= 2, 'poucos exercícios salvos');
    A.deepEqual(
      d.ids.filter(x => COM_PESO.includes(x)),
      [],
      'treino salvo com peso',
    );
    A.match(await q(p, '#weekSum'), /^1 de \d+ treinos feitos/);
  }),
  '06 Fácil no treino curto não sobe o degrau': t({ docs: ANTES }, async p => {
    await p.evaluate(() => (window.poucoOp.hidden = false));
    await p.click('#exBtns [data-viagem="5"]');
    await percorrer(p);
    await p.click('[data-fb="facil"]');
    await p.waitForTimeout(50);
    A.doesNotMatch(await q(p, '#toast'), /evoluiu/, 'subiu de degrau');
    A.equal((await p.dados()).docs['treino-2026-12-23'].curto, 1);
  }),
  '07 controle: Já fiz com Fácil sobe o degrau': t({ docs: ANTES }, async p => {
    await p.click('#mark');
    await p.click('[data-fb="facil"]');
    await p.waitForTimeout(50);
    A.match(await q(p, '#toast'), /evoluiu/, 'o histórico não mudou o degrau');
  }),
  '08 dor no treino curto continua registrada, com curto:1': t({}, async p => {
    await p.evaluate(() => (window.poucoOp.hidden = false));
    await p.click('#exBtns [data-viagem="5"]');
    await percorrer(p);
    await p.click('[data-fb="dor"]');
    await p.locator('#play .chips input').first().check();
    await p.click('#dorOk');
    await p.waitForTimeout(50);
    const d = (await p.dados()).docs['treino-2026-12-23'];
    A.equal(d.fb, 'dor');
    A.equal(d.curto, 1);
    A.ok(d.dor?.length >= 1, 'dor não gravada');
    A.ok(
      d.dor.every(x => d.ids.includes(x)),
      'dor de exercício fora do treino',
    );
  }),
  '09 pressão alta: pré-checagem vem antes do treino curto': t(
    { prof: { doe: ['has'] } },
    async p => {
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#exBtns [data-viagem="5"]');
      A.equal(await passo(p), 'Antes de começar');
      A.equal(await p.locator('#pcS').count(), 1, 'falta a pressão');
      await p.fill('#pcS', '120');
      await p.fill('#pcD', '80');
      await p.click('#pc .btn');
      A.equal(await passo(p), 'Marcha no lugar');
    },
  ),
  '10 insulina: pré-checagem pede glicemia': t(
    { prof: { doe: ['dm2'], rem: ['insulina'] } },
    async p => {
      await p.evaluate(() => (window.poucoOp.hidden = false));
      await p.click('#exBtns [data-viagem="5"]');
      A.equal(await passo(p), 'Antes de começar');
      A.equal(await p.locator('#pcG').count(), 1, 'falta a glicemia');
      await p.fill('#pcG', '120');
      await p.click('#pc .btn');
      A.equal(await passo(p), 'Marcha no lugar');
    },
  ),
  '11 diabetes tipo 1: sem botões sem aparelho': t({ prof: { doe: ['dm1'] } }, async p => {
    A.equal(await p.locator('#exBtns [data-viagem]').count(), 0, 'botão apareceu com bloqueio');
    A.equal(await p.isVisible('#blk'), true, 'aviso de médico sumiu');
  }),
  '12 problema do coração: também sem botões': t({ prof: { doe: ['cardio'] } }, async p => {
    A.equal(await p.locator('#exBtns [data-viagem]').count(), 0, 'botão apareceu com bloqueio');
  }),
});
