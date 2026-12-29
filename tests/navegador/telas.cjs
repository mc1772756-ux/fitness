// Barra com ícones, cartões, um botão principal, tela de fim de treino e busca.
const { abrir, rodar } = require('./lib.cjs');
const A = require('assert');
const com = async (opts, fn) => {
  const p = await abrir({ novasTelas: true, ...opts });
  try {
    await fn(p);
    A.deepEqual(p.erros, []);
  } finally {
    await p.context().close();
  }
};
const ver = (p, s) => p.locator(s).first().isVisible();
const guiado = async p => {
  await p.evaluate(() => {
    for (const id of ['outrasOp', 'poucoOp'])
      document.getElementById(id)?.removeAttribute('hidden');
  });
  await p.click('#rapido');
  for (let i = 0; i < 40 && (await p.locator('#dlg[open] #nx').count()); i++) {
    await p.click('#nx');
    await p.waitForTimeout(40);
  }
  await p.click('[data-fb="bom"]');
  await p.waitForTimeout(300);
};
const casos = {
  'sem Perfil preenchido, Exercício avisa e leva à configuração': () =>
    com({ prof: { idade: '' } }, async p => {
      A.equal(await ver(p, '#semPerfil'), true);
      await p.click('#irPerfil');
      await p.waitForSelector('#f', { state: 'visible' });
      A.equal(await p.evaluate(() => location.hash), '#perfil');
    }),
  'com o Perfil preenchido o aviso não aparece': () =>
    com({}, async p => {
      A.equal(await ver(p, '#semPerfil'), false);
    }),
  'planos por objetivo vêm recolhidos e abrem com um toque': () =>
    com({}, async p => {
      A.equal(await ver(p, '#objS button[data-a^="ver:"]'), false);
      await p.click('#objS summary');
      await p.click('#objS summary:has-text("Correr e fôlego")');
      A.equal(await ver(p, '#objS button[data-a^="ver:"]'), true);
    }),
  'com plano ativo, o nome aparece com a seção fechada': () =>
    com(
      {
        docs: {
          objetivo: { type: 'objetivo', ativo: 'corrida', planos: { corrida: { passo: 0 } } },
        },
      },
      async p => {
        A.match(await p.textContent('#objS summary'), /5 km|corrida/i);
        A.equal(await ver(p, '#objS button[data-a=comecar]'), false);
      },
    ),
  'a lupa não cobre o título de nenhuma aba': async () => {
    for (const largura of [320, 390])
      await com({ aba: 'agenda', largura }, async p => {
        for (const aba of ['exercicio', 'dieta', 'agenda', 'dormir', 'perfil']) {
          await p.ir(aba);
          const cobre = await p.evaluate(a => {
            const l = document.querySelector('#lupa').getBoundingClientRect();
            const h = document.querySelector(`#${a} h1`);
            if (!h) return false;
            const faixa = document.createRange();
            faixa.selectNodeContents(h);
            return [...faixa.getClientRects()].some(
              r => r.right > l.left && r.left < l.right && r.top < l.bottom && r.bottom > l.top,
            );
          }, aba);
          A.equal(cobre, false, `${aba} em ${largura}`);
        }
      });
  },
  '"Quanto e quando" vem recolhido': () =>
    com({}, async p => {
      A.equal(await ver(p, '#facts'), false);
      await p.click('#exercicio aside .quanto summary');
      A.equal(await ver(p, '#facts'), true);
    }),
  'um cartão de música junta o app e os outros apps': () =>
    com({}, async p => {
      await p.click('[data-abre=musica]');
      A.equal(await ver(p, '#musAppS'), true);
      A.equal(await ver(p, '#musSp'), true);
    }),
  'Agenda mostra os dois grupos': () =>
    com({ aba: 'agenda' }, async p => {
      A.deepEqual(await p.locator('#agenda .cartoes h2').allTextContents(), [
        'Meu plano',
        'Minha evolução',
      ]);
    }),
  'fontes só no Perfil; o aviso sobre médico em todas as abas': () =>
    com({}, async p => {
      A.equal(await ver(p, '#fontes'), false);
      A.equal(await ver(p, 'footer'), true);
      A.match(await p.innerText('footer'), /não substitui médico/);
      await p.ir('perfil');
      A.equal(await ver(p, '#fontes'), true);
    }),
  'com letra grande, o boneco 3D fica do tamanho do quadro': () =>
    com({ aba: 'ajustes', boneco3d: true }, async p => {
      // 'sim' impede que a máquina de teste, sem placa de vídeo, desista do 3D por lentidão
      await p.evaluate(() => localStorage.setItem('passo-prato-3d', 'sim'));
      await p.check('#letraOn');
      await p.ir('exercicio');
      await p.clock.runFor(200);
      await p.waitForFunction(() => window.Boneco3D.estado() == 'pronto', null, { timeout: 20000 });
      await p.clock.runFor(500);
      const [quadro, tela] = await p.evaluate(() =>
        ['#heroFig', '#heroFig + canvas'].map(s => {
          const r = document.querySelector(s).getBoundingClientRect();
          return [r.left, r.top, r.width, r.height].map(Math.round);
        }),
      );
      quadro.forEach((v, i) => A.ok(Math.abs(v - tela[i]) <= 4, `${quadro} != ${tela}`));
    }),
  'dia já feito não repete o convite para treinar': () =>
    com({}, async p => {
      await p.click('#mark');
      await p.click('[data-fb="bom"]');
      A.match(await p.textContent('#exSub'), /^Já está anotado\. Bom descanso\./);
    }),
  'a barra do Android no app instalado é da cor da barra de abas': () =>
    com({}, async p => {
      const cor = await p.evaluate(
        async () => (await (await fetch('manifest.webmanifest')).json()).theme_color,
      );
      A.equal(cor, '#0d0f14');
    }),
  'à noite há estrelas paradas, fora da área do texto': () =>
    com(
      {
        agora: '2026-12-23T21:11',
        docs: { 'treino-2026-12-23': { type: 'treino', date: '2026-12-23' } },
      },
      async p => {
        const v = await p.evaluate(() => {
          const campo = document.querySelector('#exercicio .field');
          const antes = getComputedStyle(campo, '::before');
          return {
            momento: document.documentElement.dataset.momento,
            faixa: parseFloat(antes.height),
            titulo: document.querySelector('#exTitle').getBoundingClientRect().top,
            fig: getComputedStyle(document.querySelector('#heroFig')).backgroundImage,
            animado: antes.animationName,
          };
        });
        A.equal(v.momento, 'noite');
        A.ok(v.fig.includes('estrelas.svg'));
        A.ok(v.faixa < v.titulo, `${v.faixa} x ${v.titulo}`);
        A.equal(v.animado, 'none');
      },
    ),
  'na hora do sono o céu é o azul-noite, com brilhos': () =>
    com({ agora: '2026-12-23T23:30' }, async p => {
      const v = await p.evaluate(() => [
        document.documentElement.dataset.momento,
        document.documentElement.style.getPropertyValue('--field'),
        getComputedStyle(document.querySelector('#heroFig')).backgroundImage,
      ]);
      A.deepEqual(v.slice(0, 2), ['sono', '#172544']);
      A.ok(v[2].includes('estrelas-sono.svg'));
    }),
  'na hora do sono as cores ficam suaves e sem luzes de festa': () =>
    com({ agora: '2026-12-23T23:30', aba: 'agenda' }, async p => {
      const v = await p.evaluate(() => {
        const e = document.documentElement;
        const campo = document.querySelector('#agenda .field');
        const lum = c => {
          const [r, g, b] = c.match(/\d+/g).map(n => {
            const x = n / 255;
            return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const razao = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const corpo = getComputedStyle(document.body);
        const topo = getComputedStyle(campo);
        return {
          letra: e.style.getPropertyValue('--fon'),
          filtro: getComputedStyle(document.querySelector('#agenda > .wrap')).filter,
          luzes: topo.backgroundImage,
          fundo: lum(corpo.backgroundColor),
          texto: razao(lum(corpo.color), lum(corpo.backgroundColor)),
          topo: razao(lum(topo.color), lum(topo.backgroundColor)),
        };
      });
      A.equal(v.letra, '#dcd4c2');
      A.equal(v.filtro, 'saturate(0.45)');
      A.equal(v.luzes, 'none');
      A.ok(v.fundo < 0.05, `fundo ${v.fundo}`);
      A.ok(v.texto >= 4.5 && v.topo >= 4.5, `${v.texto} ${v.topo}`);
    }),
  'alto contraste não é apagado na hora do sono': () =>
    com({ agora: '2026-12-23T23:30' }, async p => {
      const f = await p.evaluate(() => {
        document.documentElement.toggleAttribute('data-contraste', true);
        return getComputedStyle(document.querySelector('#exercicio > .wrap')).filter;
      });
      A.equal(f, 'none');
    }),
  'nascer e pôr do sol têm o sol atrás do boneco': async () => {
    for (const [hora, momento, arquivo] of [
      ['07:00', 'nascer', 'sol-nascer.svg'],
      ['15:00', 'tarde', 'sol-tarde.svg'],
      ['18:00', 'por', 'sol-por.svg'],
    ])
      // treino de hoje já feito: a cor de treino não passa na frente
      await com(
        {
          agora: `2026-12-23T${hora}`,
          docs: { 'treino-2026-12-23': { type: 'treino', date: '2026-12-23' } },
        },
        async p => {
          const v = await p.evaluate(() => [
            document.documentElement.dataset.momento,
            getComputedStyle(document.querySelector('#heroFig')).backgroundImage,
          ]);
          A.equal(v[0], momento);
          A.ok(v[1].includes(arquivo), v[1]);
        },
      );
  },
  'no alto contraste não há estrelas': () =>
    com({ agora: '2026-12-23T23:30' }, async p => {
      const v = await p.evaluate(() => {
        document.documentElement.toggleAttribute('data-contraste', true);
        const campo = document.querySelector('#exercicio .field');
        return [
          getComputedStyle(campo, '::before').backgroundImage,
          getComputedStyle(document.querySelector('#heroFig')).backgroundImage,
        ];
      });
      A.deepEqual(v, ['none', 'none']);
    }),
  'de manhã e à tarde há um sol liso, sem estrelas': () =>
    com({ agora: '2026-12-23T09:00' }, async p => {
      const fig = await p.evaluate(
        () => getComputedStyle(document.querySelector('#heroFig')).backgroundImage,
      );
      A.ok(fig.includes('sol-manha.svg'), fig);
      A.ok(!fig.includes('estrelas'), fig);
    }),
  'jeitos extras de treinar ficam recolhidos num botão': () =>
    com({}, async p => {
      A.equal(await ver(p, '#go'), true);
      A.equal(await ver(p, '#mark'), true);
      A.equal(await ver(p, '#dupla'), false);
      await p.click('#outras');
      A.equal(await ver(p, '#dupla'), true);
      await p.click('#pouco');
      A.equal(await ver(p, '#rapido'), true);
    }),
  'volta com calma vem em uma linha, com o aviso de saúde à mostra': () =>
    com(
      { docs: { 'treino-2026-11-10': { type: 'treino', date: '2026-11-10', kind: 'forca' } } },
      async p => {
        A.match(await p.textContent('#alivio summary'), /Volta com calma: 1 série a menos/);
        A.equal(await ver(p, '#alivio p.small'), true);
        A.equal(await p.locator('#alivio details[open]').count(), 0);
      },
    ),
  'lista do que comi usa nomes curtos': () =>
    com({ aba: 'dieta' }, async p => {
      await p.click('#outrosModos > summary');
      await p.click('#abreFala');
      await p.fill('#falaTexto', 'dois ovos e arroz');
      await p.click('#falaOk');
      const t = await p.innerText('#tabPrato');
      A.match(t, /Ovo cozido/);
      A.ok(!t.includes('de galinha'), t);
    }),
  'blocos do sono abrem com um toque no título': () =>
    com({ aba: 'dormir' }, async p => {
      A.equal(await ver(p, '#snCocIr'), false);
      A.equal(await ver(p, '#snH'), false);
      A.equal(await ver(p, '#snHoje [data-como="bem"]'), true);
      await p.click('#gHora > summary');
      A.equal(await ver(p, '#snCocIr'), true);
      await p.click('#snMais');
      A.equal(await ver(p, '#snH'), true);
      await p.click('#snHoje [data-como="bem"]');
      A.equal(await ver(p, '#snH'), true);
      A.equal(await p.locator('#snMais').count(), 1);
    }),
  'remédios recolhidos mostram o conflito e a quantidade': () =>
    com(
      {
        aba: 'dieta',
        docs: {
          remedios: {
            type: 'remedios',
            lista: [
              { n: 'Puran T4', h: '06:50', r: '' },
              { n: 'Cálcio', h: '08:00', r: '' },
            ],
          },
        },
      },
      async p => {
        A.equal(await ver(p, '#remForm'), false);
        A.equal(await ver(p, '#remConflitos .tip'), true);
        A.equal(await p.locator('#remSec > h2').getAttribute('data-resumo'), '2 cadastrados');
        // no começo do título, longe do "?"
        await p.click('#remSec > h2', { position: { x: 30, y: 20 } });
        A.equal(await ver(p, '#remForm'), true);
      },
    ),
  'horário que já passou não é repetido, e à noite pede leveza': () =>
    com({ agora: '2026-12-23T22:25' }, async p => {
      const t = await p.textContent('#exSub');
      A.ok(!/minutos às/.test(t), t);
      A.match(t, /passou e está perto de dormir/);
    }),
  'antes do horário o texto continua com a hora': () =>
    com({ agora: '2026-12-23T10:00' }, async p => {
      A.match(await p.textContent('#exSub'), /minutos às 18:30/);
    }),
  'no sono o boneco não perde a cor da pele': () =>
    com({ agora: '2026-12-23T22:25' }, async p => {
      const f = await p.$eval('#heroFig', e => getComputedStyle(e).filter);
      A.match(f, /saturate\(0\.9\)/);
    }),
  'nome do exercício não parte palavra nem repete "segundos"': () =>
    com({ largura: 360 }, async p => {
      const h = await p.$eval('.ex summary h3', e => getComputedStyle(e).hyphens);
      A.equal(h, 'manual');
      const doses = await p.locator('.ex summary .dose').allTextContents();
      A.ok(!doses.join().includes('segundos'), doses.join());
    }),
  'a lupa sai da frente ao descer e volta ao subir': () =>
    com({}, async p => {
      await p.evaluate(() => scrollTo(0, 600));
      await p.waitForTimeout(150);
      A.equal(await ver(p, '#lupa'), false);
      await p.evaluate(() => scrollTo(0, 300));
      await p.waitForTimeout(150);
      A.equal(await ver(p, '#lupa'), true);
    }),
  'as cinco abas têm ícone e nome': () =>
    com({}, async p => {
      A.equal(await p.locator('nav a svg').count(), 5);
      A.equal((await p.textContent('nav a[href="#dieta"]')).trim(), 'Dieta');
    }),
  'cartão abre em tela própria e volta pelo botão e pelo celular': () =>
    com({ aba: 'agenda' }, async p => {
      A.equal(await ver(p, '#cal'), false);
      await p.click('[data-abre=calendario]');
      A.equal(await ver(p, '#cal'), true);
      A.equal(await ver(p, '#diario'), false);
      await p.click('#voltarCartao');
      await p.waitForTimeout(150);
      A.equal(await ver(p, '#cal'), false);
      await p.click('[data-abre=cargas]');
      await p.goBack();
      await p.waitForTimeout(150);
      A.equal(await ver(p, '#agenda .cartoes'), true);
    }),
  'trocar de aba fecha o cartão': () =>
    com({ aba: 'agenda' }, async p => {
      await p.click('[data-abre=calendario]');
      await p.ir('exercicio');
      A.equal(await ver(p, '#verLista'), true);
      A.equal(await p.locator('#voltarCartao').count(), 0);
    }),
  'avisos de saúde ficam fora dos cartões': () =>
    com({ prof: { doe: ['has'], ok: ['dados'], lib: 'sim' } }, async p => {
      A.equal(await ver(p, '#careT'), true);
    }),
  'modo simples esconde os cartões de extras': () =>
    com({ aba: 'ajustes' }, async p => {
      await p.check('#simplesOn');
      await p.ir('exercicio');
      // as músicas do app continuam; os botões para outros apps somem
      await p.click('[data-abre=musica]');
      A.equal(await ver(p, '#musAppS'), true);
      A.equal(await ver(p, '#musS'), false);
      await p.click('#voltarCartao');
      await p.waitForTimeout(150);
      A.equal(await ver(p, '[data-abre=mapa]'), true);
    }),
  'treino guiado termina na tela de fim': () =>
    com({}, async p => {
      await guiado(p);
      A.equal(await ver(p, '#fim'), true);
      A.match(await p.textContent('#fim'), /Músculos trabalhados/);
      await p.click('#fimOk');
      await p.waitForSelector('#fim', { state: 'detached' });
      A.equal(await p.locator('#fim').count(), 0);
    }),
  '"Já fiz" não abre a tela de fim': () =>
    com({}, async p => {
      await p.click('#mark');
      await p.click('[data-fb="bom"]');
      await p.waitForTimeout(300);
      A.equal(await p.locator('#fim').count(), 0);
    }),
  'sair no meio e marcar "Já fiz" não abre a tela de fim': () =>
    com({}, async p => {
      await p.click('#go');
      await p.click('#quit');
      await p.waitForTimeout(150);
      await p.click('#mark');
      await p.click('[data-fb="bom"]');
      await p.waitForTimeout(300);
      A.equal(await p.locator('#fim').count(), 0);
    }),
  'busca não oferece o que o modo simples esconde': () =>
    com({ aba: 'ajustes' }, async p => {
      await p.check('#simplesOn');
      await p.click('#lupa');
      for (const q of ['playlists', 'compras', 'modo jogo', 'calendario']) {
        await p.fill('#buscaQ', q);
        A.equal(await p.locator('#buscaR li:has(small:text("Ir para"))').count(), 0, q);
      }
    }),
  'busca acha exercício, ignora acento e leva ao ajuste': () =>
    com({}, async p => {
      await p.click('#lupa');
      await p.fill('#buscaQ', 'gluteos');
      A.ok((await p.locator('#buscaR li').count()) > 0);
      await p.fill('#buscaQ', 'agachamento');
      await p.click('#buscaR button >> nth=0');
      A.equal(await ver(p, '#buscaR .det svg'), true);
      await p.fill('#buscaQ', 'backup');
      await p.click('#buscaR button >> nth=0');
      await p.waitForTimeout(300);
      A.equal(await ver(p, '#bkS'), true);
      await p.click('#lupa');
      await p.fill('#buscaQ', 'zzzz');
      A.match(await p.textContent('#buscaN'), /Nada/);
    }),
};
for (const largura of [320, 390]) {
  casos[`letras grandes cabem em ${largura}px`] = () =>
    com({ largura }, async p => {
      await p.evaluate(() => document.documentElement.toggleAttribute('data-grande', true));
      const cabe = await p.$$eval('nav a', l => l.every(a => a.scrollWidth <= a.clientWidth + 1));
      A.ok(cabe, 'barra estoura');
      for (const aba of ['exercicio', 'dieta', 'agenda', 'perfil']) {
        await p.ir(aba);
        const fora = await p.$$eval(
          'main:not([hidden]) .cartoes button, #exBtns > *',
          l =>
            l.filter(
              e =>
                e.getBoundingClientRect().width && e.getBoundingClientRect().right > innerWidth + 1,
            ).length,
        );
        A.equal(fora, 0, aba);
      }
    });
}
rodar(casos);
