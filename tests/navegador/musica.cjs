const { abrir, rodar } = require('./lib.cjs'),
  A = require('assert');

// Lista de estilos e clima como estão em public/index.html (MUS e CLIMA)
const ESTILOS = [
  'pop',
  'funk',
  'sertanejo',
  'rock',
  'música eletrônica',
  'rap e trap',
  'pagode',
  'gospel',
  'MPB',
  'forró',
];
const CLIMA = {
  forca: ['treino pesado', 'academia', 'para malhar', 'motivação treino'],
  caminhada: ['para caminhada', 'animado para caminhar', 'para correr leve'],
  descanso: ['relaxante', 'calmo para alongar', 'acústico tranquilo'],
};

// lê o texto e os hrefs da seção "Música de hoje"
const mus = p =>
  p.evaluate(() => ({
    t: document.getElementById('musT').textContent,
    sp: document.getElementById('musSp').getAttribute('href'),
    yt: document.getElementById('musYt').getAttribute('href'),
  }));
// a consulta é o texto sem o prefixo "Para hoje: " / "Para este dia: " e sem o ponto final
const consulta = m => m.t.replace(/^Para (hoje|este dia): /, '').replace(/\.$/, '');
const esperado = q => ({
  sp: `https://open.spotify.com/search/${encodeURIComponent(q)}/playlists`,
  yt: `https://music.youtube.com/search?q=${encodeURIComponent(q + ' playlist')}`,
});
const checa = (m, tipo, prefixo) => {
  const q = consulta(m);
  A.ok(m.t.startsWith(prefixo), `prefixo errado: "${m.t}"`);
  A.ok(
    ESTILOS.some(s => q.startsWith(s + ' ')),
    `sem estilo conhecido: "${q}"`,
  );
  A.ok(
    CLIMA[tipo].some(c => q.endsWith(' ' + c)),
    `clima de ${tipo} errado: "${q}"`,
  );
  const e = esperado(q);
  A.equal(m.sp, e.sp, 'href do Spotify');
  A.equal(m.yt, e.yt, 'href do YouTube Music');
};
// t: abre a página, roda o teste e confere erros JS
const t = (opts, fn) => async () => {
  const p = await abrir(opts);
  try {
    await fn(p);
    A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
  } finally {
    await p.context().close();
  }
};

rodar({
  '01 dia de força (quarta 23/12): texto e hrefs': t({}, async p => {
    const m = await mus(p);
    checa(m, 'forca', 'Para hoje: ');
  }),
  '02 dia de descanso (domingo): texto e hrefs': t({}, async p => {
    await p.click('[data-wd="0"]');
    checa(await mus(p), 'descanso', 'Para este dia: ');
  }),
  '03 dia de caminhada (terça): texto e hrefs': t({}, async p => {
    await p.click('[data-wd="2"]');
    checa(await mus(p), 'caminhada', 'Para este dia: ');
  }),
  '04 sugestão muda no dia seguinte (23/12 x 24/12)': async () => {
    const a = await abrir({ agora: '2026-12-23T10:00' });
    const b = await abrir({ agora: '2026-12-24T10:00' });
    try {
      const qa = consulta(await mus(a)),
        qb = consulta(await mus(b));
      A.notEqual(qa, qb, 'mesma sugestão em dias seguidos: ' + qa);
      A.deepEqual(a.erros.concat(b.erros), []);
    } finally {
      await a.context().close();
      await b.context().close();
    }
  },
  '05 sugestão igual no mesmo dia (10h x 23h30 e trocando de dia e voltando)': async () => {
    const a = await abrir({ agora: '2026-12-23T10:00' });
    const b = await abrir({ agora: '2026-12-23T23:30' });
    try {
      const qa = await mus(a),
        qb = await mus(b);
      A.equal(consulta(qa), consulta(qb), 'sugestão mudou dentro do mesmo dia');
      await a.click('[data-wd="1"]');
      A.notEqual(consulta(await mus(a)), consulta(qa), 'segunda (outro dia) deveria mudar');
      await a.click('[data-wd="3"]');
      A.deepEqual(await mus(a), qa, 'voltar para quarta não restaurou a mesma sugestão');
      A.deepEqual(a.erros.concat(b.erros), []);
    } finally {
      await a.context().close();
      await b.context().close();
    }
  },
  '06 marcar Rock muda a sugestão e persiste após recarregar (http)': async () => {
    const p = await abrir({ http: true });
    try {
      const antes = consulta(await mus(p));
      await p.click('label:has(input[value="rock"])');
      A.equal(await p.isChecked('input[value="rock"]'), true, 'checkbox Rock não marcou');
      const depois = await mus(p);
      A.match(
        consulta(depois),
        /^rock /,
        'com Rock marcado a sugestão deveria ser rock: ' + consulta(depois),
      );
      A.notEqual(
        consulta(depois),
        antes,
        'marcar Rock não mudou a sugestão (antes: ' + antes + ')',
      );
      checa(depois, 'forca', 'Para hoje: ');
      A.equal(
        await p.evaluate(() => localStorage.getItem('passo-prato-musica')),
        '["rock"]',
        'não gravou no localStorage',
      );
      await p.reload();
      await p.waitForTimeout(250);
      A.equal(
        await p.isChecked('input[value="rock"]'),
        true,
        'Rock não ficou marcado após recarregar',
      );
      A.match(consulta(await mus(p)), /^rock /, 'sugestão após recarregar não é rock');
      A.equal(await p.evaluate(() => localStorage.getItem('passo-prato-musica')), '["rock"]');
      await p.click('label:has(input[value="rock"])');
      A.equal(
        consulta(await mus(p)) === antes,
        true,
        'desmarcar Rock não voltou à sugestão original',
      );
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    } finally {
      await p.context().close();
    }
  },
  '07 layout 320px sem rolagem horizontal (com e sem estilo marcado)': async () => {
    const p = await abrir({ largura: 320 });
    try {
      A.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
        'rolagem horizontal em 320px',
      );
      await p.evaluate(() => document.getElementById('musS').scrollIntoView());
      await p.click('label:has(input[value="rock"])');
      A.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
        'rolagem horizontal em 320px com Rock marcado',
      );
      await p.click('[data-wd="0"]');
      A.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
        ),
        'rolagem horizontal em 320px no descanso',
      );
      A.deepEqual(p.erros, [], 'erros JS: ' + p.erros.join(' | '));
    } finally {
      await p.context().close();
    }
  },
});
