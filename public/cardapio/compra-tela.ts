/* Textos da compra da semana: datas, o que mudou e a próxima lista. */
const CompraTela = {
  data(d: string) {
    return d.slice(8).replace(/^0/, '') + '/' + d.slice(5, 7).replace(/^0/, '');
  },

  nome(k: string) {
    return k === 'ovo' ? 'Ovos' : FOOD[k][0];
  },

  /* ingredientes da compra que nenhum prato permitido usa mais */
  sairam(r: CompraGuardada) {
    const podem = new Set(['azeite']);
    Compra.livre(() =>
      MENU.forEach((_, i) =>
        opts(i, []).forEach(o => Object.keys(Compra.usa(o.x)).forEach(k => podem.add(k))),
      ),
    );
    return Object.keys(r.itens).filter(k => FOOD[k] && !podem.has(k));
  },

  avisos(s: SemanaCardapio & { r: CompraGuardada | null }) {
    const nomes = (ks: string[]) => esc(ks.map(this.nome).join(', '));
    const fora = this.sairam(s.r!);
    const falta = [...new Set(s.dias.flat().flatMap(o => o?.falta || []))];
    return (
      (fora.length ? `<p class="tip small">Saiu do seu cardápio: ${nomes(fora)}.</p>` : '') +
      (falta.length ? `<p class="tip small">Falta comprar: ${nomes(falta)}.</p>` : '')
    );
  },

  mudancas(m: MudancasCompra) {
    const peso = (k: string, g: number) => medida(k, g).replace(/ \(cru.*\)$/, '');
    const item = ([k, g, antes]: LinhaCompra) =>
      this.nome(k) + (g ? ` ${peso(k, g)}` : '') + (antes ? ` (eram ${peso(k, antes)})` : '');
    const linha = (titulo: string, L: LinhaCompra[]) =>
      L.length ? `<li><b>${titulo}:</b> ${esc(L.map(item).join(', '))}</li>` : '';
    const linhas =
      linha('Novos', m.novos) +
      linha('Compre mais', m.mais) +
      linha('Compre menos', m.menos) +
      linha('Não precisa', m.nao);
    return linhas ? `<ul>${linhas}</ul><p>O resto fica igual.</p>` : '<p>Pode repetir a lista.</p>';
  },

  /* nos dois últimos dias, a próxima compra; na semana nova, o que mudou nela */
  bloco(r: CompraGuardada | null) {
    if (r?.prox) {
      const { de, ate, mudou, custo } = r.prox;
      const lista = listar(Compra.comprar(r.prox), r.prox.fora);
      return (
        `<details open><summary><b>Próxima compra, de ${this.data(de)} a ${this.data(ate)}` +
        `</b></summary>${this.mudancas(mudou!)}` +
        `<p class="dim small">Custo estimado: R$ ${R(custo)}.</p>` +
        `<details><summary>Lista completa</summary><ul>` +
        lista.map(([n, t]) => `<li>${esc(n)}: ${t}</li>`).join('') +
        `</ul></details><button class="ghost" data-prox>Copiar próxima lista</button></details>`
      );
    }
    if (!r?.mudou) return '';
    return `<details><summary>O que mudou nesta compra</summary>${this.mudancas(r.mudou)}</details>`;
  },
};
window.CompraTela = CompraTela;
