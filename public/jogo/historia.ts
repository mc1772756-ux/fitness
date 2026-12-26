// Modo história: campanha do modo jogo (só aparece com o jogo ligado).
// Tudo é calculado dos treinos registrados. Nada se perde ao faltar.
// Nenhum desafio pede treinar com dor, treinar mais que o plano ou comer menos.
(() => {
  const CENAS = 3; // treinos mínimos para fechar um capítulo

  const dia = (d: string) => Date.parse(d + 'T12:00Z') / 864e5;
  const semana = (d: string) => Math.floor((dia(d) + 3) / 7); // vira na segunda
  const respostas = (l: Registro[]) => l.filter(t => t.fb).length;
  // pares de treinos seguidos com pelo menos um dia de folga entre eles
  const folgas = (l: Registro[]) =>
    l.filter((t, i) => i && dia(t.date!) - dia(l[i - 1].date!) >= 2);
  const semanas = (l: Registro[]) => new Set(l.map(t => semana(t.date!))).size;
  const duplas = (l: Registro[]) =>
    folgas(l).filter(t => {
      const antes = l[l.indexOf(t) - 1];
      return semana(antes.date!) === semana(t.date!);
    }).length;

  interface Capitulo {
    t: string;
    m: string;
    bpm: number;
    cenas: string[];
    meta: [string, (l: Registro[]) => number, number];
    fim: string;
  }
  // m: música (id do acervo da banda). meta: [texto, quanto falta medir, alvo]
  const CAPITULOS: Capitulo[] = [
    {
      t: 'O mapa na gaveta',
      m: 'marcha',
      bpm: 108,
      cenas: [
        'Você acha um mapa antigo na gaveta. No alto, um nome: Mirante.',
        'Na saída da vila, a dona da padaria avisa: "Quem vai devagar também chega."',
        'A trilha começa entre bananeiras. Um cachorro caramelo resolve ir junto.',
      ],
      meta: ['Conte como foi um treino', respostas, 1],
      fim: 'O mapa não é só papel: agora ele tem as suas pegadas.',
    },
    {
      t: 'Farol',
      m: 'caminhada',
      bpm: 104,
      cenas: [
        'O caramelo ganha nome: Farol. Ele sempre espera na próxima curva.',
        'Uma ponte de madeira range. Você atravessa sem pressa.',
        'Um pescador desenha no chão o caminho até a serra.',
      ],
      meta: ['Deixe um dia de folga entre dois treinos', l => folgas(l).length, 1],
      fim: 'Farol dormiu o dia todo e acordou pronto. Folga faz parte.',
    },
    {
      t: 'A primeira subida',
      m: 'ponte',
      bpm: 112,
      cenas: [
        'A serra começa. Você para, respira e vê quanto já andou.',
        'Chove. Debaixo de uma mangueira, vocês esperam passar.',
        'Farol acha uma bússola sem ponteiro. Você ri e guarda.',
      ],
      meta: ['Apareça em duas semanas diferentes', semanas, 2],
      fim: 'No alto do morro, a vila cabe entre dois dedos.',
    },
    {
      t: 'A feira da serra',
      m: 'agachamento',
      bpm: 118,
      cenas: [
        'Na feira, trocam uma história sua por um cantil cheio.',
        'Uma violeira canta sobre o Mirante: dizem que de lá se vê o mar.',
        'Metade do mapa ficou para trás. O fôlego já é outro.',
      ],
      meta: ['Conte como foi em dois treinos', respostas, 2],
      fim: 'A violeira põe o seu nome em um verso.',
    },
    {
      t: 'Nevoeiro',
      m: 'remada',
      bpm: 100,
      cenas: [
        'O nevoeiro esconde a trilha. Um passo de cada vez, ela reaparece.',
        'Você ajuda uma família com a lenha e nem percebe o peso.',
        'À noite o céu limpa. O pico aparece pela primeira vez.',
      ],
      meta: ['Na mesma semana, dois treinos com folga no meio', duplas, 1],
      fim: 'Sem pressa, o nevoeiro foi embora sozinho.',
    },
    {
      t: 'O guarda-parque',
      m: 'afundo',
      bpm: 116,
      cenas: [
        'O guarda-parque conta que o mapa foi desenhado por alguém da sua vila.',
        'Pedras grandes fecham o caminho. Com calma e técnica, você passa.',
        'Farol late para uma cachoeira escondida. Vale parar para olhar.',
      ],
      meta: ['Apareça em duas semanas diferentes', semanas, 2],
      fim: 'Ele entrega um carimbo: "Quem volta, chega."',
    },
    {
      t: 'O último abrigo',
      m: 'terra',
      bpm: 120,
      cenas: [
        'No abrigo há um caderno de quem passou. Você escreve: "Continuei voltando."',
        'Alguém deixou pão e um bilhete: coma bem antes de subir.',
        'A subida final é íngreme. Você conhece o seu ritmo.',
      ],
      meta: ['Conte como foi em três treinos', respostas, 3],
      fim: 'O caderno agora tem a sua letra.',
    },
    {
      t: 'Mirante',
      m: 'alongar',
      bpm: 96,
      cenas: [
        'Falta pouco. O vento traz cheiro de mar.',
        'Você chega ao Mirante. Farol deita ao seu lado.',
        'No verso do mapa há outra rota, até um farol na praia.',
      ],
      meta: ['Deixe folga entre treinos duas vezes', l => folgas(l).length, 2],
      fim: 'Fim da primeira jornada. A próxima começa quando você quiser.',
    },
  ];

  /* lista: treinos que contam, em ordem de data */
  function calc(lista: Registro[]) {
    const feitos: Capitulo[] = [];
    let resto = lista;
    for (const c of CAPITULOS) {
      const [texto, medir, alvo] = c.meta;
      let fim = 0;
      for (let n = CENAS; n <= resto.length && !fim; n++) {
        if (medir(resto.slice(0, n)) >= alvo) fim = n;
      }
      if (!fim) {
        const cenas = Math.min(resto.length, CENAS);
        return {
          feitos,
          total: CAPITULOS.length,
          atual: { c, cenas, meta: texto, tem: Math.min(medir(resto), alvo), alvo },
        };
      }
      feitos.push(c);
      resto = resto.slice(fim);
    }
    return { feitos, total: CAPITULOS.length, atual: null };
  }

  /* ---------- Trilha sonora (usa a banda do app, se existir) ---------- */
  let som: { ac: AudioContext; botao: Element; timer: number } | null = null; // { ac, timer, botao }

  function parar() {
    if (!som) return;
    clearInterval(som.timer);
    som.ac.close().catch(e => Erros.anotar('historia.parar', e));
    som.botao.textContent = 'Ouvir a trilha';
    som.botao.setAttribute('aria-pressed', 'false');
    som = null;
  }

  const mudo = () => {
    return Guardado.ler('passo-prato-som') === '0';
  };

  async function tocar(c: Capitulo, botao: Element, hoje: string, avisar: (texto: string) => void) {
    if (som) {
      parar();
      return;
    }
    if (mudo()) {
      avisar('Os sons estão desligados no Perfil.');
      return;
    }
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    const meu = (som = { ac, botao, timer: 0 });
    botao.textContent = 'Parar a trilha';
    botao.setAttribute('aria-pressed', 'true');
    ac.resume();
    const ok = await window.Banda.carregar(ac);
    if (som !== meu) return;
    if (!ok) {
      parar();
      avisar('Não consegui carregar a música. Ligue a internet e tente de novo.');
      return;
    }
    const saida = ac.createGain();
    saida.gain.value = 0.45 * (window.Extra?.vol('musica') ?? 1);
    const limite = ac.createDynamicsCompressor(); // mesmo ajuste do treino guiado
    limite.threshold.value = -10;
    limite.ratio.value = 3;
    saida.connect(limite).connect(ac.destination);
    let t = ac.currentTime + 0.1,
      n = 0;
    const agendar = () => {
      const treinando = document.getElementById('dlg')?.open;
      if (treinando || document.hidden || mudo() || !botao.isConnected) {
        parar();
        return;
      }
      if (t < ac.currentTime) t = ac.currentTime + 0.05; // depois de travar, não solta tudo de uma vez
      while (t < ac.currentTime + 1.5) {
        t += window.Banda.compasso(ac, saida, t, {
          id: c.m,
          dia: hoje,
          versao: 0,
          n: n++,
          bpm: c.bpm,
          camadas: 3,
        });
      }
    };
    agendar();
    if (som === meu) meu.timer = setInterval(agendar, 300);
  }

  /* ---------- Tela ---------- */
  let ultimo = '';
  function pintar({ ligado, lista, hoje }: { ligado: boolean; lista: Registro[]; hoje: string }) {
    let caixa = document.getElementById('historia');
    if (!caixa) {
      const antes = document.getElementById('jogo');
      if (!antes) return;
      caixa = document.createElement('section');
      caixa.id = 'historia';
      caixa.className = 'b';
      antes.after(caixa);
    }
    caixa.hidden = !ligado;
    if (!ligado) {
      parar();
      caixa.innerHTML = ultimo = '';
      return;
    }

    const h = calc(lista),
      a = h.atual;
    const cap = a ? a.c : h.feitos.at(-1);
    const nome = window.Banda?.faixaDe?.(cap!.m, hoje, 0)?.nome;
    const antigos = (a ? h.feitos : h.feitos.slice(0, -1))
      .map(c => `<li><b>${c.t}</b><br>${c.cenas.join(' ')} ${c.fim}</li>`)
      .join('');
    const lidas = a ? a.c.cenas.slice(0, a.cenas) : cap!.cenas;
    const cenas = lidas.map(x => `<p>${x}</p>`).join('');
    const desafio = a
      ? `<p><b>Desafio:</b> ${a.meta} <span class="dim">(${a.tem} de ` +
        `${a.alvo})</span></p>
<p class="small dim">Para fechar o capítulo: ` +
        `${CENAS} treinos (${a.cenas} de ${CENAS}) e o desafio.</p>`
      : `<p>${cap!.fim}</p>`;
    const dor =
      lista.at(-1)?.fb === 'dor'
        ? '<p class="tip">No último treino houve dor. Descansar também é ' +
          'avançar. Se continuar, procure um profissional.</p>'
        : '';
    const passado = h.feitos.length && a ? `<p class="dim">${h.feitos.at(-1)!.fim}</p>` : '';
    const html = `<h2>Campanha: rumo ao Mirante</h2>
<p class="dim">Capítulo ${Math.min(h.feitos.length + 1, h.total)} de ${h.total}</p>
${passado}
<div class="note" style="margin-top:8px"><h3>${cap!.t}</h3>
${cenas || '<p>Marque um treino como feito para abrir a primeira cena.</p>'}
${desafio}${dor}</div>
${
  window.Banda
    ? `<div class="row" style="margin-top:12px"><button type="button" ` +
      `class="ghost" id="trilha" aria-pressed="false">Ouvir a ` +
      `trilha</button><span class="dim small">` +
      `${nome ? `"${nome}"` : 'Rock instrumental'}</span></div>`
    : ''
}
${
  antigos
    ? `<details style="margin-top:12px"><summary>Capítulos ` +
      `concluídos</summary><ol>${antigos}</ol></details>`
    : ''
}`;
    if (html === ultimo) return;
    parar();
    caixa.innerHTML = ultimo = html;
    const botao = caixa.querySelector('#trilha');
    if (botao) {
      botao.onclick = () =>
        tocar(cap!, botao, hoje, m => {
          const aviso = document.createElement('p');
          aviso.className = 'tip';
          aviso.setAttribute('role', 'status');
          aviso.textContent = m;
          botao.parentElement!.append(aviso);
          setTimeout(() => aviso.remove(), 4000);
        });
    }
  }

  globalThis.addEventListener?.('hashchange', parar);
  globalThis.document?.addEventListener('visibilitychange', () => document.hidden && parar());
  globalThis.Historia = { calc, pintar, parar, CAPITULOS };
})();
