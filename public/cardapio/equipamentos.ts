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
    /* vitamina e polpa não se batem à mão */
    ['liquid', /liquidificador|^\s*bata (?!os? ovos?\b|a ricota|a massa)/i],
    ['forno', /\bforno\b|\basse\b|gratine/i],
    [
      'fogao',
      new RegExp(
        '\\b(cozinhe|doure|refogue|grelhe|frite|toste|ferva|aqueça|salteie|sele|escalde)\\b|' +
          'frigideira|panela|pressão|vapor|água fervente|café|\\bchapa\\b|\\bfogo\\b|' +
          'mexa (os ovos|no azeite)|(frango|carne|músculo|lombo)[^.]*já (cozid|assad|desfiad)',
        'i',
      ),
    ],
  ] as [string, RegExp][],
  /* vão à mesa cozidos: pedem fogão mesmo que o preparo só mande servir */
  GRAOS: 'arroz integral macarrao feijao preto fradinho lentilha'.split(' '),

  ler(): string[] {
    const lista = Guardado.lerJson<string[]>(this.CHAVE, []);
    return Array.isArray(lista) ? lista.filter(k => this.NOMES[k]) : [];
  },

  /* aparelhos que o prato pede */
  /* o preparo de um prato não muda: cada um é lido uma vez */
  lidos: new Map<string, string[]>(),

  pede(x: Prato): string[] {
    const chave = `${x[0]}|${x[4]}|${x[6] || ''}`;
    let pede = this.lidos.get(chave);
    if (!pede) this.lidos.set(chave, (pede = this.lerPreparo(x)));
    return pede;
  },

  lerPreparo(x: Prato): string[] {
    const preparo = x[6];
    if (!preparo) return this.pedeSemPreparo(x);
    const achados: string[] = [];
    for (const frase of preparo.split('.')) {
      const regra = this.FRASES.find(([, re]) => re.test(frase));
      if (regra) achados.push(regra[0]);
    }
    if (x[4].split(' ').some(k => this.GRAOS.includes(k))) achados.push('fogao');
    return [...new Set(achados)];
  },

  /* prato simples, só com o nome: cru não pede nada */
  pedeSemPreparo(x: Prato): string[] {
    const nome = x[0].toLowerCase();
    if (/assad/.test(nome)) return ['forno', 'fogao'];
    const crus = window.Tematicas?.CRUS || [];
    const cru =
      x[4].split(' ').every(k => crus.includes(k)) &&
      !/cozid|cozinh|mexid|frit|grelh|refog|panela|omelete|sopa|quente|café/.test(nome);
    return cru ? [] : ['fogao'];
  },

  falta(x: Prato): string[] {
    const tem = this.ler();
    return tem.length ? this.pede(x).filter(k => !tem.includes(k)) : [];
  },

  /* sem o aparelho, o prato não aparece; os que não pedem nenhum sempre passam */
  filtrar(lista: PratoPontuado[]) {
    return lista.filter(o => !this.falta(o.x).length);
  },

  /* quem marcou air fryer ou micro-ondas quer usar: esses pratos sobem na fila */
  pontos(x: Prato) {
    const tem = this.ler();
    return this.pede(x).some(k => (k === 'airfryer' || k === 'micro') && tem.includes(k)) ? 3 : 0;
  },

  /* linha no cartão do prato */
  selo(x: Prato) {
    if (!this.pontos(x) || this.falta(x).length) return '';
    const air = this.pede(x).includes('airfryer') && this.ler().includes('airfryer');
    return `<p class="small dim">Feito para ${air ? 'a sua air fryer' : 'o seu micro-ondas'}.</p>`;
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
