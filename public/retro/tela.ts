// Retrospectiva do mês: uma tela curta na Agenda.
(() => {
  const MESES = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  const nomeMes = (m: string) => `${MESES[+m.slice(5) - 1]} de ${m.slice(0, 4)}`;
  const num = (x: number) => x.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  let escolhido = '';

  function pintar() {
    const s = $('retroS');
    const meses = RetroDados.meses(docs, today());
    if (!meses.includes(escolhido)) escolhido = RetroDados.inicial(docs, today());
    const semPeso = pf().nums == 'nao';
    const r = RetroDados.mes(docs, escolhido, id => EX[id]?.n || id, semPeso);
    const [chave, n] = RetroDados.humor(r, escolhido < today().slice(0, 7));
    const frase = Frases.dizer(
      'retro.' + chave,
      { n, t: n == 1 ? 'treino' : 'treinos' },
      { ocasiao: escolhido },
    );
    const bloco = (v: number, um: string, varios: string) =>
      `<div><b>${v}</b><span>${v == 1 ? um : varios}</span></div>`;
    const peso =
      r.peso === null || Math.abs(r.peso) < 0.05
        ? ''
        : `<p class="small">Peso no mês: ${r.peso > 0 ? '+' : '−'}${num(Math.abs(r.peso))} kg.</p>`;
    const recordes = r.recordes
      .slice(0, 3)
      .map(x => `<p class="small">${esc(x.nome)}: ${esc(x.marca)}</p>`)
      .join('');
    s.innerHTML =
      '<h2>Retrospectiva do mês</h2>' +
      '<label style="max-width:260px">Mês<select id="retroMes">' +
      meses
        .map(m => `<option value="${m}"${m == escolhido ? ' selected' : ''}>${nomeMes(m)}</option>`)
        .join('') +
      '</select></label><div class="retro-nums">' +
      bloco(r.treinos, 'treino', 'treinos') +
      bloco(r.minutos, 'minuto', 'minutos') +
      bloco(r.recordes.length, 'recorde', 'recordes') +
      `</div>${recordes}${peso}<p class="retro-frase">${esc(frase)}</p>` +
      '<button type="button" class="ghost" id="retroEnviar">Compartilhar</button>';
    $('retroMes').onchange = (e: Event) => {
      escolhido = e.target!.value;
      pintar();
    };
    $('retroEnviar').onclick = () => RetroImagem.enviar(nomeMes(escolhido), r, frase);
  }

  Design.aoPintar(pintar);
})();
