const assert = require('node:assert/strict');
const { abrir, rodar } = require('./lib.cjs');

const obj = async p => (await p.dados()).docs.objetivo;
const comecar = async (p, nome) => {
  await p.click(`#objS button:has-text("${nome}")`);
  await p.click('#objS form button:has-text("Começar o plano")');
};
const semErros = p => assert.deepEqual(p.erros, []);
const semSobra = async p =>
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    'rolagem lateral',
  );

rodar({
  'mostra os cinco planos sem erros nem rolagem lateral': async () => {
    const p = await abrir({ largura: 320 });
    assert.equal(await p.locator('#objS button[data-a^="ver:"]').count(), 5);
    await semSobra(p);
    semErros(p);
  },
  '5 km: começa, roda o cronômetro, termina e exige descanso': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira corrida');
    await p.click('#objS button:has-text("Começar sessão")');
    assert.match(await p.textContent('#objS [data-relogio]'), /Aquecimento.*5:00/s);
    await p.clock.fastForward(301000);
    await p.clock.runFor(500);
    assert.match(await p.textContent('#objS [data-q]'), /Corra/);
    await p.click('#objS button:has-text("Terminei")');
    await p.click('#objS button:has-text("Deu certo")');
    assert.equal((await obj(p)).planos.corrida.passo, 1);
    assert.match(await p.textContent('#objS'), /descanso/);
    await semSobra(p);
    semErros(p);
  },
  '5 km: cronômetro chega ao fim e pergunta como foi': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira corrida');
    await p.click('#objS button:has-text("Começar sessão")');
    await p.clock.fastForward(29 * 60000);
    await p.clock.runFor(500);
    assert.equal(await p.locator('#objS button[data-a="fim:ok"]').count(), 1);
    semErros(p);
  },
  'sinal de alerta para o plano até marcar a liberação': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira barra');
    await p.click('#objS button:has-text("Começar sessão")');
    await p.click('#objS button:has-text("Parei por um sinal")');
    assert.match(await p.textContent('#objS'), /Planos parados/);
    assert.equal(await p.locator('#objS button[data-a]').count(), 0);
    await p.click('#objS button:has-text("Voltar aos planos")');
    assert.equal((await obj(p)).planos.barra.pausa, true);
    await p.check('#objS input[name=lib]');
    await p.click('#objS button:has-text("Voltar aos planos")');
    assert.equal((await obj(p)).planos.barra.pausa, false);
    semErros(p);
  },
  'pós-parto: recusa sem liberação e não apaga o que foi preenchido': async () => {
    const p = await abrir({ prof: { sexo: 'f' } });
    await p.click('#objS button:has-text("Pós-parto")');
    await p.fill('#objS input[name=parto]', '2026-11-01');
    await p.check('#objS input[value=nao]');
    await p.click('#objS button:has-text("Começar o plano")');
    assert.match(await p.textContent('#objS [role=alert]'), /liberação/);
    assert.equal(await p.inputValue('#objS input[name=parto]'), '2026-11-01');
    await p.check('#objS input[name=lib]');
    await p.click('#objS button:has-text("Começar o plano")');
    assert.equal((await obj(p)).planos.posparto.parto, '2026-11-01');
    await semSobra(p);
    semErros(p);
  },
  'lesão: escolhe o local; no outro dia pergunta se piorou': async () => {
    const docs = {
      objetivo: {
        type: 'objetivo',
        ativo: 'lesao',
        planos: { lesao: { passo: 7, regiao: 'ombro', ult: '2026-12-21' } },
      },
    };
    const p = await abrir({ docs });
    assert.match(await p.textContent('#objS'), /pioraram/);
    await p.click('#objS button:has-text("Pioraram")');
    assert.equal((await obj(p)).planos.lesao.passo, 5);
    assert.match(await p.textContent('#objS'), /Ombro|braço/);
    semErros(p);
  },
  'pressão alta: confere a pressão antes de começar': async () => {
    const p = await abrir({ prof: { doe: ['has'] } });
    /* com pressão alta, corrida e futebol pedem a liberação marcada */
    await comecar(p, 'Fortalecimento');
    await p.check('#objS input[name=lib]');
    await p.click('#objS form button:has-text("Começar o plano")');
    await p.click('#objS button:has-text("Começar sessão")');
    await p.fill('#pcS', '190');
    await p.fill('#pcD', '110');
    await p.click('#pc button.btn');
    assert.equal(await p.locator('#objS button:has-text("Terminei")').count(), 0);
    await p.fill('#pcS', '125');
    await p.fill('#pcD', '80');
    await p.click('#pc button.btn');
    await p.click('#objS button:has-text("Terminei")');
    semErros(p);
  },
  'pós-parto: fase 2 só depois de confirmar a cicatrização': async () => {
    const docs = {
      objetivo: {
        type: 'objetivo',
        ativo: 'posparto',
        planos: {
          posparto: { passo: 6, parto: '2026-11-01', ult: '2026-12-20', viu: '2026-12-23' },
        },
      },
    };
    const p = await abrir({ docs, prof: { sexo: 'f' } });
    assert.match(await p.textContent('#objS'), /Fase 1 de 4/);
    await p.click('#objS button:has-text("Sim, cicatrizou")');
    assert.match(await p.textContent('#objS'), /Fase 2 de 4/);
    semErros(p);
  },
  'perfil que pede médico não deixa começar': async () => {
    const p = await abrir({ prof: { doe: ['cardio'] } });
    await p.click('#objS button:has-text("Primeira corrida")');
    assert.match(await p.textContent('#objS'), /liberação do médico/);
    assert.equal(await p.locator('#objS form').count(), 0);
    semErros(p);
  },
  'trocar de plano guarda o progresso; recomeçar pede dois toques': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira corrida');
    await p.click('#objS button:has-text("Começar sessão")');
    await p.click('#objS button:has-text("Terminei")');
    await p.click('#objS button:has-text("Deu certo")');
    await p.click('#objS button:has-text("Trocar de plano")');
    await p.click('#objS button:has-text("Primeira corrida")');
    assert.equal((await obj(p)).planos.corrida.passo, 1);
    await p.click('#objS button:has-text("Recomeçar do zero")');
    assert.equal((await obj(p)).planos.corrida.passo, 1);
    await p.click('#objS button:has-text("Toque de novo")');
    assert.equal((await obj(p)).planos.corrida, undefined);
    semErros(p);
  },
  'o treino normal e o progresso sobrevivem ao recarregar': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira barra');
    await p.reload();
    await p.waitForTimeout(300);
    assert.match(await p.textContent('#objS'), /Primeira barra fixa/);
    assert.ok((await p.locator('#exList details').count()) > 0);
    semErros(p);
  },
});
