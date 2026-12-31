// Tela de fim do treino guiado: o boneco comemora, com tempo, recordes e músculos.
(() => {
  if (Design.ler('novastelas') == '0') return;
  const MUSCULOS: Record<string, string> = {
    t: 'coxas',
    g: 'glúteos',
    k: 'panturrilhas',
    p: 'peito',
    c: 'costas',
    a: 'abdômen',
    s: 'ombros',
    b: 'braços',
  };
  // recordes de carga anotados no dia
  const recordes = (dia: string) => {
    const cargas = Object.values(docs).filter(v => v.type == 'carga');
    return cargas
      .filter(c => c.date == dia && cargas.some(a => a.id == c.id && a.date! < dia))
      .filter(c => cargas.every(a => a.id != c.id || a.date! >= dia || a.kg < c.kg))
      .map(c => `${EX[c.id]?.n || c.id}: ${String(c.kg).replace('.', ',')} kg`);
  };
  function boneco(giro: number, pulo: boolean) {
    const tinha = corpo;
    corpo = pf().sexo;
    const braco = pulo
      ? { a: -58, b: -96, a2: -122, b2: -84 }
      : { a: 40, b: -80, a2: 140, b2: -100 };
    EX._fim = {
      n: '',
      k: [{ ...UP, ...braco, pin: ['f', 100, pulo ? 122 : 134] }],
    } as unknown as Exercicio;
    HL._fim = '';
    const svg = draw('_fim', 0, giro);
    delete EX._fim;
    delete HL._fim;
    corpo = tinha;
    return svg;
  }
  let relogio = 0;
  function mostrar(treino: { date: string; min: number; ids: string[] }) {
    $('fim')?.remove();
    const d = document.createElement('dialog');
    d.id = 'fim';
    d.setAttribute('aria-label', 'Fim do treino');
    const letras = [...new Set(treino.ids.map(id => HL[id] || '').join(''))];
    const musc = letras
      .map(l => MUSCULOS[l])
      .filter(Boolean)
      .join(', ');
    const rec = recordes(treino.date);
    d.innerHTML =
      `<div class="fim-caixa"><h2>Treino feito!</h2>` +
      /* com dor, o tom continua calmo */
      (docs['treino-' + treino.date]?.fb == 'dor' || !window.Frases
        ? ''
        : `<p>${
            window.Perfis?.frase('fim', { ocasiao: String(Date.now()) }) ||
            window.Frases.dizer('treino.fim', {}, { ocasiao: String(Date.now()) })
          }</p>`) +
      `<svg class="stage" viewBox="40 -30 120 180" aria-hidden="true"></svg>` +
      `<dl><div><dt>Tempo</dt><dd>${treino.min} min</dd></div>` +
      `<div><dt>Exercícios</dt><dd>${treino.ids.length}</dd></div>` +
      `<div><dt>Recordes</dt><dd>${rec.length}</dd></div></dl>` +
      (rec.length ? `<p><b>Novos recordes:</b> ${rec.join('; ')}.</p>` : '') +
      (musc ? `<p><b>Músculos trabalhados:</b> ${musc}.</p>` : '') +
      `<div id="fimExtra"></div><button class="btn" id="fimOk">Fechar</button></div>`;
    document.body.append(d);
    const fig = d.querySelector('svg');
    let passo = 0;
    const pintarBoneco = () => (fig!.innerHTML = boneco(75, passo % 2 == 1));
    pintarBoneco();
    clearInterval(relogio);
    if (!Design.parado.matches) relogio = setInterval(() => ++passo && pintarBoneco(), 450);
    d.addEventListener('close', () => {
      clearInterval(relogio);
      d.remove();
    });
    d.querySelector('#fimOk')!.onclick = () => d.close();
    d.showModal();
    d.querySelector('#fimOk')!.focus({ preventScroll: true });
    window.Vibrar?.([60, 50, 120]);
    dispatchEvent(new CustomEvent('passo:fim', { detail: treino }));
  }
  // Só o treino guiado abre a tela: quem marca "Já fiz" não é interrompido
  let guiado = false;
  // saiu sem concluir: o próximo registro não é do treino guiado
  $('dlg').addEventListener('close', () => {
    if (!$('dlg').open) guiado = false;
  });
  const tocarPlay = play,
    terminar = finish;
  // @ts-expect-error a função é trocada por esta, que chama a original
  play = function (this: unknown, ...a: Parameters<typeof tocarPlay>) {
    guiado = true;
    return tocarPlay.apply(this, a);
  };
  // @ts-expect-error a função é trocada por esta, que chama a original
  finish = function (this: unknown, dt: string, k: string, m: number, ids: string[]) {
    const era = guiado;
    guiado = false;
    const r = terminar.apply(this, arguments as any);
    if (!era || !docs['treino-' + dt]) return r;
    const treino = { date: dt, min: m, ids };
    // espera a pergunta de como foi o treino sair da tela
    const depois = () => setTimeout(() => ($('dlg').open ? esperar() : mostrar(treino)), 50);
    const esperar = () => $('dlg').addEventListener('close', depois, { once: true });
    if ($('dlg').open) esperar();
    else mostrar(treino);
    return r;
  };
})();
