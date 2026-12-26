/* Começar por voz: um toque abre o microfone, a pessoa diz "começar",
   o treino e a música iniciam e o microfone fecha.
   O toque é obrigatório: sem ele o navegador não libera microfone nem som. */
(() => {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ESPERA = 8; // segundos com o microfone aberto, sem resposta
  const ALVOS = '#go, #caminhar';

  let rec: Reconhecedor | null = null;
  let relogio = 0;
  let resta = 0;
  let alvo = '';
  let dia = 0;
  let botoes: Element | null = null;
  let abriu = false;
  let tentativa = 0;

  const $ = (id: string) => document.getElementById(id);

  const norm = (texto: string) =>
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  // Só frases curtas: conversa e letra de música não começam o treino.
  function entender(texto: string) {
    const t = ' ' + norm(texto) + ' ';
    const mal = / (dor|doendo|tontura|tonto|tonta|passando mal|falta de ar|enjoo|enjoado|enjoada) /;
    if (mal.test(t)) return 'alerta';
    if (t.trim().split(' ').length > 4) return null;
    if (/ (nao|cancelar|cancela|parar|fechar|sair|depois) /.test(t)) return 'cancelar';
    const vamos = / (comecar|comeca|iniciar|inicia|bora|vamos la|pode ir|manda ver) /;
    if (vamos.test(t)) return 'comecar';
    return null;
  }

  function caixa() {
    let c = $('comecarBox');
    if (c) return c;
    c = document.createElement('div');
    c.id = 'comecarBox';
    c.hidden = true;
    const texto = document.createElement('p');
    texto.id = 'comecarTxt';
    texto.setAttribute('role', 'status');
    texto.style.fontWeight = '700';
    const nota = document.createElement('p');
    nota.id = 'comecarNota';
    nota.className = 'small dim';
    const sair = document.createElement('button');
    sair.type = 'button';
    sair.id = 'comecarSair';
    sair.className = 'link';
    sair.textContent = 'Fechar microfone';
    sair.onclick = () => fechar();
    c.append(texto, sair, nota);
    botoes!.after(c);
    return c;
  }

  function mostrar(texto: string, aberto: boolean) {
    const c = caixa();
    c.hidden = !texto;
    $('comecarTxt')!.textContent = texto;
    $('comecarSair')!.hidden = !aberto;
    $('comecarNota')!.textContent = aberto
      ? 'O navegador pode enviar o áudio ao Google ou à Apple.'
      : '';
  }

  // Fecha o microfone e, se houver, deixa um recado curto na tela.
  function fechar(recado = '') {
    clearInterval(relogio);
    const r = rec;
    rec = null;
    try {
      r?.abort();
    } catch (e) {
      Erros.anotar('comecar.fechar', e);
    }
    if (botoes) mostrar(recado, false);
  }

  const contagem = () => mostrar(`Microfone aberto. Diga "começar" (${resta} s).`, true);

  // O navegador só toca som depois de um toque: libera agora para usar depois.
  function liberarSom() {
    try {
      AC ??= new (window.AudioContext || window.webkitAudioContext)();
      if (AC.state !== 'running') AC.resume();
    } catch (e) {
      Erros.anotar('comecar.liberarSom', e);
    }
    try {
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0;
      speechSynthesis.speak(u);
    } catch (e) {
      Erros.anotar('comecar.liberarSom', e);
    }
  }

  function iniciar() {
    const botao = botoes!.querySelector(alvo);
    const mudou = dia !== sel;
    fechar();
    if (!botao || mudou) return;
    window.Voz?.semMic();
    window.Comecar.usado = true;
    botao.click();
    // Quem tem checagem de saúde responde antes, na tela.
    falar($('pc') && $('dlg')!.open ? 'Antes, responda as perguntas na tela.' : 'Começando.');
  }

  // Uma fala só. Com o treinador por voz ligado, ele já anuncia o exercício.
  function falar(texto: string) {
    // com o anúncio dos exercícios ligado, ele já responde
    if (window.Voz?.ligada || window.Roteiro?.ativo() || !window.speechSynthesis) return;
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    speechSynthesis.speak(u);
  }

  function ouvir(r: Reconhecedor, frase: string) {
    if (rec !== r) return;
    const c = entender(frase);
    if (c === 'comecar') iniciar();
    else if (c === 'cancelar') fechar('Microfone fechado.');
    else if (c === 'alerta') {
      fechar('Não comece agora. Descanse. Se não passar, ligue 192.');
    }
  }

  function escutar() {
    const r = new Rec();
    r.lang = 'pt-BR';
    r.continuous = true;
    r.interimResults = false;
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) ouvir(r, e.results[i][0].transcript);
      }
    };
    r.onerror = e => {
      if (rec !== r || e.error === 'no-speech' || e.error === 'aborted') return;
      falhou(e.error);
    };
    // A contagem vale a partir da hora em que o microfone abre de fato.
    r.onaudiostart = () => {
      if (rec !== r || abriu) return;
      abriu = true;
      resta = ESPERA;
      contagem();
    };
    // Alguns navegadores encerram a escuta sozinhos: religa enquanto houver tempo.
    r.onend = () => {
      if (rec !== r) return;
      setTimeout(() => {
        if (rec === r) escutar();
      }, 300);
    };
    rec = r;
    try {
      r.start();
    } catch {
      falhou('');
    }
  }

  // Fecha o microfone e explica o que fazer. O botão normal continua valendo.
  function falhou(codigo: string) {
    fechar();
    const vez = tentativa;
    Microfone.explicar(codigo, (texto: string) => {
      if (vez === tentativa) mostrar(texto, false);
    });
  }

  function abrir() {
    fechar();
    liberarSom();
    dia = sel;
    abriu = false;
    tentativa += 1;
    resta = ESPERA;
    contagem();
    relogio = setInterval(() => {
      resta -= 1;
      if (resta > 0) contagem();
      else fechar('Não ouvi "começar". Microfone fechado.');
    }, 1000);
    escutar();
    esperarPermissao();
  }

  // Se o celular ainda vai perguntar pela permissão, dá tempo de responder.
  function esperarPermissao() {
    const vez = tentativa;
    navigator.permissions
      ?.query({ name: 'microphone' })
      .then(p => {
        if (vez !== tentativa || !rec || abriu || p.state !== 'prompt') return;
        resta = 30;
        contagem();
      })
      .catch(e => Erros.anotar('comecar.esperarPermissao', e));
  }

  /* Chamado cada vez que a tela do dia é desenhada. */
  function botao(el: Element) {
    botoes = el;
    const principal = el.querySelector(ALVOS);
    if (rec && (dia !== sel || !principal)) fechar();
    if (!principal) {
      if ($('comecarBox')) $('comecarBox')!.hidden = true;
      return;
    }
    alvo = '#' + principal.id;
    if (!Rec) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.id = 'porVoz';
    b.className = 'ghost';
    b.textContent = 'Começar por voz';
    b.onclick = abrir;
    principal.after(b);
  }

  addEventListener('visibilitychange', () => {
    if (document.hidden && rec) fechar('Microfone fechado.');
  });
  addEventListener('hashchange', () => {
    if (rec) fechar();
  });
  // Qualquer outro botão de começar também fecha o microfone.
  addEventListener(
    'click',
    e => {
      if (!e.target!.closest?.('#go, #rapido, #caminhar, #mark, [data-viagem]')) return;
      if (rec) fechar();
    },
    true,
  );

  window.Comecar = { botao, fechar, entender };
})();
