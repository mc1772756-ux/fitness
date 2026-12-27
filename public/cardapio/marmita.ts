/* Marmita: um prato de almoço ou jantar cozido de uma vez para alguns dias. Ele se repete no
   cardápio com a mesma porção, entra na compra e o cartão diz o que congelar.
   Prazos: USDA FSIS (3 a 4 dias na geladeira); o que não congela bem: Oregon State University.
   As fontes aparecem no Perfil (app/referencias.ts). */
const Marmita = {
  CHAVE: 'passo-prato-marmita',
  OPCOES: [2, 3, 4, 5],
  /* dias contados do preparo que ficam na geladeira; o resto vai para o congelador */
  GELADEIRA: 3,
  /* refeição que está escolhendo os dias */
  pedindo: null as number | null,
  /* acabou de criar: o resumo abre sozinho */
  aberta: null as number | null,

  ler() {
    return Guardado.lerJson<Record<string, MarmitaGuardada>>(this.CHAVE, {});
  },

  /* só almoço e jantar, com as gramas de cada ingrediente */
  cabe(x: Prato, i: number) {
    return i % 2 === 1 && !!x[5];
  },

  /* a marmita guardada para a refeição i, se o dia está dentro dela */
  vale(i: number, dia: string) {
    const m = this.ler()[i];
    return m && dia >= m.de && dia <= Compra.mais(m.de, m.dias - 1) ? m : null;
  },

  /* o prato da marmita nesse dia; uma regra de saúde nova ou "não gostei" tira a marmita */
  prato(i: number, dia: string): PratoPontuado | null {
    const m = this.vale(i, dia);
    if (!m) return null;
    const o = Compra.livre(() => opts(i, [])).find(o => o.x[0] === m.n);
    if (!o) return null;
    const pares = m.troca || [];
    /* o pote guarda o "Faltou algo" do preparo, se ele ainda serve para a pessoa */
    const pode = pares.length ? window.Troca!.permitidos(i) : null;
    if (!pares.every(([, para]) => pode!.has(para))) return null;
    const x = pares.reduce((x, [de, para]) => window.Troca!.mudar(x, de, para), o.x);
    return { ...o, x, f: x[4].split(' '), rep: 0, marmita: m.f };
  },

  /* muda a marmita sem trocar os outros pratos de hoje e refaz a lista de compras */
  mudar(i: number, nova: MarmitaGuardada | null) {
    const antes = Prato.atuais();
    const todas = this.ler();
    if (nova) todas[i] = nova;
    else delete todas[i];
    Guardado.gravarJson(this.CHAVE, todas);
    if (Compra.ler()) Compra.refazer();
    Prato.manter(antes, i);
  },

  criar(i: number, nome: string, dias: number, f: number) {
    this.pedindo = null;
    this.aberta = i;
    const t = window.Troca?.ler()[i];
    this.mudar(i, { n: nome, de: today(), dias, f, troca: t?.n === nome ? t.pares : undefined });
  },

  /* o que fica de fora do pote ou muda no congelador */
  cuidados(x: Prato) {
    const tem = x[4].split(' ');
    const fora = [
      tem.includes('salada') && 'a salada',
      tem.includes('tomate') && !/sopa/i.test(x[0]) && 'o tomate cru',
    ].filter(Boolean);
    const muda = [
      (tem.includes('ovof') || /ovos? (cozido|frito)/i.test(x[0])) && 'o ovo fica borrachudo',
      tem.includes('batata') && 'a batata fica farinhenta',
    ].filter(Boolean);
    return { fora, muda };
  },

  /* "hoje, amanhã e ter." */
  nomes(de: string, dos: number[]) {
    const nome = (n: number) => {
      const d = Compra.mais(de, n);
      if (d === today()) return 'hoje';
      if (d === Compra.mais(today(), 1)) return 'amanhã';
      return DN[D8(d).getDay()].toLowerCase();
    };
    const L = dos.map(nome);
    return L.length > 1 ? `${L.slice(0, -1).join(', ')} e ${L.at(-1)}` : L[0];
  },

  /* escolha dos dias, dentro do cartão do prato */
  pergunta(i: number) {
    if (this.pedindo !== i) return '';
    return (
      `<div class="tip small" role="group" aria-label="Dias de marmita">` +
      `<p>Cozinhar de uma vez para quantos dias, contando hoje?</p><div class="row">` +
      this.OPCOES.map(
        n => `<button class="ghost" data-dias="${n}" data-i="${i}">${n}</button>`,
      ).join('') +
      `<button class="link" data-marmita="${i}">Cancelar</button></div></div>`
    );
  },

  resumo(i: number, x: Prato) {
    const m = this.vale(i, today())!;
    const todos = [...Array(m.dias).keys()];
    const frio = todos.filter(n => n < this.GELADEIRA),
      gelo = todos.filter(n => n >= this.GELADEIRA);
    const { fora, muda } = this.cuidados(x);
    const itens = Object.entries<number>(x[5])
      .map(([k, g]) => `<li>${esc(CompraTela.nome(k))}: ${medida(k, g * m.f * m.dias)}</li>`)
      .join('');
    const hoje = Math.round((Date.parse(today()) - Date.parse(m.de)) / 864e5) + 1;
    return (
      `<details class="small marmita"${this.aberta === i ? ' open' : ''}>` +
      `<summary><b>Marmita: dia ${hoje} de ${m.dias}</b></summary>` +
      `<p>Para ${m.dias} potes iguais:</p><ul>${itens}</ul>` +
      `<p><b>Geladeira:</b> ${this.nomes(m.de, frio)}.` +
      (gelo.length
        ? ` <b>Congele no dia do preparo:</b> ${this.nomes(m.de, gelo)}; passe para a geladeira na véspera.`
        : '') +
      `</p>` +
      (fora.length ? `<p>Deixe fora do pote e junte no dia: ${fora.join(' e ')}.</p>` : '') +
      (gelo.length && muda.length ? `<p>No congelador, ${muda.join(' e ')}.</p>` : '') +
      `<p>Guarde em até 2 horas depois de cozinhar. Esquente até ficar bem quente por ` +
      `dentro.</p><button class="link" data-desfaz="${i}">Cancelar marmita</button></details>`
    );
  },
};
window.Marmita = Marmita;
