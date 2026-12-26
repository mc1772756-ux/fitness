// Anúncio antes do treino: exercícios do dia, música leve, Pular, Sair e Não anunciar mais.
// Uso: node tests/navegador/roteiro.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Mocks do navegador: fala com fim (onend), reconhecimento de voz e spy da música.
const MOCK = () => {
  window.__fala = [];
  window.__recs = [];
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    cancel() {},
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
      this.started = false;
    };
    this.stop = () => {
      this.started = false;
    };
  };
};
const PERM_FN = () => {
  Object.defineProperty(navigator, 'permissions', {
    value: { query: async () => ({ state: 'granted' }) },
    configurable: true,
  });
  Object.defineProperty(navigator, 'mediaDevices', {
    value: {
      getUserMedia: async () => ({ getTracks: () => [{ stop() {} }] }),
    },
    configurable: true,
  });
};
const COM = '(' + MOCK.toString() + ')();(' + PERM_FN.toString() + ')();';

const fala = p => p.evaluate(() => window.__fala.slice());
const musicas = p => p.evaluate(() => window.__musicas.slice());
const txt = (p, s) => p.evaluate(s => document.querySelector(s)?.textContent ?? null, s);
const existe = (p, s) => p.evaluate(s => !!document.querySelector(s), s);
const dlgAberto = p => p.evaluate(() => document.getElementById('dlg').open);
const espera = (p, ms) => p.clock.runFor(ms);
const itens = p =>
  p.evaluate(() => [...document.querySelectorAll('#rlista li')].map(li => li.textContent));

// Init script: liga o anúncio (o lib.cjs põe '0') antes de o app carregar.
const LIGAR = "localStorage.setItem('passo-prato-roteiro', '1');";
// Depois de carregar o app: espia a música leve (rock.js define tocar ao carregar).
const ESPIAR = () => {
  window.__musicas = [];
  const tocarOriginal = window.tocar;
  window.tocar = (id, o) => {
    window.__musicas.push(id);
    return tocarOriginal(id, o);
  };
};

// Abre um treino pela lista de playlist, com o anúncio ligado.
const t = (fn, opts = {}) => async () => {
  const p = await abrir({ claude: COM + LIGAR, ...opts });
  await p.evaluate(ESPIAR);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};
const comecar = async p => {
  await p.click('#go');
  await espera(p, 50);
};
// Corre o treino inteiro pelo botão Próximo.
const terminar = async p => {
  for (let k = 0; k < 80; k++) {
    if (!(await existe(p, '#nx'))) {
      await espera(p, 1500);
      if (!(await existe(p, '#nx'))) break;
    }
    await p.click('#nx');
    await espera(p, 300);
  }
};

rodar({
  'anuncia exercícios com séries e repetições e diz bom treino': t(async p => {
    await comecar(p);
    A.equal(await dlgAberto(p), true);
    const lista = await itens(p);
    A.ok(lista.length > 0, 'lista de exercícios vazia');
    A.ok(lista.every(x => /séries? de/.test(x)), 'item sem séries: ' + lista.join(' | '));
    const f = await fala(p);
    A.equal(f.length, 1, 'uma fala só: ' + f.length);
    A.match(f[0], /^Hoje tem: /);
    A.match(f[0], /séries? de/);
    A.ok(f[0].endsWith('Bom treino!'), f[0]);
    A.equal(await existe(p, '#nx'), false, 'treino começou antes do anúncio acabar');
  }),
  'começa depois da música leve, não antes': t(async p => {
    await comecar(p);
    await espera(p, 200);
    A.equal((await musicas(p)).length, 1, 'música não começou logo após a fala');
    await espera(p, 4000);
    A.equal(await existe(p, '#nx'), false, 'treino começou com a música ainda tocando');
    await espera(p, 3000);
    A.equal(await existe(p, '#nx'), true, 'treino não começou depois da música');
    A.equal((await fala(p)).length, 1, 'mais uma fala no meio do treino');
  }),
  'Pular e começar corta a música e começa na hora': t(async p => {
    await comecar(p);
    await espera(p, 300);
    await p.click('#rpular');
    await espera(p, 100);
    A.equal(await existe(p, '#nx'), true, 'Pular não começou');
    await espera(p, 8000);
    A.equal(await existe(p, '#rlista'), false, 'anúncio voltou depois de Pular');
  }),
  'Sair não começa o treino nem fala mais': t(async p => {
    await comecar(p);
    await espera(p, 300);
    await p.click('#quit');
    await espera(p, 200);
    A.equal(await dlgAberto(p), false, 'diálogo continua aberto');
    const falas = (await fala(p)).length;
    await espera(p, 10000);
    A.equal(await existe(p, '#nx'), false, 'treino começou depois de Sair');
    A.equal((await fala(p)).length, falas, 'falou depois de Sair');
    A.equal((await musicas(p)).length, 1, 'música tocou depois de Sair');
  }),
  'Sair durante a música também para tudo': t(async p => {
    await comecar(p);
    await espera(p, 3000);
    A.equal((await musicas(p)).length, 1, 'música não começou');
    await p.click('#quit');
    await espera(p, 10000);
    A.equal(await existe(p, '#nx'), false, 'treino começou depois de Sair na música');
  }),
  'Não anunciar mais: grava a escolha e começa': t(async p => {
    await comecar(p);
    await p.click('#rcalar');
    await espera(p, 200);
    A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-roteiro')), '0');
    A.equal(await existe(p, '#nx'), true, 'não começou');
    await p.click('#quit');
    await espera(p, 300);
    await p.click('#go');
    await espera(p, 300);
    A.equal(await existe(p, '#rlista'), false, 'anunciou de novo');
    A.equal(await existe(p, '#nx'), true, 'não começou na segunda vez');
  }),
  'sons desligados: não anuncia e começa direto': t(async p => {
    await p.evaluate(() => {
      somLig = false;
    });
    await comecar(p);
    A.equal(await existe(p, '#rlista'), false, 'anunciou com som desligado');
    A.equal(await existe(p, '#nx'), true, 'não começou');
    A.equal((await fala(p)).length, 0, 'falou com som desligado');
  }),
  'fluxo completo: anúncio, música, treino e pergunta do treino no fim': t(async p => {
    await comecar(p);
    await espera(p, 9000);
    A.equal(await existe(p, '#nx'), true, 'treino não começou');
    await terminar(p);
    for (let k = 0; k < 30 && !(await fala(p)).some(x => x.includes('Como foi o treino')); k++)
      await espera(p, 500);
    A.ok(
      (await fala(p)).some(x => x.includes('Como foi o treino')),
      'não perguntou como foi o treino',
    );
    for (let k = 0; k < 20 && !(await p.evaluate(() => window.__recs.some(r => r.started))); k++)
      await espera(p, 500);
    A.ok(
      await p.evaluate(() => window.__recs.some(r => r.started)),
      'microfone não abriu',
    );
  }),
});
