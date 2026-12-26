// Temas à escolha, tom de pele e cor do cabelo do boneco, e enfeites da época.
(() => {
  const raiz = document.documentElement;
  const TEMAS = [
    ['auto', 'Como o celular'],
    ['light', 'Claro'],
    ['dark', 'Escuro'],
    ['alto', 'Alto contraste'],
  ];
  const PELES = [
    ['', 'Natural (padrão)'],
    ['#f6d3bd', 'Clara'],
    ['#e3ac86', 'Média clara'],
    ['#c0825a', 'Média'],
    ['#8d5536', 'Morena'],
    ['#5a3425', 'Escura'],
  ];
  const CABELOS = [
    ['', 'Padrão'],
    ['#2b2019', 'Preto'],
    ['#6b4226', 'Castanho'],
    ['#d7a63c', 'Loiro'],
    ['#b5432a', 'Ruivo'],
    ['#b9bec6', 'Grisalho'],
  ];
  const radios = (nome: string, opcoes: string[][], atual: string, cor?: boolean) =>
    `<div class="chips" role="radiogroup" aria-label="${nome}">` +
    opcoes
      .map(
        ([v, l]) =>
          `<label><input type="radio" name="${nome}" value="${v}"` +
          `${v == atual ? ' checked' : ''}><span>` +
          `${cor && v ? `<i class="amostra" style="background:${v}"></i>` : ''}` +
          `${l}</span></label>`,
      )
      .join('') +
    '</div>';
  const temaHost = raiz.getAttribute('data-theme');
  const vale = (lista: string[][], v: string) => (lista.some(o => o[0] == v) ? v : lista[0][0]);
  function aplicar() {
    const tema = vale(TEMAS, Design.ler('tema', 'auto'));
    raiz.toggleAttribute('data-contraste', tema == 'alto');
    const t = tema == 'alto' ? 'dark' : tema == 'auto' ? temaHost : tema;
    if (t) raiz.setAttribute('data-theme', t);
    else raiz.removeAttribute('data-theme');
    for (const [chave, lista, prop, attr] of [
      ['pele', PELES, '--tom', 'data-pele'],
      ['cabelo', CABELOS, '--cabelo', null],
    ] as [string, string[][], string, string | null][]) {
      const v = vale(lista, Design.ler(chave));
      if (v) raiz.style.setProperty(prop, v);
      else raiz.style.removeProperty(prop);
      if (attr) raiz.toggleAttribute(attr, !!v);
    }
  }
  const sec = document.createElement('section');
  sec.style.paddingBottom = '28px';
  sec.id = 'aparenciaS';
  sec.innerHTML =
    `<h2>Tema</h2>${radios('tema', TEMAS, vale(TEMAS, Design.ler('tema', 'auto')))}` +
    (`<h2 style="margin-top:20px">Seu boneco</h2><p class="lab">Tom de ` +
      `pele</p>${radios('pele', PELES, Design.ler('pele'), true)}`) +
    (`<p class="lab" style="margin-top:10px">Cor do cabelo</p>` +
      `${radios('cabelo', CABELOS, Design.ler('cabelo'), true)}`);
  if (window.Boneco3D) {
    sec.insertAdjacentHTML(
      'beforeend',
      '<div class="chips" style="margin-top:10px"><label><input type="checkbox" id="boneco3dOn">' +
        '<span>Boneco em 3D</span></label></div>',
    );
    const chave = sec.querySelector('#boneco3dOn');
    chave!.checked = Boneco3D.ligado();
    chave!.addEventListener('change', () => Boneco3D.usar(chave!.checked));
  }
  $('cor').closest('section')!.before(sec);
  sec.addEventListener('change', e => {
    if (e.target!.id == 'boneco3dOn') return;
    Design.gravar(e.target!.name, e.target!.value);
    aplicar();
    if (window.Boneco3D) Boneco3D.repintar();
  });
  aplicar();

  // Enfeite discreto no topo, conforme a data
  function epoca(d = new Date()) {
    const m = d.getMonth() + 1,
      dia = d.getDate();
    if (m == 12 && dia <= 26) return 'natal';
    if (m == 12 || (m == 1 && dia <= 6)) return 'anonovo';
    if (m == 6) return 'junina';
    if (m <= 3) return 'verao';
    return '';
  }
  const marcar = () => {
    const e = epoca();
    if (e) raiz.dataset.epoca = e;
    else delete raiz.dataset.epoca;
  };
  marcar();
  Design.aoPintar(marcar);
})();
