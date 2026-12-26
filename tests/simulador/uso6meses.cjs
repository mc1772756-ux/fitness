// Dezenas de pessoas usam as telas do app, dia a dia, por 6 meses. Procura o que não faz sentido
// com o tempo: texto quebrado, saltos de treino, metas e cardápio estranhos.
// Uso: node tests/simulador/uso6meses.cjs [pessoa inicial] [quantas] [dias]  (demora)
const { abrir } = require('../navegador/lib.cjs');
const fs = require('fs');
const [INI = 1, QTD = 4, DIAS = 182] = process.argv.slice(2).map(Number);

let s = 1;
const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647,
  um = l => l[Math.floor(rnd() * l.length)],
  int = (a, b) => a + Math.floor(rnd() * (b - a + 1)),
  alguns = (l, p) => l.filter(() => rnd() < p);

function pessoa(n) {
  s = n * 7919 + 13;
  for (let i = 0; i < 5; i++) rnd();
  const sexo = um(['f', 'm']),
    idade = um([int(13, 17), int(18, 59), int(18, 59), int(18, 59), int(60, 85)]),
    altura = int(150, 190),
    imc = um([17, 22, 24, 27, 31, 36, 43]),
    doe = rnd() < 0.5 ? [] : alguns(['dm2', 'dm1', 'has', 'dislip', 'cardio', 'ta', 'renal'], 0.2),
    rem = rnd() < 0.7 ? [] : alguns(['glp1', 'insulina', 'betab', 'metf', 'diur'], 0.3);
  return {
    sexo,
    idade: String(idade),
    altura: String(altura),
    peso: String(Math.round(imc * (altura / 100) ** 2)),
    obj: um(['emagrecer', 'saude', 'musculo', 'naosei']),
    nivel: um(['ini', 'int', 'adv']),
    local: um(['casa', 'academia', 'ambos']),
    acad: [1, 4],
    dias: um([[1, 3, 5], [2, 4], [1, 2, 4, 6], [1, 2, 3, 4, 5]]),
    lim: alguns(['joelho', 'coluna', 'ombro'], 0.15),
    dieta: rnd() < 0.8 ? [] : um([['v'], ['e'], ['g'], ['l']]),
    doe,
    rem,
    lib: 'sim',
    ok: ['1'],
    eqcasa: alguns(['halteres', 'banco', 'bike'], 0.3),
    plano: rnd() < 0.5 ? { ini: '2026-01-05' } : null,
  };
}

const achados = {};
const achar = (codigo, quem, detalhe) => {
  const a = (achados[codigo] ??= { codigo, pessoas: [], vezes: 0, exemplos: [] });
  a.vezes++;
  if (!a.pessoas.includes(quem)) a.pessoas.push(quem);
  if (a.exemplos.length < 3) a.exemplos.push({ quem, ...detalhe });
};
const data = n => new Date(Date.UTC(2026, 0, 5 + n)).toISOString().slice(0, 10);

async function viver(quem) {
  const prof = pessoa(quem),
    largura = um([320, 390, 390, 768, 1280]),
    persona = um(['facil', 'normal', 'normal', 'sofre', 'dor']);
  const p = await abrir({ prof, agora: data(0) + 'T10:00', largura });
  p.setDefaultTimeout(2500);
  const fecharDialogos = () =>
    p.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
  const conferirTela = async (aba, n) => {
    const r = await p.evaluate(() => {
      const t = [...document.querySelectorAll('main, body > section, #play, #toast')]
        .map(e => e.innerText)
        .join('\n');
      const m = t.match(
        /.{0,40}(\bNaN\b|\bundefined\b|\[object|\bInfinity\b|(?<![\w.,-])null\b|(?<![\d\w])-\d+ ?(kcal|min|g\b|copos)|\bInvalid Date\b).{0,40}/,
      );
      return { lixo: m && m[0], sobra: document.documentElement.scrollWidth - innerWidth };
    });
    if (r.lixo) achar('TEXTO-QUEBRADO', quem, { aba, dia: n, texto: r.lixo });
    if (r.sobra > 1) achar('TELA-ESTOURA', quem, { aba, dia: n, px: r.sobra, largura });
  };
  const ir = async aba => {
    await fecharDialogos();
    await p.evaluate(a => (location.hash = a), aba);
    await p.waitForTimeout(20);
  };

  const vistos = {}; // exercício -> último {dia, series, reps}
  let ferias = 0,
    ultimoTreino = -99,
    metaAnterior = null;
  const cardapios = [];
  for (let n = 0; n < DIAS; n++) {
    try {
      await p.clock.setSystemTime(new Date(data(n) + 'T10:00:00-03:00'));
      await p.goto('http://localhost:8199/#exercicio');
      await p.reload();
      await p.waitForSelector('#exTitle');
      await fecharDialogos();
      const hoje = await p.evaluate(() => ({
        titulo: document.getElementById('exTitle').innerText,
        sub: document.getElementById('exSub').innerText,
        lista: [...document.querySelectorAll('#exList details.ex')].map(d => ({
          id: d.dataset.ex,
          dose: d.querySelector('.dose')?.innerText.replace(/\s+/g, ' ') ?? '',
        })),
        marcar: !!document.getElementById('mark'),
        comecar: !!document.getElementById('go'),
      }));
      if (n % 7 === 0) await conferirTela('exercicio', n);
      const forca = /força/i.test(hoje.titulo);
      if (forca) {
        const min = +(hoje.sub.match(/(\d+) minutos/)?.[1] ?? 0);
        if (min > 75) achar('TREINO-LONGO', quem, { dia: n, min });
        if (min && min < 10) achar('TREINO-CURTO', quem, { dia: n, min });
        if (!hoje.lista.length) achar('TREINO-VAZIO', quem, { dia: n });
        for (const x of hoje.lista) {
          const m = x.dose.match(/(\d+) × (\d+)/);
          if (!m) continue;
          const agora = { dia: n, series: +m[1], reps: +m[2], seg: / s\b/.test(x.dose) };
          const antes = vistos[x.id];
          if (antes) {
            const d = n - antes.dia;
            if (d <= 7 && (agora.series - antes.series > 1 || agora.reps - antes.reps > (agora.seg ? 10 : 4)))
              achar('SALTO-DE-CARGA', quem, { id: x.id, antes, agora });
          }
          if (n - ultimoTreino > 24 && antes && agora.series * agora.reps > antes.series * antes.reps)
            achar('VOLTA-MAIS-PESADA', quem, { id: x.id, parado: n - ultimoTreino, antes, agora });
          if (+prof.idade >= 70 && agora.series > 4) achar('IDOSO-MUITAS-SERIES', quem, { id: x.id, agora });
          vistos[x.id] = agora;
        }
      }
      if (ferias) ferias--;
      else if (rnd() < 0.012) ferias = int(10, 40);
      else if ((hoje.marcar || hoje.comecar) && rnd() < 0.8) {
        let feito = false;
        if (hoje.comecar && rnd() < 0.12) {
          await p.click('#go');
          for (let k = 0; k < 60 && !feito; k++) {
            if (await p.$('#pc')) {
              for (const [c, v] of [['#pcS', '120'], ['#pcD', '80'], ['#pcG', '130']])
                if (await p.$(c)) await p.fill(c, v);
              await p.click('#pc .btn');
            } else if (await p.$('#play [data-fb]')) feito = true;
            else if (await p.$('#play #nx')) await p.click('#play #nx');
            else break;
          }
          if (!feito) {
            const t = await p.evaluate(() => document.getElementById('dlg').innerText.slice(0, 120));
            achar('TREINO-GUIADO-TRAVA', quem, { dia: n, tela: t });
          }
        } else if (hoje.marcar) {
          await p.click('#mark');
          feito = true;
        }
        if (feito) {
          if (forca) ultimoTreino = n;
          const fb =
            persona === 'facil' ? 'facil' : persona === 'sofre' ? um(['dificil', 'bom']) : persona === 'dor' && rnd() < 0.35 ? 'dor' : um(['facil', 'bom', 'bom', 'dificil']);
          if (await p.$(`#play [data-fb="${fb}"]`)) {
            await p.click(`#play [data-fb="${fb}"]`);
            if (fb === 'dor' && (await p.$('#dorOk'))) {
              await p.click('#play .chips label');
              await p.click('#dorOk');
            }
            await conferirTela('depois do treino', n);
          }
        }
      }
      // dieta: todo dia nas duas primeiras semanas, depois 2 vezes por semana
      if (n < 14 || n % 7 === 1 || n % 7 === 4) {
        await ir('dieta');
        const d = await p.evaluate(() => ({
          meta: +(document.getElementById('nut')?.innerText.match(/de ([\d.]+)\s*kcal/)?.[1] ?? '0').replace('.', ''),
          menu: [...document.querySelectorAll('#menu article')].map(a => a.querySelector('p')?.innerText ?? ''),
        }));
        if (d.meta) {
          if (metaAnterior && Math.abs(d.meta - metaAnterior) > 250)
            achar('META-SALTA', quem, { dia: n, antes: metaAnterior, agora: d.meta });
          metaAnterior = d.meta;
        }
        if (d.menu.length) cardapios.push(d.menu);
        for (let i = 0; i < 4; i++)
          if (rnd() < 0.5) {
            const b = await p.$(`#menu [data-eat="${i}"]`);
            if (b && (await b.isVisible())) await b.click();
          }
        if (await p.$('#wPlus:visible')) for (let i = int(0, 3); i; i--) await p.click('#wPlus');
        await conferirTela('dieta', n);
      }
      if (n % 14 === 13) {
        // peso muda devagar; quem quer emagrecer perde, quem quer músculo ganha
        const passo = prof.obj === 'emagrecer' ? 0.992 : prof.obj === 'musculo' ? 1.004 : 1;
        prof.peso = String(+(prof.peso * passo).toFixed(1));
        await ir('perfil');
        const campo = p.locator('#ma');
        if (await campo.count()) {
          await campo.evaluate(e => e.closest('details')?.setAttribute('open', ''));
          if (await campo.isVisible()) {
            await p.selectOption('#mk', 'peso');
            await campo.fill(prof.peso);
            await p.click('#mAdd');
          } else achar('MEDIDA-ESCONDIDA', quem, { dia: n });
        }
        await conferirTela('perfil', n);
      }
      if (n % 14 === 6) {
        await ir('agenda');
        await conferirTela('agenda', n);
      }
      if (p.erros.length) {
        achar('ERRO-DE-SCRIPT', quem, { dia: n, erro: p.erros[0] });
        p.erros.length = 0;
      }
    } catch (e) {
      achar('TELA-NAO-RESPONDE', quem, { dia: n, erro: e.message.split('\n').slice(0, 3).join(' | ') });
      if ((achados['TELA-NAO-RESPONDE'].vezes ?? 0) > 20) break;
    }
  }
  // o mesmo prato em quase todo dia cansa
  for (let i = 0; i < 4; i++) {
    const nomes = cardapios.map(c => c[i]).filter(Boolean);
    if (nomes.length > 20 && new Set(nomes).size < 3)
      achar('CARDAPIO-REPETIDO', quem, { refeicao: i, pratos: [...new Set(nomes)] });
  }
  const dados = await p.dados();
  const kb = Math.round(JSON.stringify(dados).length / 1024);
  if (kb > 1500) achar('DADOS-GRANDES', quem, { kb });
  await p.context().close();
  return kb;
}

(async () => {
  for (let q = INI; q < INI + QTD; q++) {
    const t = Date.now(),
      kb = await viver(q);
    console.log(`pessoa ${q}: ${Math.round((Date.now() - t) / 1000)}s, ${kb} KB`);
    fs.writeFileSync(`/tmp/uso-${INI}.json`, JSON.stringify(Object.values(achados), null, 1));
  }
  process.exit(0);
})();
