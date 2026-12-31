/* Formulário curto de "meu prato": nome, ingredientes e quantas porções rende. */
(() => {
  let prato: MeuPrato = { id: '', n: '', ing: [], porcoes: 1 };
  let escolhido: AlimentoTaco | null = null;
  let achados: AlimentoTaco[] = [];
  let aoSalvar: ((nome: string) => void) | undefined;

  const caixa = () => $('meuPratoBox');

  /* nome: já preenchido; id: prato que vai ser editado */
  function abrir(opcoes: { nome?: string; id?: string; depois?: (nome: string) => void } = {}) {
    const antigo = window.MeusPratos.ler().find(x => x.id === opcoes.id);
    prato = antigo
      ? { ...antigo, ing: [...antigo.ing] }
      : { id: 'mp-' + Date.now(), n: opcoes.nome || '', ing: [], porcoes: 1 };
    aoSalvar = opcoes.depois;
    escolhido = null;
    montar(!!antigo);
    /* a lista dos já cadastrados só quando a pessoa abre pelo botão */
    if (!opcoes.id && !opcoes.nome && !opcoes.depois) meus();
    caixa().hidden = false;
    caixa().scrollIntoView({ block: 'start' });
    $(prato.n ? 'mpBusca' : 'mpNome').focus();
  }

  function fechar() {
    caixa().hidden = true;
    caixa().innerHTML = '';
  }

  /* pratos já cadastrados, recolhidos, com busca quando a lista é longa */
  function meus(aberto = false) {
    $('mpMeus').innerHTML = '';
    const todos = window.MeusPratos.ler();
    if (!todos.length) return;
    $('mpMeus').innerHTML =
      `<details${aberto ? ' open' : ''}><summary>Meus pratos (${todos.length})</summary>` +
      (todos.length > 6
        ? '<label>Buscar prato<input id="mpProcura" type="search" autocomplete="off"></label>'
        : '') +
      '<div id="mpPratos"></div></details>';
    linhas('');
    if (todos.length > 6) $('mpProcura').oninput = e => linhas(e.target!.value);
  }

  function linhas(texto: string) {
    const lista = texto.trim() ? window.MeusPratos.buscar(texto) : window.MeusPratos.ler();
    $('mpPratos').innerHTML = lista.length
      ? lista
          .map(
            x =>
              `<div class="meuItem"><span>${esc(x.n)}</span>` +
              `<button type="button" class="link" data-edita="${esc(x.id)}">Editar</button>` +
              `<button type="button" class="link" data-apaga="${esc(x.id)}">Apagar</button></div>`,
          )
          .join('')
      : '<p class="dim">Nenhum prato com esse nome.</p>';
  }

  function apagar(id: string) {
    const desfaz = window.MeusPratos.apagar(id);
    meus(true);
    toast('Prato apagado.', 'Desfazer', () => {
      desfaz();
      if ($('mpMeus')) meus(true);
    });
  }

  function montar(editando: boolean) {
    const aviso = window.Alergia?.tem(pf())
      ? '<p class="tip small">Só confiro os ingredientes que você colocar aqui.</p>'
      : '';
    caixa().innerHTML =
      `<h2>${editando ? 'Editar meu prato' : 'Cadastrar meu prato'}</h2>` +
      '<div id="mpMeus"></div>' +
      '<label>Nome do prato<input id="mpNome" type="text" maxlength="60" autocomplete="off" ' +
      'placeholder="Ex.: Moqueca da casa"></label>' +
      aviso +
      '<div id="mpLista"></div><div id="mpAlergia"></div>' +
      '<label>Ingrediente<input id="mpBusca" type="search" autocomplete="off" ' +
      'placeholder="Ex.: camarão"></label>' +
      '<div id="mpAchados"></div><div id="mpEscolha" hidden></div>' +
      '<label>Rende quantas porções?<input id="mpPorcoes" type="number" inputmode="numeric" ' +
      'min="1" max="50"></label>' +
      '<p id="mpTotal" class="dim" aria-live="polite"></p>' +
      '<p id="mpErro" class="tip" role="alert" hidden></p>' +
      '<div class="row"><button class="btn" id="mpSalvar">Salvar prato</button>' +
      '<button class="link" id="mpSair">Cancelar</button></div>';
    $('mpNome').value = prato.n;
    $('mpPorcoes').value = prato.porcoes;
    $('mpNome').oninput = e => (prato.n = e.target!.value);
    $('mpBusca').oninput = e => mostrar(e.target!.value);
    $('mpPorcoes').oninput = e => {
      prato.porcoes = +e.target!.value || 1;
      total();
    };
    desenharLista();
  }

  function mostrar(texto: string) {
    achados = Tabela.daTabela(texto, 8);
    const solto = window.MeusPratos.limpo(texto);
    $('mpAchados').innerHTML =
      achados
        .map(
          (a, i) =>
            `<button type="button" class="link" data-mpal="${i}" style="display:block">` +
            `${esc(a[0])}</button>`,
        )
        .join('') +
      (solto.length > 1
        ? `<button type="button" class="ghost" id="mpSolto">Pôr só o nome "${esc(solto)}" ` +
          '(sem calorias)</button>'
        : '');
  }

  function escolher(a: AlimentoTaco) {
    escolhido = a;
    const medidas = [...a[3].map(m => m[0]), 'gramas'];
    $('mpAchados').innerHTML = '';
    $('mpEscolha').hidden = false;
    $('mpEscolha').innerHTML =
      `<h3>${esc(a[0])}</h3>` +
      '<label>Medida<select id="mpMedida">' +
      medidas.map(m => `<option>${esc(m)}</option>`).join('') +
      '</select></label><label>Quantidade<input id="mpQtd" inputmode="decimal" ' +
      `value="${a[3].length ? 1 : 100}"></label>` +
      '<button type="button" class="ghost" id="mpMais">Adicionar ingrediente</button>';
    ($('mpMedida') as HTMLElement).onchange = (e: Event) =>
      ($('mpQtd').value = e.target!.value == 'gramas' ? 100 : 1);
  }

  function juntar(ing: IngredienteMeu) {
    prato.ing.push(ing);
    escolhido = null;
    $('mpEscolha').hidden = true;
    $('mpAchados').innerHTML = '';
    $('mpBusca').value = '';
    desenharLista();
  }

  function medido() {
    const qtd = +$('mpQtd').value.replace(',', '.');
    if (!escolhido || !(qtd > 0 && qtd <= 5000)) return;
    const [n, kcal, p, medidas] = escolhido;
    const medida = $('mpMedida').value;
    const g = medida == 'gramas' ? qtd : qtd * medidas.find(m => m[0] == medida)![1];
    juntar({ n, g, kcal: (kcal * g) / 100, p: (p * g) / 100 });
  }

  function desenharLista() {
    $('mpLista').innerHTML = prato.ing
      .map(
        (x, i) =>
          `<div class="item"><span>${esc(Tabela.curto(x.n))}` +
          ` <span class="dim">${x.g ? R(x.g) + ' g' : 'sem calorias'}</span></span>` +
          `<button type="button" class="x" data-mptira="${i}" ` +
          `aria-label="Tirar ${esc(x.n)}">×</button></div>`,
      )
      .join('');
    const ing = prato.ing.map(x => x.n);
    $('mpAlergia').innerHTML = window.Alergia?.avisoItens(pf(), [{ n: prato.n, ing }]) || '';
    total();
  }

  function total() {
    const u = window.MeusPratos.porcao(prato);
    const falta = u.incompleto ? ' Calorias incompletas.' : '';
    $('mpTotal').textContent =
      !prato.ing.length || pf().nums == 'nao'
        ? ''
        : `Uma porção: ${u.g} g, ${u.kcal} kcal, ${R(u.p)} g de proteína.${falta}`;
  }

  function salvar() {
    const falha = window.MeusPratos.salvar(prato);
    $('mpErro').hidden = !falha;
    $('mpErro').textContent = falha;
    if (falha) return;
    const nome = window.MeusPratos.limpo(prato.n);
    const depois = aoSalvar;
    fechar();
    toast('Prato salvo. Ele aparece na busca.');
    depois?.(nome);
  }

  caixa().onclick = e => {
    const b = e.target!.closest('button');
    if (!b) return;
    if (b.dataset.edita) abrir({ id: b.dataset.edita });
    else if (b.dataset.apaga) apagar(b.dataset.apaga);
    else if (b.dataset.mpal) escolher(achados[+b.dataset.mpal]);
    else if (b.dataset.mptira) {
      prato.ing.splice(+b.dataset.mptira, 1);
      desenharLista();
    } else if (b.id == 'mpSolto') juntar({ n: $('mpBusca').value, g: 0, kcal: 0, p: 0 });
    else if (b.id == 'mpMais') medido();
    else if (b.id == 'mpSalvar') salvar();
    else if (b.id == 'mpSair') fechar();
  };
  $('abrePrato').onclick = () => abrir();

  window.PratoTela = { abrir, fechar };
})();
