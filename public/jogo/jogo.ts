// Modo jogo (opcional, vem desligado). Tudo é calculado a partir dos treinos registrados:
// nada se perde ao faltar, e treinar além do limite não rende pontos.
(() => {
  const POR_SESSAO = 10,
    TETO = 5,
    META = 3;
  const NOMES = [
    'Primeiros passos',
    'Caminhante',
    'Trilheiro',
    'Explorador',
    'Escalador',
    'Guia da serra',
    'Lenda do Mirante',
  ];
  const segunda = (d: string) => {
    const x = new Date(d + 'T12:00Z');
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return x.toISOString().slice(0, 10);
  };
  const precisa = (n: number) => 20 * (n - 1) + 10 * (n - 1) ** 2;

  /* Treinos que contam: um por dia e até TETO por semana */
  function porSemana(docs: Record<string, Registro>, hoje: string) {
    const semanas: Record<string, Registro[] | Map<string, Registro>> = {};
    for (const v of Object.values(docs)) {
      if (v?.type !== 'treino' || !v.date || v.date > hoje) continue;
      ((semanas[segunda(v.date)] ??= new Map()) as Map<string, Registro>).set(v.date, v);
    }
    for (const k of Object.keys(semanas)) {
      semanas[k] = [...semanas[k].values()]
        .sort((a, b) => (a.date! < b.date! ? -1 : 1))
        .slice(0, TETO);
    }
    return semanas as Record<string, Registro[]>;
  }
  const contadas = (docs: Record<string, Registro>, hoje: string) =>
    Object.values(porSemana(docs, hoje))
      .flat()
      .sort((a, b) => (a.date! < b.date! ? -1 : 1));

  function calc(docs: Record<string, Registro>, hoje: string) {
    const semanas = porSemana(docs, hoje);
    let xp = 0,
      sessoes = 0;
    const missoes = (l: Registro[]) => [
      { t: 'Fazer o primeiro treino da semana', ok: l.length >= 1, xp: 5 },
      { t: `Completar ${META} treinos na semana`, ok: l.length >= META, xp: 20 },
      // treino com dor conta como treino, mas não dá bônus
      {
        t: 'Contar como foi um treino',
        ok: l.some(t => t.fb && t.fb != 'dor'),
        xp: 5,
      },
    ];
    for (const m of Object.values(semanas)) {
      const l = m;
      sessoes += l.length;
      xp += l.length * POR_SESSAO + missoes(l).reduce((s, x) => s + (x.ok ? x.xp : 0), 0);
    }
    const semana = semanas[segunda(hoje)] ?? [];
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
    };
  }

  let ultimo = '';
  function pintar({ docs, hoje, save, ready }: PedidoJogo) {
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
      const veste = docs.jogo?.veste;
      const fica = chave.checked || veste;
      save('jogo', fica ? { type: 'jogo', on: chave.checked, ...(veste && { veste }) } : null);
    };
    caixa.hidden = !ligado;
    // campanha e guarda-roupa, em arquivos próprios
    const historia = () => {
      const lista = contadas(docs, hoje);
      globalThis.Historia?.pintar({ ligado, lista, hoje });
      globalThis.Guarda?.pintar({
        ligado,
        lista,
        veste: docs.jogo?.veste,
        vestir(parte: string, id: string) {
          if (!ready()) return;
          const veste = { ...docs.jogo?.veste, [parte]: id };
          save('jogo', { type: 'jogo', on: true, veste });
        },
      });
    };
    if (!ligado) {
      caixa.innerHTML = ultimo = '';
      historia();
      return;
    }
    const g = calc(docs, hoje);
    const html =
      `<h2>Sua jornada</h2>
<p style="margin-top:6px"><b>Nível ${g.nivel} · ` +
      `${g.nome}</b> <span class="dim">${g.xp} pontos</span></p>
<progress ` +
      `max="${g.prox - g.base}" value="${g.xp - g.base}" ` +
      `aria-label="Progresso para o nível ${g.nivel + 1}" ` +
      `style="width:100%;height:14px;accent-color:var(--accent)">` +
      `</progress>
<p class="small dim">Faltam ${g.prox - g.xp} pontos ` +
      `para o nível ${g.nivel + 1}.</p>
<h3 style="margin-top:14px">` +
      `Missões da semana</h3>
<ul style="list-style:none;padding:0">` +
      `${g.missoes
        .map(
          m =>
            `<li>${m.ok ? '✓' : '○'} ${m.t} <span class="dim">+${m.xp}</span>` +
            `<span hidden>${m.ok ? ' (feita)' : ''}</span></li>`,
        )
        .join('')}</ul>` +
      `
<p class="small dim" style="margin-top:10px">` +
      `${g.cheia ? 'Semana completa. Descanse: treino a mais não rende pontos. ' : ''}Conta ` +
      `um treino por dia e até ${TETO} por semana. Descansar faz parte, e ` +
      `faltar não tira nada.</p>`;
    if (html !== ultimo) caixa.innerHTML = ultimo = html;
    historia();
  }

  globalThis.Jogo = { calc, contadas, pintar };
})();
