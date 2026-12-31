/* Textos da compra da semana: datas, o que mudou e a próxima lista. */
const CompraTela = {
  data(d: string) {
    return d.slice(8).replace(/^0/, '') + '/' + d.slice(5, 7).replace(/^0/, '');
  },

  nome(k: string) {
    return k === 'ovo' ? 'Ovos' : FOOD[k][0];
  },

  /* pratos que o perfil de hoje aceita, sem olhar a compra */
  permitidos(): Prato[] {
    return Compra.livre(() => MENU.flatMap((_, i) => opts(i, []).map(o => o.x)));
  },

  /* ingredientes da compra que nenhum prato permitido usa mais */
  sairam(r: CompraGuardada, pratos: Prato[] = CompraTela.permitidos()): string[] {
    const podem = new Set(pratos.flatMap(x => Object.keys(Compra.usa(x))));
    return Object.keys(r.itens).filter(k => FOOD[k] && !podem.has(k));
  },

  /* A lista na tela e no "Copiar": a compra guardada, sem o que uma restrição nova proibiu. */
  lista(r: CompraGuardada) {
    const pratos = this.permitidos(),
      sairam = this.sairam(r, pratos);
    const itens = Object.entries(Compra.comprar(r)).filter(([k]) => !sairam.includes(k));
    const usado = (nome: string) =>
      FORA.some(([re, n]) => n === nome && pratos.some(x => re.test(x[0])));
    return listar(Object.fromEntries(itens), r.fora.filter(usado), r.de);
  },

  avisos(s: SemanaCardapio & { r: CompraGuardada | null }) {
    const nomes = (ks: string[]) => esc(ks.map(this.nome).join(', '));
    const fora = this.sairam(s.r!);
    const falta = [...new Set(s.dias.flat().flatMap(o => o?.falta || []))];
    const acabou = Object.keys(s.r!.acabou || {});
    return (
      (acabou.length
        ? `<p class="tip small">Acabou: ${nomes(acabou)}. ` +
          acabou
            .map(k => `<button class="link" data-voltou="${k}">Já comprei ${this.nome(k)}</button>`)
            .join(' ') +
          `</p>`
        : '') +
      (fora.length ? `<p class="tip small">Saiu do cardápio e da lista: ${nomes(fora)}.</p>` : '') +
      (falta.length ? `<p class="tip small">Falta comprar: ${nomes(falta)}.</p>` : '')
    );
  },

  mudancas(m: MudancasCompra, r: CompraGuardada) {
    const sairam = this.sairam(r);
    const peso = (k: string, g: number) => medida(k, g).replace(/ \(cru.*\)$/, '');
    const item = ([k, g, antes]: LinhaCompra) =>
      this.nome(k) + (g ? ` ${peso(k, g)}` : '') + (antes ? ` (eram ${peso(k, antes)})` : '');
    const linha = (titulo: string, todos: LinhaCompra[]) => {
      const L = todos.filter(([k]) => !sairam.includes(k));
      return L.length ? `<li><b>${titulo}:</b> ${esc(L.map(item).join(', '))}</li>` : '';
    };
    const linhas =
      linha('Novos', m.novos) +
      linha('Compre mais', m.mais) +
      linha('Compre menos', m.menos) +
      linha('Não precisa', m.nao);
    return linhas ? `<ul>${linhas}</ul><p>O resto fica igual.</p>` : '<p>Pode repetir a lista.</p>';
  },

  /* nos dois últimos dias, a próxima compra; na semana nova, o que mudou nela */
  bloco(r: CompraGuardada | null): string {
    if (r?.prox && window.Tematicas?.ativa()) return Tematicas.sem(() => this.bloco(r));
    if (r?.prox) {
      const { de, ate, mudou, custo } = r.prox;
      const lista = this.lista(r.prox);
      return (
        `<details open><summary><b>Próxima compra, de ${this.data(de)} a ${this.data(ate)}` +
        `</b></summary>${this.mudancas(mudou!, r.prox)}` +
        (window.PassoTela?.linhaCompra(mudou!) || '') +
        `<p class="dim small">Custo estimado: R$ ${R(custo)}.</p>` +
        `<details><summary>Lista completa</summary><ul>` +
        lista.map(([n, t]) => `<li>${esc(n)}: ${t}</li>`).join('') +
        `</ul></details><button class="ghost" data-prox>Copiar próxima lista</button></details>`
      );
    }
    if (!r?.mudou) return '';
    return `<details><summary>O que mudou nesta compra</summary>${this.mudancas(r.mudou, r)}</details>`;
  },
};
window.CompraTela = CompraTela;
