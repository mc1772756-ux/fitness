// Modo jogo (opcional, vem desligado). Tudo é calculado a partir dos treinos registrados:
// nada se perde ao faltar, e treinar além do limite não rende pontos.
(() => {
  const POR_SESSAO = 10,
    TETO = 5,
    META = 3;
  const HISTORIA = [
    'Você acha um mapa antigo na gaveta. No alto, um nome: Mirante. O primeiro passo está dado.',
    'Na saída da vila, a dona da padaria avisa: "Quem vai devagar também chega."',
    'A trilha começa entre bananeiras. Um cachorro caramelo resolve ir junto.',
    'O caramelo ganha nome: Farol. Ele sempre espera na próxima curva.',
    'Uma ponte de madeira range. Com pernas mais firmes, você atravessa sem pressa.',
    'Do outro lado, um pescador desenha no chão o caminho até a serra.',
    'Primeira subida. Você para, respira, olha para trás e vê quanto já andou.',
    'Chove. Debaixo de uma mangueira, você descobre que descansar também faz parte do caminho.',
    'Farol encontra uma bússola sem ponteiro. Mesmo assim, você sabe para onde vai.',
    'Na feira da serra, trocam uma história sua por um cantil cheio.',
    'Uma violeira canta sobre o Mirante: dizem que de lá dá para ver o mar.',
    'Metade do mapa ficou para trás. Seu fôlego já não é o mesmo do começo.',
    'Um nevoeiro esconde a trilha. Um passo de cada vez, ela reaparece.',
    'Você ajuda uma família a levar lenha ladeira acima e nem percebe o peso.',
    'À noite, o céu limpa. O pico aparece pela primeira vez, pequeno e real.',
    'Um guarda-parque conta que o mapa da gaveta foi desenhado por alguém da sua vila.',
    'Pedras grandes fecham o caminho. Com técnica e calma, você passa.',
    'Farol late para uma cachoeira escondida. Vale parar para olhar.',
    'No último abrigo há um caderno de quem passou. Você escreve: "Continuei voltando."',
    'A subida final é íngreme. Você já fez outras, e sabe o ritmo.',
    'Falta pouco. O vento traz cheiro de mar.',
    'Você chega ao Mirante. Farol deita ao seu lado. Lá embaixo, a vila parece perto.',
    'No verso do mapa há outra rota, até um farol na praia. Farol aprova o nome.',
    'Fim da primeira jornada. A próxima começa quando você quiser.',
  ];
  const NOMES = [
    'Primeiros passos',
    'Caminhante',
    'Trilheiro',
    'Explorador',
    'Escalador',
    'Guia da serra',
    'Lenda do Mirante',
  ];
  const segunda = d => {
    const x = new Date(d + 'T12:00Z');
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return x.toISOString().slice(0, 10);
  };
  const precisa = n => 20 * (n - 1) + 10 * (n - 1) ** 2;

  function calc(docs, hoje) {
    const semanas = {};
    for (const v of Object.values(docs)) {
      if (v?.type !== 'treino' || !v.date || v.date > hoje) continue;
      (semanas[segunda(v.date)] ??= new Map()).set(v.date, v);
    }
    let xp = 0,
      sessoes = 0;
    const missoes = l => [
      { t: 'Fazer o primeiro treino da semana', ok: l.length >= 1, xp: 5 },
      { t: `Completar ${META} treinos na semana`, ok: l.length >= META, xp: 20 },
      { t: 'Contar como foi um treino (vale qualquer resposta)', ok: l.some(t => t.fb), xp: 5 },
    ];
    const contam = m => [...m.values()].sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, TETO);
    for (const m of Object.values(semanas)) {
      const l = contam(m);
      sessoes += l.length;
      xp += l.length * POR_SESSAO + missoes(l).reduce((s, x) => s + (x.ok ? x.xp : 0), 0);
    }
    const semana = contam(semanas[segunda(hoje)] ?? new Map());
    let nivel = 1;
    while (xp >= precisa(nivel + 1)) nivel++;
    return {
      xp,
      sessoes,
      nivel,
      nome: NOMES[Math.min(nivel, NOMES.length) - 1],
      base: precisa(nivel),
      prox: precisa(nivel + 1),
      missoes: missoes(semana),
      cheia: semana.length >= TETO,
      capitulos: HISTORIA.slice(0, sessoes),
      total: HISTORIA.length,
    };
  }

  let ultimo = '';
  function pintar({ docs, hoje, save, ready }) {
    const caixa = document.getElementById('jogo'),
      chave = document.getElementById('jogoOn');
    if (!caixa || !chave) return;
    const ligado = !!docs.jogo?.on;
    chave.checked = ligado;
    chave.onchange = () => {
      if (!ready()) {
        chave.checked = ligado;
        return;
      }
      save('jogo', chave.checked ? { type: 'jogo', on: true } : null);
    };
    caixa.hidden = !ligado;
    if (!ligado) {
      caixa.innerHTML = ultimo = '';
      return;
    }
    const g = calc(docs, hoje),
      n = g.capitulos.length,
      atual = g.capitulos[n - 1];
    const html = `<h2>Sua jornada</h2>
<p style="margin-top:6px"><b>Nível ${g.nivel} · ${g.nome}</b> <span class="dim">${g.xp} pontos</span></p>
<progress max="${g.prox - g.base}" value="${g.xp - g.base}" aria-label="Progresso para o nível ${g.nivel + 1}" style="width:100%;height:14px;accent-color:var(--accent)"></progress>
<p class="small dim">Faltam ${g.prox - g.xp} pontos para o nível ${g.nivel + 1}.</p>
<h3 style="margin-top:14px">Missões da semana</h3>
<ul style="list-style:none;padding:0">${g.missoes.map(m => `<li>${m.ok ? '✓' : '○'} ${m.t} <span class="dim">+${m.xp}</span><span hidden>${m.ok ? ' (feita)' : ''}</span></li>`).join('')}</ul>
<div class="note" style="margin-top:14px"><h3>${atual ? `Capítulo ${n} de ${g.total}` : 'A história começa no primeiro treino'}</h3><p>${atual ?? 'Marque um treino como feito para abrir o primeiro capítulo.'}</p>${
      n > 1
        ? `<details><summary>Capítulos anteriores</summary><ol>${g.capitulos
            .slice(0, -1)
            .map(c => `<li>${c}</li>`)
            .join('')}</ol></details>`
        : ''
    }</div>
<p class="small dim" style="margin-top:10px">${g.cheia ? 'Semana completa. Descanse: treino a mais não rende pontos. ' : ''}Conta um treino por dia e até ${TETO} por semana. Descansar faz parte, e faltar não tira nada.</p>`;
    if (html !== ultimo) caixa.innerHTML = ultimo = html;
  }

  globalThis.Jogo = { calc, pintar };
})();
