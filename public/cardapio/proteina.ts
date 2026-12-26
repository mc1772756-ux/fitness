/* Aviso de proteína: quando o objetivo pede mais do que 1/4 do prato costuma dar. */
const Proteina = (() => {
  const ANIMAL = ['frango', 'peixe', 'carne', 'moida', 'sardinha'];
  const DERIVADOS = ['ovo', 'queijo', 'iogurte', 'leite'];
  const LACTOSE = ['queijo', 'iogurte', 'leite'];

  /* [base fixa, o que aumenta até a meta]; cada par é [alimento, porções] */
  const REFEICOES: Record<string, number>[][] = [
    [{ arroz: 1, feijao: 1 }, { frango: 1.5 }],
    [{ arroz: 1, feijao: 1 }, { moida: 1.5 }],
    [
      { arroz: 1, feijao: 1 },
      { sardinha: 1.5, ovo: 2 },
    ],
    [{ arroz: 1, feijao: 1 }, { peixe: 1.5 }],
    [
      { arroz: 1, feijao: 1.5 },
      { ovo: 3, queijo: 2 },
    ],
    [
      { arroz: 1, lentilha: 1.5 },
      { ovo: 2, queijo: 2, iogurte: 1 },
    ],
    [
      { arroz: 1, feijao: 1.5 },
      { tofu: 2, lentilha: 1.5, amendoim: 1 },
    ],
  ];
  /* lanches para completar o dia, do mais simples ao mais reforçado */
  const LANCHES = [
    { iogurte: 1 },
    { ovo: 2 },
    { leite: 1, amendoim: 1 },
    { iogurte: 1, ovo: 2 },
    { frango: 1 },
    { tofu: 2, amendoim: 1 },
  ];

  function permitidos(p: Perfil) {
    const termos = p.evitar
      .toLowerCase()
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 2);
    const fora = vetados(termos);
    if (p.dieta.includes('v') || p.dieta.includes('e')) ANIMAL.forEach(k => fora.add(k));
    if (p.dieta.includes('e')) DERIVADOS.forEach(k => fora.add(k));
    if (p.dieta.includes('l')) LACTOSE.forEach(k => fora.add(k));
    if (p.care.d.gest) fora.add('queijo');
    /* o que a pessoa marcou como "não como" no Perfil */
    for (const [k, v] of Object.entries<number>(p.food || {})) if (v < 0) fora.add(k);
    return (k: string) => !fora.has(k);
  }

  /* quanta proteína tem uma porção caseira */
  const porPorcao = (k: string) => (FOOD[k][2] * FOOD[k][4]) / 100;
  const total = (itens: Porcao[]) => itens.reduce((soma, [k, n]) => soma + porPorcao(k) * n, 0);
  const custo = (itens: Porcao[]) => itens.reduce((soma, [k, n]) => soma + CP[k][0] * n, 0);

  /* "1 filé" vira "1,5 filé" ou "2 filés"; "2 fatias" é multiplicado */
  function medida(k: string, n: number) {
    const [, qtd, nome] = FOOD[k][3].match(/^(\d+|meia) (.+)$/)!;
    const vezes = n * (qtd === 'meia' ? 0.5 : +qtd);
    if (vezes === 0.5) return `meia ${nome}`;
    const plural = vezes >= 2 && !nome.startsWith('colher') && qtd === '1';
    const texto = plural ? nome.replace(/^(\S+)/, '$1s') : nome;
    return `${vezes.toLocaleString('pt-BR')} ${texto}`;
  }

  function item([k, n]: Porcao) {
    return `${FOOD[k][0].toLowerCase()} (${medida(k, n)})`;
  }

  /* aumenta de meia em meia porção (ovo inteiro) até chegar na meta */
  function montar(
    [base, extras]: Record<string, number>[],
    meta: number,
    pode: (k: string) => boolean,
  ) {
    const itens = Object.entries(base).filter(([k]) => pode(k));
    for (const [k, maximo] of Object.entries<number>(extras)) {
      if (!pode(k)) continue;
      const passo = ['ovo', 'iogurte', 'leite', 'amendoim'].includes(k) ? 1 : 0.5;
      let n = 0;
      while (n < maximo && total(itens) + porPorcao(k) * n < meta) n += passo;
      if (n) itens.push([k, n]);
    }
    return itens;
  }

  function refeicoes(meta: number, pode: (k: string) => boolean) {
    const vistas = new Set();
    const todas = REFEICOES.map(r => montar(r, meta, pode))
      .map(itens => ({ itens, prot: Math.round(total(itens)), custo: custo(itens) }))
      .filter(r => r.itens.length > 1 && r.prot > 0)
      .filter(r => {
        const chave = String(r.itens);
        return !vistas.has(chave) && vistas.add(chave);
      });
    /* as que chegam perto da meta, da mais barata para a mais cara */
    const chegam = todas.filter(r => r.prot >= meta * 0.9);
    if (chegam.length) return chegam.sort((a, b) => a.custo - b.custo).slice(0, 3);
    return todas.sort((a, b) => b.prot - a.prot).slice(0, 2);
  }

  const linha = (itens: Porcao[], prot: number) =>
    `<li>${itens.map(item).join(' + ')}: <b>${Math.round(prot)} g</b></li>`;

  function hoje(
    meta: number,
    comido: number,
    refeicao: number,
    pode: (k: string) => boolean,
    temPrato: boolean,
  ) {
    const falta = Math.round(meta - comido);
    if (!comido || falta < 5) return '';
    const inicio = `<p><b>Hoje faltam ${falta} g.</b> `;
    if (falta >= refeicao && temPrato)
      return inicio + 'Faça uma das refeições acima e um lanche.</p>';
    const lanches = LANCHES.map(l => Object.entries(l))
      .filter(itens => itens.every(([k]) => pode(k)))
      .filter(itens => total(itens) >= falta * 0.9)
      .slice(0, 2);
    if (!lanches.length)
      return inicio + (temPrato ? 'Uma das refeições acima completa.</p>' : '</p>');
    return (
      inicio +
      'Um lanche completa:</p>' +
      `<ul>${lanches.map(l => linha(l, total(l))).join('')}</ul>`
    );
  }

  function exemplos(opcoes: { itens: Porcao[]; prot: number }[]) {
    if (!opcoes.length)
      return (
        `<p>Com os alimentos que você evita, não consegui montar um exemplo de prato. ` +
        `Vale conversar com um nutricionista.</p>`
      );
    return `<p>Exemplos de prato:</p><ul>${opcoes.map(r => linha(r.itens, r.prot)).join('')}</ul>`;
  }

  function acima(p: Perfil) {
    const peso = +p.peso;
    const altura = +p.altura / 100;
    if (!peso || !altura || p.doe.length || +p.idade >= 60) return '';
    const ref = Math.min(peso, 25 * altura ** 2);
    return (
      `<p class="dim small">Quem treina força pode chegar a 2,0 g/kg, cerca de ` +
      `${Math.round((ref * 2) / 5) * 5} g por dia.</p>`
    );
  }

  function render(meta: { p?: number }, comido: number) {
    const caixa = $('protPrato');
    if (!caixa) return;
    const p = pf();
    const mostrar =
      meta.p && p.nums != 'nao' && !p.care.d.renal && ['emagrecer', 'musculo'].includes(p.obj);
    caixa.hidden = !mostrar;
    if (!mostrar) return;
    const refeicao = Math.round((meta.p! * 0.3) / 5) * 5;
    const pode = permitidos(p);
    const opcoes = refeicoes(refeicao, pode);
    const curtas = opcoes.some(r => r.prot < refeicao * 0.9);
    caixa.innerHTML =
      `<h3>Proteína: 1/4 do prato pode não bastar</h3>` +
      `<p>Sua meta é ${R(meta.p!)} g por dia, perto de ${refeicao} g no almoço e no ` +
      `jantar.</p>` +
      exemplos(opcoes) +
      (curtas ? `<p class="dim small">Para fechar o dia, inclua um lanche com proteína.</p>` : '') +
      hoje(meta.p!, comido, refeicao, pode, opcoes.length > 0) +
      acima(p);
  }

  return { render, permitidos };
})();
window.Proteina = Proteina;
