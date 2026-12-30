/* "Minha cozinha": a pessoa marca o que usa e o cardápio só sugere o que dá para fazer.
   Sem nada marcado, nada muda. O aparelho que cada prato pede sai do texto do preparo. */
const Equipamentos = {
  CHAVE: 'passo-prato-equipamentos',
  NOMES: {
    fogao: 'Fogão',
    forno: 'Forno',
    airfryer: 'Air fryer',
    micro: 'Micro-ondas',
    liquid: 'Liquidificador',
  } as Record<string, string>,
  /* a primeira regra que combina com a frase vale por ela */
  FRASES: [
    ['airfryer', /air fryer/i],
    ['micro', /micro-ondas/i],
    ['liquid', /liquidificador/i],
    ['forno', /\bforno\b|\basse\b|gratine/i],
    [
      'fogao',
      /\b(cozinhe|doure|refogue|grelhe|frite|toste|ferva|aqueça|salteie|sele|escalde)\b|/.source +
        /frigideira|panela|pressão|vapor|água fervente|\bchapa\b|mexa (os ovos|no azeite)/.source,
    ],
  ] as [string, RegExp | string][],

  ler(): string[] {
    const lista = Guardado.lerJson<string[]>(this.CHAVE, []);
    return Array.isArray(lista) ? lista.filter(k => this.NOMES[k]) : [];
  },

  /* aparelhos que o prato pede */
  pede(x: Prato): string[] {
    const preparo = x[6];
    if (!preparo) return this.pedeSemPreparo(x);
    const achados = preparo.split('.').flatMap(frase => {
      const regra = this.FRASES.find(([, re]) => new RegExp(re, 'i').test(frase));
      return regra ? [regra[0]] : [];
    });
    return [...new Set(achados)];
  },

  /* prato simples, só com o nome: cru não pede nada */
  pedeSemPreparo(x: Prato): string[] {
    const nome = x[0].toLowerCase();
    if (/assad/.test(nome)) return ['forno', 'fogao'];
    const crus = window.Tematicas?.CRUS || [];
    const cru =
      x[4].split(' ').every(k => crus.includes(k)) &&
      !/cozid|cozinh|mexid|frit|grelh|refog|panela|omelete|sopa|quente/.test(nome);
    return cru ? [] : ['fogao'];
  },

  falta(x: Prato): string[] {
    const tem = this.ler();
    return tem.length ? this.pede(x).filter(k => !tem.includes(k)) : [];
  },

  /* só o que dá para fazer; se não sobrar nada na refeição, vale a lista inteira */
  filtrar(lista: PratoPontuado[]) {
    const dentro = lista.filter(o => !this.falta(o.x).length);
    return dentro.length ? dentro : lista;
  },

  /* quem marcou air fryer ou micro-ondas quer usar: esses pratos sobem na fila */
  pontos(x: Prato) {
    const tem = this.ler();
    return this.pede(x).some(k => (k === 'airfryer' || k === 'micro') && tem.includes(k)) ? 3 : 0;
  },

  /* linha no cartão do prato */
  selo(x: Prato) {
    const falta = this.falta(x);
    if (falta.length)
      return `<p class="tip small">Pede ${falta.map(k => this.NOMES[k].toLowerCase()).join(' e ')}.</p>`;
    const usa = this.pontos(x) ? this.pede(x).find(k => k === 'airfryer' || k === 'micro') : '';
    if (!usa) return '';
    return `<p class="small dim">Feito para a sua ${usa === 'airfryer' ? 'air fryer' : 'cozinha'}.</p>`;
  },

  render() {
    $('equip').onclick = e => this.clique(e);
    const tem = this.ler();
    $('equipAtual').textContent = tem.length
      ? tem.map(k => this.NOMES[k]).join(', ')
      : 'diga o que você usa';
    $('equipItens').innerHTML = Object.entries(this.NOMES)
      .map(
        ([k, nome]) =>
          `<button type="button" class="fchip" data-equip="${k}" data-v="${tem.includes(k) ? 1 : 0}" ` +
          `aria-pressed="${tem.includes(k)}">${nome}</button>`,
      )
      .join('');
  },

  clique(e: MouseEvent) {
    const k = e.target!.closest('button')?.dataset.equip;
    if (!k) return;
    const tem = this.ler();
    Guardado.gravarJson(this.CHAVE, tem.includes(k) ? tem.filter(x => x !== k) : [...tem, k]);
    /* muda o que se pode cozinhar: a compra da semana recomeça hoje */
    if (Compra.ler()) Compra.refazer();
    menuPick = [0, 0, 0, 0];
    renderDiet();
    $('equipItens').querySelector<HTMLElement>(`[data-equip="${k}"]`)?.focus();
  },
};
window.Equipamentos = Equipamentos;
