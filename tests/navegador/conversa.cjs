const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Mocks do navegador: fala com fim (onend) e reconhecimento de voz.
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
      setTimeout(() => u.onend && u.onend(), 100);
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
const VOZ_LIGADA = () => localStorage.setItem('passo-prato-voz', '1');
const COM = (gum = 'ok') =>
  '(' + MOCK.toString() + ')();(' + PERM_FN.toString() + ')(' + JSON.stringify(gum) + ');';
const COM_VOZ = (gum = 'ok') => COM(gum) + '(' + VOZ_LIGADA.toString() + ')();';

const DIA = '2026-12-23';
const fala = p => p.evaluate(() => window.__fala.slice());
const txt = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? null, s);
const existe = (p, s) => p.evaluate(s => !!document.querySelector(s), s);
const visivel = (p, s) =>
  p.evaluate(s => !!document.querySelector(s) && !document.querySelector(s).hidden, s);
const dlgAberto = p => p.evaluate(() => document.getElementById('dlg').open);
const microfones = p => p.evaluate(() => window.__recs.filter(r => r.started).length);
const espera = (p, ms) => p.clock.runFor(ms);
const dados = p => p.dados();
const ouve = (p, t) =>
  p.evaluate(
    t =>
      window.__recs
        .at(-1)
        .onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: t } }] }),
    t,
  );
const erro = (p, e) => p.evaluate(e => window.__recs.at(-1).onerror({ error: e }), e);
// Abre a tela "Como foi?" do treino (como o fim do treino guiado faz).
const perguntar = p =>
  p.evaluate(
    d =>
      pergunta(d, {
        type: 'treino',
        date: d,
        kind: 'forca',
        min: 30,
        ids: ['perdigueiro'],
        at: 0,
      }),
    DIA,
  );
const TREINO = 'Como foi o treino?';
const DIETA = 'E a dieta de hoje, você gostou?';

const t =
  (fn, claude = COM_VOZ()) =>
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
  'fácil e dieta sim: fala, ouve, marca, pergunta a dieta e salva': t(async p => {
    await perguntar(p);
    await espera(p, 3800);
    A.ok((await fala(p)).includes(TREINO));
    await espera(p, 1000);
    A.equal(await microfones(p), 1);
    await ouve(p, 'foi fácil');
    await espera(p, 2000);
    A.equal(await dlgAberto(p), false);
    A.equal((await dados(p)).docs['treino-' + DIA].fb, 'facil');
    A.ok((await fala(p)).includes(DIETA));
    await ouve(p, 'sim, gostei');
    await espera(p, 4000);
    A.equal((await dados(p)).docs['gosto-' + DIA].gostou, true);
    A.equal(await existe(p, '#conversa'), false, 'conversa fecha no fim');
    A.equal(await microfones(p), 0);
  }),
  'difícil e dieta não': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'foi difícil');
    await espera(p, 2000);
    await ouve(p, 'não gostei');
    await espera(p, 4000);
    A.equal((await dados(p)).docs['treino-' + DIA].fb, 'dificil');
    A.equal((await dados(p)).docs['gosto-' + DIA].gostou, false);
  }),
  'dor: marca na tela, salva e pergunta a dieta': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'senti dor no joelho');
    await espera(p, 1000);
    A.equal(
      await txt(p, '#conversaTxt'),
      'Sinto muito. Marque na tela onde doeu. Se for dor no peito, ligue 192.',
    );
    A.equal(await microfones(p), 0);
    await p.click('#play .chips label');
    await p.click('#dorOk');
    await espera(p, 3000);
    const d = await dados(p);
    A.equal(d.docs['treino-' + DIA].fb, 'dor');
    A.deepEqual(d.docs['treino-' + DIA].dor, ['perdigueiro']);
    A.ok((await fala(p)).includes(DIETA));
    await ouve(p, 'sim');
    await espera(p, 4000);
    A.equal((await dados(p)).docs['gosto-' + DIA].gostou, true);
  }),
  'toque manual no botão fecha o microfone e segue para a dieta': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    A.equal(await microfones(p), 1);
    await p.click('[data-fb="bom"]');
    A.equal(await microfones(p), 0);
    await espera(p, 3000);
    A.equal((await dados(p)).docs['treino-' + DIA].fb, 'bom');
    A.ok((await fala(p)).includes(DIETA));
  }),
  'Pular encerra sem perguntar a dieta': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await p.click('#quit');
    await espera(p, 4000);
    A.equal(await microfones(p), 0);
    A.equal(await existe(p, '#conversa'), false);
    A.equal((await fala(p)).includes(DIETA), false);
    A.equal((await dados(p)).docs['gosto-' + DIA], undefined);
  }),
  'sem voz não há conversa': t(async p => {
    await perguntar(p);
    await espera(p, 5000);
    A.equal(await existe(p, '#conversa'), false);
    A.deepEqual(await fala(p), []);
    A.equal(await p.evaluate(() => window.__recs.length), 0);
    A.equal(await dlgAberto(p), true);
  }, COM('ok')),
  'começar por voz também abre a conversa': t(async p => {
    await p.evaluate(() => (window.Comecar.usado = true));
    await perguntar(p);
    await espera(p, 4200);
    A.ok((await fala(p)).includes(TREINO));
    A.equal(await microfones(p), 1);
  }, COM('ok')),
  'frase final "Treino concluído" não é cortada': t(async p => {
    await p.evaluate(() => Voz.fim());
    await p.evaluate(() => (window.__cancel = 0));
    await perguntar(p);
    A.equal(await p.evaluate(() => window.__cancel), 0, 'nada cancela a frase final');
    await espera(p, 4000);
    const f = await fala(p);
    A.ok(f.indexOf('Treino concluído. Bom trabalho!') < f.indexOf(TREINO), JSON.stringify(f));
  }),
  'sem resposta fecha o microfone em 8 s e mostra "Responder falando"': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    A.equal(await microfones(p), 1);
    await espera(p, 7000);
    A.equal(await microfones(p), 1, 'ainda dentro dos 8 s');
    await espera(p, 1500);
    A.equal(await microfones(p), 0);
    A.equal(await visivel(p, '#conversaResp'), true);
    await p.click('#conversaResp');
    A.equal(await microfones(p), 1, 'responder falando reabre o microfone');
  }),
  'resposta não entendida repete uma vez': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'blá blá');
    await espera(p, 1000);
    const rep = 'Não entendi. Diga fácil, na medida, difícil ou dor.';
    A.equal((await fala(p)).filter(x => x === rep).length, 1);
    await espera(p, 2000);
    await ouve(p, 'xyz');
    await espera(p, 1000);
    A.equal((await fala(p)).filter(x => x === rep).length, 1, 'não repete de novo');
    A.equal(await txt(p, '#conversaTxt'), 'Não entendi. Use os botões da tela.');
    A.equal(await microfones(p), 0);
  }),
  'erro not-allowed mostra o recado e fecha o microfone': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await erro(p, 'not-allowed');
    await espera(p, 500);
    A.equal(await microfones(p), 0);
    A.ok((await txt(p, '#conversaTxt')).startsWith(TREINO + ' '));
    A.equal(await visivel(p, '#conversaResp'), true);
  }, COM_VOZ('denied')),
  'Fechar conversa encerra e não pergunta a dieta depois': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await p.click('#conversaSair');
    A.equal(await existe(p, '#conversa'), false);
    A.equal(await microfones(p), 0);
    await p.click('[data-fb="facil"]');
    await espera(p, 4000);
    A.equal((await fala(p)).includes(DIETA), false);
    A.equal(await existe(p, '#conversa'), false);
  }),
});
