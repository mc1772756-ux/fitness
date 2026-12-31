// Treinador pela câmera: botões, contagem no treino guiado, câmera falsa e detector falso (e o real, no fim).
// Uso: NODE_PATH=$(npm root -g) node tests/navegador/camera.cjs
const { chromium } = require('playwright');
const { rodar, BASE } = require('./lib.cjs');
const A = require('assert'),
  http = require('http'),
  fs = require('fs'),
  os = require('os'),
  path = require('path'),
  url = require('url');
const PUB = path.join(__dirname, '../../gerado');
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.mp3': 'audio/mpeg',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.wasm': 'application/wasm',
  '.task': 'application/octet-stream',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};
// Foto de teste não versionada: https://storage.googleapis.com/mediapipe-assets/pose.jpg
const FOTO = process.env.FOTO_POSE || '/tmp/mp/pose.jpg',
  TEM_FOTO = fs.existsSync(FOTO);
let navegador, servidor, origem, pasta;

// Serve public/ e uma cópia temporária da foto de teste em /teste/. Nada sai daqui.
async function subir() {
  navegador = await require('playwright')[process.env.NAVEGADOR || 'chromium'].launch({
    // a câmera de mentira por opção de linha de comando só existe no Chromium
    args: process.env.NAVEGADOR
      ? []
      : ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
  });
  pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'passo-cam-'));
  if (TEM_FOTO) fs.copyFileSync(FOTO, path.join(pasta, 'pose.jpg'));
  else console.log('sem foto de teste: detector real não verificado');
  servidor = http.createServer((q, r) => {
    const caminho = decodeURIComponent(new URL(q.url, 'http://x').pathname);
    const arq =
      caminho === '/'
        ? path.join(PUB, 'index.html')
        : caminho.startsWith('/teste/')
          ? path.join(pasta, path.basename(caminho))
          : path.join(PUB, caminho);
    const dentro = arq.startsWith(PUB + path.sep) || arq.startsWith(pasta + path.sep);
    fs.readFile(dentro ? arq : '/nao-existe', (e, b) => {
      if (e) {
        r.writeHead(404);
        return r.end();
      }
      r.writeHead(200, { 'content-type': TIPOS[path.extname(arq)] || 'application/octet-stream' });
      r.end(b);
    });
  });
  await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
  origem = `http://127.0.0.1:${servidor.address().port}`;
}
async function descer() {
  await navegador?.close();
  await new Promise(ok => servidor?.close(ok));
  fs.rmSync(pasta, { recursive: true, force: true });
}
const pronto = subir();

// Semeia o perfil como lib.cjs faz.
const SEMENTE = x => {
  if (localStorage.getItem('passo-prato-v1') === null && !sessionStorage.i) {
    sessionStorage.i = 1;
    localStorage.setItem('passo-prato-v1', JSON.stringify(x));
  }
};
// Guarda os streams da câmera para conferir se os tracks param ao sair.
const GRAVA = () => {
  const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  window.__streams = [];
  navigator.mediaDevices.getUserMedia = async c => {
    const s = await g(c);
    window.__streams.push(s);
    return s;
  };
};
const NEGA =
  'navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException("Negado","NotAllowedError"))';

async function app({
  prof = {},
  agora = '2026-12-23T10:00',
  url_ = origem + '/#exercicio',
  init = [],
} = {}) {
  const c = await navegador.newContext({
    viewport: { width: 390, height: 844 },
    timezoneId: 'America/Sao_Paulo',
    locale: 'pt-BR',
    serviceWorkers: 'block',
  });
  const p = await c.newPage();
  p.setDefaultTimeout(8000);
  p.erros = [];
  p.reqs = [];
  p.on('pageerror', e => p.erros.push(e.message));
  p.on('request', r => p.reqs.push(r.url()));
  await p.clock.install({ time: new Date(agora + ':00-03:00') });
  await p.addInitScript(SEMENTE, { prof: { ...BASE, ...prof }, docs: {} });
  await p.addInitScript(() => {
    localStorage.setItem('passo-prato-tutorial', '1');
    localStorage.setItem('passo-prato-roteiro', '0'); // sem o anúncio antes do treino
  });
  for (const s of init) await p.addInitScript(s);
  await p.goto(url_);
  await p.waitForTimeout(250);
  // a lista do dia vem recolhida
  await p.evaluate(() => document.querySelector('#verLista')?.setAttribute('open', ''));
  return p;
}

// Pose sintética para cada família de exercício: o ângulo medido vira 33 pontos. Roda no navegador.
function falsoNoNavegador([ritmo, amp]) {
  const dir = (q, g, r) => ({
    x: q.x + r * Math.cos((g * Math.PI) / 180),
    y: q.y + r * Math.sin((g * Math.PI) / 180),
  });
  const IDX = [
    { ombro: 11, cotovelo: 13, punho: 15, quadril: 23, joelho: 25, tornozelo: 27 },
    { ombro: 12, cotovelo: 14, punho: 16, quadril: 24, joelho: 26, tornozelo: 28 },
  ];
  const FAM = {
    joelho: ['agachamento', 'goblet', 'cadeira', 'afundo'],
    cotovelo: ['flexao', 'joelhos', 'parede', 'supino', 'remada', 'remadabaixa', 'puxada'],
    quadril: ['ponte', 'terra'],
    desen: ['desenvolvimento'],
    prancha: ['prancha', 'pranchaj'],
  };
  const R = 0.2;
  function junta(id, a) {
    if (FAM.joelho.includes(id)) {
      const J = { x: 0.5, y: 0.6 },
        Q = dir(J, -90, R);
      return {
        ombro: dir(Q, -90, R),
        cotovelo: dir(Q, -90, R),
        punho: dir(Q, -90, R),
        quadril: Q,
        joelho: J,
        tornozelo: dir(J, -90 + a, R),
      };
    }
    if (FAM.cotovelo.includes(id)) {
      const S = { x: 0.2, y: 0.45 },
        E = { x: 0.2, y: 0.65 };
      return {
        ombro: S,
        cotovelo: E,
        punho: dir(E, -90 + a, R),
        quadril: { x: 0.5, y: 0.45 },
        joelho: { x: 0.8, y: 0.45 },
        tornozelo: { x: 0.8, y: 0.45 },
      };
    }
    if (FAM.quadril.includes(id)) {
      const Q = { x: 0.5, y: 0.5 },
        fo = id == 'terra' ? -90 : 180,
        J = dir(Q, fo + a, R);
      return {
        ombro: dir(Q, fo, 0.3),
        cotovelo: Q,
        punho: Q,
        quadril: Q,
        joelho: J,
        tornozelo: dir(J, fo + a + 350, R),
      };
    }
    if (FAM.desen.includes(id)) {
      const E = { x: 0.5, y: 0.5 },
        P = dir(E, -10, R),
        O = dir(E, -10 - a, R),
        Q = dir(O, 90, 0.3);
      return {
        ombro: O,
        cotovelo: E,
        punho: P,
        quadril: Q,
        joelho: dir(Q, 90, 0.2),
        tornozelo: dir(Q, 90, 0.4),
      };
    }
    if (FAM.prancha.includes(id)) {
      const Q = { x: 0.5, y: 0.5 },
        O = dir(Q, 180, R),
        T = dir(Q, 180 - a, R);
      return { ombro: O, cotovelo: O, punho: O, quadril: Q, joelho: T, tornozelo: T };
    }
    throw new Error('sem pose para ' + id);
  }
  window.Treinador.abrir = (abrirOrig => o => {
    window.__id = o.id;
    return abrirOrig(o);
  })(window.Treinador.abrir);
  window.Treinador.carregar = async () => ({
    detectForVideo: v => {
      const id = window.__id,
        R2 = window.Contagem.REGRAS[id],
        t = performance.now(),
        ph = (t % ritmo) / ritmo,
        tri = ph < 0.5 ? ph * 2 : (1 - ph) * 2;
      const a = R2.tempo ? 170 : R2.de + (R2.ate - R2.de) * amp * tri,
        j = junta(id, a),
        pts = Array.from({ length: 33 }, () => ({ x: 0.5, y: 0.5, visibility: 0 }));
      // o contador multiplica x pela proporção do vídeo: o detector real devolve x já normalizado, então desfazemos aqui
      const prop = v.videoWidth / v.videoHeight || 1;
      for (const k of [0, 1])
        for (const [nome, i] of Object.entries(IDX[k]))
          pts[i] = { x: j[nome].x / prop, y: j[nome].y, visibility: 1 };
      return { landmarks: [pts] };
    },
  });
}
// Detector falso: uma repetição a cada `ritmo` ms, indo de de até ate (com folga de amp).
const falso = (p, ritmo = 1000, amp = 1.25) => p.evaluate(falsoNoNavegador, [ritmo, amp]);

// Passos
const dataCam = p => p.locator('details.ex:has([data-cam])');
/* no treino guiado a câmera fica na gaveta */
const abrirGaveta = p =>
  p.evaluate(() => {
    const g = document.querySelector('.gaveta');
    if (g) g.open = true;
  });
async function abrirLista(p) {
  const det = dataCam(p).first();
  await det.locator('summary').click();
  await det.locator('[data-cam]').click();
  await p.waitForSelector('#treino-camera[open]');
  return det;
}
async function guiado(p) {
  await p.click('#go');
  await p.click('#nx');
  for (let i = 0; i < 40; i++) {
    if (await p.locator('#cm').count()) return;
    await p.click('#nx');
  }
  throw new Error('nenhuma série com câmera no treino de hoje');
}
const camAberta = p => p.evaluate(() => !!document.getElementById('treino-camera')?.open);
const tracksParados = p =>
  p.evaluate(
    () =>
      window.__streams.length > 0 &&
      window.__streams.every(s => s.getTracks().every(t => t.readyState === 'ended')),
  );
const esperaSaida = p => p.waitForFunction(() => !document.getElementById('treino-camera')?.open);

const t = (opts, fn) => async () => {
  const p = await app(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};

async function fumaca(p) {
  const r = await p.evaluate(
    async ({ base, src, delegate }) => {
      const m = await import(base + 'vendor-0.10.21/vision_bundle.mjs');
      const arquivos = {
        wasmLoaderPath: base + 'vendor-0.10.21/vision_wasm_internal.js',
        wasmBinaryPath: base + 'vendor-0.10.21/vision_wasm_internal.wasm',
      };
      const criar = d =>
        m.PoseLandmarker.createFromOptions(arquivos, {
          baseOptions: {
            modelAssetPath: base + 'vendor-0.10.21/pose_landmarker_lite.task',
            delegate: d,
          },
          runningMode: 'VIDEO',
          numPoses: 1,
        });
      let usado = delegate,
        det;
      try {
        det = await criar(delegate);
      } catch (e) {
        usado = 'CPU (GPU falhou: ' + String(e.message).slice(0, 80) + ')';
        det = await criar('CPU');
      }
      const img = new Image();
      img.src = src;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.naturalWidth;
      cv.height = img.naturalHeight;
      cv.getContext('2d').drawImage(img, 0, 0);
      const res = det.detectForVideo(cv, performance.now());
      const pts = res.landmarks[0] || [];
      return {
        usado,
        pessoas: res.landmarks.length,
        pontos: pts.length,
        ombro: pts[11]?.visibility ?? null,
      };
    },
    { base: origem + '/camera/', src: origem + '/teste/pose.jpg', delegate: 'GPU' },
  );
  return r;
}

const EXTERNO = u => !u.startsWith(origem) && !u.startsWith('data:') && !u.startsWith('blob:');
const FONTE = u => u.includes('fonts.googleapis.com') || u.includes('fonts.gstatic.com');

pronto
  .then(() =>
    rodar({
      '01 botão aparece na lista de exercícios e abre a câmera com o nome do exercício':
        async () => {
          const p = await app({ init: [GRAVA] });
          try {
            await falso(p);
            const n = await dataCam(p).count();
            A.ok(n > 0, 'nenhum exercício com botão de câmera');
            const det = await abrirLista(p);
            A.equal(
              await p.textContent('#treino-camera h2'),
              await det.locator('h3').textContent(),
            );
            A.deepEqual(p.erros, [], p.erros.join(' | '));
          } finally {
            await p.context().close();
          }
        },
      '02 botão aparece no treino guiado (série com repetições ou tempo)': t(
        { init: [GRAVA] },
        async p => {
          await falso(p);
          await guiado(p);
          await abrirGaveta(p);
          A.equal(await p.locator('#cm').isVisible(), true);
        },
      ),
      '03 contagem até a meta avança a série (câmera fecha sozinha)': t(
        { init: [GRAVA] },
        async p => {
          await falso(p);
          await guiado(p);
          const antes = await p.textContent('#play h2');
          await abrirGaveta(p);
          await p.click('#cm');
          await p.waitForSelector('#treino-camera[open]');
          await p.waitForFunction(() =>
            /\/\s*\d+/.test(document.querySelector('#treino-camera .num')?.textContent || ''),
          );
          await p.waitForFunction(
            b => document.querySelector('#play h2')?.textContent !== b,
            antes,
            { timeout: 90000 },
          );
          await esperaSaida(p);
          A.equal(await camAberta(p), false);
          A.equal(await tracksParados(p), true, 'câmera ainda ligada depois da série');
        },
      ),
      '04 pausa o cronômetro da prancha ao abrir a câmera': async () => {
        // O treino de hoje precisa ter uma série cronometrada; tenta os próximos dias de força.
        for (const agora of ['2026-12-23T10:00', '2026-12-21T10:00', '2026-12-25T10:00']) {
          const p = await app({ agora, init: [GRAVA] });
          try {
            await falso(p);
            if (!(await p.locator('#go').count())) {
              continue;
            }
            await p.click('#go');
            await p.click('#nx');
            let ok = false;
            for (let i = 0; i < 40; i++) {
              if ((await p.locator('#clk').count()) && (await p.locator('#cm').count())) {
                ok = true;
                break;
              }
              if (!(await p.locator('#nx').count())) break;
              await p.click('#nx');
            }
            if (!ok) continue;
            await abrirGaveta(p);
            await p.click('#cm');
            await p.waitForSelector('#treino-camera[open]');
            A.equal(await p.textContent('#ps'), 'Continuar', 'o cronômetro deveria pausar');
            const a = await p.textContent('#clk');
            await p.waitForTimeout(2200);
            A.equal(await p.textContent('#clk'), a, 'o relógio continuou andando');
            return;
          } finally {
            await p.context().close();
          }
        }
        throw new Error('nenhum dia de teste tem série cronometrada com câmera');
      },
      '05 Sair desliga a câmera (tracks param)': t({ init: [GRAVA] }, async p => {
        await falso(p);
        await abrirLista(p);
        await p.waitForFunction(() => document.querySelector('#treino-camera video')?.srcObject);
        A.equal(await tracksParados(p), false, 'tracks já deveriam estar ligados');
        await p.click('#treino-camera [data-a=sair]');
        A.equal(await camAberta(p), false);
        A.equal(await tracksParados(p), true, 'tracks não pararam');
        A.equal(
          await p.evaluate(() => document.querySelector('#treino-camera video').srcObject),
          null,
        );
      }),
      '06 fechar o treino fecha a câmera': t({ init: [GRAVA] }, async p => {
        await falso(p);
        await guiado(p);
        await abrirGaveta(p);
        await p.click('#cm');
        await p.waitForSelector('#treino-camera[open]');
        await p.waitForFunction(() => document.querySelector('#treino-camera video')?.srcObject);
        await p.evaluate(() => document.getElementById('dlg').close());
        await esperaSaida(p);
        A.equal(await tracksParados(p), true, 'câmera ficou ligada ao fechar o treino');
      }),
      '07 erro de permissão mostra mensagem e não trava': t({ init: [NEGA] }, async p => {
        await falso(p);
        await abrirLista(p);
        await p.waitForFunction(() =>
          /Não consegui abrir a câmera/.test(
            document.querySelector('#treino-camera .msg')?.textContent || '',
          ),
        );
        A.equal(await camAberta(p), true, 'a janela deveria continuar aberta com a mensagem');
        await p.click('#treino-camera [data-a=sair]');
        A.equal(await camAberta(p), false);
      }),
      '08 botão não aparece com file://': async () => {
        const arq = url.pathToFileURL(path.join(PUB, 'index.html')).href + '#exercicio';
        const p = await app({ url_: arq });
        try {
          A.equal(await dataCam(p).count(), 0);
          A.equal(await p.evaluate(() => window.Treinador.disponivel()), false);
        } finally {
          await p.context().close();
        }
      },
      '09 botão não aparece com window.claude': async () => {
        const p = await app({ init: ['window.claude={}'] });
        try {
          A.equal(await dataCam(p).count(), 0);
          A.equal(await p.evaluate(() => window.Treinador.suporta('agachamento')), false);
        } finally {
          await p.context().close();
        }
      },
      '10 perfil bloqueado (cardio) não mostra câmera nem treino guiado': async () => {
        const p = await app({ prof: { doe: ['cardio'] } });
        try {
          A.equal(await dataCam(p).count(), 0, 'botão apareceu para perfil bloqueado');
          A.equal(
            await p.locator('#go').count(),
            0,
            'Começar treino apareceu para perfil bloqueado',
          );
        } finally {
          await p.context().close();
        }
      },
      '11 o treinador real carrega pelo http e o detector roda (câmera falsa, sem detector falso)':
        async () => {
          const p = await app({ init: [GRAVA] });
          try {
            await dataCam(p).first().locator('summary').click();
            await dataCam(p).first().locator('[data-cam]').click();
            await p.waitForSelector('#treino-camera[open]');
            // Com a câmera falsa não há pessoa: o detector roda e responde com "apareça por inteiro".
            await p.waitForFunction(
              () =>
                /Apareça por inteiro/.test(
                  document.querySelector('#treino-camera .msg')?.textContent || '',
                ),
              null,
              { timeout: 90000 },
            );
            const externos = p.reqs.filter(EXTERNO);
            const fora = externos.filter(u => !FONTE(u));
            A.deepEqual(fora, [], 'requisição para outro domínio: ' + fora.join(' | '));
            console.log(
              '    requisições externas (só a fonte do app, já existia):',
              [...new Set(externos.filter(FONTE).map(u => u.split('?')[0]))].join(', ') ||
                'nenhuma',
            );
            A.deepEqual(p.erros, [], p.erros.join(' | '));
          } finally {
            await p.context().close();
          }
        },
      '12 fumaça: detector MediaPipe real acha 33 pontos na foto (GPU, com fallback CPU)':
        async () => {
          if (!TEM_FOTO) return;
          const p = await app({});
          try {
            const r = await fumaca(p);
            console.log('    ', JSON.stringify(r));
            A.equal(r.pessoas, 1, 'nenhuma pessoa achada na foto');
            A.equal(r.pontos, 33);
            const cpu = await p.evaluate(
              async ({ base, src }) => {
                const m = await import(base + 'vendor-0.10.21/vision_bundle.mjs');
                const d = await m.PoseLandmarker.createFromOptions(
                  {
                    wasmLoaderPath: base + 'vendor-0.10.21/vision_wasm_internal.js',
                    wasmBinaryPath: base + 'vendor-0.10.21/vision_wasm_internal.wasm',
                  },
                  {
                    baseOptions: {
                      modelAssetPath: base + 'vendor-0.10.21/pose_landmarker_lite.task',
                      delegate: 'CPU',
                    },
                    runningMode: 'VIDEO',
                    numPoses: 1,
                  },
                );
                const img = new Image();
                img.src = src;
                await img.decode();
                const cv = document.createElement('canvas');
                cv.width = img.naturalWidth;
                cv.height = img.naturalHeight;
                cv.getContext('2d').drawImage(img, 0, 0);
                return d.detectForVideo(cv, performance.now()).landmarks[0]?.length ?? 0;
              },
              { base: origem + '/camera/', src: origem + '/teste/pose.jpg' },
            );
            A.equal(cpu, 33, 'fallback CPU não achou 33 pontos');
          } finally {
            await p.context().close();
          }
        },
    }),
  )
  .finally(() => descer());
