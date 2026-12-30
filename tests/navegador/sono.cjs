const assert = require('assert'),
  { abrir, rodar } = require('./lib.cjs');
const HOJE = '2026-12-23'; // quarta, dia de força no perfil base
const noite = o => ({ ['sono-' + HOJE]: { type: 'sono', date: HOJE, at: 1, ...o } });
const series = async p =>
  (await p.locator('#exList .dose').allTextContents()).map(t => +t.split('×')[0]);
/* a pergunta fica no Início; o efeito no treino se vê no Exercício */
const responder = async (p, como) => {
  await p.ir('inicio');
  await p.click(`#inB [data-dormi="${como}"]`);
  await p.ir('exercicio');
};
rodar({
  'pergunta aparece no Início e some depois de responder bem': async () => {
    const p = await abrir();
    await responder(p, 'bem');
    assert(await p.locator('#sonoAviso').isHidden());
    assert.equal((await p.dados()).docs['sono-' + HOJE].como, 'bem');
    assert.deepEqual(p.erros, []);
  },
  'dormir mal tira uma série e o treino normal pode voltar': async () => {
    const p = await abrir(),
      antes = await series(p);
    await responder(p, 'mal');
    assert.deepEqual(
      await series(p),
      antes.map(n => Math.max(1, n - 1)),
    );
    await p.click('#sonoAviso [data-normal="1"]');
    assert.deepEqual(await series(p), antes);
    await p.click('#sonoAviso [data-normal="0"]');
    assert.notDeepEqual(await series(p), antes);
    assert.deepEqual(p.erros, []);
  },
  'menos de 6 horas também deixa leve': async () => {
    const a = await abrir(),
      b = await abrir({ docs: noite({ como: 'bem', h: 5 }) });
    assert.deepEqual(
      await series(b),
      (await series(a)).map(n => n - 1),
    );
  },
  'noite ruim de ontem não muda o treino de hoje': async () => {
    const a = await abrir(),
      b = await abrir({
        docs: { 'sono-2026-12-22': { type: 'sono', date: '2026-12-22', como: 'mal', at: 1 } },
      });
    assert.deepEqual(await series(b), await series(a));
  },
  'aba Sono grava horas, mostra a semana e calcula a hora de deitar': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.selectOption('#snH', '8');
    assert.equal((await p.dados()).docs['sono-' + HOJE].h, 8);
    assert.match(await p.locator('#snSemana').innerText(), /Média de 8,0 horas/);
    await p.fill('#snAc', '06:00');
    await p.locator('#snAc').blur();
    assert.match(await p.locator('#snHora').innerText(), /deite até 22:45/i);
    await p.click('#snHoje [data-como="mal"]');
    assert.equal((await p.dados()).docs['sono-' + HOJE].h, 8);
    assert.deepEqual(p.erros, []);
  },
  'idade muda as horas indicadas': async () => {
    for (const [idade, t] of [
      ['15', '8 a 10'],
      ['35', '7 a 9'],
      ['70', '7 a 8'],
    ]) {
      const p = await abrir({ aba: 'dormir', prof: { idade } });
      assert.match(await p.locator('#snHora').innerText(), new RegExp(t));
    }
  },
  'resposta continua depois de recarregar': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.click('#snHoje [data-como="medio"]');
    await p.reload();
    await p.waitForTimeout(250);
    assert.equal(
      await p.locator('#snHoje [data-como="medio"]').getAttribute('aria-pressed'),
      'true',
    );
  },
  'aba cabe em 320 px sem rolagem horizontal': async () => {
    const p = await abrir({ aba: 'dormir', largura: 320 });
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= 320));
    assert.deepEqual(p.erros, []);
  },
  'só as horas não respondem a pergunta por ela': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.selectOption('#snH', '5');
    let r = (await p.dados()).docs['sono-' + HOJE];
    assert.equal(r.como, undefined);
    assert.equal(await p.locator('#snHoje [aria-pressed="true"]').count(), 0);
    await p.selectOption('#snH', '');
    r = (await p.dados()).docs['sono-' + HOJE];
    assert.equal(r.h, undefined);
    await p.ir('inicio');
    assert(await p.locator('#inB [data-dormi="bem"]').isVisible());
  },
  'responder de novo volta a deixar leve': async () => {
    const p = await abrir(),
      antes = await series(p);
    await responder(p, 'mal');
    await p.click('#sonoAviso [data-normal="1"]');
    await p.ir('dormir');
    await p.click('#snHoje [data-como="mal"]');
    await p.ir('exercicio');
    assert.notDeepEqual(await series(p), antes);
  },
  'dado estranho não quebra a tela': async () => {
    const p = await abrir({ aba: 'dormir', docs: noite({ h: 99 }), prof: { hdorme: 'x' } });
    assert.doesNotMatch(await p.locator('#dormir').innerText(), /NaN|undefined/);
    assert.deepEqual(p.erros, []);
  },
  'campo "horas de sono" do perfil continua funcionando, sem id repetido': async () => {
    const p = await abrir({ aba: 'perfil', prof: { sono: '6' } });
    assert.equal(
      await p.evaluate(() =>
        [...document.querySelectorAll('[id]')]
          .map(e => e.id)
          .filter((x, i, a) => a.indexOf(x) != i)
          .join(),
      ),
      '',
    );
    assert.equal(await p.locator('input#sono').inputValue(), '6');
  },
  'horários da noite calculam as horas e entram no histórico': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.fill('#snDeitou', '01:30');
    await p.fill('#snLevantou', '07:00');
    const r = (await p.dados()).docs['sono-' + HOJE];
    assert.deepEqual([r.deitou, r.levantou, r.h], ['01:30', '07:00', 5]);
    assert.match(await p.locator('#snSemana').innerText(), /01:30 às 07:00/);
    assert.deepEqual(p.erros, []);
  },
  'o que teve ontem marca e desmarca': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.click('[data-fator="cafe"]');
    await p.click('[data-fator="tela"]');
    await p.click('[data-fator="cafe"]');
    assert.deepEqual((await p.dados()).docs['sono-' + HOJE].fatores, ['tela']);
  },
  'horário de acordar fica salvo no perfil e muda o café': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.fill('#snDm', '22:00');
    await p.fill('#snAc', '05:30');
    await p.reload();
    await p.waitForTimeout(250);
    assert.equal(await p.locator('#snAc').inputValue(), '05:30');
    assert.equal((await p.dados()).prof.hdorme, '22:00');
    assert.match(await p.locator('#snConta').innerText(), /Último café: 13:12/);
    await p.ir('perfil');
    assert.equal(await p.locator('#hacorda').inputValue(), '05:30');
  },
  'plano de 2 semanas liga, mostra o dia e para': async () => {
    const p = await abrir({ aba: 'dormir', prof: { hdorme: '01:00', hacorda: '09:00' } });
    await p.click('[data-plano="ligar"]');
    assert.match(await p.locator('#snPlanoErro').innerText(), /dois horários/);
    await p.fill('#snMetaD', '23:00');
    await p.fill('#snMetaA', '07:00');
    await p.click('[data-plano="ligar"]');
    assert.match(await p.locator('#snPlano').innerText(), /Dia 1 de 14[\s\S]*00:45[\s\S]*08:45/);
    assert.match(await p.locator('#snConta').innerText(), /deita às 00:45/);
    await p.click('[data-plano="parar"]');
    assert.equal((await p.dados()).prof.planoSono, null);
    assert.deepEqual(p.erros, []);
  },
  'dicas e médico começam recolhidos': async () => {
    const p = await abrir({ aba: 'dormir' });
    for (const id of ['#snDicas', '#snMedico']) {
      assert.equal(await p.locator(id + ' ul').isVisible(), false);
      await p.click(id + ' summary');
      assert.equal(await p.locator(id + ' ul').isVisible(), true);
    }
  },
  'som de fundo toca, troca e desliga sozinho no tempo': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.selectOption('#snTempo', '15');
    await p.click('[data-som="chuva"]');
    assert.match(await p.locator('#snSomEstado').innerText(), /Chuva tocando.*15 min/);
    await p.click('[data-som="mar"]');
    assert.equal(await p.locator('[data-som="chuva"]').getAttribute('aria-pressed'), 'false');
    await p.clock.fastForward('16:00');
    assert.equal(await p.locator('[data-som="mar"]').getAttribute('aria-pressed'), 'false');
    assert.equal(await p.evaluate(() => document.getElementById('snAudio').paused), true);
    assert.deepEqual(p.erros, []);
  },
  'cochilo avisa quando está tarde e conta o tempo': async () => {
    const cedo = await abrir({ aba: 'dormir', agora: '2026-12-23T13:00' });
    assert.doesNotMatch(await cedo.locator('#snCocAviso').innerText(), /tarde para cochilar/);
    const p = await abrir({ aba: 'dormir', agora: '2026-12-23T17:00' });
    assert.match(await p.locator('#snCocAviso').innerText(), /tarde para cochilar/);
    await p.click('#snCocIr');
    await p.evaluate(() => {
      const a = document.getElementById('snCocAudio');
      a.currentTime = 600;
    });
    await p.waitForFunction(() => document.getElementById('snCocRelogio').textContent <= '10:00');
    await p.click('#snCocIr');
    assert.equal(await p.locator('#snCocRelogio').innerText(), '20:00');
    assert.deepEqual(p.erros, []);
  },
  'vou dormir e acordei anotam a hora na noite certa': async () => {
    const p = await abrir({ aba: 'dormir', agora: '2026-12-23T23:10' });
    await p.click('[data-toque="deitar"]');
    let d = (await p.dados()).docs;
    assert.equal(d['sono-2026-12-24'].deitou, '23:10');
    assert.equal(d['sono-' + HOJE], undefined);
    assert.match(await p.locator('#snToque').innerText(), /deitou às 23:10/);
    const m = await abrir({
      aba: 'dormir',
      agora: '2026-12-23T06:30',
      docs: noite({ deitou: '23:00' }),
    });
    await m.click('[data-toque="acordar"]');
    d = (await m.dados()).docs['sono-' + HOJE];
    assert.deepEqual([d.levantou, d.h], ['06:30', 8]);
    assert.deepEqual(m.erros, []);
  },
  'desfazer apaga o toque': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.click('[data-toque="acordar"]');
    await p.click('#toast button');
    assert.equal((await p.dados()).docs['sono-' + HOJE], undefined);
  },
  'desfazer o Acordei mantém o que veio depois': async () => {
    const p = await abrir({ aba: 'dormir', docs: noite({ deitou: '23:00' }) });
    await p.click('[data-toque="acordar"]');
    await p.click('#snHoje [data-como="bem"]');
    await p.click('#toast button');
    const r = (await p.dados()).docs['sono-' + HOJE];
    assert.deepEqual([r.deitou, r.como, r.levantou, r.h], ['23:00', 'bem', undefined, undefined]);
  },
  'acordar 4 vezes deixa o treino leve': async () => {
    const p = await abrir(),
      antes = await series(p);
    await p.ir('dormir');
    await p.click('[data-acordou="4"]');
    await p.ir('exercicio');
    assert.deepEqual(
      await series(p),
      antes.map(n => Math.max(1, n - 1)),
    );
    await p.ir('dormir');
    await p.click('[data-acordou="4"]');
    assert.equal((await p.dados()).docs['sono-' + HOJE]?.acordou, undefined);
  },
  'sono em falta e gráfico do mês': async () => {
    const docs = {};
    for (const d of ['21', '22', '23'])
      docs['sono-2026-12-' + d] = { type: 'sono', date: '2026-12-' + d, h: 5, at: 1 };
    const p = await abrir({ aba: 'dormir', docs });
    assert.match(await p.locator('#snFalta').innerText(), /Faltam 6 horas[\s\S]*30 minutos/);
    assert.equal(await p.locator('#snMes .sn-mes i').count(), 30);
    assert.equal(await p.locator('#snMes .sn-mes .ruim').count(), 3);
    assert.deepEqual(p.erros, []);
  },
  'cochilo de 10, 20 ou 30 minutos': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.click('[data-cochilo="30"]');
    assert.equal(await p.locator('#snCocRelogio').innerText(), '30:00');
    assert.match(await p.locator('#snCocIr').innerText(), /30 minutos/);
    await p.reload();
    await p.waitForTimeout(250);
    assert.equal(await p.locator('#snCocRelogio').innerText(), '30:00');
  },
  'gráfico de sono e treino aparece com 3 treinos avaliados': async () => {
    const docs = {};
    for (const [d, como, fb] of [
      ['18', 'bem', 'bom'],
      ['20', 'bem', 'facil'],
      ['22', 'mal', 'dificil'],
    ]) {
      const date = '2026-12-' + d;
      docs['sono-' + date] = { type: 'sono', date, como, at: 1 };
      docs['treino-' + date] = { type: 'treino', date, kind: 'forca', min: 30, ids: [], fb, at: 1 };
    }
    const p = await abrir({ aba: 'dormir', docs });
    assert.match(await p.locator('#snTreino').innerText(), /2 de 2 treinos foram bem/);
    assert.equal(await p.locator('#snTreino .bar').count(), 2);
    assert.deepEqual(p.erros, []);
  },
  'salvar o perfil não apaga o plano de 2 semanas': async () => {
    const plano = { ini: HOJE, de: ['23:00', '07:00'], para: ['22:00', '06:00'] };
    const p = await abrir({ aba: 'perfil', prof: { planoSono: plano } });
    await p.evaluate(() => document.getElementById('f').requestSubmit());
    await p.waitForTimeout(100);
    assert.deepEqual((await p.dados()).prof.planoSono, plano);
  },
  'apagar os horários tira as horas calculadas': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.fill('#snDeitou', '01:30');
    await p.fill('#snLevantou', '07:00');
    await p.fill('#snLevantou', '');
    assert.equal((await p.dados()).docs['sono-' + HOJE].h, undefined);
  },
  'plano concluído pode virar o horário de costume': async () => {
    const planoSono = { ini: '2026-12-01', de: ['23:30', '07:30'], para: ['23:00', '07:00'] };
    const p = await abrir({ aba: 'dormir', prof: { planoSono } });
    await p.click('[data-plano="usar"]');
    const prof = (await p.dados()).prof;
    assert.deepEqual([prof.hdorme, prof.hacorda, prof.planoSono], ['23:00', '07:00', null]);
  },
  'cochilo e som de fundo não tocam juntos': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.click('[data-som="chuva"]');
    await p.click('#snCocIr');
    assert.equal(await p.locator('[data-som="chuva"]').getAttribute('aria-pressed'), 'false');
    await p.click('[data-som="mar"]');
    assert.match(await p.locator('#snCocIr').innerText(), /Começar/);
    assert.deepEqual(p.erros, []);
  },
  'dados antigos ou estranhos de fator e plano não quebram': async () => {
    const p = await abrir({
      aba: 'dormir',
      docs: noite({ como: 'mal', fatores: 3 }),
      prof: { planoSono: { ini: 'x', de: ['23:00', '07:00'], para: ['22:00', '06:00'] } },
    });
    assert.doesNotMatch(await p.locator('#dormir').innerText(), /NaN|undefined/);
    assert.deepEqual(p.erros, []);
  },
  'noite curta de amanhã adianta o dia e alivia o treino, e dá para desfazer': async () => {
    const prof = { hdorme: '23:00', hacorda: '07:00', hjan: '19:30' };
    const p = await abrir({ aba: 'dormir', prof });
    await p.click('#snIdeal summary:has-text("Vou acordar mais cedo")');
    await p.fill('#snCurta', '04:00');
    await p.click('#snIdeal [data-curta="salvar"]');
    assert.equal((await p.dados()).docs['acordar-2026-12-24'].curta, 1);
    const texto = await p.locator('#snIdeal').innerText();
    assert.match(texto, /Deite às 20:00/);
    assert.match(texto, /Jante até 17:30/);
    assert.match(texto, /cochile 20 minutos/);
    await p.click('#snIdeal [data-curta="desfazer"]');
    assert.equal((await p.dados()).docs['acordar-2026-12-24'], undefined);
    assert.deepEqual(p.erros, []);
  },
  'no dia da noite curta o treino fica mais leve': async () => {
    const curta = { type: 'acordar', date: HOJE, h: '04:00', curta: 1, at: 1 };
    const a = await abrir(),
      b = await abrir({ docs: { ['acordar-' + HOJE]: curta } });
    assert.deepEqual(
      await series(b),
      (await series(a)).map(n => Math.max(1, n - 1)),
    );
    assert.deepEqual(b.erros, []);
  },
  'teste de 1 semana começa, marca o dia e compara': async () => {
    const p = await abrir({ aba: 'dormir' });
    await p.click('[data-teste="cafe"]');
    assert.equal((await p.dados()).docs.testesono.muda, 'cafe');
    const docs = { testesono: { type: 'testesono', date: '2026-12-13', muda: 'cafe', at: 1 } };
    for (let d = 7; d <= 20; d++) {
      const date = '2026-12-' + String(d).padStart(2, '0');
      docs['sono-' + date] = { type: 'sono', date, h: d < 14 ? 5 : 8, at: 1 };
    }
    const q = await abrir({ aba: 'dormir', docs });
    assert.match(await q.locator('#snTeste').innerText(), /Semana antes\s+5,0 h, 7 de 7 ruins/);
    assert.deepEqual(q.erros, []);
  },
  'quarto em dia dá uma dica para o que mais atrapalha': async () => {
    const p = await abrir({ aba: 'dormir' });
    for (const [k, v] of [
      ['luz', 1],
      ['barulho', 2],
      ['calor', 0],
      ['colchao', 0],
    ])
      await p.click(`[data-q="${k}"][data-v="${v}"]`);
    assert.match(await p.locator('#snQuarto').innerText(), /protetor de ouvido/);
    assert.deepEqual(p.erros, []);
  },
});
