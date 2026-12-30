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
// como no app: o treino é salvo antes da tela "Como foi?"
const perguntar = p =>
  p.evaluate(d => {
    const doc = { type: 'treino', date: d, kind: 'forca', min: 30, ids: ['perdigueiro'], at: 0 };
    save('treino-' + d, doc);
    pergunta(d, doc);
  }, DIA);
const TREINO = 'Como foi o treino?';
const DIETA = 'E a dieta de hoje, você gostou?';
const NAO = 'Qual prato você não gostou?';
const SEM_TROCA = 'Anotado. Esse não muda o seu cardápio.';
const RENAL = { doe: ['renal'], ok: ['1'] };
// Uma refeição de hoje com um prato que não está no cardápio
const COMIDO = {
  'ref-1': {
    type: 'meal',
    date: DIA,
    at: 1,
    name: 'Almoço',
    items: [{ n: 'Sopa de abóbora', kcal: 100, p: 3, q: 1 }],
  },
};
const pratos = p => p.evaluate(() => Prato.candidatos());
const botoesPrato = p =>
  p.evaluate(() =>
    [...document.querySelectorAll('#conversaPratos button')].map(b => b.textContent),
  );
// O cardápio só é desenhado ao abrir a aba Dieta; desenha aqui para ler o estado atual.
const cardapio = p =>
  p.evaluate(() => {
    renderMenu();
    return [...document.querySelectorAll('#menu article > p')].map(x => x.textContent);
  });
const recusas = async p =>
  Object.values((await dados(p)).docs)
    .filter(v => v.type == 'recusa')
    .map(v => v.n);
// Um prato que só as suas palavras identificam
const unico = p =>
  p.evaluate(() => {
    const L = Prato.candidatos();
    return L.find(n => Prato.reconhecer(n, L).length === 1) ?? null;
  });
// Uma palavra que serve a mais de um prato
const ambigua = p =>
  p.evaluate(() => {
    const L = Prato.candidatos();
    for (const n of L)
      for (const w of n.split(' ')) if (Prato.reconhecer(w, L).length > 1) return w;
    return null;
  });
// Treino fácil e "não gostei" na dieta: chega à pergunta do prato.
const naoGostou = async p => {
  await perguntar(p);
  await espera(p, 4200);
  await ouve(p, 'foi fácil');
  await espera(p, 2000);
  await ouve(p, 'não gostei');
  await espera(p, 1200);
};

// Resposta falso: anota o que foi aplicado.
const comResposta = p =>
  p.evaluate(() => {
    window.__aplicado = [];
    // Troca os métodos do próprio objeto: conversa.js usa o Resposta de app/resposta.js.
    Object.assign(window.Resposta, {
      exercicios: () => [
        { id: 'agachamento', nome: 'Agachamento' },
        { id: 'prancha', nome: 'Prancha' },
      ],
      aplicar: (dt, r) => {
        window.__aplicado.push(r);
        return 'Anotado. Teste.';
      },
    });
  });
const aplicado = p => p.evaluate(() => window.__aplicado.slice());
const ALERTA =
  'Pare e descanse. Se a dor no peito, a tontura ou a falta de ar não passar, ligue 192.';
const QUAL_PARTE = 'Qual parte?';
const FOLEGO = 'Faltou fôlego ou força?';

const t =
  (fn, claude = COM_VOZ(), extra = {}) =>
  async () => {
    const p = await abrir({ claude, aba: 'exercicio', ...extra });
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
  'difícil e dieta não: salva e pergunta qual prato': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'foi difícil');
    await espera(p, 2000);
    await ouve(p, 'perdigueiro');
    await espera(p, 2000);
    await ouve(p, 'não gostei');
    await espera(p, 4000);
    A.equal((await dados(p)).docs['treino-' + DIA].fb, 'dificil');
    A.equal((await dados(p)).docs['gosto-' + DIA].gostou, false);
    A.equal(await txt(p, '#conversaTxt'), NAO);
    A.equal(await existe(p, '#conversaPratos'), true);
  }),
  'dor: pergunta qual parte, aplica no exercício e pergunta a dieta': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'senti dor no joelho');
    await espera(p, 1000);
    A.equal(await txt(p, '#conversaTxt'), 'Qual parte?');
    await ouve(p, 'perdigueiro');
    await espera(p, 3000);
    const d = await dados(p);
    A.equal(d.docs['treino-' + DIA].fb, 'dor');
    A.deepEqual(d.docs['treino-' + DIA].dor, ['perdigueiro']);
    A.ok((await fala(p)).includes(DIETA));
  }),
  'difícil com um exercício só não pergunta qual parte e segue para a dieta': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'foi difícil');
    await espera(p, 3000);
    A.equal((await dados(p)).docs['treino-' + DIA].fb, 'dificil');
    A.equal((await fala(p)).includes(QUAL_PARTE), false);
    A.ok((await fala(p)).includes(DIETA));
  }),
  'depois do alerta de saúde na tela não pergunta a dieta': t(async p => {
    await p.evaluate(d => {
      const ids = ['perdigueiro', 'agachamento'];
      const doc = { type: 'treino', date: d, kind: 'forca', min: 30, ids, at: 0 };
      save('treino-' + d, doc);
      pergunta(d, doc);
    }, DIA);
    await espera(p, 4200);
    await p.click('#play [data-fb="dificil"]');
    await p.click('#tudo');
    await p.click('#mal');
    await p.click('#malOk');
    await espera(p, 6000);
    A.equal(await dlgAberto(p), false);
    A.equal((await fala(p)).includes(DIETA), false);
    A.equal(await microfones(p), 0);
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
  'não gostou: pergunta o prato e mostra os pratos como botões': t(async p => {
    await naoGostou(p);
    A.equal(await txt(p, '#conversaTxt'), NAO);
    A.deepEqual(await botoesPrato(p), [...(await pratos(p)), 'Nenhum']);
    A.equal(await microfones(p), 1, 'abre o microfone para ouvir o nome');
  }),
  'fala um nome: troca o prato e desfaz': t(async p => {
    await naoGostou(p);
    const nome = await unico(p);
    A.ok(nome, 'sem prato único no cardápio');
    const antes = await cardapio(p);
    await ouve(p, nome);
    await espera(p, 800);
    A.ok((await txt(p, '#conversaTxt')).startsWith(`Saiu: ${nome}. Entrou: `));
    A.deepEqual(await recusas(p), [nome]);
    A.equal(await microfones(p), 0);
    A.equal(await existe(p, '#conversaDesfazer'), true);
    const depois = await cardapio(p);
    A.equal(depois.includes(nome), false, 'o prato saiu do cardápio');
    A.equal(depois.length, antes.length);
    await p.click('#conversaDesfazer');
    await espera(p, 800);
    A.deepEqual(await recusas(p), []);
    A.equal((await cardapio(p)).includes(nome), true, 'o prato volta');
    A.equal(await existe(p, '#conversaDesfazer'), false);
    await espera(p, 3000);
    A.equal(await existe(p, '#conversa'), false);
  }),
  'fala ambígua: mostra só os pratos que combinam, sem trocar': t(async p => {
    // o cardápio do dia pode não ter dois pratos com a mesma palavra: garante o caso
    await p.evaluate(() => {
      const c = Prato.candidatos;
      Prato.candidatos = () => ['Frango grelhado', 'Frango ensopado', ...c()];
    });
    await naoGostou(p);
    const w = await ambigua(p);
    A.ok(w, 'sem palavra em dois pratos');
    const n = await p.evaluate(w => Prato.reconhecer(w, Prato.candidatos()).length, w);
    await ouve(p, w);
    await espera(p, 800);
    A.equal(await txt(p, '#conversaTxt'), 'Toque no prato na tela.');
    A.equal((await botoesPrato(p)).length, n + 1);
    A.deepEqual(await recusas(p), []);
    A.equal(await microfones(p), 0);
  }),
  'fala que não combina com nenhum prato: mostra todos os botões': t(async p => {
    await naoGostou(p);
    await ouve(p, 'xyzzy');
    await espera(p, 800);
    A.equal(await txt(p, '#conversaTxt'), 'Toque no prato na tela.');
    A.deepEqual(await botoesPrato(p), [...(await pratos(p)), 'Nenhum']);
    A.deepEqual(await recusas(p), []);
  }),
  'toque em botão troca o prato e desfaz': t(async p => {
    await naoGostou(p);
    const nome = (await pratos(p))[0];
    await p.click(`#conversaPratos button:text-is("${nome}")`);
    await espera(p, 800);
    A.ok((await txt(p, '#conversaTxt')).startsWith(`Saiu: ${nome}. Entrou: `));
    A.deepEqual(await recusas(p), [nome]);
    A.equal(await microfones(p), 0);
    await p.click('#conversaDesfazer');
    await espera(p, 800);
    A.deepEqual(await recusas(p), []);
  }),
  'toque no prato enquanto ainda fala não reabre o microfone': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'foi fácil');
    await espera(p, 2000);
    await ouve(p, 'não gostei');
    const nome = (await pratos(p))[0];
    await p.click(`#conversaPratos button:text-is("${nome}")`);
    await espera(p, 3000);
    A.equal(await microfones(p), 0, 'o microfone não volta');
    A.ok((await txt(p, '#conversaTxt')).startsWith(`Saiu: ${nome}. Entrou: `));
  }),
  '"nenhum" por voz não mexe em nada e fecha': t(async p => {
    await naoGostou(p);
    const antes = await cardapio(p);
    await ouve(p, 'nenhum');
    await espera(p, 800);
    A.equal(await txt(p, '#conversaTxt'), 'Certo, não mexi em nada.');
    A.deepEqual(await recusas(p), []);
    A.deepEqual(await cardapio(p), antes);
    A.equal(await microfones(p), 0);
    await espera(p, 3000);
    A.equal(await existe(p, '#conversa'), false);
  }),
  '"Nenhum" no botão não mexe em nada': t(async p => {
    await naoGostou(p);
    const antes = await cardapio(p);
    await p.click('#conversaPratos button:text-is("Nenhum")');
    await espera(p, 800);
    A.deepEqual(await recusas(p), []);
    A.deepEqual(await cardapio(p), antes);
  }),
  'prato fora do cardápio só é anotado': t(
    async p => {
      await naoGostou(p);
      A.deepEqual(await botoesPrato(p), [...(await pratos(p)), 'Nenhum']);
      const antes = await cardapio(p);
      await p.click('#conversaPratos button:text-is("Sopa de abóbora")');
      await espera(p, 800);
      A.equal(await txt(p, '#conversaTxt'), SEM_TROCA);
      A.deepEqual(await recusas(p), []);
      A.deepEqual(await cardapio(p), antes);
    },
    COM_VOZ(),
    { docs: COMIDO },
  ),
  'doença renal: não troca nada e não mostra o cardápio': t(
    async p => {
      await naoGostou(p);
      A.deepEqual(await botoesPrato(p), ['Sopa de abóbora', 'Nenhum']);
      await p.click('#conversaPratos button:text-is("Sopa de abóbora")');
      await espera(p, 800);
      A.equal(await txt(p, '#conversaTxt'), SEM_TROCA);
      A.deepEqual(await recusas(p), []);
    },
    COM_VOZ(),
    { prof: RENAL, docs: COMIDO },
  ),
  'não gostou: oferece outro ingrediente, outro preparo e tirar um ingrediente': t(async p => {
    await naoGostou(p);
    const nome = 'Pouco arroz, feijão, frango de panela e salada';
    const r = await p.evaluate(n => Prato.recusar(n), nome);
    A.deepEqual(
      r.opcoes.map(o => o.rotulo),
      ['Outro ingrediente', 'Outro preparo', 'Sem arroz branco'],
    );
    const ing = o => p.evaluate(n => MENU[1][1].find(x => x[0] === n)[4], o.nome);
    A.equal((await ing(r.opcoes[0])).includes('frango'), false);
    A.match(await ing(r.opcoes[1]), /frango|coxa/);
    const almoco = () => p.evaluate(() => pickOf(1)[0]);
    for (const o of r.opcoes) {
      await p.evaluate(([n, o]) => Prato.preferir(n, o), [nome, o]);
      A.equal((await almoco())[0], o.nome);
    }
    A.equal((await almoco())[4].split(' ').includes('arroz'), false);
    await p.evaluate(n => Prato.desfazer(n), r.opcoes[2].nome);
    A.deepEqual(await recusas(p), []);
  }),
  'prato sem ingrediente: "Faltou algo" vale e recusar de novo não traz o mesmo': t(async p => {
    await naoGostou(p);
    const r = await p.evaluate(() => {
      const nome = 'Pouco arroz, feijão, frango de panela e salada';
      const sem = Prato.recusar(nome).opcoes.find(o => o.sem);
      Prato.preferir(nome, sem);
      Troca.marcar(1, 'frango');
      renderMenu();
      const trocado = pickOf(1)[2];
      const uso = Prato.versao(sem.nome, 1)[4].split(' ').includes('arroz');
      Troca.desfazer(1);
      const de = Prato.recusar(sem.nome).opcoes.map(o => o.nome);
      return { nome: sem.nome, troca: !!trocado.troca, uso, de, agora: pickOf(1)[0][0] };
    });
    A.equal(r.troca, true);
    A.equal(r.uso, false);
    A.equal(r.de.includes(r.nome), false);
    A.equal(
      r.agora.startsWith('Pouco arroz, feijão, frango de panela e salada') &&
        !r.agora.includes('(sem'),
      false,
    );
  }),
  'com a compra da semana fixa, só oferece o que dá para fazer': t(
    async p => {
      await naoGostou(p);
      const faltas = await p.evaluate(() => {
        semSig = '';
        renderMenu();
        Compra.fixar();
        if (!Compra.ativa()) throw new Error('compra não fixou');
        const nome = pickOf(1)[0][0];
        const r = Prato.recusar(nome);
        const resta = Compra.estoque();
        return r.opcoes.map(o => {
          Prato.preferir(nome, o);
          return Compra.falta(pickOf(1)[0], { ...resta });
        });
      });
      A.deepEqual(faltas.flat(), []);
    },
    COM_VOZ(),
    { prof: { idade: '35', peso: '80', altura: '175' } },
  ),
  'troca só o prato recusado; as outras refeições ficam': t(async p => {
    await naoGostou(p);
    const nome = await unico(p);
    A.ok(nome, 'sem prato único no cardápio');
    const antes = await cardapio(p);
    await ouve(p, nome);
    await espera(p, 800);
    const depois = await cardapio(p);
    A.equal(depois.length, antes.length);
    for (let i = 0; i < antes.length; i++) {
      if (antes[i] !== nome) A.equal(depois[i], antes[i], 'refeição ' + i + ' mudou');
    }
    A.ok(antes.includes(nome));
    A.equal(depois.includes(nome), false);
  }),
  'Resposta: difícil falado e exercício falado aplica só nele e vai à dieta': t(async p => {
    await comResposta(p);
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'foi difícil');
    await espera(p, 1500);
    A.equal(await txt(p, '#conversaTxt'), QUAL_PARTE);
    await ouve(p, 'agachamento');
    await espera(p, 1500);
    A.deepEqual(await aplicado(p), [{ fb: 'dificil', ids: ['agachamento'] }]);
    A.equal(await dlgAberto(p), false);
    await espera(p, 4000);
    A.ok((await fala(p)).includes(DIETA));
  }, COM_VOZ()),
  'Resposta: difícil, "tudo" e fôlego aplica sem exercício': t(async p => {
    await comResposta(p);
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'foi difícil');
    await espera(p, 1500);
    await ouve(p, 'tudo');
    await espera(p, 1500);
    A.equal(await txt(p, '#conversaTxt'), FOLEGO);
    await ouve(p, 'faltou fôlego');
    await espera(p, 1500);
    A.deepEqual(await aplicado(p), [{ fb: 'dificil', ids: [], falta: 'folego' }]);
  }, COM_VOZ()),
  'Resposta: dor e toque no exercício aplica só nele': t(async p => {
    await comResposta(p);
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'senti dor no joelho');
    await espera(p, 1500);
    A.equal(await txt(p, '#conversaTxt'), QUAL_PARTE);
    await p.click('#conversaPratos button:text-is("Prancha")');
    await espera(p, 1500);
    A.deepEqual(await aplicado(p), [{ fb: 'dor', ids: ['prancha'] }]);
    A.equal(await dlgAberto(p), false);
  }, COM_VOZ()),
  'Resposta: alerta no treino não chama aplicar': t(async p => {
    await comResposta(p);
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'tive tontura');
    await espera(p, 1500);
    A.equal(await txt(p, '#conversaTxt'), ALERTA);
    A.deepEqual(await aplicado(p), []);
  }, COM_VOZ()),
  'Resposta: alerta em "Qual parte?" não chama aplicar': t(async p => {
    await comResposta(p);
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'foi difícil');
    await espera(p, 1500);
    await ouve(p, 'estou com falta de ar');
    await espera(p, 1500);
    A.equal(await txt(p, '#conversaTxt'), ALERTA);
    A.deepEqual(await aplicado(p), []);
  }, COM_VOZ()),
  '"não tive falta de ar" não é alerta': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'não tive falta de ar, foi fácil');
    await espera(p, 2000);
    A.equal(await dlgAberto(p), false);
    A.equal((await dados(p)).docs['treino-' + DIA].fb, 'facil');
  }),
  '"tchau" fecha a conversa e não pergunta a dieta': t(async p => {
    await perguntar(p);
    await espera(p, 4200);
    await ouve(p, 'tchau');
    await espera(p, 4000);
    A.equal(await existe(p, '#conversa'), false);
    A.equal(await microfones(p), 0);
    A.equal((await fala(p)).includes(DIETA), false);
  }),
});
