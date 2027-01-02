// Mapa do corpo: o boneco 3D acende os músculos que ainda não descansaram ou, se a pessoa
// preferir, os treinados na semana.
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
  let modo: 'recuperacao' | 'semana' = 'recuperacao';
  const pintar = () => {
    const de = segD(today());
    const feitos = treinosFeitos().filter(t => t.date! >= de && t.date! <= today());
    const semana = [
      ...new Set(
        feitos
          .flatMap(t => t.ids || [])
          .map(id => HL[id] || '')
          .join(''),
      ),
    ].join('');
    const rec = modo == 'recuperacao';
    const falta = window.Recuperacao?.faltam(treinosFeitos(), HL, Date.now()) || {};
    const letras = rec
      ? Object.keys(NOMES)
          .filter(k => falta[k])
          .join('')
      : semana;
    const lista = (sim: boolean) =>
      Object.keys(NOMES)
        .filter(k => letras.includes(k) == sim)
        .map(k => NOMES[k])
        .join(', ');
    /* uma linha por prazo: "Cerca de 2 dias: coxas, peito." */
    const porPrazo = () => {
      const grupos = new Map<string, string[]>();
      for (const k of letras) {
        const p = window.Recuperacao!.prazo(falta[k]);
        grupos.set(p, [...(grupos.get(p) || []), NOMES[k]]);
      }
      return [...grupos].map(([p, n]) => `<p><b>Faltam ${p}:</b> ${n.join(', ')}.</p>`).join('');
    };
    const fig = (giro: number, rotulo: string) =>
      `<figure><svg class="stage" viewBox="50 -10 100 162" ` +
      `aria-hidden="true">${corpoCom(letras, giro)}</svg><figcaption>` +
      `${rotulo}</figcaption></figure>`;
    const botao = (m: string, nome: string) =>
      `<button type="button" class="ghost" data-modo="${m}" ` +
      `aria-pressed="${m == modo}">${nome}</button>`;
    const texto = rec
      ? 'Em vermelho, o que ainda está descansando. É uma estimativa, não uma medida.'
      : 'O que você treinou nesta semana aparece em vermelho.';
    const resumo = rec
      ? (porPrazo() || '<p><b>Tudo descansado.</b></p>') +
        (letras ? `<p><b>Prontos:</b> ${lista(false) || 'nenhum'}.</p>` : '')
      : `<p><b>Treinados:</b> ${lista(true) || 'nada ainda'}.</p>` +
        `<p><b>Faltam:</b> ${lista(false) || 'nenhum, semana completa'}.</p>`;
    const html =
      '<h2>Mapa do corpo</h2><div class="chips">' +
      botao('recuperacao', 'Recuperação') +
      botao('semana', 'Semana') +
      `</div><p class="dim">${texto}</p>` +
      `<div class="mapa-figs">${fig(90, 'Frente')}${fig(270, 'Costas')}</div>` +
      resumo;
    if (caixa.dataset.sig != html) {
      caixa.dataset.sig = html;
      caixa.innerHTML = html;
      caixa.querySelectorAll<HTMLElement>('[data-modo]').forEach(b => {
        b.onclick = () => {
          modo = b.dataset.modo as typeof modo;
          pintar();
        };
      });
      caixa.querySelectorAll('svg').forEach((svg, i) => {
        const giro = i ? 270 : 90;
        svg.dataset.mapa = letras;
        svg.addEventListener('boneco', () => em3d(svg, letras, giro));
        em3d(svg, letras, giro);
      });
    }
  };
  Design.aoPintar(pintar);
})();
