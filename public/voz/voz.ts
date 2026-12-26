/* Treinador por voz: fala o exercício, conta o ritmo e aceita comandos.
   Usa só o que o navegador já tem (sem custo). Começa desligado.
   Para outras partes do app:
   - evento window 'passo:voz' (detail true/false) enquanto a voz fala, para a música baixar o volume;
   - Voz.contar(n) fala a repetição contada por outro meio (câmera) e desliga a contagem por ritmo. */
(() => {
  const synth = window.speechSynthesis;
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ler = (k: string) => {
    return Guardado.ler('passo-prato-voz' + k);
  };
  const gravar = (k: string, v: string | number) => {
    Guardado.gravar('passo-prato-voz' + k, v as string);
  };

  let ligada = ler('') === '1',
    ouvir = ler('-mic') === '1',
    ritmo = +ler('-ritmo')! || 3;
  if (![2, 3, 4, 5].includes(ritmo)) ritmo = 3;

  let passo: PassoFalado | null = null,
    raiz: Element | null = null,
    obs: MutationObserver | null = null,
    trava: WakeLockSentinel | null = null;
  let falas = 0,
    fimFala = 0,
    vigia = 0,
    geracao = 0,
    ultimaFrase = '',
    jaOuviu = false;
  let timer = 0,
    rep = 0,
    lado = 1,
    contando = false;
  let rec: Reconhecedor | null = null,
    ultimoCmd = 0,
    ultimoSeg: number | null = null;

  /* ---------- Fala ---------- */
  const avisar = (on: boolean) => dispatchEvent(new CustomEvent('passo:voz', { detail: on }));
  const acabou = () => {
    falas = 0;
    clearTimeout(vigia);
    fimFala = Date.now();
    avisar(false);
  };
  // A geração nova faz os avisos de fim das falas canceladas serem ignorados.
  const calar = () => {
    if (!synth) return;
    geracao++;
    synth.cancel();
    if (falas) acabou();
  };
  function falar(texto: string, { corta = true } = {}) {
    if (!ligada || !synth) return;
    if (corta) calar();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = 'pt-BR';
    u.volume = window.Extra?.vol('voz') ?? 1;
    u.rate = 1.05;
    const v = synth.getVoices().find(x => /pt[-_]BR/i.test(x.lang));
    if (v) u.voice = v;
    let feito = false;
    const g = geracao;
    ultimaFrase = texto;
    const fim = () => {
      if (feito || g !== geracao) return;
      feito = true;
      if (falas && --falas === 0) acabou();
    };
    u.onend = u.onerror = fim;
    if (!falas++) avisar(true);
    // Alguns navegadores não avisam o fim da fala.
    clearTimeout(vigia);
    vigia = setTimeout(acabou, 3000 + texto.length * 150);
    synth.speak(u);
  }

  /* ---------- Contagem de ritmo ---------- */
  const pararContagem = () => {
    clearInterval(timer);
    contando = false;
  };
  function contarRitmo(doInicio?: boolean) {
    if (!passo || passo.tipo !== 'serie' || passo.sec) return;
    pararContagem();
    if (doInicio || (rep >= passo.reps && lado === (passo.lado ? 2 : 1))) {
      rep = 0;
      lado = 1;
    }
    contando = true;
    falar(rep ? 'Continuando.' : 'Prepare.');
    timer = setInterval(() => {
      if (rep < passo!.reps) {
        falar(String(++rep));
      } else if (passo!.lado && lado === 1) {
        lado = 2;
        rep = 0;
        falar('Agora o outro lado.');
      } else {
        pararContagem();
        falar('Série concluída. Diga próximo ou toque no botão.');
      }
      pintar();
    }, ritmo * 1000);
    pintar();
  }
  function contar(n: number) {
    pararContagem();
    rep = n;
    falar(String(n));
    pintar();
  }

  /* ---------- O que dizer em cada passo ---------- */
  const tempo = (s: number) => {
    const m = Math.round(s / 60);
    return `${m} ${m > 1 ? 'minutos' : 'minuto'}`;
  };
  function frase(p: PassoFalado) {
    if (p.tipo === 'descanso')
      return (
        `Descanse ${p.sec} segundos. A seguir: ${p.nome}` +
        `${p.serie ? `, série ${p.serie} de ${p.series}` : ''}.`
      );
    if (p.tipo === 'leve') {
      const meta = p.sec ? `${p.sec} segundos` : `${Math.ceil(p.reps / 2)} repetições`;
      return `${p.nome}. Série leve para preparar: ${meta}${p.lado ? ' de cada lado' : ''}.`;
    }
    if (p.tipo === 'aquecer') return `Aqueça por ${tempo(p.sec)}. ${p.nome}.`;
    if (p.tipo === 'alongar') {
      return `${p.nome}: ${p.sec} segundos${p.lado ? ' de cada lado' : ''}.`;
    }
    const alvo = p.sec ? `${p.sec} segundos` : `${p.reps} repetições`;
    return `${p.nome}. Série ${p.serie} de ${p.series}: ${alvo}${p.lado ? ' de cada lado' : ''}.`;
  }

  /* Acompanha o relógio da tela, assim pausa e voltar já valem para a voz. */
  function relogio() {
    const c = raiz?.querySelector('#clk');
    if (!c || !passo) return;
    const [m, s] = c.textContent.split(':').map(Number),
      seg = m * 60 + s;
    if (!Number.isFinite(seg) || seg === ultimoSeg) return;
    ultimoSeg = seg;
    if (seg === passo.sec) return;
    if (seg >= 1 && seg <= 3) falar(String(seg));
    else if (seg === 10 && passo.sec >= 20) falar('Faltam 10 segundos.', { corta: false });
    else if (seg * 2 === passo.sec && passo.sec >= 40) falar('Metade do tempo.', { corta: false });
  }

  /* ---------- Comandos ---------- */
  const botao = (id: string) => raiz?.querySelector('#' + id);
  const pausado = () => botao('ps')?.textContent === 'Continuar';
  function pausar() {
    if (botao('ps') && !pausado()) botao('ps')!.click();
    pararContagem();
    pintar();
  }
  const norm = (t: string) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  const ALERTA = new RegExp(
    ' (dor|doendo|tontura|tonto|tonta|passando mal|passei mal|falta de ar|nao consigo respirar|' +
      'peito doi|peito doeu|desmaiar|desmaiei|enjoo|enjoado|enjoada) ',
  );
  const NEGADO = new RegExp(
    ' (sem|nenhuma|nao (tenho|sinto|estou com|to com|estou|to|fiquei)) ' +
      '(dor|tontura|tonto|tonta|enjoo|enjoado|enjoada|falta de ar)(?= )',
    'g',
  );
  const temAlerta = (t: string) => ALERTA.test((' ' + norm(t) + ' ').replace(NEGADO, ''));
  /* O microfone também ouve o próprio app. */
  function eco(texto: string) {
    const passou = Date.now() - fimFala;
    if ((falas || passou < 2000) && temAlerta(ultimaFrase)) return true;
    if (temAlerta(texto)) return false;
    if (falas || passou < 400) return true;
    return passou < 1200 && (' ' + norm(ultimaFrase) + ' ').includes(' ' + norm(texto) + ' ');
  }
  function comando(texto: string) {
    const t = ' ' + norm(texto) + ' ';
    const tem = (...p: string[]) => p.some(x => t.includes(' ' + x + ' '));
    // Sinal de alerta vale sempre, mesmo em frase longa.
    if (temAlerta(texto)) {
      window.Treinador?.fechar();
      pausar();
      falar(
        'Parei. Sente e descanse. Com dor no peito, falta de ar ou tontura ' +
          'que não passa, ligue 192.',
      );
      return 'alerta';
    }
    // Frases longas costumam ser conversa ou letra de música.
    const palavras = t.trim().split(' ').length;
    if (palavras > 4 || Date.now() - ultimoCmd < 1200) return null;
    // "para", "pronto", "feito" e "conta" são comuns em conversa: só valem em frase curta.
    const curto = (...p: string[]) => palavras <= 2 && tem(...p);
    let c = null;
    if (tem('pausar', 'pausa', 'pause', 'parar', 'espera') || t === ' para ') c = 'pausar';
    else if (tem('continuar', 'continua', 'retomar', 'volta a contar')) c = 'continuar';
    else if (tem('proximo', 'proxima', 'pular', 'concluir', 'conclui') || curto('pronto', 'feito'))
      c = 'proximo';
    else if (tem('voltar', 'anterior')) c = 'voltar';
    else if (tem('repetir', 'repete', 'de novo')) c = 'repetir';
    else if (tem('contar', 'comecar', 'comeca') || curto('conta')) c = 'contar';
    if (!c || !passo) return null;
    ultimoCmd = Date.now();
    if (c === 'pausar') {
      pausar();
      falar('Pausado.');
    } else if (c === 'continuar') {
      if (pausado()) botao('ps')!.click();
      if (rep && !passo.sec && passo.tipo === 'serie') contarRitmo();
      else falar('Continuando.');
    } else if (c === 'proximo') botao('nx')?.click();
    else if (c === 'voltar') botao('bk')?.click();
    else if (c === 'repetir') falar(frase(passo));
    else if (c === 'contar') contarRitmo(true);
    return c;
  }

  /* ---------- Microfone ---------- */
  function desligarMic() {
    const r = rec;
    rec = null;
    try {
      r?.abort();
    } catch (e) {
      Erros.anotar('voz.desligarMic', e);
    }
  }
  function ligarMic() {
    if (!Rec || !ouvir || !passo || rec || document.hidden) return;
    const r = new Rec();
    r.lang = 'pt-BR';
    r.continuous = true;
    r.interimResults = false;
    let inicio = Date.now();
    r.onresult = e => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (!e.results[i].isFinal) continue;
        const texto = e.results[i][0].transcript;
        jaOuviu = true;
        if (!eco(texto)) comando(texto);
      }
    };
    r.onerror = e => {
      if (
        ![
          'not-allowed',
          'service-not-allowed',
          'audio-capture',
          'language-not-supported',
          'network',
        ].includes(e.error)
      )
        return;
      ouvir = false;
      // Se já funcionou, a falha foi ao religar sozinho: mantém a escolha da pessoa.
      if (!jaOuviu && e.error != 'network') gravar('-mic', '0');
      desligarMic();
      if (jaOuviu) pintar('Os comandos pararam. Toque em Comandos de voz para voltar.');
      else Microfone.explicar(e.error, (texto: string) => pintar(texto));
    };
    r.onend = () => {
      if (rec !== r) return;
      rec = null;
      // O navegador encerra a escuta de tempos em tempos; espera um pouco se caiu logo.
      setTimeout(ligarMic, Date.now() - inicio < 1000 ? 2000 : 250);
    };
    rec = r;
    try {
      r.start();
    } catch {
      rec = null;
    }
  }

  /* ---------- Controles na tela do treino ---------- */
  function pintar(aviso?: string) {
    const b = raiz?.querySelector('#vozBox');
    if (!b) return;
    const q = (id: string) => b.querySelector('#' + id)!;
    q('vozOn').textContent = ligada ? 'Desligar voz' : 'Ligar voz';
    q('vozOn').setAttribute('aria-pressed', ligada);
    q('vozMic').hidden = !ligada || !Rec;
    q('vozMic').textContent = ouvir ? 'Desligar comandos' : 'Comandos de voz';
    q('vozMic').setAttribute('aria-pressed', ouvir);
    const serie = ligada && passo?.tipo === 'serie' && !passo.sec;
    q('vozConta').hidden = q('vozRitmo').hidden = !serie;
    q('vozConta').textContent = contando ? 'Parar contagem' : 'Contar ritmo';
    q('vozRitmo').textContent = `Ritmo: ${ritmo} s`;
    q('vozNum').hidden = !serie || (!rep && lado === 1);
    q('vozNum').textContent = `${rep} de ${passo?.reps}${passo?.lado ? `, lado ${lado}` : ''}`;
    q('vozDica').hidden = !(ligada && ouvir && Rec) && !aviso;
    q('vozDica').textContent =
      aviso ||
      'Diga: pausar, continuar, próximo, voltar, repetir ou contar. O ' +
        'navegador pode enviar o áudio ao Google ou à Apple.';
  }

  async function acordada() {
    if (trava || !ligada || !passo || !navigator.wakeLock) return;
    try {
      const t = await navigator.wakeLock.request('screen');
      if (!ligada || !passo || trava) {
        t.release().catch(e => Erros.anotar('voz.acordada', e));
        return;
      }
      trava = t;
      t.addEventListener('release', () => {
        if (trava === t) trava = null;
      });
    } catch (e) {
      Erros.anotar('voz.acordada', e);
    }
  }
  const soltar = () => {
    trava?.release().catch(e => Erros.anotar('voz.soltar', e));
    trava = null;
  };

  function montar() {
    const caixa = raiz!.querySelector('.in');
    if (!caixa || !synth) return;
    const b = document.createElement('div');
    b.id = 'vozBox';
    b.innerHTML =
      '<div class="row"><button type="button" class="link" id="vozOn">' +
      '</button><button type="button" class="link" id="vozMic"></button>' +
      '<button type="button" class="link" id="vozConta"></button><button ' +
      'type="button" class="link" id="vozRitmo"></button></div><p ' +
      'id="vozNum" role="status" style="font-weight:700;font-size:28px">' +
      '</p><p class="small dim" id="vozDica"></p>';
    caixa.append(b);
    b.querySelector('#vozOn')!.onclick = () => {
      ligada = !ligada;
      gravar('', ligada ? '1' : '0');
      if (ligada) {
        falar(frase(passo!));
        ligarMic();
        acordada();
      } else {
        pararContagem();
        calar();
        desligarMic();
        soltar();
      }
      pintar();
    };
    b.querySelector('#vozMic')!.onclick = () => {
      ouvir = !ouvir;
      gravar('-mic', ouvir ? '1' : '0');
      if (ouvir) ligarMic();
      else desligarMic();
      pintar();
    };
    b.querySelector('#vozConta')!.onclick = () => {
      if (contando) {
        pararContagem();
        calar();
        pintar();
      } else contarRitmo();
    };
    b.querySelector('#vozRitmo')!.onclick = () => {
      ritmo = ritmo === 5 ? 2 : ritmo + 1;
      gravar('-ritmo', ritmo);
      if (contando) contarRitmo();
      else pintar();
    };
    // O botão Pausar da tela também pausa a contagem.
    raiz!.querySelector('#ps')?.addEventListener('click', () => {
      if (!pausado()) calar();
    });
    pintar();
  }

  /* Chamado pelo treino guiado a cada passo, depois de desenhar a tela. */
  function novoPasso(el: Element, p: PassoFalado) {
    pararContagem();
    obs?.disconnect();
    raiz = el;
    passo = p;
    rep = 0;
    lado = 1;
    ultimoSeg = null;
    montar();
    const c = el.querySelector('#clk');
    if (c) {
      obs = new MutationObserver(relogio);
      obs.observe(c, { childList: true, characterData: true, subtree: true });
    }
    falar(frase(p));
    if (ligada) {
      ligarMic();
      acordada();
    }
  }
  function parar() {
    pararContagem();
    obs?.disconnect();
    passo = null;
    desligarMic();
    soltar();
    calar();
  }
  const fim = () => {
    parar();
    falar('Treino concluído. Bom trabalho!');
  };

  addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pararContagem();
      desligarMic();
      calar();
      pintar();
    } else if (passo && ligada) {
      ligarMic();
      acordada();
    }
  });

  /* Depois de começar por voz, o microfone fica fechado neste treino. */
  function semMic() {
    ouvir = false;
    desligarMic();
    const dlg = document.getElementById('dlg');
    const voltar = () => {
      if (dlg!.open) return;
      ouvir = ler('-mic') === '1';
      dlg!.removeEventListener('close', voltar);
    };
    dlg!.addEventListener('close', voltar);
  }

  window.Voz = {
    semMic,
    passo: novoPasso,
    parar,
    fim,
    contar,
    comando,
    pausarContagem: () => {
      pararContagem();
      calar();
      pintar();
    },
    get falando() {
      return falas > 0;
    },
    get ligada() {
      return ligada;
    },
  };
})();
