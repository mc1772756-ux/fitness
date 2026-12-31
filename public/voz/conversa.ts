/* Conversa no fim do treino: pergunta como foi e se a pessoa gostou da dieta de hoje.
   Fala, abre o microfone, ouve, responde e fecha o microfone.
   Vale para quem começa pelo botão ou pela voz. Quem desliga o anúncio não é perguntado.
   Os botões da tela continuam valendo o tempo todo. */
(() => {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synth = window.speechSynthesis;
  const ESPERA = 8000; // microfone aberto sem resposta

  // Todas as falas ficam aqui, para gravar depois com a voz nova.
  const FALAS: Record<string, string> = {
    treino: 'Como foi o treino?',
    facil: 'Que bom! Se continuar fácil, o próximo treino sobe um pouco.',
    bom: 'Ótimo! Treino na medida certa.',
    dificil: 'Você terminou, e isso conta. O plano alivia se continuar difícil.',
    dor: 'Sinto muito. Marque na tela onde doeu. Se for dor no peito, ligue 192.',
    repetir: 'Não entendi. Diga fácil, na medida, difícil ou dor.',
    dieta: 'E a dieta de hoje, você gostou?',
    gostou: 'Que bom! Até a próxima.',
    naoGostou: 'Anotado. Na aba Dieta você pode trocar os pratos.',
    repetirDieta: 'Não entendi. Diga sim ou não.',
    qualPrato: 'Qual prato você não gostou?',
    trocado: 'Troquei. O novo prato está na tela.',
    anotado: 'Anotado. Esse não muda o seu cardápio.',
    tocarPrato: 'Toque no prato na tela.',
    nenhum: 'Certo, não mexi em nada.',
    qualParte: 'Qual parte?',
    folegoForca: 'Faltou fôlego ou força?',
    ajustado: 'Anotado. O próximo treino já vem ajustado.',
    alerta: 'Pare e descanse. Se a dor no peito, a tontura ou a falta de ar não passar, ligue 192.',
  };

  type Entender<T> = (frase: string) => T | null;
  type Responder<T> = (achado: T | null) => void;

  let vez = 0; // muda quando a conversa acaba: o que estava esperando é ignorado
  let rec: Reconhecedor | null = null;
  let prazo = 0;
  let espera = 0;
  let caixa: HTMLElement | null = null;
  let saiu = false; // "Fechar conversa": não segue para a dieta

  const $ = (id: string) => document.getElementById(id);

  const norm = (texto: string) =>
    ' ' +
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim() +
    ' ';

  const tem = (t: string, palavras: string) => new RegExp(` (${palavras}) `).test(t);
  const MAL =
    'tontura|tonto|tonta|passando mal|passei mal|falta de ar|nao consigo respirar|dor no peito|' +
    'dor (muito )?forte no peito|vomitei|vomitando|sem ar(?! condicionado)|sangrando|' +
    'peito ((ta|esta) )?(doi|doeu|doendo|apertado|apertando)|desmaiei|desmaiar|enjoo|enjoado|enjoada|nausea';
  const NEGA_SENTIR =
    'nao( (senti|sinto|tive|tenho|estou com|to com|estou|to|fiquei|deu))?( (nenhuma|nenhum))?';
  const DOR_MAL = 'dor|tontura|tonto|tonta|enjoo|enjoado|enjoada|falta de ar|passei mal';
  const SEM_DOR = new RegExp(
    ` (sem|nenhuma|nenhum|nada de|zero|${NEGA_SENTIR}) (${DOR_MAL})(?= )`,
    'g',
  );
  const ENCERRAR = 'encerrar|encerra|fechar|fecha|tchau|parar|para com isso|chega|sair|cancelar';

  /* "Nada mal" e "não foi ruim" são elogios, apesar do "não" e do "mal". */
  const ELOGIO = 'nada mal|nada ruim|nada mau|nao (foi|estava|tava|achei) (ruim|mal)';
  const PESADO =
    'dificil|pesado|pesada|puxado|puxada|cansativo|cansativa|sofrido|sofri|ruim|morri|morto|morta|' +
    'acabado|acabada|exausto|exausta|quebrado|quebrada|pauleira|osso|punk|cansei|arregado|' +
    'pesadao|puxadissimo|cansado|cansada|cansadao|intenso|exaustivo|brabo|so o po|' +
    'acabou comigo|nao dei conta|nao aguentei|nao consegui|quase nao';
  const LEVE =
    'facil|leve|tranquilo|tranquila|moleza|mole|suave|de boa|fichinha|mamao com acucar|' +
    'tirei de letra|sobrou|molezinha|sussa|sossegado|facinho|levinho|tranquilao|foi pouco|' +
    'dava pra mais|deu pra fazer mais';
  const BOM =
    'na medida|bom|boa|bem|otimo|otima|legal|gostei|curti|normal|massa|top|show|positivo|joia|' +
    'beleza|bacana|maneiro|da hora|excelente|maravilhoso|perfeito|certinho|sim|aham|uhum|' +
    'com certeza|demais|ok|firmeza|suficiente|adorei|amei|no ponto|no jeito|deu certo';
  const NAO =
    'nao|nada|nem|negativo|nunca|jamais|de jeito nenhum|que nada|ruim|odiei|detestei|fome|' +
    'enjoei|pessima|pessimo|horrivel|fraco|fraca|sem graca|sem gosto|mais ou menos|nem tanto|' +
    'podia ser melhor|troca|trocar';
  const SIM =
    'sim|gostei|adorei|amei|curti|otima|otimo|boa|bom|bem|legal|claro|muito|positivo|aham|' +
    'uhum|com certeza|show|top|massa|delicia|delicioso|deliciosa|gostoso|gostosa|demais|' +
    'maravilhosa|maravilhoso|excelente|perfeito|perfeita|isso|aprovado|aprovada|da hora|' +
    'joia|beleza|bacana|de boa|pode crer|ok|aprovei|comi tudo';

  // Tira as negações de dor e de falta de ar: "não tive falta de ar" não é alerta.
  const limpar = (texto: string) =>
    norm(texto)
      .replace(SEM_DOR, '')
      .replace(/ (nao|nada) (doeu|doendo|doi)( nada)?(?= )/g, '')
      .replace(/ sem (dor )?nenhuma(?= )/g, '');

  function entenderTreino(texto: string) {
    const t = limpar(texto);
    if (tem(t, MAL)) return 'alerta';
    if (tem(t, 'dor|doeu|doendo|doi|machuquei|machucou|machucado|fisgada|lesionei|torci'))
      return 'dor';
    if (tem(t, ELOGIO)) return 'bom';
    const nega = tem(t, 'nao|nada|nem|negativo|nunca');
    if (tem(t, PESADO)) {
      const semForcas = tem(t, 'nao aguentei|nao consegui|nao dei conta|quase nao');
      return nega && !semForcas ? 'bom' : 'dificil';
    }
    if (tem(t, LEVE)) return nega ? 'dificil' : 'facil';
    if (tem(t, BOM)) return nega ? 'dificil' : 'bom';
    return tem(t, 'negativo|pessimo|horrivel') ? 'dificil' : null;
  }

  function entenderDieta(texto: string) {
    const t = norm(texto);
    if (tem(t, 'nao sei|sei la|nao lembro')) return null;
    if (tem(t, ELOGIO)) return 'gostou';
    if (tem(t, NAO)) return 'naoGostou';
    return tem(t, SIM) ? 'gostou' : null;
  }

  function desligar() {
    clearTimeout(prazo);
    const r = rec;
    rec = null;
    try {
      r?.abort();
    } catch (e) {
      Erros.anotar('conversa.desligar', e);
    }
  }

  function fechar() {
    vez += 1;
    clearInterval(espera);
    desligar();
    synth?.cancel();
    window.Falas?.calar();
    dispatchEvent(new CustomEvent('passo:voz', { detail: false }));
    caixa?.remove();
    caixa = null;
  }

  // Usa a voz gravada; sem ela, a voz do celular.
  function falar(texto: string, depois?: () => void) {
    const minha = vez;
    const chave = Object.keys(FALAS).find(k => FALAS[k] === texto);
    if (!window.Falas || !chave) return falarCelular(texto, depois);
    Falas.tocar('conversa', [chave]).then(tocou => {
      if (minha !== vez) return;
      if (tocou === false) return falarCelular(texto, depois);
      setTimeout(() => {
        if (minha === vez) depois?.();
      }, 300);
    });
  }

  // Fala e só então segue: o microfone nunca ouve a própria pergunta.
  function falarCelular(texto: string, depois?: () => void) {
    const minha = vez;
    let feito = false;
    const fim = () => {
      if (feito) return;
      feito = true;
      clearTimeout(seguro);
      dispatchEvent(new CustomEvent('passo:voz', { detail: false }));
      setTimeout(() => {
        if (minha === vez) depois?.();
      }, 300);
    };
    // Alguns navegadores não avisam o fim da fala.
    const seguro = setTimeout(fim, 3000 + texto.length * 120);
    if (!synth) return fim();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    u.volume = window.Extra?.vol('voz') ?? 1;
    u.onend = u.onerror = fim;
    dispatchEvent(new CustomEvent('passo:voz', { detail: true }));
    synth.speak(u);
  }

  function mostrar(
    texto: string,
    { aberto = false, tentar = null }: { aberto?: boolean; tentar?: (() => void) | null } = {},
  ) {
    if (!caixa) return;
    $('conversaDesfazer')?.remove();
    $('conversaTxt')!.textContent = texto;
    $('conversaMic')!.textContent = aberto
      ? 'Microfone aberto. O navegador pode enviar o áudio ao Google ou à Apple.'
      : '';
    $('conversaResp')!.hidden = !tentar;
    $('conversaResp')!.onclick = tentar;
  }

  function criarCaixa(dentro?: Element | null) {
    caixa?.remove();
    caixa = document.createElement(dentro ? 'div' : 'dialog');
    caixa.id = 'conversa';
    caixa.innerHTML =
      '<div class="in" style="display:grid;gap:10px;justify-items:start">' +
      '<p id="conversaTxt" role="status" style="font-weight:700"></p>' +
      '<p id="conversaMic" class="small dim"></p>' +
      '<button type="button" class="ghost" id="conversaResp" hidden>Responder falando</button>' +
      '<button type="button" class="link" id="conversaSair">Fechar conversa</button></div>';
    if (dentro) dentro.append(caixa);
    else {
      caixa.style.cssText =
        'padding:24px;place-content:center;background:var(--bg);color:var(--ink)';
      caixa.addEventListener('cancel', fechar);
      document.body.append(caixa);
      caixa.showModal();
    }
    $('conversaSair')!.onclick = () => {
      saiu = true;
      fechar();
    };
  }

  // Abre o microfone para uma resposta. Sem resposta, fecha e deixa o botão.
  function ouvir<T>(pergunta: string, entender: Entender<T>, responder: Responder<T>) {
    desligar();
    const minha = vez;
    const tentar = () => ouvir(pergunta, entender, responder);
    const parar = () => {
      desligar();
      mostrar(pergunta, { tentar });
    };
    const r = new Rec();
    r.lang = 'pt-BR';
    r.continuous = true;
    r.interimResults = false;
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (rec !== r || !e.results[i].isFinal) continue;
        const frase = e.results[i][0].transcript;
        if (tem(norm(frase), ENCERRAR)) return fechar();
        const achado = entender(frase);
        desligar();
        responder(achado);
        return;
      }
    };
    // O prazo começa no primeiro áudio; religar o microfone não estende a espera.
    let abriu = false;
    r.onaudiostart = () => {
      if (rec !== r || abriu) return;
      abriu = true;
      clearTimeout(prazo);
      prazo = setTimeout(parar, ESPERA);
    };
    r.onerror = e => {
      if (rec !== r || e.error === 'no-speech' || e.error === 'aborted') return;
      desligar();
      window.Microfone?.explicar(e.error, (texto: string) => {
        if (minha === vez) mostrar(`${pergunta} ${texto}`, { tentar });
      });
    };
    r.onend = () => {
      if (rec !== r) return;
      // O navegador encerrou sozinho: religa enquanto o prazo não acabou.
      setTimeout(() => {
        if (rec !== r) return;
        try {
          r.start();
        } catch {
          parar();
        }
      }, 300);
    };
    rec = r;
    mostrar(pergunta, { aberto: true });
    prazo = setTimeout(parar, ESPERA);
    try {
      r.start();
    } catch {
      parar();
    }
  }

  function perguntar<T>(
    chave: string,
    entender: Entender<T>,
    responder: (achado: T) => void,
    repetir: string,
    tentativa = 0,
  ) {
    const texto = FALAS[tentativa ? repetir : chave];
    mostrar(texto);
    falar(texto, () => {
      ouvir(texto, entender, achado => {
        if (achado) responder(achado);
        else if (!tentativa) perguntar(chave, entender, responder, repetir, 1);
        else mostrar('Não entendi. Use os botões da tela.');
      });
    });
  }

  function dieta(antes = '') {
    criarCaixa();
    const seguir = () => {
      perguntar(
        'dieta',
        entenderDieta,
        achado => {
          salvarDieta(achado === 'gostou');
          if (achado === 'naoGostou' && window.Prato?.candidatos().length) return qualPrato();
          mostrar(FALAS[achado]);
          falar(FALAS[achado], () => setTimeout(fechar, 2500));
        },
        'repetirDieta',
      );
    };
    if (!antes) return seguir();
    mostrar(antes);
    falar(antes, seguir);
  }

  /* Pergunta o prato: entende pela voz ou mostra os pratos como botões. */
  function qualPrato() {
    const lista = Prato.candidatos();
    mostrar(FALAS.qualPrato);
    botoes(lista);
    falar(FALAS.qualPrato, () => {
      const entender = (texto: string): EscolhaFalada | null => {
        const achados = Prato.reconhecer(texto, lista);
        if (achados.length) return { achados };
        const nada = 'nenhum|nenhuma|nada|deixa|nao|negativo|de jeito nenhum';
        return tem(norm(texto), nada) ? { nenhum: true } : null;
      };
      ouvir(FALAS.qualPrato, entender, r => {
        if (r?.nenhum) return encerrar('nenhum');
        if (r?.achados!.length === 1) return escolher(r!.achados![0]);
        botoes(r?.achados || lista);
        mostrar(FALAS.tocarPrato);
        falar(FALAS.tocarPrato);
      });
    });
  }

  /* opcoes: [[texto, ação]] */
  function botoesDe(opcoes: [string, () => void][]) {
    $('conversaPratos')?.remove();
    const div = document.createElement('div');
    div.id = 'conversaPratos';
    div.style.cssText = 'display:grid;gap:8px';
    for (const [texto, acao] of opcoes) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'ghost';
      b.textContent = texto;
      b.onclick = acao;
      div.append(b);
    }
    $('conversaSair')!.before(div);
  }

  const botoes = (lista: string[]) =>
    botoesDe([
      ...lista.map((nome): [string, () => void] => [nome, () => escolher(nome)]),
      ['Nenhum', () => encerrar('nenhum')],
    ]);

  /* Difícil ou dor: qual exercício? A regra do próximo treino fica em Resposta. */
  function qualParte(fb: string, dt: string, pronto: (frase: string) => void) {
    const lista = Resposta.exercicios(dt);
    const porNome = (nome: string) => lista.find(x => x.nome === nome)!.id;
    const aplicar = (r: Omit<RespostaTreino, 'fb'>) => {
      calarTudo();
      const frase = Resposta.aplicar(dt, { fb, ...r });
      pronto(frase || FALAS.ajustado);
    };
    const tudo = () => {
      if (fb === 'dor') return aplicar({ ids: lista.map(x => x.id) });
      calarTudo();
      const falta = (f: string) => aplicar({ ids: [], falta: f });
      mostrar(FALAS.folegoForca);
      botoesDe([
        ['Fôlego', () => falta('folego')],
        ['Força', () => falta('forca')],
      ]);
      falar(FALAS.folegoForca, () => {
        const entender = (texto: string) => {
          const t = limpar(texto);
          if (tem(t, MAL)) return 'alerta';
          if (tem(t, 'folego|ar|cardio|cansaco|respiracao|coracao|condicionamento'))
            return 'folego';
          return tem(t, 'forca|musculo|peso|braco|perna|iniciante|fraco') ? 'forca' : null;
        };
        ouvir(FALAS.folegoForca, entender, achado => {
          if (achado === 'alerta') return alertar();
          if (achado) falta(achado);
          else mostrar('Toque em Fôlego ou Força.');
        });
      });
    };
    const mostrarBotoes = () =>
      botoesDe([
        ...lista.map((x): [string, () => void] => [x.nome, () => aplicar({ ids: [x.id] })]),
        ['Tudo', tudo],
      ]);
    mostrar(FALAS.qualParte);
    mostrarBotoes();
    falar(FALAS.qualParte, () => {
      const entender = (texto: string): EscolhaFalada | null => {
        const t = limpar(texto);
        if (tem(t, MAL)) return { alerta: true };
        if (tem(t, 'tudo|todos|todas|geral|inteiro')) return { tudo: true };
        const nomes = Prato.reconhecer(
          texto,
          lista.map(x => x.nome),
        );
        return nomes.length ? { nomes } : null;
      };
      ouvir(FALAS.qualParte, entender, r => {
        if (r?.alerta) return alertar();
        if (r?.tudo) return tudo();
        if (r?.nomes!.length === 1) return aplicar({ ids: [porNome(r!.nomes![0])] });
        mostrar('Toque no exercício.');
      });
    });
  }

  function alertar() {
    calarTudo();
    mostrar(FALAS.alerta);
    falar(FALAS.alerta);
  }

  // Um toque vale mais que a fala em andamento e que o microfone.
  function calarTudo() {
    vez += 1;
    desligar();
    synth?.cancel();
    window.Falas?.calar();
    $('conversaPratos')?.remove();
  }

  function encerrar(chave: string) {
    calarTudo();
    mostrar(FALAS[chave]);
    falar(FALAS[chave], () => setTimeout(fechar, 2500));
  }

  function escolher(nome: string) {
    calarTudo();
    const { novo, opcoes, porque } = Prato.recusar(nome);
    if (!novo) return encerrar('anotado');
    mostrarTroca(nome, novo, opcoes, porque);
    falar(FALAS.trocado);
  }

  /* fica na tela até a pessoa fechar, para dar tempo de escolher outra ou desfazer */
  function mostrarTroca(nome: string, novo: string, opcoes: OpcaoPrato[], porque = '') {
    const outro = opcoes.length > 1 ? ' Pode escolher outro:' : '';
    mostrar(`Saiu: ${nome}. Entrou: ${novo}.${porque && ' ' + porque}${outro}`);
    botoesDe([
      ...opcoes
        .filter(o => o.nome !== novo)
        .map((o): [string, () => void] => [
          o.sem ? `Mesmo prato, ${o.rotulo.toLowerCase()}` : `${o.rotulo}: ${o.nome}`,
          () => {
            calarTudo();
            Prato.preferir(nome, o);
            mostrarTroca(nome, o.nome, opcoes);
          },
        ]),
      [
        'Desfazer a troca',
        () => {
          Prato.desfazer(nome);
          encerrar('nenhum');
        },
      ],
    ]);
    $('conversaPratos')!.lastElementChild!.id = 'conversaDesfazer';
  }

  function salvarDieta(gostou: boolean) {
    try {
      const date = today();
      save('gosto-' + date, { type: 'gosto', date, gostou, at: Date.now() });
    } catch (e) {
      Erros.anotar('conversa.salvarDieta', e);
    }
  }

  // Espera a frase final (e a fanfarra) acabar antes de perguntar.
  function depoisDaFraseFinal(seguir: () => void) {
    const minha = vez;
    const inicio = Date.now();
    espera = setInterval(() => {
      if (minha !== vez) return;
      const passou = Date.now() - inicio;
      const falando = window.Voz?.falando || synth?.speaking || gravada;
      if (passou < 3500 || (falando && passou < 12000)) return;
      clearInterval(espera);
      seguir();
    }, 250);
  }

  // A frase final gravada avisa por este evento quando começa e quando termina.
  let gravada = false;
  addEventListener('passo:voz', e => {
    gravada = !!e.detail;
  });

  const quer = () => {
    if (window.Voz?.ligada || window.Comecar?.usado) return true;
    return somLig && !!window.Roteiro?.ativo();
  };

  /* Chamado pela tela "Como foi?", logo depois do treino guiado. */
  function iniciar(dt: string) {
    const querSaber = quer();
    if (window.Comecar) window.Comecar.usado = false;
    if (!Rec || !querSaber) return;
    // Sem cancelar a voz: a frase final ("Treino concluído") ainda está sendo falada.
    vez += 1;
    clearInterval(espera);
    desligar();
    caixa?.remove();
    caixa = null;
    saiu = false;
    const dlg = $('dlg');
    const tela = dlg!.querySelector('#play .in');
    if (!tela) return;
    let resposta = '';
    let pulou = false;

    // Toque num botão da tela: o microfone fecha, e a conversa segue para a dieta.
    const toque = (e: Event) => {
      // depois do alerta de saúde também não se pergunta da dieta
      if (e.target!.closest('#quit, #mal, #malOk')) pulou = true;
      else if (!e.target!.closest('[data-fb], #dorOk')) return;
      vez += 1;
      clearInterval(espera);
      desligar();
      synth?.cancel();
      window.Falas?.calar();
    };
    dlg!.addEventListener('click', toque, true);

    const terminou = () => {
      if (dlg!.open) return;
      dlg!.removeEventListener('close', terminou);
      dlg!.removeEventListener('click', toque, true);
      const antes = resposta;
      fechar();
      // O aviso de fechamento do treino cala a voz: fala só depois dele.
      const minha = vez;
      if (!pulou && !saiu) {
        setTimeout(() => {
          if (minha === vez) dieta(antes);
        }, 400);
      }
    };
    dlg!.addEventListener('close', terminou);

    criarCaixa(tela);
    depoisDaFraseFinal(() => {
      perguntar(
        'treino',
        entenderTreino,
        achado => {
          if (achado === 'alerta') return alertar();
          // como na tela: difícil num treino de um exercício só não precisa de "qual parte"
          const varios = window.Resposta?.exercicios(dt).length > 1;
          if (window.Resposta && (achado === 'dor' || (achado === 'dificil' && varios))) {
            return qualParte(achado, dt, frase => {
              resposta = frase;
              dlg!.close();
            });
          }
          const botao = dlg!.querySelector(`[data-fb="${achado}"]`);
          if (!botao) return;
          if (achado === 'dor') {
            botao.click();
            criarCaixa(dlg!.querySelector('#play .in'));
            mostrar(FALAS.dor);
            falar(FALAS.dor);
            return;
          }
          botao.click();
          resposta = FALAS[achado];
        },
        'repetir',
      );
    });
  }

  addEventListener('visibilitychange', () => {
    if (document.hidden && rec) {
      desligar();
      mostrar('Microfone fechado.');
    }
  });
  addEventListener('hashchange', () => {
    if (caixa) fechar();
  });
  // A voz vale só para o treino em que foi usada: fechar o treino zera o aviso.
  document.getElementById('dlg')?.addEventListener('close', () => {
    if (window.Comecar) window.Comecar.usado = false;
  });

  const mal = (texto: string) => tem(limpar(texto), MAL);
  window.Conversa = { iniciar, fechar, entenderTreino, entenderDieta, mal, FALAS };
})();
