const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Mocks do navegador: fala (speechSynthesis) e reconhecimento (SpeechRecognition).
const MOCK = () => {
  window.__fala = [];
  window.__cancel = 0;
  window.__abort = 0;
  window.__recs = [];
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    cancel() {
      window.__cancel++;
    },
    speak(u) {
      window.__fala.push(u.text);
    },
    getVoices() {
      return [];
    },
    pause() {},
    resume() {},
  };
  Object.defineProperty(window, 'speechSynthesis', {
    value: synth,
    configurable: true,
    writable: true,
  });
  window.SpeechSynthesisUtterance = function (t) {
    this.text = t;
  };
  window.SpeechRecognition = function () {
    window.__recs.push(this);
    this.start = () => {
      this.started = true;
    };
    this.abort = () => {
      window.__abort++;
      this.started = false;
    };
    this.stop = () => {
      this.started = false;
    };
  };
};
// Microfone com permissão 'granted' e getUserMedia respondendo 'gum' (ok ou nome do erro).
const PERM_FN = gum => {
  Object.defineProperty(navigator, 'permissions', {
    value: { query: async () => ({ state: 'granted' }) },
    configurable: true,
  });
  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: async () => {
        if (gum === 'ok') return { getTracks: () => [{ stop() {} }] };
        throw Object.assign(new Error(gum), { name: gum });
      },
    },
    configurable: true,
  });
};
const COM_PERM = gum =>
  '(' + MOCK.toString() + ')();(' + PERM_FN.toString() + ')(' + JSON.stringify(gum) + ');';
const SEM_FALA = () => {
  Object.defineProperty(window, 'speechSynthesis', { value: undefined, configurable: true });
};

// helpers
const fala = p => p.evaluate(() => window.__fala.slice());
const digitos = p => p.evaluate(() => window.__fala.filter(x => /^\d+$/.test(x)));
const txt = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? null, s);
const passoTxt = p => txt(p, '#play .in p');
const h2 = p => txt(p, '#play h2');
const reps = p =>
  p.evaluate(() => +document.querySelector('#play .in p').textContent.match(/(\d+) repetições/)[1]);
// Começa o treino e, por padrão, pula o aquecimento (marcha) para cair no exercício.
const iniciar = async (p, ids = ['perdigueiro'], aquecer = false) => {
  await p.evaluate(ids => play(ids, 'forca'), ids);
  if (!aquecer) {
    // pula o aquecimento, a série leve e o descanso de 30 s, para cair na primeira série
    for (let k = 0; k < 3; k++) await p.click('#nx');
    await espera(p, 300);
  }
};
const ligar = p => p.click('#vozOn');
const ouve = (p, t) =>
  p.evaluate(
    t =>
      window.__recs
        .at(-1)
        .onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: t } }] }),
    t,
  );
const cmd = (p, t) => p.evaluate(t => Voz.comando(t), t);
const espera = (p, ms) => p.clock.runFor(ms);

// t: abre o app com os mocks, roda o teste e confere erros JS
const t =
  (fn, claude = MOCK) =>
  async () => {
    const p = await abrir({ claude, aba: 'exercicio' });
    try {
      await fn(p);
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    } finally {
      await p.context().close();
    }
  };

rodar({
  '00a eco do alerta não repete o alerta': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozMic');
    await cmd(p, 'senti uma dor');
    const n = (await fala(p)).length;
    await ouve(p, 'com dor no peito falta de ar ou tontura');
    A.equal((await fala(p)).length, n);
  }),
  '00b "sem dor" e "vai para cima" não disparam nada': t(async p => {
    await iniciar(p);
    await ligar(p);
    A.equal(await cmd(p, 'estou sem dor'), null);
    A.equal(await cmd(p, 'não sinto tontura'), null);
    A.equal(await cmd(p, 'vai para cima'), null);
    A.equal(await cmd(p, 'para'), 'pausar');
  }),
  '01 voz começa desligada e não fala': t(async p => {
    await iniciar(p);
    A.deepEqual(await fala(p), []);
    A.equal(await p.evaluate(() => Voz.ligada), false);
    A.equal(await txt(p, '#vozOn'), 'Ligar voz');
    A.notEqual(await p.evaluate(() => localStorage.getItem('passo-prato-voz')), '1');
  }),
  '02 ligar voz fala o exercício e persiste': t(async p => {
    await iniciar(p);
    await ligar(p);
    const f = await fala(p);
    A.ok(
      f.some(x => x.startsWith('Perdigueiro. Série 1 de')),
      'fala: ' + JSON.stringify(f),
    );
    A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-voz')), '1');
    A.equal(await txt(p, '#vozOn'), 'Desligar voz');
  }),
  '03 contagem de ritmo conta 1..N e o outro lado': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozConta');
    const N = await reps(p);
    await espera(p, 3000 * N);
    A.deepEqual(
      await digitos(p),
      Array.from({ length: N }, (_, i) => String(i + 1)),
    );
    await espera(p, 3000);
    A.ok((await fala(p)).includes('Agora o outro lado.'));
    await espera(p, 3000 * N);
    const d = await digitos(p);
    A.deepEqual(d, [
      ...Array.from({ length: N }, (_, i) => String(i + 1)),
      ...Array.from({ length: N }, (_, i) => String(i + 1)),
    ]);
    A.match(await txt(p, '#vozNum'), /lado 2/);
  }),
  '04 pausar e continuar a contagem': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozConta');
    await espera(p, 3000);
    A.deepEqual(await digitos(p), ['1']);
    await cmd(p, 'pausar');
    A.equal(await txt(p, '#vozConta'), 'Contar ritmo');
    await espera(p, 9000);
    A.deepEqual(await digitos(p), ['1'], 'contou durante a pausa');
    await espera(p, 1500);
    await cmd(p, 'continuar');
    await espera(p, 3000);
    A.deepEqual(await digitos(p), ['1', '2']);
    A.equal(await txt(p, '#vozConta'), 'Parar contagem');
  }),
  '05 comandos próximo, voltar, repetir, pausar (Voz.comando)': t(async p => {
    await iniciar(p);
    await ligar(p);
    A.equal(await cmd(p, 'próximo'), 'proximo');
    A.equal(await h2(p), 'Descanse');
    await espera(p, 1500);
    A.equal(await cmd(p, 'voltar'), 'voltar');
    A.equal(await h2(p), 'Perdigueiro');
    await espera(p, 1500);
    const n = (await fala(p)).length;
    A.equal(await cmd(p, 'repetir'), 'repetir');
    A.ok((await fala(p)).length > n);
    A.ok((await fala(p)).at(-1).startsWith('Perdigueiro.'));
    await espera(p, 1500);
    await p.click('#vozConta');
    A.equal(await cmd(p, 'pausar'), 'pausar');
    A.equal(await txt(p, '#vozConta'), 'Contar ritmo');
  }),
  '06 comandos chegam pelo onresult do reconhecimento': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozMic');
    A.equal(await p.evaluate(() => window.__recs.length), 1);
    await espera(p, 22000);
    await ouve(p, 'próximo');
    A.equal(await h2(p), 'Descanse');
    // Enquanto a voz do app fala, o microfone é ignorado; espera a fala acabar.
    await espera(p, 22000);
    await ouve(p, 'voltar');
    A.equal(await h2(p), 'Perdigueiro');
  }),
  '07 frase longa é ignorada': t(async p => {
    await iniciar(p);
    await ligar(p);
    const n = (await fala(p)).length;
    A.equal(await cmd(p, 'eu quero pausar agora mesmo daqui'), null);
    A.equal(await h2(p), 'Perdigueiro');
    A.equal((await fala(p)).length, n);
  }),
  '08 alerta de dor pausa e fala 192': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozConta');
    A.equal(await cmd(p, 'estou sentindo dor no peito'), 'alerta');
    A.ok((await fala(p)).at(-1).includes('192'));
    A.equal(await txt(p, '#vozConta'), 'Contar ritmo');
  }),
  '09 3-2-1 no cronômetro': t(async p => {
    await iniciar(p, ['perdigueiro'], true);
    await ligar(p);
    await espera(p, 177200);
    await espera(p, 3000);
    const d = await digitos(p);
    A.deepEqual(d.slice(0, 3), ['3', '2', '1'], 'digitos: ' + JSON.stringify(d));
  }),
  '10 fechar o treino desliga microfone e fala': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozMic');
    A.equal(await p.evaluate(() => window.__recs.length), 1);
    const abortes = await p.evaluate(() => window.__abort);
    await p.click('#quit');
    A.equal(await p.evaluate(() => document.getElementById('dlg').open), false);
    A.ok((await p.evaluate(() => window.__abort)) > abortes, 'microfone não foi desligado');
    A.ok((await p.evaluate(() => window.__cancel)) > 0, 'fala não foi cancelada');
    A.equal(await p.evaluate(() => window.__recs.length), 1, 'microfone reiniciou');
  }),
  '11 microfone negado mostra aviso': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozMic');
    await p.evaluate(() => window.__recs.at(-1).onerror({ error: 'not-allowed' }));
    A.match(await txt(p, '#vozDica'), /O microfone está bloqueado/);
    A.equal(await txt(p, '#vozMic'), 'Comandos de voz');
    A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-voz-mic')), '0');
  }, COM_PERM('NotAllowedError')),
  '11b rede fora do ar pede internet': t(async p => {
    await iniciar(p);
    await ligar(p);
    await p.click('#vozMic');
    await p.evaluate(() => window.__recs.at(-1).onerror({ error: 'network' }));
    A.match(await txt(p, '#vozDica'), /precisa de internet/);
  }),
  '12 sem speechSynthesis o treino funciona sem erros': t(async p => {
    await iniciar(p);
    A.equal(await p.locator('#vozOn').count(), 0);
    for (let i = 0; i < 3; i++) {
      await p.click('#nx');
      await espera(p, 500);
    }
    await p.evaluate(() => Voz.comando('pausar'));
    await p.click('#quit').then(() =>
      p
        .locator('#quit[data-confirma]')
        .click({ timeout: 500 })
        .catch(() => {}),
    );
    A.equal(await p.evaluate(() => document.getElementById('dlg').open), false);
  }, SEM_FALA),
  '13 série leve é anunciada, sem contar, e em segundos quando for por tempo': t(async p => {
    await iniciar(p, ['perdigueiro'], true);
    await ligar(p);
    await p.click('#nx');
    await espera(p, 300);
    A.match((await fala(p)).at(-1), /Série leve para preparar: 6 repetições/);
    A.deepEqual(await digitos(p), [], 'a série leve contou repetições');
    await p.click('#nx');
    await p.click('#nx');
    await espera(p, 300);
    A.match(await passoTxt(p), /Série 1 de 3: 12 repetições/);
  }),
  '14 série leve por tempo anuncia segundos, não 0 minutos': t(async p => {
    await p.evaluate(() => play(['prancha'], 'forca'));
    await ligar(p);
    await p.click('#nx');
    await espera(p, 300);
    const f = (await fala(p)).at(-1);
    A.match(f, /Série leve para preparar: \d+ segundos\./, f);
    A.doesNotMatch(f, /minuto/, f);
  }),
});
