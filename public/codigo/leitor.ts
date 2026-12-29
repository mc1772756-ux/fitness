/* Código de barras: a câmera lê o número e a base aberta Open Food Facts (licença ODbL) devolve
   calorias e proteínas. Só o número do código é enviado. Sem resultado, a pessoa digita o rótulo.
   O leitor é o ZXing (Apache 2.0), porque o iPhone não tem leitor nativo no navegador. */
const Leitor = {
  ZXING: 'codigo/vendor-zxing-0.21.3/zxing.min.js',
  API: 'https://world.openfoodfacts.org/api/v2/product/',
  CAMPOS:
    'product_name,product_name_pt,brands,serving_quantity,nutriments,' +
    'allergens_tags,traces_tags,ingredients_text_pt',
  fluxo: null as MediaStream | null,
  relogio: 0,
  pedido: 0,
  produto: null as ProdutoLido | null,

  abrir() {
    const caixa = $('leitorBox');
    if (!caixa.hidden) return this.fechar();
    caixa.hidden = false;
    if (!caixa.firstChild) this.montar(caixa);
    caixa.scrollIntoView({ block: 'start' });
  },

  fechar() {
    this.parar();
    $('leitorBox').hidden = true;
  },

  montar(caixa: HTMLElement) {
    caixa.innerHTML =
      `<h2>Código de barras</h2>` +
      `<p class="dim small">Só o número do código é enviado ao Open Food Facts.</p>` +
      `<div class="row"><button class="btn" id="leCamera">Abrir a câmera</button>` +
      `<label class="ghost drop">Ler de uma foto<input type="file" id="leFoto" accept="image/*" ` +
      `capture="environment"></label></div>` +
      `<video id="leVideo" playsinline muted hidden></video>` +
      `<label>Ou digite o número<input id="leNumero" inputmode="numeric" autocomplete="off"></label>` +
      `<button class="ghost" id="leBuscar">Buscar</button>` +
      `<p id="leAviso" role="status"></p><div id="leProduto"></div>` +
      `<p class="dim small">Dados: <a href="https://br.openfoodfacts.org" target="_blank" ` +
      `rel="noopener">Open Food Facts</a>, licença ODbL, preenchidos por voluntários. ` +
      `Confira com o rótulo.</p>`;
    $('leCamera').onclick = () => (this.fluxo ? this.parar() : this.ligar());
    $('leFoto').onchange = (e: Event) => this.deFoto(e.target as unknown as Element);
    $('leBuscar').onclick = () => this.buscar($('leNumero').value);
    $('leNumero').onkeydown = e => e.key == 'Enter' && this.buscar($('leNumero').value);
  },

  avisar(texto: string) {
    $('leAviso').textContent = texto;
  },

  /* a biblioteca é grande: só baixa quando alguém usa o leitor */
  biblioteca() {
    if (window.ZXing) return Promise.resolve();
    return new Promise((ok, erro) => {
      const s = document.createElement('script');
      s.src = this.ZXING;
      s.onload = ok;
      s.onerror = () => {
        s.remove();
        erro(new Error('sem leitor'));
      };
      document.head.append(s);
    });
  },

  /* número lido no desenho, ou '' se não há código nele */
  decodificar(tela: HTMLCanvasElement) {
    const Z = window.ZXing;
    const formatos = [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A];
    formatos.push(Z.BarcodeFormat.UPC_E);
    const dicas = new Map<unknown, unknown>([
      [Z.DecodeHintType.POSSIBLE_FORMATS, formatos],
      [Z.DecodeHintType.TRY_HARDER, true],
    ]);
    const leitor = new Z.MultiFormatReader();
    try {
      const luz = new Z.HTMLCanvasElementLuminanceSource(tela);
      return leitor.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(luz)), dicas).getText();
    } catch {
      return '';
    }
  },

  desenhar(origem: CanvasImageSource, largura: number, altura: number) {
    const escala = Math.min(1, 1000 / Math.max(largura, altura));
    const tela = document.createElement('canvas');
    tela.width = Math.round(largura * escala);
    tela.height = Math.round(altura * escala);
    tela.getContext('2d')!.drawImage(origem, 0, 0, tela.width, tela.height);
    return tela;
  },

  async ligar() {
    this.parar();
    const vez = ++this.pedido;
    this.avisar('Abrindo a câmera...');
    try {
      await this.biblioteca();
      const fluxo = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      /* a pessoa fechou a caixa enquanto a câmera abria */
      if (vez != this.pedido) return fluxo.getTracks().forEach(t => t.stop());
      this.fluxo = fluxo;
      const video = $('leVideo') as unknown as HTMLVideoElement;
      video.srcObject = fluxo;
      video.hidden = false;
      await video.play();
      $('leCamera').textContent = 'Fechar a câmera';
      this.avisar('Aponte para o código de barras.');
      this.olhar();
    } catch {
      this.parar();
      this.avisar('Não consegui abrir a câmera. Use uma foto ou digite o número.');
    }
  },

  olhar() {
    this.relogio = setTimeout(() => {
      if (!this.fluxo) return;
      /* saiu da aba Dieta: não deixa a câmera ligada */
      if ($('dieta').hidden || document.hidden) return this.parar();
      const v = $('leVideo') as unknown as HTMLVideoElement;
      const codigo = v.videoWidth
        ? this.decodificar(this.desenhar(v, v.videoWidth, v.videoHeight))
        : '';
      if (!codigo) return this.olhar();
      this.parar();
      this.buscar(codigo);
    }, 250);
  },

  parar() {
    this.pedido++;
    clearTimeout(this.relogio);
    this.fluxo?.getTracks().forEach(t => t.stop());
    this.fluxo = null;
    const video = $('leVideo') as unknown as HTMLVideoElement;
    if (!video) return;
    video.hidden = true;
    video.srcObject = null;
    $('leCamera').textContent = 'Abrir a câmera';
  },

  async deFoto(campo: Element) {
    const arquivo = campo.files![0];
    campo.value = '';
    if (!arquivo) return;
    this.parar();
    this.avisar('Lendo a foto...');
    try {
      await this.biblioteca();
      const imagem = await createImageBitmap(arquivo, { imageOrientation: 'from-image' });
      const codigo = this.decodificar(this.desenhar(imagem, imagem.width, imagem.height));
      if (codigo) return this.buscar(codigo);
    } catch (e) {
      Erros.anotar('codigo/leitor.deFoto', e);
    }
    this.avisar('Não achei o código na foto. Tente mais perto, ou digite o número.');
  },

  /* "contém" e "pode conter" da base, em português, para o aviso de alergia */
  alergenos(produto: ProdutoDaBase) {
    const PT: Record<string, string> = {
      milk: 'leite',
      eggs: 'ovo',
      wheat: 'trigo',
      gluten: 'gluten',
      fish: 'peixe',
      crustaceans: 'camarao',
      molluscs: 'marisco',
      peanuts: 'amendoim',
      nuts: 'castanha',
      soybeans: 'soja',
      'sesame-seeds': 'gergelim',
    };
    const tags = [...(produto.allergens_tags || []), ...(produto.traces_tags || [])];
    const nomes = tags.map(t => PT[t.replace(/^\w\w:/, '')] || t.replace(/^\w\w:/, ''));
    return [...nomes, produto.ingredients_text_pt || ''].join(' ').slice(0, 4000);
  },

  /* só o que o diário precisa, com os números dentro de limites possíveis */
  ler(produto: ProdutoDaBase): ProdutoLido {
    const n = produto.nutriments || {};
    const numero = (v: string | number | null | undefined, max: number) =>
      v === '' || v == null || !((v as number) >= 0 && (v as number) <= max) ? null : +v;
    const kj = numero(n.energy_100g, 3800);
    const nome = [produto.product_name_pt || produto.product_name, produto.brands]
      .filter(Boolean)
      .join(', ');
    return {
      nome: String(nome).slice(0, 80),
      kcal: numero(n['energy-kcal_100g'], 900) ?? (kj == null ? null : Math.round(kj / 4.184)),
      prot: numero(n.proteins_100g, 100),
      porcao: numero(produto.serving_quantity, 2000) || 100,
      alergenos: this.alergenos(produto),
    };
  },

  /* produtos já encontrados ficam no aparelho: ler de novo não usa internet */
  GUARDADOS: 'leitor-produtos',
  MAXIMO: 200,

  guardados(): Record<string, ProdutoLido> {
    return Guardado.lerJson(this.GUARDADOS, {});
  },

  guardar(codigo: string, produto: ProdutoLido) {
    const todos = Object.entries(this.guardados()).filter(([c]) => c != codigo);
    todos.push([codigo, produto]);
    Guardado.gravarJson(this.GUARDADOS, Object.fromEntries(todos.slice(-this.MAXIMO)));
  },

  /* o produto, ou null se a base não o tem; só o cadastro completo é guardado */
  async procurar(codigo: string) {
    const salvo = this.guardados()[codigo];
    if (salvo) return salvo;
    const url = `${this.API}${codigo}?fields=${this.CAMPOS}`;
    const resposta = await fetch(url, { signal: AbortSignal.timeout?.(10000) });
    if (!resposta.ok && resposta.status != 404)
      throw new Error(resposta.status as unknown as string);
    const dados = await resposta.json();
    if (dados.status != 1) return null;
    const produto = this.ler(dados.product);
    if (produto.kcal != null && produto.prot != null) this.guardar(codigo, produto);
    return produto;
  },

  async buscar(texto: string) {
    const codigo = String(texto).replace(/\D/g, '');
    if (codigo.length < 8 || codigo.length > 14)
      return this.avisar('O código tem de 8 a 14 números.');
    this.parar();
    const vez = this.pedido;
    $('leNumero').value = codigo;
    $('leProduto').innerHTML = '';
    this.avisar('Procurando o produto...');
    let achado = null;
    try {
      achado = await this.procurar(codigo);
    } catch {
      if (vez != this.pedido) return;
      this.avisar('Sem resposta da base. Digite os valores do rótulo.');
      return this.mostrar({ nome: '', kcal: null, prot: null, porcao: 100 });
    }
    if (vez != this.pedido) return;
    if (!achado) this.avisar('Produto não cadastrado. Digite os valores do rótulo.');
    else if (achado.kcal == null || achado.prot == null) {
      this.avisar('Cadastro incompleto. Complete com o rótulo.');
    } else this.avisar('Produto encontrado. Confira com o rótulo.');
    this.mostrar(achado || { nome: '', kcal: null, prot: null, porcao: 100 });
  },

  campo(id: string, rotulo: string, valor: string | number | null, modo = 'decimal') {
    const v = valor == null ? '' : esc(String(valor));
    return `<label>${rotulo}<input id="${id}" inputmode="${modo}" value="${v}"></label>`;
  },

  mostrar(p: ProdutoLido) {
    const refeicoes = MENU.map(([n], i) => `<option value="${i}">${n}</option>`).join('');
    const pessoa = pf();
    const achados = window.Alergia?.texto(pessoa, p.nome, p.alergenos) ?? [];
    const semInfo =
      window.Alergia?.tem(pessoa) && !achados.length
        ? '<p class="tip small">Alergia: a base pode estar incompleta. Leia o rótulo.</p>'
        : '';
    $('leProduto').innerHTML =
      (window.Alergia?.aviso(pessoa, achados) || semInfo) +
      this.campo('leNome', 'Nome', p.nome, 'text') +
      /* com números escondidos, os valores são guardados sem aparecer */
      `<div${pf().nums == 'nao' ? ' hidden' : ''}>` +
      this.campo('leKcal', 'Calorias em 100 g (kcal)', p.kcal) +
      this.campo('leProt', 'Proteína em 100 g (g)', p.prot) +
      `</div>` +
      this.campo('leQtd', 'Quanto você comeu (g ou ml)', p.porcao) +
      `<label>Refeição<select id="leQual">${refeicoes}</select></label>` +
      `<button class="btn" id="leSalvar">Salvar refeição</button>`;
    $('leQual').value = guess();
    $('leSalvar').onclick = () => this.salvar();
  },

  salvar() {
    const valor = (id: string) => +($(id).value.trim().replace(',', '.') || NaN);
    const kcal = valor('leKcal'),
      prot = valor('leProt'),
      qtd = valor('leQtd'),
      nome = $('leNome').value.trim() || 'Produto embalado';
    if (!(kcal >= 0 && kcal <= 900 && prot >= 0 && prot <= 100 && qtd > 0 && qtd <= 3000)) {
      return this.avisar(
        pf().nums == 'nao'
          ? 'Faltam dados deste produto ou a quantidade. Se preferir, anote a refeição à mão.'
          : 'Confira as calorias, a proteína e a quantidade.',
      );
    }
    if (!ready()) return;
    const item = { n: `${nome} (${qtd} g)`, kcal, p: prot, q: qtd / 100 };
    addMeal(MENU[+$('leQual').value][0], [item]);
    $('leProduto').innerHTML = '';
    this.avisar('Refeição salva.');
  },
};
/* no claude.ai não há acesso à base de produtos: o botão não aparece */
if (window.claude) $('abreLeitor').hidden = true;
$('abreLeitor').onclick = () => Leitor.abrir();
