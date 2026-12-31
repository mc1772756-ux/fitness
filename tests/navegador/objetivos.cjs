const assert = require('node:assert/strict');
const { abrir: abrirApp, rodar } = require('./lib.cjs');

// Os planos vêm recolhidos: abre a seção antes de tocar neles.
const abrir = async opcoes => {
  const p = await abrirApp(opcoes);
  await p.evaluate(() =>
    document.querySelectorAll('#objS details:not([open]) > summary').forEach(s => s.click()),
  );
  return p;
};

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
  'homem não vê pós-parto nem gestação, mesmo com o plano já começado': async () => {
    const docs = {
      objetivo: {
        type: 'objetivo',
        ativo: 'posparto',
        planos: { posparto: { passo: 3, parto: '2026-11-01' } },
      },
    };
    const p = await abrir({ prof: { sexo: 'm', doe: ['gest'] }, docs });
    assert.equal(await p.locator('#objS button[data-a^="ver:"]').count(), 9);
    assert.doesNotMatch(await p.textContent('#objS'), /Pós-parto/);
    assert.doesNotMatch(await p.textContent('#exercicio'), /gravidez|amamenta/i);
    await p.ir('perfil');
    assert.ok(await p.locator('#doe-gest').isHidden());
    assert.ok(!(await p.locator('label:has(#doe-gest)').isVisible()));
    assert.equal((await obj(p)).planos.posparto.passo, 3);
    semErros(p);
  },
  'salvar como homem não apaga a gestação guardada': async () => {
    const prof = { sexo: 'f', doe: ['gest'], lib: 'sim', ok: ['1'] };
    const p = await abrir({ prof, aba: 'perfil' });
    await p.evaluate(() => document.querySelectorAll('#f details').forEach(d => (d.open = true)));
    await p.click('label:has(#sexo-m)');
    await p.fill('#idade', '36');
    await p.click('#f button:not([type=button])');
    const d = (await p.dados()).prof;
    assert.deepEqual([d.sexo, d.idade, d.doe], ['m', '36', ['gest']]);
    semErros(p);
  },
  'boas-vindas: escolher Masculino esconde a gestação': async () => {
    const p = await abrir({ boasVindas: true, prof: null });
    const gest = p.locator('#bv label:has(input[value=gest])');
    // o sexo é marcado na escolha do perfil; a gestação fica na etapa de saúde
    await p.click('#bv label:has(input[name=sexo][value=m])');
    await p.click('#bv [data-perfil=saude]');
    await p.click('#bvOk');
    await p.fill('#bv [name=idade]', '34');
    await p.fill('#bv [name=peso]', '70');
    await p.fill('#bv [name=altura]', '170');
    await p.click('#bvOk');
    assert.equal(await gest.getAttribute('hidden'), '');
    await p.click('#bvVolta');
    await p.click('#bvVolta');
    await p.click('#bv label:has(input[name=sexo][value=f])');
    await p.click('#bvOk');
    await p.click('#bvOk');
    assert.equal(await gest.getAttribute('hidden'), null);
    semErros(p);
  },
  'sem perfil respondido, ou sem sexo, o pós-parto não aparece': async () => {
    for (const prof of [null, { sexo: '' }, { sexo: 'f', idade: '' }, { pendente: '1' }]) {
      const p = await abrir({ prof });
      if (await p.locator('#bv[open]').count()) await p.click('#bvDepois');
      assert.equal(await p.locator('#objS button[data-a^="ver:"]').count(), 9);
      assert.doesNotMatch(await p.textContent('#objS'), /Pós-parto/);
      semErros(p);
      await p.context().close();
    }
  },
  'boas-vindas e perfil começam sem sexo marcado': async () => {
    const p = await abrir({ boasVindas: true, prof: null });
    assert.ok(await p.locator('#bv[open]').count());
    assert.equal(await p.locator('#bv input[name=sexo]:checked').count(), 0);
    assert.equal(await p.locator('#f input[name=sexo]:checked').count(), 0);
    semErros(p);
  },
  'trocar o sexo no perfil mostra e esconde na hora': async () => {
    const docs = {
      objetivo: {
        type: 'objetivo',
        ativo: 'posparto',
        planos: { posparto: { passo: 3, parto: '2026-11-01' } },
      },
    };
    const p = await abrir({ prof: { sexo: 'f', doe: ['gest'], lib: 'sim' }, docs, aba: 'perfil' });
    const sexo = async v => {
      await p.evaluate(x => {
        const r = document.getElementById('sexo-' + x);
        r.closest('details').open = true;
      }, v);
      await p.click(`label:has(#sexo-${v})`);
    };
    await sexo('m');
    await p.ir('exercicio');
    assert.doesNotMatch(await p.textContent('#objS'), /Pós-parto/);
    await p.ir('perfil');
    await sexo('f');
    await p.ir('exercicio');
    assert.match(await p.textContent('#objS'), /Pós-parto/);
    assert.equal((await obj(p)).planos.posparto.passo, 3);
    assert.deepEqual((await p.dados()).prof.doe, ['gest']);
    semErros(p);
  },
  'mostra os dez planos sem erros nem rolagem lateral': async () => {
    const p = await abrir({ largura: 320, prof: { sexo: 'f' } });
    assert.equal(await p.locator('#objS button[data-a^="ver:"]').count(), 10);
    await semSobra(p);
    semErros(p);
  },
  '5 km: começa, roda o cronômetro, termina e exige descanso': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira corrida');
    await p.click('#objS button:has-text("Começar treino do plano")');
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
    await p.click('#objS button:has-text("Começar treino do plano")');
    await p.clock.fastForward(29 * 60000);
    await p.clock.runFor(500);
    assert.equal(await p.locator('#objS button[data-a="fim:ok"]').count(), 1);
    semErros(p);
  },
  'sinal de alerta para o plano até marcar a liberação': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira barra');
    await p.click('#objS button:has-text("Começar treino do plano")');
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
    await p.click('#objS button:has-text("Começar treino do plano")');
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
  'barriga: anota o ponto de partida, mostra o histórico e recusa número errado': async () => {
    const p = await abrir({ largura: 320 });
    await comecar(p, 'Reduzir a barriga');
    await p.click('#objS button:has-text("Começar treino do plano")');
    await p.click('#objS button:has-text("Terminei")');
    await p.fill('#objS [data-teste=cintura]', '9');
    await p.click('#objS button:has-text("Deu certo")');
    assert.match(await p.textContent('#objS [data-testes] [role=alert]'), /40 a 200/);
    assert.equal((await obj(p)).planos.barriga.passo, 0);
    await p.fill('#objS [data-teste=cintura]', '92,5');
    await p.fill('#objS [data-teste=prancha]', '20');
    await p.click('#objS button:has-text("Deu certo")');
    const e = (await obj(p)).planos.barriga;
    assert.deepEqual(
      e.testes.map(t => t.v),
      [92.5, 20],
    );
    assert.equal(e.passo, 1);
    assert.match(await p.textContent('#objS'), /Seus testes.*92,5 cm/s);
    await semSobra(p);
    await p.click('#objS button:has-text("Recomeçar do zero")');
    await p.click('#objS button:has-text("Toque de novo")');
    await p.click('#objS form button:has-text("Começar o plano")');
    assert.equal((await obj(p)).planos.barriga.passo, 0);
    assert.equal((await obj(p)).planos.barriga.testes.length, 2);
    semErros(p);
  },
  'trocar de plano guarda o progresso; recomeçar pede dois toques': async () => {
    const p = await abrir();
    await comecar(p, 'Primeira corrida');
    await p.click('#objS button:has-text("Começar treino do plano")');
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
