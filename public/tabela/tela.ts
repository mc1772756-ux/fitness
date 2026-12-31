/* Registrar refeição sem foto: busca na tabela (tabela/dados.js), escolhe a medida e salva. */
const Tabela = {
  lista: [] as ItemRefeicao[],
  achados: [] as AlimentoTaco[],
  escolhido: null as AlimentoTaco | null,

  normal(t: string): string {
    return t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  },

  /* os pratos da pessoa vêm antes dos alimentos da tabela */
  buscar(texto: string, max = 20): AlimentoTaco[] {
    const meus = window.MeusPratos?.buscar(texto).map(x => window.MeusPratos.alimento(x)) || [];
    return [...meus, ...this.daTabela(texto, max)].slice(0, max);
  },

  /* todas as palavras digitadas; primeiro o que começa pela primeira delas e não é cru */
  daTabela(texto: string, max = 20): AlimentoTaco[] {
    const palavras = this.normal(texto)
      .split(/[\s,]+/)
      .filter(Boolean)
      /* marca que o povo usa como nome do pó */
      .map(p => (p == 'nescau' || p == 'toddy' ? 'achocolatado' : p));
    if (!palavras.length) return [];
    const nota = (nome: string) =>
      (nome.startsWith(palavras[0]) ? 0 : 2) + (/\bcru[as]?\b/.test(nome) ? 1 : 0);
    return window.TABELA.map((a): [AlimentoTaco, string] => [a, this.normal(a[0])])
      .filter(([, n]) => palavras.every(p => n.includes(p)))
      .sort((x, y) => nota(x[1]) - nota(y[1]) || x[1].length - y[1].length)
      .slice(0, max)
      .map(([a]) => a);
  },

  /* item do diário: kcal e proteína de UMA medida, e quantas medidas */
  item(
    [nome, kcal, prot, medidas]: AlimentoTaco,
    medida: string,
    quantidade: number,
  ): ItemRefeicao {
    const gramas = medida == 'gramas' ? 100 : medidas.find(m => m[0] == medida)![1];
    const q = medida == 'gramas' ? quantidade / 100 : quantidade;
    const rotulo = medida == 'gramas' ? `${quantidade} g` : `${quantidade} × ${medida}`;
    const ing = window.MeusPratos?.ingredientes(nome);
    return {
      ...(ing && { ing }),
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
    $('tabBusca').oninput = e => this.mostrar(e.target!.value);
    $('tabSalvar').onclick = () => this.salvar();
    box.onclick = e => this.clique(e);
    box.oninput = e => {
      if (e.target!.id == 'tabMedida') $('tabQtd').value = e.target!.value == 'gramas' ? 100 : 1;
      if (e.target!.id == 'tabMedida' || e.target!.id == 'tabQtd') this.previa();
    };
  },

  mostrar(texto: string) {
    this.achados = this.buscar(texto);
    $('tabResultados').innerHTML = this.achados.length
      ? this.achados.map((a, i) => this.resultado(a, i)).join('')
      : texto.trim()
        ? '<p>Nada encontrado. Tente uma palavra só, como "frango".</p>' +
          '<button class="ghost" data-cad>Cadastrar meu prato</button>'
        : '';
  },

  /* meu prato leva a marca, e editar e apagar no próprio item */
  resultado(a: AlimentoTaco, i: number) {
    const nome = `<button class="link" data-al="${i}">${esc(a[0])}</button>`;
    const meu = window.MeusPratos?.achar(a[0]);
    if (!meu) return `<div>${nome}</div>`;
    const falta = window.MeusPratos.porcao(meu).incompleto ? ' calorias incompletas' : '';
    return (
      `<div class="meuItem">${nome}<span class="marca">meu prato</span>` +
      `<span class="dim small">${falta}</span>` +
      `<button class="link" data-edita="${esc(meu.id)}">Editar</button>` +
      `<button class="link" data-apaga="${esc(meu.id)}">Apagar</button></div>`
    );
  },

  escolher(alimento: AlimentoTaco) {
    this.escolhido = alimento;
    const medidas = [...alimento[3].map(m => m[0]), 'gramas'];
    const box = $('tabEscolha');
    box.hidden = false;
    box.innerHTML =
      `<h3>${esc(alimento[0])}</h3>` +
      this.alergia([
        { n: alimento[0], ing: window.MeusPratos?.ingredientes(alimento[0]) } as ItemRefeicao,
      ]) +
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
    return ok && this.escolhido ? this.item(this.escolhido!, $('tabMedida').value, qtd) : null;
  },

  resumo(itens: ItemRefeicao[]) {
    if (pf().nums == 'nao') return '';
    const t = sum(itens);
    return `${R(t.kcal)} kcal, ${R(t.p)} g de proteína`;
  },

  alergia(itens: ItemRefeicao[]) {
    const p = pf();
    if (!window.Alergia) return '';
    return Alergia.avisoItens(p, itens);
  },

  previa() {
    const item = this.lido();
    $('tabPrevia').textContent = item ? this.resumo([item]) : 'Digite uma quantidade válida.';
  },

  /* nome curto para a lista: "Ovo, de galinha, inteiro, cozido/10minutos (100 g)" → "Ovo cozido (100 g)" */
  curto(n: string) {
    const corte = n.lastIndexOf(' (');
    const nome = corte < 0 ? n : n.slice(0, corte);
    const sobra = /^(de galinha|inteiro|tipo \d|bovina|sem gordura|carioca|pêra)$/i;
    const partes = nome
      .replace(/\/\d+ ?minutos/, '')
      .split(', ')
      .filter((x, i) => !i || !sobra.test(x));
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
            (x, i) =>
              `<div class="item"><span>${esc(this.curto(x.n))}</span>` +
              `<button class="x" data-tira="${i}" aria-label="Tirar ${esc(this.curto(x.n))}">×</button></div>`,
          )
          .join('') +
        this.alergia(this.lista) +
        `<p><b>${this.resumo(this.lista)}</b></p>`
      : '';
  },

  clique(e: Event) {
    const botao = e.target!.closest('button');
    if (!botao) return;
    const denovo = () => this.mostrar($('tabBusca').value);
    if (botao.dataset.cad !== undefined)
      window.PratoTela.abrir({ nome: $('tabBusca').value, depois: denovo });
    if (botao.dataset.edita) window.PratoTela.abrir({ id: botao.dataset.edita, depois: denovo });
    if (botao.dataset.apaga) {
      const desfaz = window.MeusPratos.apagar(botao.dataset.apaga);
      /* o prato apagado não pode ser adicionado sem os ingredientes */
      this.escolhido = null;
      $('tabEscolha').hidden = true;
      denovo();
      toast('Prato apagado.', 'Desfazer', () => {
        desfaz();
        denovo();
      });
    }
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
