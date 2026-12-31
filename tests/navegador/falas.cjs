// Voz gravada: conversa, frase de fim e anúncio do treino (falas.js, frase-fim.js).
// Uso: node tests/navegador/falas.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert'),
  fs = require('fs'),
  path = require('path');

// Mocks do navegador: fala com fim, reconhecimento de voz e um diário em ordem dos eventos.
const MOCK = () => {
  window.__fala = [];
  window.__recs = [];
  window.__log = [];
  window.__starts = 0;
  window.__stops = 0;
  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    cancel() {},
    speak(u) {
      window.__fala.push(u.text);
      window.__log.push('fala');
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
      window.__log.push('mic');
    };
    this.abort = () => {
      this.started = false;
    };
    this.stop = () => {
      this.started = false;
    };
  };
  const S = AudioBufferSourceNode.prototype;
  const iniciar = S.start,
    parar = S.stop;
  S.start = function (...a) {
    window.__starts++;
    window.__log.push('buf');
    return iniciar.apply(this, a);
  };
  S.stop = function (...a) {
    window.__stops++;
    return parar.apply(this, a);
  };
  addEventListener('passo:voz', e => window.__log.push('voz:' + e.detail));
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
// Liga a voz gravada (o lib.cjs a desliga) e, se pedido, o anúncio antes do treino.
const GRAVADAS = "localStorage.setItem('passo-prato-gravadas', '1');";
const ANUNCIO = "localStorage.setItem('passo-prato-roteiro', '1');";
const VOZ_LIGADA = () => localStorage.setItem('passo-prato-voz', '1');
const DIA = '2026-12-23';
const TREINO = 'Como foi o treino?';

const fala = p => p.evaluate(() => window.__fala.slice());
const log = p => p.evaluate(() => window.__log.slice());
const estado = p => p.evaluate(() => ({ starts: window.__starts, stops: window.__stops }));
const microfones = p => p.evaluate(() => window.__recs.filter(r => r.started).length);
const existe = (p, s) => p.evaluate(s => !!document.querySelector(s), s);
const dlgAberto = p => p.evaluate(() => document.getElementById('dlg').open);
const espera = (p, ms) => p.clock.runFor(ms);

// Tabela de trechos falsos para voz-treino: usa o áudio de voz-fim.mp3 só para tocar algo.
async function vozTreino(p) {
  const ids = await p.evaluate(() => Object.keys(EX));
  const tabela = {};
  const nomes = [
    '_hoje',
    '_bomtreino',
    '_segundos',
    '_lado',
    ...[1, 2, 3, 4, 5].map(n => '_series' + n),
    ...Array.from({ length: 60 }, (_, i) => '_n' + (i + 1)),
    ...ids,
  ];
  for (const id of nomes) tabela[id] = [0, 0.5];
  const mp3 = fs.readFileSync(path.join(__dirname, '../../gerado/vozes/voz-fim.mp3'));
  await p.route('**/vozes/voz-treino.json', r =>
    r.fulfill({ contentType: 'application/json', body: JSON.stringify(tabela) }),
  );
  await p.route('**/vozes/voz-treino.mp3', r => {
    p.gravados++;
    return r.fulfill({ contentType: 'audio/mpeg', body: mp3 });
  });
}

// Abre o app com a voz gravada ligada; anuncio liga o anúncio antes do treino.
const t =
  (fn, { anuncio = false, voz = true, opcoes = {} } = {}) =>
  async () => {
    const claude =
      COM + GRAVADAS + (anuncio ? ANUNCIO : '') + (voz ? '(' + VOZ_LIGADA.toString() + ')();' : '');
    const p = await abrir({ claude, ...opcoes });
    p.gravados = 0; // pedidos do arquivo voz-treino.mp3 atendidos
    p.semVoz = 0; // pedidos do voz-treino.json que voltaram 404
    p.on('response', r => {
      if (r.url().includes('voz-treino.json') && r.status() === 404) p.semVoz++;
    });
    try {
      await fn(p);
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    } finally {
      await p.context().close();
    }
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
  'conversa toca a gravada e abre o microfone só depois': t(async p => {
    await p.evaluate(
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
    // a conversa espera a frase final (3,5 s) e depois carrega o arquivo de verdade
    await espera(p, 3800);
    await p.waitForFunction(() => window.__starts > 0);
    A.equal((await fala(p)).includes(TREINO), false, 'usou a voz do celular');
    A.equal(await microfones(p), 0, 'microfone abriu enquanto a pergunta tocava');
    await espera(p, 6000);
    A.equal(await microfones(p), 1, 'microfone não abriu depois da pergunta');
    const l = await log(p);
    A.ok(l.indexOf('voz:false') < l.indexOf('mic'), 'mic antes do fim da fala: ' + l);
  }),
  'frase de fim toca e não sobrepõe a pergunta': t(async p => {
    await p.click('#go');
    await espera(p, 50);
    await terminar(p);
    await espera(p, 1000);
    await p.waitForFunction(() => window.__starts > 0);
    const l = await log(p);
    A.ok(l.includes('buf'), 'nenhum trecho gravado tocou: ' + l);
    A.equal((await fala(p)).includes(TREINO), false, 'pergunta com a voz do celular');
    // a pergunta só começa depois que a frase de fim (voz:true -> voz:false) acabou
    const fim = l.indexOf('voz:false');
    A.ok(fim >= 0, 'frase de fim não avisou o fim: ' + l);
    A.ok(!l.slice(0, fim).includes('mic'), 'microfone antes do fim da frase: ' + l);
    // a gravação toca no tempo real, e o relógio do teste não a apressa: espera ela acabar
    await p.waitForFunction(
      () => window.__log.filter(x => x.startsWith('voz:')).at(-1) === 'voz:false',
      null,
      { polling: 100, timeout: 60000 },
    );
    await espera(p, 8000);
    const depois = await log(p);
    A.ok(depois.includes('mic'), 'microfone não abriu depois da frase: ' + depois);
    const seq = depois;
    const iF = seq.indexOf('voz:false');
    const iT = seq.indexOf('voz:true', iF);
    const iF2 = seq.indexOf('voz:false', iT);
    A.ok(iF >= 0 && iT > iF && iF2 > iT && seq.indexOf('mic') > iF2, 'ordem errada: ' + seq);
  }, {}),
  'sem voz-treino, o anúncio usa a voz do celular': t(
    async p => {
      await p.route('**/voz-treino.*', r => r.fulfill({ status: 404, body: '' }));
      await p.click('#go');
      await espera(p, 50);
      const f = await fala(p);
      A.equal(f.length, 1, 'anúncio: ' + f.join(' | '));
      A.match(f[0], /^Hoje tem: /);
      A.ok(p.semVoz > 0, 'não tentou o arquivo voz-treino.json');
      A.equal(p.gravados, 0, 'tocou gravação sem o arquivo');
    },
    { anuncio: true, voz: false },
  ),
  'com voz-treino de teste, o anúncio usa a gravação': t(
    async p => {
      await vozTreino(p);
      await p.click('#go');
      await espera(p, 50);
      await espera(p, 1000);
      /* o áudio vem da rede em tempo de verdade: máquina lenta demora mais que o relógio falso */
      for (let i = 0; i < 100 && !p.gravados; i++) {
        await p.waitForTimeout(100);
        await espera(p, 100);
      }
      A.equal((await fala(p)).length, 0, 'anúncio ainda usou a voz do celular');
      A.ok(p.gravados > 0, 'a gravação não tocou');
    },
    { anuncio: true, voz: false },
  ),
  'voz gravada não estoura e segue o volume da voz': t(async p => {
    const [cheio, mudo] = await p.evaluate(() => {
      const cheio = Falas.volume();
      const antes = Extra.vol;
      Extra.vol = () => 0;
      const mudo = Falas.volume();
      Extra.vol = antes;
      return [cheio, mudo];
    });
    // o pico das gravações é 0,876: o produto não pode passar de 1
    A.ok(cheio * 0.876 <= 1 && cheio > 1, 'ganho ' + cheio);
    A.equal(mudo, 0);
  }),
  'Pular cala a gravação do anúncio': t(
    async p => {
      await vozTreino(p);
      await p.click('#go');
      await espera(p, 300);
      const antes = (await estado(p)).stops;
      await p.click('#rpular');
      await espera(p, 100);
      const l = await log(p);
      A.equal(l.at(-1) === 'voz:false' || l.includes('voz:false'), true, 'voz não avisou o fim');
      A.ok((await estado(p)).stops >= antes, 'a gravação continuou');
      A.equal(await existe(p, '#nx'), true, 'Pular não começou o treino');
      await espera(p, 8000);
      A.equal(await dlgAberto(p), true, 'treino fechou');
      A.equal(await existe(p, '#rlista'), false, 'anúncio voltou depois de Pular');
    },
    { anuncio: true, voz: false },
  ),
});
