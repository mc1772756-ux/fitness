/* "Trocar": os pratos que cabem na meta da refeição, ou quanto cabe de outra comida.
   A escolha vale para hoje. Tudo passa por opts() e pela trava de alergia. */
const TrocarPrato = {
  CHAVE: 'passo-prato-escolha',
  i: 0,
  /* quantos pratos a lista mostra */
  n: 4,
  achados: [] as AlimentoTaco[],
  item: null as ItemRefeicao | null,

  ler(): Record<string, string> {
    const t = Guardado.lerJson<{ dia: string; r: Record<string, string> } | null>(this.CHAVE, null);
    return t?.dia === today() ? t.r : {};
  },

  gravar(r: Record<string, string>) {
    Guardado.gravarJson(this.CHAVE, { dia: today(), r });
  },

  /* o prato escolhido hoje para a refeição i, se ainda vale para a pessoa */
  escolhido(i: number): PratoPontuado | null {
    if (window.Compra?.alvo) return null;
    const nome = this.ler()[i];
    const o = nome ? window.Prato?.opcao(i, nome) : null;
    return o ? { ...o, rep: 0, falta: [] } : null;
  },

  /* os pratos da refeição i, na porção que chega mais perto da meta */
  opcoes(i: number): OpcaoPerto[] {
    const meta = Metas.dia()[i] || { kcal: 0, p: 0 },
      hoje = MENU.map((_, j) => pickOf(j)[2] || null),
      atual = hoje[i]?.x[0],
      todos = window.Compra ? Compra.livre(() => opts(i, hoje)) : opts(i, hoje);
    /* o que foi comprado, já separadas as outras refeições de hoje */
    const resta = window.Compra?.ativa() ? Compra.estoque() : null;
    if (resta)
      hoje.forEach((o, j) => {
        if (o && j !== i && !o.fixa)
          for (const [k, g] of Object.entries(Compra.usa(o.x))) resta[k] = (resta[k] || 0) - g;
      });
    const lista = todos
      .filter(o => o.x[0] !== atual)
      .map(o => {
        const f = Metas.parada() ? 1 : Metas.porcao(o.x, meta),
          kcal = o.x[1] * f,
          p = o.x[2] * f,
          semProteina = !!meta.p && p < meta.p * 0.85,
          semEnergia = kcal < meta.kcal * 0.85;
        const cabe =
          !semProteina &&
          Math.abs(kcal - meta.kcal) <= meta.kcal * 0.15 &&
          (!meta.p || p <= meta.p * teto() * 1.25);
        const longe =
          Math.abs(kcal - meta.kcal) / (meta.kcal || 1) +
          (meta.p ? Math.abs(p - meta.p) / meta.p / 2 : 0);
        const falta = resta ? Compra.falta(o.x, resta) : [];
        return { o, f, kcal, p, cabe, longe, falta, semProteina, semEnergia };
      });
    lista.sort((a, b) => +!!a.falta.length - +!!b.falta.length || a.longe - b.longe);
    const perto = lista.filter(x => x.cabe);
    return this.variadas(perto.length ? perto : lista);
  },

  /* uma proteína de cada vez, sem perder a ordem */
  variadas(lista: OpcaoPerto[]) {
    const filas = new Map<string, OpcaoPerto[]>();
    for (const x of lista) {
      const chave = `${!!x.falta.length} ${Variar.proteina(x.o.f) || Variar.nome(x.o.f[0])}`;
      filas.set(chave, [...(filas.get(chave) || []), x]);
    }
    const saida: OpcaoPerto[] = [];
    for (const comprado of ['false', 'true']) {
      const grupo = [...filas].filter(([k]) => k.startsWith(comprado)).map(([, f]) => f);
      for (let n = 0; grupo.some(f => f[n]); n++)
        for (const fila of grupo) if (fila[n]) saida.push(fila[n]);
    }
    return saida;
  },

  /* o que junta ao prato que ficou curto: só o que a pessoa pode comer */
  complemento(curtoEmProteina: boolean) {
    const pode = Proteina.permitidos(pf());
    const itens: [string, string][] = curtoEmProteina
      ? [
          ['ovo', 'um ovo cozido'],
          ['leite', 'um copo de leite'],
          ['feijao', 'mais feijão'],
        ]
      : [
          ['banana', 'uma banana'],
          ['maca', 'uma maçã'],
          ['leite', 'um copo de leite'],
        ];
    return itens.find(([k]) => pode(k))?.[1] || '';
  },

  abrir(i: number) {
    if (!ready()) return;
    this.i = i;
    this.n = 4;
    this.caixa().showModal();
    this.lista();
  },

  caixa(): HTMLDialogElement {
    let d = document.querySelector<HTMLDialogElement>('#trocarPrato');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'trocarPrato';
    d.setAttribute('aria-label', 'Trocar o prato');
    d.addEventListener('click', e => this.clique(e));
    d.addEventListener('input', () => this.buscar());
    document.body.append(d);
    return d;
  },

  refeicao() {
    return MENU[this.i][0].toLowerCase();
  },

  topo(miolo: string) {
    return (
      `<div class="alto"><button type="button" class="volta" data-volta-lista>` +
      `‹ Trocar o ${this.refeicao()}</button>${miolo}</div>`
    );
  },

  lista() {
    const meta = Metas.mostra() ? Metas.dia()[this.i] : null;
    const numeros = meta
      ? `<p class="rot">Seu ${this.refeicao()} pede cerca de</p>` +
        `<p class="num">${R(Math.round(meta.kcal / 10) * 10)}<small>kcal</small></p>` +
        (meta.p ? `<p class="rot">e ${R(Math.round(meta.p / 5) * 5)} g de proteína</p>` : '')
      : `<p class="num texto">Trocas que combinam</p>`;
    this.caixa().innerHTML =
      this.topo(numeros) +
      `<div class="corpo"><input type="search" autocomplete="off" ` +
      `aria-label="Quero comer outra coisa" placeholder="Quero comer outra coisa…">` +
      `<div class="pratos">${this.linhas(!!meta)}</div></div>`;
  },

  linhas(numeros: boolean) {
    const todas = this.opcoes(this.i);
    if (!todas.length) return '<p>Não há outro prato que atenda às suas restrições.</p>';
    const linhas = todas.slice(0, this.n).map(x => {
      const porcao = x.f != 1 ? `, porção ${vezes(x.f)}×` : '';
      const junto =
        numeros && !x.cabe && (x.semProteina || x.semEnergia)
          ? this.complemento(x.semProteina)
          : '';
      return (
        `<div class="linha"><b>${esc(x.o.x[0])}</b><span>` +
        (numeros
          ? `${R(x.kcal)} kcal, ${R(x.p)} g${porcao}`
          : x.f > 1
            ? 'Porção maior'
            : 'Porção normal') +
        (junto ? `. Junte ${junto}.` : '') +
        (x.falta.length ? `. Falta comprar: ${x.falta.map(CompraTela.nome).join(', ')}` : '') +
        `</span><button type="button" class="ghost" data-usar="${esc(x.o.x[0])}">Usar</button></div>`
      );
    });
    const mais =
      todas.length > this.n
        ? '<button type="button" class="link" data-mais-pratos>Ver mais pratos</button>'
        : '';
    return linhas.join('') + mais;
  },

  clique(e: Event) {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.usar !== undefined) return this.usar(d.usar);
    if (d.alimento !== undefined) return this.outra(this.achados[+d.alimento]);
    if (d.comer !== undefined) return this.comer();
    if (d.maisPratos !== undefined) {
      this.n += 4;
      this.caixa().querySelector('.pratos')!.innerHTML = this.linhas(Metas.mostra());
      return;
    }
    if (d.voltaLista === undefined) return;
    if (this.item) {
      this.item = null;
      return this.lista();
    }
    this.caixa().close();
  },

  usar(nome: string) {
    const i = this.i,
      antes = this.ler();
    window.Prato?.soltar(i);
    const trocas = window.Troca?.ler();
    if (trocas?.[i]) {
      delete trocas[i];
      Troca.gravar(trocas);
    }
    this.gravar({ ...antes, [i]: nome });
    this.fechar();
    toast('Prato trocado.', 'Desfazer', () => {
      this.gravar(antes);
      this.repintar();
    });
  },

  fechar() {
    this.item = null;
    this.caixa().close();
    this.repintar();
  },

  /* o cardápio, a semana e o cartão da próxima refeição */
  repintar() {
    redesenharSemana();
    render();
  },

  buscar() {
    const texto = this.caixa().querySelector('input')!.value.trim(),
      pratos = this.caixa().querySelector('.pratos')!;
    if (texto.length < 2) {
      pratos.innerHTML = this.linhas(Metas.mostra());
      return;
    }
    this.achados = Tabela.buscar(texto, 8);
    pratos.innerHTML = this.achados.length
      ? this.achados
          .map(
            (a, n) =>
              `<button type="button" class="achado" data-alimento="${n}">${esc(a[0])}</button>`,
          )
          .join('')
      : '<p>Não achei na tabela do app.</p>';
  },

  /* quantas medidas do alimento chegam perto da meta */
  cabem([nome, kcal, , medidas]: AlimentoTaco, meta: number) {
    const [medida, gramas] = medidas.find(m => /fatia|unidade|peda/.test(m[0])) ||
      medidas[0] || ['gramas', 100];
    if (medida == 'gramas') {
      const g = Math.max(10, Math.round(meta / (kcal || 1)) * 10);
      return { nome, medida, n: Math.min(500, g) };
    }
    const uma = (kcal * gramas) / 100;
    return {
      nome,
      medida,
      n: Math.max(0.5, Math.min(12, Math.round((meta / (uma || 1)) * 2) / 2)),
    };
  },

  plural(medida: string, n: number) {
    if (n < 2) return medida;
    return medida.replace(/^\S+/, p =>
      /ão$/.test(p) ? p.slice(0, -2) + 'ões' : /[rz]$/.test(p) ? p + 'es' : p.replace(/s?$/, 's'),
    );
  },

  outra(alimento: AlimentoTaco) {
    const p = pf(),
      meta = Metas.dia()[this.i],
      numeros = !!meta && Metas.mostra(),
      { nome, medida, n } = this.cabem(alimento, meta?.kcal || 0),
      /* sem números, anota uma medida: nada de dizer quanto comer */
      item = Tabela.item(alimento, medida, numeros ? n : medida == 'gramas' ? 100 : 1),
      alergia = window.Alergia?.itens(p, [item]) || [],
      kcal = item.kcal * item.q!,
      prot = item.p * item.q!,
      curto = nome.split(/[,(]/)[0].trim();
    this.item = item;
    /* a mesma meta arredondada do alto da tela */
    const alvo = meta && {
      kcal: Math.round(meta.kcal / 10) * 10,
      p: Math.round(meta.p / 5) * 5,
    };
    const barra = (rotulo: string, tem: number, de: number, u: string) =>
      `<p class="med"><b>${rotulo}</b><span>${R(tem)} de ${R(de)} ${u}</span></p>` +
      `<div class="bar"><i style="width:${clamp((tem / de) * 100, 0, 100)}%"></i></div>`;
    let miolo = `<p class="rot">${esc(curto)}</p>`;
    if (numeros && !alergia.length) {
      const unidade = medida == 'gramas' ? 'g' : this.plural(medida, n);
      miolo =
        `<p class="rot">${esc(curto)}: cabem</p>` +
        `<p class="num">${vezes(n)}<small>${esc(unidade)}</small></p>`;
    }
    let corpo = '';
    if (alergia.length)
      corpo =
        `<p class="tip" role="alert">Tem ${esc(alergia.join(', ').toLowerCase())}, ` +
        `da sua alergia. Não coma.</p>`;
    else if (numeros) {
      corpo = barra('Calorias', kcal, alvo!.kcal, 'kcal');
      if (alvo!.p) {
        corpo += barra('Proteína', prot, alvo!.p, 'g');
        const falta = Math.round(alvo!.p - prot),
          junto = prot < meta.p * 0.85 ? this.complemento(true) : '';
        if (junto) corpo += `<p>Faltam ${falta} g de proteína. Junte ${junto}.</p>`;
      }
      if (kcal > meta.kcal * 1.15) corpo += '<p>Passa do que a refeição pede.</p>';
    }
    if (!alergia.length)
      corpo +=
        (numeros ? '' : `<p>Anota ${medida == 'gramas' ? '100 g' : `1 ${esc(medida)}`}.</p>`) +
        '<button type="button" class="btn" data-comer>Vou comer isso</button>' +
        '<p class="dim small">Porção e valores estimados, pela tabela do app.</p>';
    this.caixa().innerHTML = this.topo(miolo) + `<div class="corpo">${corpo}</div>`;
  },

  comer() {
    const item = this.item;
    if (!item || !ready()) return;
    this.item = null;
    this.caixa().close();
    addMeal(MENU[this.i][0], [item]);
  },
};
window.TrocarPrato = TrocarPrato;
