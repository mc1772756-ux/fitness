const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Mocks do navegador: fala (speechSynthesis) e reconhecimento (SpeechRecognition).
const MOCK = () => {
  window.__fala = [];
  window.__abort = 0;
  window.__recs = [];
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    cancel() {},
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
// Sem reconhecimento de voz no aparelho.
const SEM_REC = () => {
  Object.defineProperty(window, 'SpeechRecognition', { value: undefined, configurable: true });
  Object.defineProperty(window, 'webkitSpeechRecognition', {
    value: undefined,
    configurable: true,
  });
};
// Voz do app ligada e microfone de comandos ligado (mesmo que a pessoa tenha deixado assim).
const VOZ_LIGADA = () => {
  localStorage.setItem('passo-prato-voz', '1');
  localStorage.setItem('passo-prato-voz-mic', '1');
};
// Permissão do microfone (permissions.query) e resposta do getUserMedia ('ok' ou o nome do erro).
const PERM_FN = (estado, gum) => {
  Object.defineProperty(navigator, 'permissions', {
    value: { query: async () => ({ state: estado }) },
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
const PERM = (estado, gum) =>
  '(' + PERM_FN.toString() + ')(' + JSON.stringify(estado) + ',' + JSON.stringify(gum) + ');';
// User agent de outro app (WhatsApp, WebView do Android).
const UA = ua =>
  "Object.defineProperty(navigator,'userAgent',{get:()=>" +
  JSON.stringify(ua) +
  ",configurable:true});";
const COM = gum => '(' + MOCK.toString() + ')();' + PERM('granted', gum);
const COM_MOCK = COM('ok');
const COM_VOZ = COM_MOCK + '(' + VOZ_LIGADA.toString() + ')();';

// helpers
const fala = p => p.evaluate(() => window.__fala.slice());
const txt = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? null, s);
const visivel = (p, s) => p.evaluate(s => !!document.querySelector(s) && !document.querySelector(s).hidden, s);
const dlgAberto = p => p.evaluate(() => document.getElementById('dlg').open);
const microfones = p => p.evaluate(() => window.__recs.filter(r => r.started).length);
const recs = p => p.evaluate(() => window.__recs.length);
const abortes = p => p.evaluate(() => window.__abort);
const h2 = p => txt(p, '#play h2');
const espera = (p, ms) => p.clock.runFor(ms);
// Transcrição final, como o navegador entrega ao microfone aberto.
const ouve = (p, t) =>
  p.evaluate(
    t =>
      window.__recs
        .at(-1)
        .onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: t } }] }),
    t,
  );
const toque = p => p.click('#porVoz');
// Espera o recado da caixa do microfone bater com o padrão (falha por timeout se não bater).
const aviso = (p, re) =>
  p.waitForFunction(
    r => new RegExp(r).test(document.getElementById('comecarTxt')?.textContent ?? ''),
    re.source,
    { polling: 50 },
  );
const erro = (p, e) => p.evaluate(e => window.__recs.at(-1).onerror({ error: e }), e);
// Microfone negado com o getUserMedia respondendo 'gum' (ok = funciona, senão nome do erro).
const negado = (gum, re, claude = COM(gum)) =>
  t(async p => {
    await toque(p);
    await erro(p, 'not-allowed');
    await aviso(p, re);
    A.equal(await microfones(p), 0);
  }, claude);

// t: abre a tela de exercício, roda o teste e confere erros JS
const t =
  (fn, claude = COM_MOCK, prof = {}) =>
  async () => {
    const p = await abrir({ claude, aba: 'exercicio', prof });
    try {
      await fn(p);
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    } finally {
      await p.context().close();
    }
  };

rodar({
  'botão Começar por voz aparece no dia de força': t(async p => {
    A.equal(await p.locator('#porVoz').count(), 1);
    A.equal(await txt(p, '#porVoz'), 'Começar por voz');
    A.equal(await p.locator('#go').count(), 1);
  }),
  'toque abre o microfone e mostra o aviso': t(async p => {
    await toque(p);
    A.equal(await recs(p), 1);
    A.equal(await microfones(p), 1);
    A.match(await txt(p, '#comecarTxt'), /Microfone aberto. Diga "começar"/);
    A.equal(await visivel(p, '#comecarSair'), true);
  }),
  'dois toques seguidos deixam um só microfone aberto': t(async p => {
    await toque(p);
    await toque(p);
    A.equal(await microfones(p), 1);
    A.ok((await abortes(p)) >= 1);
  }),
  '"começar" inicia o treino, aborta o microfone e não reabre': t(
    async p => {
      await toque(p);
      await ouve(p, 'começar');
      A.equal(await dlgAberto(p), true, 'treino não abriu');
      A.notEqual(await h2(p), 'Antes de começar');
      A.equal(await microfones(p), 0, 'microfone continua aberto');
      A.ok((await abortes(p)) >= 1);
      A.equal(await visivel(p, '#comecarBox'), false);
      // avança pelos passos do treino: o microfone não pode voltar
      const n = await recs(p);
      for (let i = 0; i < 4; i++) {
        await p.click('#nx');
        await espera(p, 300);
      }
      A.equal(await recs(p), n, 'microfone reabriu no treino');
      A.equal(await microfones(p), 0);
    },
    COM_VOZ,
  ),
  'frase longa não inicia o treino': t(async p => {
    await toque(p);
    await ouve(p, 'eu quero começar o treino agora mesmo');
    A.equal(await dlgAberto(p), false);
    A.equal(await visivel(p, '#comecarBox'), true);
  }),
  '"não" fecha o microfone e não inicia': t(async p => {
    await toque(p);
    await ouve(p, 'não');
    A.equal(await dlgAberto(p), false);
    A.equal(await microfones(p), 0);
    A.equal(await txt(p, '#comecarTxt'), 'Microfone fechado.');
  }),
  '8 s sem fala fecha o microfone': t(async p => {
    await toque(p);
    await espera(p, 7000);
    A.equal(await microfones(p), 1, 'fechou antes de 8 s');
    await espera(p, 1500);
    A.equal(await microfones(p), 0);
    A.equal(await txt(p, '#comecarTxt'), 'Não ouvi "começar". Microfone fechado.');
    A.equal(await dlgAberto(p), false);
  }),
  'erro not-allowed mostra aviso e fecha o microfone': t(
    async p => {
      await toque(p);
      await erro(p, 'not-allowed');
      await aviso(p, /está bloqueado/);
      A.equal(await microfones(p), 0);
    },
    COM('NotAllowedError'),
  ),
  'permissão em prompt dá 30 s para responder': t(
    async p => {
      await toque(p);
      A.match(await txt(p, '#comecarTxt'), /\(30 s\)/);
      await espera(p, 25000);
      A.equal(await microfones(p), 1, 'fechou antes de 30 s');
      await espera(p, 6000);
      A.equal(await microfones(p), 0);
      A.equal(await txt(p, '#comecarTxt'), 'Não ouvi "começar". Microfone fechado.');
    },
    COM('ok').replace(PERM('granted', 'ok'), PERM('prompt', 'ok')),
  ),
  'onaudiostart reinicia a contagem': t(async p => {
    await toque(p);
    await espera(p, 6000);
    await p.evaluate(() => window.__recs.at(-1).onaudiostart());
    await espera(p, 7000);
    A.equal(await microfones(p), 1, 'contagem não reiniciou');
    await espera(p, 1500);
    A.equal(await microfones(p), 0);
  }),
  'negado com getUserMedia NotAllowedError: bloqueado': negado(
    'NotAllowedError',
    /está bloqueado/,
  ),
  'negado com getUserMedia NotFoundError: sem microfone': negado(
    'NotFoundError',
    /Nenhum microfone foi encontrado/,
  ),
  'negado com getUserMedia NotReadableError: em uso': negado('NotReadableError', /está em uso/),
  'negado com getUserMedia funcionando: recado do app Google': negado(
    'ok',
    /Apps > Google/,
  ),
  'service-not-allowed pede o Google nas permissões': t(async p => {
    await toque(p);
    await erro(p, 'service-not-allowed');
    await aviso(p, /Apps > Google/);
    A.equal(await microfones(p), 0);
  }),
  'network pede internet e fecha o microfone': t(async p => {
    await toque(p);
    await erro(p, 'network');
    await aviso(p, /precisa de internet/);
    A.equal(await microfones(p), 0);
  }),
  'WhatsApp não tem voz: pede o Chrome': t(
    async p => {
      await toque(p);
      await erro(p, 'not-allowed');
      await aviso(p, /não entende voz/);
    },
    COM_MOCK + UA('Mozilla/5.0 (Linux; Android 14) Mobile WhatsApp/2.24'),
  ),
  'WebView do Android (wv) não tem voz: pede o Chrome': t(
    async p => {
      await toque(p);
      await erro(p, 'not-allowed');
      await aviso(p, /não entende voz/);
    },
    COM_MOCK +
      UA('Mozilla/5.0 (Linux; Android 14; wv) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36'),
  ),
  'sem SpeechRecognition o botão não aparece e #go funciona': t(
    async p => {
      A.equal(await p.locator('#porVoz').count(), 0);
      await p.click('#go');
      A.equal(await dlgAberto(p), true);
      A.notEqual(await h2(p), 'Antes de começar');
    },
    COM_MOCK.replace('})();', '})();') + '(' + SEM_REC.toString() + ')();',
  ),
  'com checagem de saúde: a checagem aparece e não é pulada': t(
    async p => {
      await toque(p);
      await ouve(p, 'começar');
      A.equal(await p.locator('#pc').count(), 1, 'checagem não apareceu');
      A.equal(await h2(p), 'Antes de começar');
      A.equal(await dlgAberto(p), true);
      A.ok((await fala(p)).includes('Antes, responda as perguntas na tela.'));
      await p.click('#pcN');
      A.equal(await p.locator('#pc').count(), 0);
      A.notEqual(await h2(p), 'Antes de começar');
    },
    COM_MOCK,
    { doe: ['has'] },
  ),
  'nenhum erro JS no fluxo completo': t(async p => {
    await toque(p);
    await ouve(p, 'começar');
    await espera(p, 2000);
    A.equal(await microfones(p), 0);
  }),
});
