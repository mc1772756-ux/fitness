/* Registrar refeição sem foto: busca na tabela (tabela/dados.js), escolhe a medida e salva. */
const Tabela: any = {
  lista: [] as any[],
  escolhido: null as any,

  normal(t: string) {
    return t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  },

  /* todas as palavras digitadas; primeiro o que começa pela primeira delas e não é cru */
  buscar(texto: string, max = 20) {
    const palavras = this.normal(texto)
      .split(/[\s,]+/)
      .filter(Boolean);
    if (!palavras.length) return [];
    const nota = (nome: any) =>
      (nome.startsWith(palavras[0]) ? 0 : 2) + (/\bcru[as]?\b/.test(nome) ? 1 : 0);
    return window.TABELA.map((a: any) => [a, this.normal(a[0])])
      .filter(([, n]: any) => palavras.every((p: any) => n.includes(p)))
      .sort((x: any, y: any) => nota(x[1]) - nota(y[1]) || x[1].length - y[1].length)
      .slice(0, max)
      .map(([a]: any) => a);
  },

  /* item do diário: kcal e proteína de UMA medida, e quantas medidas */
  item([nome, kcal, prot, medidas]: any, medida: string, quantidade: number) {
    const gramas = medida == 'gramas' ? 100 : medidas.find((m: any) => m[0] == medida)[1];
    const q = medida == 'gramas' ? quantidade / 100 : quantidade;
    const rotulo = medida == 'gramas' ? `${quantidade} g` : `${quantidade} × ${medida}`;
    return {
      n: `${nome} (${rotulo})`,
      kcal: Math.round(kcal * gramas) / 100,
      p: Math.round(prot * gramas * 10) / 1000,
      q,
    };
  },

  abrir() {
    const box = $('tabelaBox');
    box.hidden = !box.hidden;
    if (box.hidden) return;
    if (!box.firstChild) this.montar(box);
    box.scrollIntoView({ block: 'start' });
    $('tabBusca').focus();
  },

  montar(box: HTMLElement) {
    const refeicoes = MENU.map(([n], i) => `<option value="${i}">${n}</option>`).join('');
    box.innerHTML =
      `<label>Buscar alimento<input id="tabBusca" type="search" autocomplete="off" ` +
      `placeholder="Ex.: arroz cozido"></label>` +
      `<div id="tabResultados"></div>` +
      `<div id="tabEscolha" hidden></div>` +
      `<div id="tabPrato"></div>` +
      `<div id="tabSalva" hidden><label>Refeição<select id="tabQual">${refeicoes}</select></label>` +
      `<button class="btn" id="tabSalvar">Salvar refeição</button></div>` +
      `<p class="dim small">Valores aproximados.</p>`;
    window.FalaTela?.montar(box);
    $('tabQual').value = guess();
    $('tabBusca').oninput = (e: any) => this.mostrar(e.target.value);
    $('tabSalvar').onclick = () => this.salvar();
    box.onclick = (e: any) => this.clique(e);
    box.oninput = (e: any) => {
      if (e.target.id == 'tabMedida') $('tabQtd').value = e.target.value == 'gramas' ? 100 : 1;
      if (e.target.id == 'tabMedida' || e.target.id == 'tabQtd') this.previa();
    };
  },

  mostrar(texto: string) {
    this.achados = this.buscar(texto);
    $('tabResultados').innerHTML = this.achados.length
      ? this.achados
          .map(
            (a: any, i: any) =>
              `<button class="link" data-al="${i}" style="display:block">${esc(a[0])}</button>`,
          )
          .join('')
      : texto.trim()
        ? '<p>Nada encontrado. Tente uma palavra só, como "frango".</p>'
        : '';
  },

  escolher(alimento: any) {
    this.escolhido = alimento;
    const medidas = [...alimento[3].map((m: any) => m[0]), 'gramas'];
    const box = $('tabEscolha');
    box.hidden = false;
    box.innerHTML =
      `<h3>${esc(alimento[0])}</h3>` +
      `<label>Medida<select id="tabMedida">` +
      medidas.map(m => `<option>${esc(m)}</option>`).join('') +
      `</select></label>` +
      `<label>Quantidade<input id="tabQtd" inputmode="decimal" value="${alimento[3].length ? 1 : 100}">` +
      `</label><p id="tabPrevia" class="dim"></p><button class="ghost" id="tabMais">Adicionar</button>`;
    $('tabResultados').innerHTML = '';
    this.previa();
  },

  lido() {
    const qtd = +$('tabQtd').value.replace(',', '.');
    const ok = qtd > 0 && qtd <= 3000;
    return ok ? this.item(this.escolhido, $('tabMedida').value, qtd) : null;
  },

  resumo(itens: any) {
    if (pf().nums == 'nao') return '';
    const t = sum(itens);
    return `${R(t.kcal)} kcal, ${R(t.p)} g de proteína`;
  },

  previa() {
    const item = this.lido();
    $('tabPrevia').textContent = item ? this.resumo([item]) : 'Digite uma quantidade válida.';
  },

  /* nome curto para a lista: "Ovo, de galinha, inteiro, cozido/10minutos (100 g)" → "Ovo cozido (100 g)" */
  curto(n: string | string[]) {
    const corte = n.lastIndexOf(' (');
    const nome: any = corte < 0 ? n : n.slice(0, corte);
    const sobra = /^(de galinha|inteiro|tipo \d|bovina|sem gordura|carioca|pêra)$/i;
    const partes = nome
      .replace(/\/\d+ ?minutos/, '')
      .split(', ')
      .filter((x: string, i: any) => !i || !sobra.test(x));
    const texto =
      partes.length == 2 && partes[1] == 'suco'
        ? `Suco de ${partes[0].toLowerCase()}`
        : partes.join(' ');
    return texto + (corte < 0 ? '' : n.slice(corte));
  },

  desenharPrato() {
    $('tabSalva').hidden = !this.lista.length;
    $('tabPrato').innerHTML = this.lista.length
      ? this.lista
          .map(
            (x: any, i: number) =>
              `<div class="item"><span>${esc(this.curto(x.n))}</span>` +
              `<button class="x" data-tira="${i}" aria-label="Tirar ${esc(this.curto(x.n))}">×</button></div>`,
          )
          .join('') + `<p><b>${this.resumo(this.lista)}</b></p>`
      : '';
  },

  clique(e: any) {
    const botao = e.target.closest('button');
    if (!botao) return;
    if (botao.dataset.al) this.escolher(this.achados[+botao.dataset.al]);
    if (botao.dataset.tira) this.lista.splice(+botao.dataset.tira, 1);
    if (botao.id == 'tabMais') {
      const item = this.lido();
      if (!item) return;
      this.lista.push(item);
      $('tabEscolha').hidden = true;
      $('tabBusca').value = '';
    }
    this.desenharPrato();
  },

  salvar() {
    if (!this.lista.length || !ready()) return;
    addMeal(MENU[+$('tabQual').value][0], this.lista);
    this.lista = [];
    this.desenharPrato();
  },
};
$('abreTabela').onclick = () => Tabela.abrir();
$('abreFala').onclick = () => window.FalaTela?.abrir();
