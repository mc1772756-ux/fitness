// QA: interações entre funções juntadas (treino guiado + voz + música, dor, dieta, modo jogo, giro do boneco).
// Uso: node tests/navegador/juncao.cjs
const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Mock do navegador para a voz (fala e reconhecimento), igual ao voz.cjs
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
      this.started = false;
    };
    this.stop = () => {
      this.started = false;
    };
  };
  // conta quantas vezes a música do treino começou (cada tocar() cria um compressor)
  window.__musicas = 0;
  const cc = AudioContext.prototype.createDynamicsCompressor;
  AudioContext.prototype.createDynamicsCompressor = function () {
    window.__musicas++;
    return cc.call(this);
  };
};
const ev = (p, f, ...a) => p.evaluate(f, ...a);
const txt = (p, s) => ev(p, s => document.querySelector(s)?.textContent ?? '', s);
const dlgAberto = p => ev(p, () => document.getElementById('dlg').open);
const h2 = p => txt(p, '#play h2');
const espera = (p, ms) => p.clock.runFor(ms);
const sem = p => {
  if (p.erros.length) throw new Error('erro JS: ' + p.erros.join(' | '));
};
// Abre o treino guiado com dois exercícios (um de tempo, um de repetições), sem o aquecimento
const treino = p => ev(p, () => play(['prancha', 'agachamento'], 'forca'));
const tempo = p => ev(p, () => !!document.getElementById('ps'));
// Treino de uma série de repetições (agachamento), já no passo da série
const serie = async p => {
  await ev(p, () => play(['agachamento'], 'forca'));
  await espera(p, 100);
  // aquecimento, série leve e descanso de 30 s, até a primeira série
  for (let k = 0; k < 3; k++) await p.click('#nx');
  await espera(p, 100);
};
const camAberta = p => ev(p, () => !!document.getElementById('treino-camera')?.open);
// Conta as mudanças feitas na figura 'pf' a partir de agora
const vigiaPf = p =>
  ev(p, () => {
    window.__mut = 0;
    new MutationObserver(l => (window.__mut += l.length)).observe(document.getElementById('pf'), {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });
  });

// Dose do agachamento na segunda-feira (treino A), lida da tela: "séries × repetições"
const dose = async docs => {
  const p = await abrir({
    prof: { nivel: 'int', plano: { ini: '2026-12-14' } },
    docs,
    aba: 'exercicio',
  });
  try {
    await p.click('[data-wd="1"]');
    await p.waitForTimeout(100);
    const m = (await txt(p, 'details[data-ex="agachamento"] .dose')).match(/(\d+) ×\s*(\d+)/);
    A.ok(m, 'dose do agachamento não apareceu');
    return { sets: +m[1], reps: +m[2] };
  } finally {
    await p.context().close();
  }
};
const treinoDoc = (x, fb = 'bom') => ({
  type: 'treino',
  date: x,
  at: Date.parse(x),
  kind: 'forca',
  min: 30,
  ids: ['agachamento'],
  fb,
});
const doc = (...xs) => Object.fromEntries(xs.map(([x, fb]) => ['treino-' + x, treinoDoc(x, fb)]));
const T = {
  '(a) treino guiado com música e voz: passos, pausar, trocar, sair sem erro': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await treino(p);
      await espera(p, 200);
      A.equal(await dlgAberto(p), true, 'treino não abriu');
      A.equal(await txt(p, '#rk'), 'Desligar música', 'música deveria estar ligada');
      await p.click('#vozOn');
      await espera(p, 100);
      A.match(await txt(p, '#vozOn'), /Desligar voz/, 'voz não ligou');
      // passo 1: aquecimento; passo 2: prancha (tempo)
      A.match(await h2(p), /Marcha/i);
      await p.click('#nx');
      await espera(p, 300);
      A.match(await h2(p), /prancha/i, 'não foi para a prancha');
      A.ok(await tempo(p), 'prancha deveria ter cronômetro');
      await p.click('#ps');
      await espera(p, 100);
      A.equal(await txt(p, '#ps'), 'Continuar');
      await p.click('#ps');
      await espera(p, 100);
      A.equal(await txt(p, '#ps'), 'Pausar');
      // trocar o exercício e voltar
      await p.click('#tr');
      await espera(p, 100);
      A.match(await h2(p), /Trocar/);
      await p.click('#volta');
      await espera(p, 100);
      A.match(await h2(p), /prancha/i, 'voltar ao treino não reapresentou o exercício');
      // próxima etapa e sair
      await p.click('#nx');
      await espera(p, 300);
      await p.click('#quit').then(() =>
        p
          .locator('#quit[data-confirma]')
          .click({ timeout: 500 })
          .catch(() => {}),
      );
      await espera(p, 100);
      A.equal(await dlgAberto(p), false, 'sair não fechou o treino');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(a2) pausar no tempo e avançar: a música volta a tocar ao ligar de novo no passo seguinte':
    async () => {
      const p = await abrir({ claude: MOCK, aba: 'exercicio' });
      try {
        await treino(p);
        await espera(p, 200);
        await p.click('#nx');
        await espera(p, 300);
        await p.click('#ps');
        await espera(p, 50); // pausa a prancha
        await p.click('#nx');
        await espera(p, 300); // conclui e passa à próxima etapa
        A.equal(await txt(p, '#ps'), 'Pausar', 'novo cronômetro deveria começar rodando');
        await p.click('#rk');
        await espera(p, 50); // desliga a música
        const antes = await ev(p, () => window.__musicas);
        await p.click('#rk');
        await espera(p, 100); // liga de novo
        A.equal(await txt(p, '#rk'), 'Desligar música');
        A.ok(
          (await ev(p, () => window.__musicas)) > antes,
          'ligar a música no passo seguinte não tocou nada (pausa anterior vazou)',
        );
        sem(p);
      } finally {
        await p.context().close();
      }
    },

  '(b) exercício com dor 2+ vezes em todos os exercícios do dia não quebra a tela': async () => {
    const ids = [
      'agachamento',
      'cadeira',
      'parede',
      'joelhos',
      'flexao',
      'remada',
      'ponte',
      'terra',
      'afundo',
      'desenvolvimento',
      'prancha',
      'pranchaj',
      'ponte1',
      'goblet',
      'inseto',
      'panturrilha',
      'perdigueiro',
      'marcha',
      'caminhada',
      'legpress',
      'supino',
      'puxada',
      'remadabaixa',
      'alongar',
    ];
    const docs = {};
    for (const d of ['2026-12-15', '2026-12-18']) {
      docs['treino-' + d] = {
        type: 'treino',
        date: d,
        at: 1,
        kind: 'forca',
        min: 30,
        ids,
        fb: 'dor',
        dor: ids,
      };
    }
    const p = await abrir({ docs, claude: MOCK, aba: 'exercicio' });
    try {
      await p.waitForTimeout(100);
      A.match(
        await txt(p, '#careT'),
        /Tiramos do treino/,
        'aviso de exercícios tirados não apareceu',
      );
      await p.click('nav a[href="#dieta"]');
      await p.click('nav a[href="#exercicio"]');
      A.ok(
        await ev(p, () => document.getElementById('week').children.length === 7),
        'semana não renderizou',
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(c) aba Dieta: cardápio de 7 dias sem erro; plano de 12 semanas (na aba Agenda) começa sem erro':
    async () => {
      const p = await abrir({ aba: 'dieta' });
      try {
        await p.waitForTimeout(100);
        A.ok((await txt(p, '#menu')).length > 50, 'cardápio do dia vazio');
        A.equal(
          await ev(p, () => document.getElementById('semDias').children.length),
          7,
          'semana não tem 7 dias',
        );
        await p.ir('agenda');
        await p.waitForTimeout(100);
        A.match(await txt(p, '#plano'), /Começar plano de 12 semanas/);
        await p.click('#plOn');
        await espera(p, 100);
        A.match(await txt(p, '#plano'), /Semana 1 de 12/, 'plano não começou');
        sem(p);
      } finally {
        await p.context().close();
      }
    },

  '(d) modo jogo ligado no Perfil: aparece no treino e a história avança sem erro': async () => {
    const p = await abrir({ aba: 'ajustes' });
    try {
      await p.locator('#jogoOn').check();
      await espera(p, 50);
      await p.click('nav a[href="#exercicio"]');
      await p.locator('#jogo').waitFor();
      A.match(await txt(p, '#jogo'), /Nível 1/, 'modo jogo não mostrou o nível');
      await p.click('#mark');
      await p.click('[data-fb="bom"]');
      await espera(p, 50);
      A.match(await txt(p, '#historia'), /mapa antigo/, 'história não avançou');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(e) toque no boneco do treino guiado gira para a próxima vista': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await treino(p);
      await espera(p, 200);
      const g = () => ev(p, () => document.getElementById('pf').dataset.giro ?? '30');
      A.equal(await g(), '30');
      await p.click('#pf');
      await espera(p, 50);
      A.equal(await g(), '90', 'toque não girou o boneco');
      await p.click('#pf');
      await espera(p, 50);
      A.equal(await g(), '180');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(f) checagem de pressão antes do treino: o relógio segue depois de começar': async () => {
    const p = await abrir({ prof: { doe: ['has'] }, claude: MOCK, aba: 'exercicio' });
    try {
      await p.click('#go');
      await p.fill('#pcS', '120');
      await p.fill('#pcD', '80');
      await p.click('#pc .btn');
      await espera(p, 2500);
      A.equal(await dlgAberto(p), true, 'o treino fechou logo depois de começar');
      A.notEqual(await txt(p, '#clk'), '3:00', 'o relógio parou ao começar o treino');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(g) a voz avança com a câmera aberta: a câmera fecha antes do próximo passo': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await serie(p);
      await p.click('#cm');
      await espera(p, 100);
      A.equal(await camAberta(p), true, 'a câmera não abriu');
      await ev(p, () => window.Voz.comando('próximo'));
      await espera(p, 100);
      A.equal(await camAberta(p), false, 'a câmera continuou aberta depois de avançar');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(g2) a voz ouve dor com a câmera aberta: a câmera fecha': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await serie(p);
      await p.click('#cm');
      await espera(p, 100);
      await ev(p, () => window.Voz.comando('sinto dor'));
      await espera(p, 100);
      A.equal(await camAberta(p), false, 'a câmera continuou aberta com aviso de dor');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(h) plano de 12 semanas: o degrau 3 não sai mais leve que o 2': async () => {
    // Semana 2 do plano (teto de 2 séries). Quatro treinos fáceis dão degrau 2; seis dão degrau 3.
    const plano = [['2026-12-15'], ['2026-12-17']];
    const d2 = await dose(
      doc(
        ...plano,
        ['2026-12-01', 'facil'],
        ['2026-12-03', 'facil'],
        ['2026-12-05', 'facil'],
        ['2026-12-07', 'facil'],
      ),
    );
    const d3 = await dose(
      doc(
        ...plano,
        ['2026-11-27', 'facil'],
        ['2026-11-29', 'facil'],
        ['2026-12-01', 'facil'],
        ['2026-12-03', 'facil'],
        ['2026-12-05', 'facil'],
        ['2026-12-07', 'facil'],
      ),
    );
    A.equal(d3.sets, d2.sets, 'o número de séries mudou');
    A.ok(d3.reps >= d2.reps, `degrau 3 mais leve que o 2: ${d3.reps} x ${d2.reps} repetições`);
  },

  '(i) troca por mais fácil não oferece exercício que doeu 2 vezes': async () => {
    const docs = {};
    for (const d of ['2026-12-15', '2026-12-18'])
      docs['treino-' + d] = {
        type: 'treino',
        date: d,
        at: 1,
        kind: 'forca',
        min: 30,
        ids: ['agachamento', 'goblet'],
        fb: 'dor',
        dor: ['agachamento'],
      };
    const p = await abrir({ prof: { nivel: 'adv' }, docs, aba: 'exercicio' });
    try {
      await p.click('[data-wd="1"]');
      await p.waitForTimeout(100);
      A.ok(
        await ev(p, () => !!document.querySelector('[data-de="goblet"]')),
        'a troca por mais fácil do goblet não apareceu',
      );
      A.equal(
        await ev(p, () => !!document.querySelector('[data-de="goblet"][data-para="agachamento"]')),
        false,
        'a troca por mais fácil ofereceu o exercício que doeu',
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(j) Contar com a câmera para a contagem por voz': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await serie(p);
      await p.click('#vozOn');
      await espera(p, 100);
      await p.click('#vozConta');
      await espera(p, 100);
      A.match(await txt(p, '#vozConta'), /Parar contagem/, 'a contagem por voz não começou');
      await p.click('#cm');
      await espera(p, 100);
      A.match(await txt(p, '#vozConta'), /Contar ritmo/, 'a voz continuou contando com a câmera');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(k) a fala da câmera avisa a música para baixar': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await serie(p);
      await ev(p, () => {
        window.__vozEv = [];
        addEventListener('passo:voz', e => window.__vozEv.push(e.detail));
        speechSynthesis.speak = function (u) {
          window.__fala.push(u.text);
          u.onstart?.({});
          u.onend?.({});
        };
        window.Treinador.carregar = async () => ({ detectForVideo: () => ({ landmarks: [] }) });
        navigator.mediaDevices.getUserMedia = async () => {
          const c = document.createElement('canvas');
          c.width = c.height = 16;
          c.getContext('2d').fillRect(0, 0, 16, 16);
          return c.captureStream(10);
        };
      });
      await p.click('#cm');
      for (let i = 0; i < 15; i++) {
        await espera(p, 200);
        await p.waitForTimeout(40);
      }
      const evs = await ev(p, () => window.__vozEv);
      A.ok(
        evs.includes(true) && evs.includes(false),
        'a fala da câmera não avisou a música: ' + JSON.stringify(evs),
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(l) aquecimento de treino de 15 minutos: a voz diz 2 minutos': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await ev(p, () => play(['prancha'], 'forca', true));
      await espera(p, 100);
      await p.click('#vozOn');
      await espera(p, 100);
      A.match(
        await ev(p, () => window.__fala.at(-1)),
        /Aqueça por 2 minutos/,
        'o aquecimento não acompanha o tempo do treino',
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(m) música não começa com a aba escondida': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await ev(p, () =>
        Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }),
      );
      const antes = await ev(p, () => window.__musicas);
      await ev(p, () => play(['agachamento'], 'forca'));
      await espera(p, 100);
      A.equal(await ev(p, () => window.__musicas), antes, 'a música começou com a aba escondida');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(n) .ics: a duração de cada dia usa o lugar desse dia, não o escolhido para hoje': async () => {
    // Segunda e quarta são academia. Quarta (treino B) tem outra conta de duração. Trocar o lugar da segunda para casa não pode mudar a quarta.
    const ics = async escolhe => {
      const p = await abrir({
        prof: { local: 'ambos', nivel: 'adv', acad: ['1', '3'] },
        aba: 'exercicio',
      });
      try {
        await p.click('[data-wd="1"]');
        await p.waitForTimeout(100);
        if (escolhe) await p.locator('#lug input[value=casa]').check({ force: true });
        await espera(p, 50);
        return (await ev(p, () => calendario())).match(/DURATION:PT\d+M/g).join(' ');
      } finally {
        await p.context().close();
      }
    };
    /* a segunda muda mesmo (o descanso depende do exercício): confere só a quarta, que é hoje */
    const quarta = async e => (await ics(e)).split(' ')[0];
    A.equal(
      await quarta(true),
      await quarta(false),
      'o lugar escolhido para segunda mudou a duração do treino de quarta',
    );
  },

  '(o) aba escondida não é desenhada: ao abrir Perfil, a lista de exercícios fica vazia':
    async () => {
      const p = await abrir({ aba: 'perfil' });
      try {
        await p.waitForTimeout(100);
        A.equal(
          await ev(p, () => document.getElementById('exList').innerHTML),
          '',
          'a lista de exercícios foi desenhada com a aba Perfil aberta',
        );
        await p.click('nav a[href="#exercicio"]');
        await p.waitForTimeout(100);
        A.ok(
          await ev(p, () => document.getElementById('exList').children.length > 0),
          'a aba Exercício não desenhou ao voltar',
        );
        sem(p);
      } finally {
        await p.context().close();
      }
    },

  '(p) com a câmera aberta, a figura do treino não é redesenhada a cada quadro': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await serie(p);
      await p.click('#cm');
      await espera(p, 100);
      await vigiaPf(p);
      await espera(p, 1000);
      A.equal(await ev(p, () => window.__mut), 0, 'a figura foi redesenhada com a câmera aberta');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(p2) com o cronômetro pausado, a figura não é redesenhada': async () => {
    const p = await abrir({ claude: MOCK, aba: 'exercicio' });
    try {
      await ev(p, () => play(['prancha'], 'forca'));
      await espera(p, 100);
      await p.click('#nx');
      await espera(p, 100);
      await p.click('#ps');
      await espera(p, 200);
      await vigiaPf(p);
      await espera(p, 1000);
      A.equal(await ev(p, () => window.__mut), 0, 'a figura foi redesenhada com o treino pausado');
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(q) dia de caminhada não mostra o aviso de exercícios tirados do treino de força': async () => {
    const docs = {};
    for (const d of ['2026-12-15', '2026-12-18'])
      docs['treino-' + d] = {
        type: 'treino',
        date: d,
        at: 1,
        kind: 'forca',
        min: 30,
        ids: ['agachamento'],
        fb: 'dor',
        dor: ['agachamento'],
      };
    const p = await abrir({ docs, aba: 'exercicio' });
    try {
      await p.click('[data-wd="1"]');
      await p.waitForTimeout(100);
      A.match(await txt(p, '#careT'), /Tiramos do treino/, 'o aviso não apareceu no dia de força');
      await p.click('[data-wd="2"]');
      await p.waitForTimeout(100);
      A.doesNotMatch(
        await txt(p, '#careT'),
        /Tiramos do treino/,
        'o aviso do treino de força apareceu no dia de caminhada',
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(r) claude.ai sem o modo jogo: a seção do Perfil some': async () => {
    const p = await abrir({
      aba: 'perfil',
      claude: () => {
        Object.defineProperty(window, 'Jogo', {
          configurable: true,
          get: () => undefined,
          set() {},
        });
      },
    });
    try {
      await p.waitForTimeout(100);
      A.equal(
        await ev(p, () => document.getElementById('modoJogoS').hidden),
        true,
        'a seção Modo jogo apareceu sem o script do jogo',
      );
      sem(p);
    } finally {
      await p.context().close();
    }
  },

  '(s) service worker: cache da câmera à parte, mantido na troca de versão': async () => {
    const sw = require('fs').readFileSync(__dirname + '/../../gerado/sw.js', 'utf8');
    A.match(sw, /const CACHE = 'passo-prato-[0-9a-f]{10}';/);
    A.match(sw, /const CAMERA = 'passo-prato-camera-0\.10\.21';/);
    A.match(sw, /caches\.open\(CAMERA\)/);
    A.match(sw, /const FIXOS = \[CAMERA, AUDIO, DADOS, SONS_CACHE, LIVROS, ENTENDE, AVISOS\];/);
  },
};
rodar(T);
