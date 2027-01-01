// QA: entrada com seis perfis (ideias 120, 121, 123 e 126). Uso: node tests/navegador/entrada.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');
const sem = p => A.deepEqual(p.erros, []);
const PERFIS = ['iniciante', 'saude', 'musculo', 'peso', 'forca', 'corredor'];
const SAUDE = {
  nada: {},
  bloqueio: { doe: ['cardio'] },
  gravidez: { sexo: 'f', doe: ['gest'] },
  transtorno: { doe: ['ta'] },
  menor: { idade: '15' },
  magro: { peso: '50', altura: '175' },
  dor: { lim: ['joelho'] },
  alergia: { temAlergia: 'sim', alergias: ['ovo'] },
};
const nova = async (extra = {}) => {
  const p = await abrir({ boasVindas: true, prof: null, aba: 'inicio', ...extra });
  await p.waitForSelector('#bv[open]');
  return p;
};
const com = async (opcoes, f) => {
  const p = await nova(opcoes);
  try {
    await f(p);
    sem(p);
  } finally {
    await p.context().close();
  }
};
const clicar = (p, s) => p.click(`#bv ${s}`);
const marcar = (p, nome, valor) => p.click(`#bv label:has([name="${nome}"][value="${valor}"])`);
const ateSaude = async (p, perfil) => {
  await clicar(p, `[data-perfil=${perfil}]`);
  await p.click('#bvOk');
  await p.fill('#bv [name=idade]', '34');
  await p.fill('#bv [name=peso]', '78');
  await p.fill('#bv [name=altura]', '172');
  await p.click('#bvOk');
  await marcar(p, 'tem', 'nao');
  await marcar(p, 'temAlergia', 'nao');
  await p.click('#bvOk');
};
const fim = async p => {
  await p.click('#bvOk');
  if (await p.$('#bvFimOk')) await p.click('#bvFimOk');
};

const T = {
  'seis perfis x saúde: a saúde vale acima do perfil': () =>
    com({}, async p => {
      const r = await p.evaluate(
        ([perfis, saudes]) =>
          perfis.flatMap(perfil =>
            Object.entries(saudes).map(([nome, s]) => {
              const R = window.EntradaRegras;
              const d = Object.assign(R.novo(), {
                perfil,
                sexo: 'm',
                idade: '34',
                peso: '78',
                altura: '172',
                tem: s.doe || s.lim ? 'sim' : 'nao',
                temAlergia: 'nao',
                ok: true,
                ...s,
              });
              const c = R.cuidados(d),
                o = R.respostas(d, true);
              const q = R.perguntas(d).map(x => x.id);
              return { perfil, nome, c, o, q };
            }),
          ),
        [PERFIS, SAUDE],
      );
      A.equal(r.length, 48);
      for (const { perfil, nome, c, o, q } of r) {
        const onde = `${perfil}/${nome}`;
        A.equal(c.trava, ['bloqueio', 'gravidez'].includes(nome), onde);
        const semMeta = ['gravidez', 'transtorno', 'menor'].includes(nome);
        if (semMeta || (perfil == 'peso' && nome == 'magro')) {
          A.equal(c.semMeta, true, onde);
          A.equal(o.obj, 'saude', onde);
          if (perfil == 'peso') A.ok(!q.includes('nums'), onde);
        }
        if (['bloqueio', 'dor', 'menor', 'gravidez'].includes(nome)) A.equal(c.calmo, true, onde);
        if (nome == 'alergia') A.deepEqual(o.alergias, ['ovo'], onde);
        A.equal(o.perfilEntrada, perfil, onde);
        A.equal(o.pendente, '', onde);
      }
    }),
  'sem autorização, a saúde não é gravada': () =>
    com({}, async p => {
      const o = await p.evaluate(() => {
        const R = window.EntradaRegras;
        const d = Object.assign(R.novo(), { tem: 'sim', doe: ['has'], temAlergia: 'nao' });
        return R.respostas(d, false);
      });
      A.equal(o.doe, undefined);
      A.equal(o.pendente, '1');
    }),
  'a rotina numa frase vira horários e o treino cabe fora deles (121)': () =>
    com({}, async p => {
      const r = await p.evaluate(() => {
        const R = window.EntradaRotina;
        const l = R.ler(
          'Acordo às 6h, trabalho das 8h às 17h30, almoço meio-dia, janto às 8 e durmo às 11',
        );
        return { l: l.map(x => `${x.n} ${x.h}`), campos: R.campos(l, 45), nada: R.ler('não sei') };
      });
      A.deepEqual(r.l, [
        'Acordar 06:00',
        'Ocupado desde 08:00',
        'Almoço 12:00',
        'Ocupado até 17:30',
        'Jantar 20:00',
        'Dormir 23:00',
      ]);
      A.equal(r.campos.hora, '18:00');
      A.equal(r.campos.compromissos[0].ate, '17:30');
      A.equal(r.campos.hcafe, undefined);
      A.deepEqual(r.nada, []);
    }),
  'entrada inteira grava perfil, rotina e gosto, com desfazer (120)': () =>
    com({}, async p => {
      await marcar(p, 'sexo', 'm');
      await ateSaude(p, 'forca');
      await marcar(p, 'p-local', 'academia');
      await marcar(p, 'p-mov', 'puxar');
      await p.click('#bvOk');
      await p.fill('#bv textarea', 'janto às 20h e durmo às 23h');
      await p.click('#bvOk');
      A.equal(await p.locator('#bv .en-hora').count(), 2);
      await p.click('#bvOk');
      await clicar(p, '[data-v="-1"]');
      await p.clock.runFor(400);
      await clicar(p, '[data-desfaz]');
      await clicar(p, '[data-v="1"]');
      await p.clock.runFor(400);
      await p.click('#bvOk');
      await fim(p);
      const o = (await p.dados()).prof;
      A.deepEqual(
        [o.perfilEntrada, o.obj, o.obj2, o.local, o.mov, o.hjan, o.pendente],
        ['forca', 'musculo', 'forca', 'academia', 'puxar', '20:00', ''],
      );
      A.deepEqual(o.food, { frango: 1 });
    }),
  'alergia tira a carta do alimento': () =>
    com({}, async p => {
      await p.click('#bvOk');
      await p.fill('#bv [name=idade]', '34');
      await p.fill('#bv [name=peso]', '78');
      await p.fill('#bv [name=altura]', '172');
      await p.click('#bvOk');
      await marcar(p, 'tem', 'nao');
      await marcar(p, 'temAlergia', 'sim');
      await marcar(p, 'alergias', 'ovo');
      await marcar(p, 'ok', '1');
      for (let i = 0; i < 3; i++) await p.click('#bvOk');
      const nomes = [];
      while (await p.$('#bv .en-carta b')) {
        nomes.push(await p.textContent('#bv .en-carta b'));
        await clicar(p, '[data-v="0"]');
        await p.clock.runFor(400);
      }
      A.ok(nomes.includes('Frango'));
      A.ok(!nomes.includes('Ovo'), nomes.join());
    }),
  'uma pergunta por dia no Início; "Hoje não" some e a resposta grava (123)': () =>
    com({ novasTelas: true }, async p => {
      await ateSaude(p, 'musculo');
      for (let i = 0; i < 3; i++) await p.click('#bvOk');
      await fim(p);
      /* na primeira semana a pergunta espera o passo do dia: encerra o guia */
      await p.evaluate(() => {
        Guardado.gravar('passo-prato-semana', '{"fim":true}');
        render();
      });
      await p.click('#diaR > summary');
      await p.waitForSelector('#enDia [data-r]');
      A.match(await p.textContent('#enDia'), /Quanto você se exercita/);
      await p.click('#enDia [data-r="1"]');
      A.equal((await p.dados()).prof.nivel, 'int');
      await p.waitForSelector('#enDia', { state: 'hidden' });
    }),
  'trocar de perfil pelo Perfil mostra o que muda e não apaga respostas': () =>
    com({ novasTelas: true }, async p => {
      await ateSaude(p, 'musculo');
      await marcar(p, 'p-local', 'casa');
      for (let i = 0; i < 3; i++) await p.click('#bvOk');
      await fim(p);
      const antes = (await p.dados()).prof;
      await p.ir('perfil');
      await p.click('#enPerfil');
      await clicar(p, '[data-perfil=peso]');
      await p.click('#bvOk');
      await marcar(p, 'p-nums', 'nao');
      await p.click('#bvOk');
      A.match(await p.textContent('#bv'), /O que vai mudar/);
      await p.click('#bvOk');
      const o = (await p.dados()).prof;
      A.equal(o.perfilEntrada, 'peso');
      A.equal(o.nums, 'nao');
      for (const k of ['idade', 'peso', 'altura', 'local', 'hora']) A.equal(o[k], antes[k], k);
    }),
  'sair no meio guarda o digitado e não volta a abrir': () =>
    com({}, async p => {
      await ateSaude(p, 'saude');
      await p.click('#bvDepois');
      await p.waitForSelector('#bv', { state: 'detached' });
      const o = (await p.dados()).prof;
      A.equal(o.perfilEntrada, 'saude');
      A.equal(o.pendente, '', 'a saúde já tinha sido respondida');
    }),
  'em 320 px com letra grande nada passa da tela': () =>
    com({ largura: 320 }, async p => {
      await p.evaluate(() => (document.documentElement.style.fontSize = '20px'));
      const cabe = () =>
        p.evaluate(() => {
          const d = document.getElementById('bv');
          return d.scrollWidth <= d.clientWidth + 1;
        });
      A.ok(await cabe(), 'escolha');
      await ateSaude(p, 'corredor');
      A.ok(await cabe(), 'perguntas');
      await p.click('#bvOk');
      await p.fill('#bv textarea', 'acordo às 6h e janto às 20h');
      await p.click('#bvOk');
      A.ok(await cabe(), 'rotina');
      await p.click('#bvOk');
      A.ok(await cabe(), 'cartas');
    }),
  'sem 3D, entra o desenho simples e as perguntas são as mesmas': () =>
    com({}, async p => {
      await p.waitForSelector('#bv .en-2d');
      await ateSaude(p, 'iniciante');
      A.equal(await p.locator('#bv [name=p-tempo]').count(), 3);
    }),
};
rodar(T);
