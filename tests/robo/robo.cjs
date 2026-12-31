// Robô que usa o app inteiro numa cópia local: abre todas as telas, toca em todos os botões
// e procura erro, travamento e o que ficou cortado, em vários tamanhos de tela e de letra.
// Uso: node tools/gerar.mjs && NODE_PATH=$(npm root -g) node tests/robo/robo.cjs [olhar|tocar|treino] [filtro]
// Demora. Grava o resultado em tests/robo/saida/ (fora do git).
const fs = require('fs');
const path = require('path');
const { abrir, rodar } = require('../navegador/lib.cjs');
const { olhar, aumentarLetra } = require('./olhar.cjs');
const { PERFIS, TAMANHOS, LETRAS, TELAS } = require('./perfis.cjs');

const SAIDA = path.join(__dirname, 'saida');
const JUNTOS = Number(process.env.JUNTOS || 4);
const achados = new Map();
let fotos = 0,
  toques = 0,
  vistas = 0;

function anotar(a, contexto) {
  const chave = a.tipo + '|' + a.onde + (a.tipo === 'erro' ? a.detalhe : '');
  const x = achados.get(chave) || { ...a, vezes: 0, onde_viu: [] };
  x.vezes++;
  if (x.onde_viu.length < 4 && !x.onde_viu.includes(contexto)) x.onde_viu.push(contexto);
  achados.set(chave, x);
  return x.vezes === 1;
}

async function entrar(perfil, tam, letra, tela) {
  const q = PERFIS[perfil];
  const p = await abrir({
    prof: q.prof === undefined ? {} : q.prof,
    docs: q.docs || {},
    agora: q.agora,
    largura: tam[0],
    boasVindas: q.prof === null,
    novasTelas: true,
  });
  await p.setViewportSize({ width: tam[0], height: tam[1] });
  await p.emulateMedia({ reducedMotion: 'reduce' });
  p.on('response', r => {
    if (r.status() === 404 && /\.(js|css)$/.test(r.url())) p.erros.push('404: ' + r.url());
  });
  p.on('dialog', d => d.dismiss().catch(() => {}));
  p.on('console', m => {
    if (m.type() === 'error' && !/404|Failed to load resource/.test(m.text()))
      p.erros.push('console: ' + m.text().slice(0, 200));
  });
  p.ajeitar = async () => {
    if (letra === 'grande')
      await p.evaluate(() => document.documentElement.setAttribute('data-grande', ''));
    if (letra === 'sistema') await p.evaluate(aumentarLetra, 1.3);
    p.sistema = letra === 'sistema';
  };
  await p.ajeitar();
  await p.evaluate(t => (location.hash = t), tela);
  await p.waitForTimeout(150);
  return p;
}

// resposta em até 8 s, senão a página travou
const viva = p =>
  Promise.race([
    p.evaluate(() => 1).then(() => true),
    new Promise(r => setTimeout(() => r(false), 8000).unref()),
  ]);

async function conferir(p, contexto) {
  vistas++;
  if (p.sistema) await p.evaluate(aumentarLetra, 1.3).catch(() => {});
  if (!(await viva(p))) {
    anotar({ tipo: 'travou', onde: contexto, detalhe: 'sem resposta' }, contexto);
    return false;
  }
  for (const a of await p.evaluate(olhar)) {
    if (!anotar(a, contexto) || a.tipo === 'pagina-larga') continue;
    const foto = `${a.tipo}-${++fotos}.png`;
    await p.screenshot({ path: path.join(SAIDA, foto) }).catch(() => {});
    const x = achados.get(a.tipo + '|' + a.onde);
    if (x) x.foto = foto;
  }
  const anotados = await p.evaluate(() => localStorage.getItem('passo-erros'));
  for (const e of JSON.parse(anotados || '[]'))
    // a tela sempre acesa não é permitida no navegador de teste
    if (e.tipo !== 'NotAllowedError' || e.onde !== 'musica-extra.acordar')
      p.erros.push('anotado: ' + JSON.stringify(e).slice(0, 200));
  await p.evaluate(() => localStorage.removeItem('passo-erros'));
  for (const e of p.erros.splice(0))
    anotar({ tipo: 'erro', onde: contexto.split(' ').pop(), detalhe: e }, contexto);
  return true;
}

// marca os controles visíveis e devolve uma assinatura estável de cada um
const controles = p =>
  p.evaluate(() => {
    const raiz = document.querySelector('dialog[open]') || document.body;
    document.querySelectorAll('[data-robo]').forEach(e => delete e.dataset.robo);
    const vistos = {};
    return [
      ...raiz.querySelectorAll(
        'button, summary, a[href^="#"], input[type=checkbox], input[type=radio], select, label',
      ),
    ]
      .filter(e => e.checkVisibility?.({ visibilityProperty: true }) && !e.disabled)
      .map(e => {
        const base = [
          e.tagName,
          e.id,
          e.getAttribute('for') || '',
          e.getAttribute('name') || '',
          e.getAttribute('value') || '',
          (e.innerText || e.ariaLabel || '').trim().slice(0, 40),
        ].join('~');
        vistos[base] = (vistos[base] || 0) + 1;
        const chave = base + '~' + vistos[base];
        e.dataset.robo = chave;
        // itens repetidos de lista (dias, exercícios, alimentos) contam como um grupo
        const grupo = [e.tagName, e.parentElement?.className, e.className].join('~');
        return { chave, grupo };
      });
  });

async function tocar(p, chave) {
  const achou = await p.evaluate(k => {
    const e = [...document.querySelectorAll('[data-robo]')].find(x => x.dataset.robo === k);
    if (!e) return false;
    e.scrollIntoView({ block: 'center', behavior: 'instant' });
    e.setAttribute('data-robo-agora', '');
    return true;
  }, chave);
  if (!achou) return false;
  const alvo = p.locator('[data-robo-agora]').first();
  let ok = true;
  await alvo.click({ timeout: 700 }).catch(async () => {
    ok = false;
    // sumir depois de um toque é normal; continuar na tela e não aceitar o toque, não
    // só é falha se o meio e o começo do botão estiverem cobertos por outra coisa;
    // demora de animação com a máquina cheia não conta
    const por = await alvo
      .evaluate(e => {
        if (e.matches('.pular')) return '';
        const r = e.getBoundingClientRect();
        const cobre = x => {
          const q = document.elementFromPoint(x, r.top + r.height / 2);
          if (!q || e.contains(q) || q.contains(e) || q.closest('#toast')) return '';
          return q.id || q.closest('[id]')?.id || q.tagName;
        };
        return cobre(r.left + r.width / 5) && cobre(r.left + r.width / 2);
      })
      .catch(() => '');
    if (por)
      anotar(
        { tipo: 'sem-clique', onde: chave.split('~').slice(0, 6).join('~'), detalhe: por },
        p.ctx + ' coberto por ' + por,
      );
  });
  await p
    .evaluate(() =>
      document
        .querySelectorAll('[data-robo-agora]')
        .forEach(e => e.removeAttribute('data-robo-agora')),
    )
    .catch(() => {});
  if (ok) toques++;
  await p.waitForTimeout(60);
  return ok;
}

const limitar = (lista, porGrupo) => {
  const n = {};
  return lista.filter(c => (n[c.grupo] = (n[c.grupo] || 0) + 1) <= porGrupo);
};

// toca em cada botão da tela e, no que abrir, nos botões novos (dois níveis)
async function explorar(perfil, tam, letra, tela) {
  const ctx = `${perfil} ${tam.join('x')} ${letra} ${tela}`;
  const p = await entrar(perfil, tam, letra, tela);
  const inicio = await p.evaluate(() => JSON.stringify(localStorage));
  const voltar = async () => {
    await p.evaluate(
      ([d, t]) => {
        localStorage.clear();
        Object.assign(localStorage, JSON.parse(d));
        location.hash = t;
      },
      [inicio, tela],
    );
    await p.reload();
    await p.waitForTimeout(150);
    await p.ajeitar();
  };
  p.ctx = ctx;
  await conferir(p, ctx);
  const primeiros = limitar(await controles(p), 3);
  const jaTocados = new Set(primeiros.map(c => c.chave));
  for (const c of primeiros) {
    await voltar();
    await controles(p);
    if (!(await tocar(p, c.chave))) continue;
    const passo = ctx + ' [' + c.chave.split('~')[5] + ']';
    if (!(await conferir(p, passo))) break;
    const novos = limitar(
      (await controles(p)).filter(n => !jaTocados.has(n.chave)),
      2,
    ).slice(0, 14);
    for (const n of novos) {
      jaTocados.add(n.chave);
      await controles(p);
      if (!(await tocar(p, n.chave))) continue;
      if (!(await conferir(p, passo + ' [' + n.chave.split('~')[5] + ']'))) break;
    }
  }
  await p.context().close();
}

// abre tudo o que é retrátil e olha a tela inteira
async function olharTela(perfil, tam, letra) {
  const p = await entrar(perfil, tam, letra, 'inicio');
  for (const tela of TELAS) {
    const ctx = `${perfil} ${tam.join('x')} ${letra} ${tela}`;
    await p.evaluate(t => {
      document.querySelectorAll('dialog[open]').forEach(d => d.close());
      location.hash = t;
    }, tela);
    await p.waitForTimeout(100);
    await conferir(p, ctx);
    await p.evaluate(() =>
      document.querySelectorAll('main:not([hidden]) details').forEach(d => (d.open = true)),
    );
    await p.waitForTimeout(150);
    await conferir(p, ctx + ' aberta');
  }
  await p.context().close();
}

// faz o treino guiado até o fim, olhando cada passo
async function treinar(perfil, tam, letra) {
  const p = await entrar(perfil, tam, letra, 'exercicio');
  const ctx = `${perfil} ${tam.join('x')} ${letra} treino`;
  await p.click('#go', { timeout: 1500 }).catch(() => {});
  let igual = 0,
    passos = 0,
    antes = '';
  for (let i = 0; i < 120; i++) {
    const tela = await p.evaluate(() =>
      document.querySelector('#dlg[open]') ? document.getElementById('play').innerText : null,
    );
    if (tela === null) break;
    passos++;
    if (!(await conferir(p, ctx))) break;
    // o cronômetro muda o texto; os números não contam
    const marca = tela.replace(/\d+/g, '');
    igual = marca === antes ? igual + 1 : 0;
    antes = marca;
    if (igual > 6) {
      anotar({ tipo: 'preso', onde: 'treino', detalhe: tela.slice(0, 80) }, ctx);
      break;
    }
    // a pergunta de saúde antes do treino pede números normais
    const campos = await p.$$('#play input[type=number]:visible, #play input[inputmode]:visible');
    const normais = ['120', '80', '110'];
    for (const [n, c] of campos.entries()) await c.fill(normais[n] || '1').catch(() => {});
    if (campos.length) await p.click('#play label:has(input[type=checkbox])').catch(() => {});
    // o botão de seguir primeiro; o primeiro da janela ("Auto", "Sair") não anda o treino
    const b =
      (await p.$('#play #nx:visible')) ||
      (await p.$('#play button.go:visible')) ||
      (await p.$('#play .in button:visible'));
    if (!b) break;
    await b.click({ timeout: 700 }).then(
      () => toques++,
      () => {},
    );
    await p.clock.fastForward(2000);
    await p.waitForTimeout(40);
  }
  // o treino tem de abrir e chegar ao fim ("Como foi?") ou fechar
  const resta = await p.evaluate(() =>
    document.querySelector('#dlg[open]') ? document.getElementById('play').innerText : '',
  );
  if (!passos) anotar({ tipo: 'treino-nao-abriu', onde: perfil, detalhe: '' }, ctx);
  else if (resta && !resta.includes('Como foi'))
    anotar({ tipo: 'treino-sem-fim', onde: perfil, detalhe: resta.slice(0, 80) }, ctx);
  await p.context().close();
}

function tarefas(qual) {
  const t = [];
  const nomes = Object.keys(PERFIS);
  if (!qual || qual === 'olhar')
    for (const n of nomes)
      for (const tam of TAMANHOS)
        for (const l of LETRAS) t.push([`olhar ${n} ${tam} ${l}`, () => olharTela(n, tam, l)]);
  if (!qual || qual === 'treino')
    for (const n of ['comum', 'saude', 'idoso_noite'])
      for (const tam of TAMANHOS)
        for (const l of LETRAS) t.push([`treino ${n} ${tam} ${l}`, () => treinar(n, tam, l)]);
  if (!qual || qual === 'tocar')
    for (const [n, tam, l] of [
      ['comum', [390, 844], 'normal'],
      ['comum', [320, 568], 'grande'],
      ['saude', [360, 740], 'sistema'],
      ['idoso_noite', [320, 568], 'sistema'],
      ['nome_longo', [740, 360], 'grande'],
      ['novo', [320, 568], 'grande'],
    ])
      for (const tela of n === 'novo' ? ['inicio'] : TELAS)
        t.push([`tocar ${n} ${tam} ${l} ${tela}`, () => explorar(n, tam, l, tela)]);
  return t;
}

(async () => {
  fs.rmSync(SAIDA, { recursive: true, force: true });
  fs.mkdirSync(SAIDA, { recursive: true });
  await (await abrir()).context().close();
  const filtro = new RegExp(process.argv[3] || '');
  const fila = tarefas(process.argv[2]).filter(([nome]) => filtro.test(nome));
  const total = fila.length;
  const falhas = {};
  await Promise.all(
    Array.from({ length: JUNTOS }, async () => {
      while (fila.length) {
        const [nome, fn] = fila.shift();
        await fn().catch(e => (falhas[nome] = e.message.split('\n')[0]));
        fs.writeFileSync(
          path.join(SAIDA, 'achados.json'),
          JSON.stringify([...achados.values()], null, 1),
        );
        process.stdout.write(`${total - fila.length}/${total} ${nome}\n`);
      }
    }),
  );
  const lista = [...achados.values()];
  const porTipo = {};
  for (const a of lista) porTipo[a.tipo] = (porTipo[a.tipo] || 0) + 1;
  console.log({ vistas, toques, achados: lista.length, porTipo, falhas });
  if (lista.length || Object.keys(falhas).length) process.exitCode = 1;
  await rodar({});
})();
