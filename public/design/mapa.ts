// Mapa do corpo: o boneco 3D acende os músculos treinados na semana e mostra os esquecidos.
(() => {
  const NOMES: Record<string, string> = {
    t: 'coxas',
    g: 'glúteos',
    k: 'panturrilhas',
    p: 'peito',
    c: 'costas',
    a: 'abdômen',
    s: 'ombros',
    b: 'braços',
  };
  const caixa = document.createElement('section');
  caixa.className = 'b mapa';
  caixa.id = 'mapa';
  $('listTitle').closest('.cols')!.after(caixa);
  /* a pose do mapa só existe enquanto ele é desenhado */
  const comPose = <T>(letras: string, faz: () => T) => {
    const tinha = corpo;
    corpo = pf().sexo;
    EX._mapa = {
      n: '',
      k: [{ ...UP, a: 112, b: 100, a2: 68, b2: 80, pin: ['f', 100, 134] }],
    } as unknown as Exercicio;
    HL._mapa = letras;
    const r = faz();
    delete EX._mapa;
    delete HL._mapa;
    corpo = tinha;
    return r;
  };
  const corpoCom = (letras: string, giro: number) => comPose(letras, () => draw('_mapa', 0, giro));
  /* troca o desenho pelo 3D quando ele estiver disponível */
  const em3d = (svg: Element, letras: string, giro: number) => {
    if (!comPose(letras, () => window.Boneco3D?.pintar(svg, '_mapa', 0, giro)))
      svg.innerHTML = corpoCom(letras, giro);
  };
  Design.aoPintar(() => {
    const de = segD(today());
    const feitos = treinosFeitos().filter(t => t.date! >= de && t.date! <= today());
    const letras = [
      ...new Set(
        feitos
          .flatMap(t => t.ids || [])
          .map(id => HL[id] || '')
          .join(''),
      ),
    ].join('');
    const lista = (sim: boolean) =>
      Object.keys(NOMES)
        .filter(k => letras.includes(k) == sim)
        .map(k => NOMES[k])
        .join(', ');
    const fig = (giro: number, rotulo: string) =>
      `<figure><svg class="stage" viewBox="50 -10 100 162" ` +
      `aria-hidden="true">${corpoCom(letras, giro)}</svg><figcaption>` +
      `${rotulo}</figcaption></figure>`;
    const html =
      `<h2>Mapa do corpo</h2><p class="dim">O que você treinou nesta ` +
      `semana aparece em vermelho.</p>` +
      `<div class="mapa-figs">${fig(90, 'Frente')}${fig(270, 'Costas')}</div>` +
      (`<p><b>Treinados:</b> ${lista(true) || 'nada ainda'}.</p><p><b>` +
        `Faltam:</b> ${lista(false) || 'nenhum, semana completa'}.</p>`);
    if (caixa.dataset.sig != html) {
      caixa.dataset.sig = html;
      caixa.innerHTML = html;
      caixa.querySelectorAll('svg').forEach((svg, i) => {
        const giro = i ? 270 : 90;
        svg.dataset.mapa = letras;
        svg.addEventListener('boneco', () => em3d(svg, letras, giro));
        em3d(svg, letras, giro);
      });
    }
  });
})();
