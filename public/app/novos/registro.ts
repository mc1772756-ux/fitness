/* Exercícios extras: registro, restrições e variações. */
/* INFO guarda o que o filtro de aparelhos e de limitações precisa. */
/* eq usa os mesmos nomes da escolha de aparelhos: halteres, banco, bike... */
/* evitar: joelho, coluna, ombro, gest (gestação), pressao (pressão alta ou coração), impacto (saltos) */
const INFO: Record<string, InfoExercicio> = {};

function novo(id: string, info: InfoExercicio, fig: Exercicio) {
  EX[id] = fig;
  INFO[id] = info;
  NV[id] = info.nivel;
  HL[id] = info.musc;
  const abre = info.abre || fig.abre;
  if (abre) ABRE[id] = abre;
}

const emPe = (mais: Partial<Pose>): Pose => ({ ...UP, ...mais });

function vetado(id: string) {
  const info = INFO[id];
  if (!info) return false;
  const p = pf();
  const d = p.care.d;
  const tem = (x: string) => info.evitar.includes(x);
  /* salto: mesmo corte que o app usa para corrida e futebol (65 anos ou IMC 35) */
  const semSalto = tem('impacto') && (+p.idade >= 65 || imc(p) >= 35 || !!d.gest);
  return (
    semSalto ||
    p.lim.some(tem) ||
    (!!d.gest && tem('gest')) ||
    (!!(d.has || d.cardio) && tem('pressao'))
  );
}

/* Cada família começa no exercício que o plano já usa */
const FAMILIAS = [
  ['cadeira', 'extensaojoelho', 'pantsentado'],
  ['agachamento', 'agachaparede', 'degrau', 'agachaafastado', 'passada', 'bulgaro', 'salto'],
  ['ponte', 'coice', 'pelvica', 'pontemarcha', 'coiceempe', 'abducaoempe'],
  ['terra', 'bomdia', 'flexajoelho', 'terraunilateral'],
  ['parede', 'flexaoinclinada'],
  ['supino', 'supinochao', 'mergulho', 'crucifixo'],
  ['remada', 'remadaunilateral', 'rosca', 'anjoparede', 'crucifixoinverso'],
  ['puxada', 'pullover'],
  ['desenvolvimento', 'elevacaofrontal', 'triceps', 'elevacaolateral', 'tricepscoice'],
  ['perdigueiro', 'superman'],
  ['prancha', 'pranchaalta', 'escalador'],
  ['inseto', 'abdominal', 'abdominalinverso', 'elevacaopernas', 'tesoura'],
  ['marcha', 'marchasentada', 'bicicleta', 'polichinelo', 'joelhoalto'],
];

/* Variações que a pessoa pode usar no lugar de um exercício */
function outras(id: string, usados: string | string[]) {
  const familia = FAMILIAS.find(f => f.includes(id));
  const p = pf();
  if (!familia || p.pend) return [];
  const casa = onde() != 'academia';
  const tem = casa ? p.eqcasa : p.eqacad;
  /* em casa o peso pode ser improvisado; banco e bicicleta, não */
  const falta = (e: string) => !(casa && e == 'halteres') && !tem.includes(e);
  const teto = L[p.nivel] + 2;
  return familia.filter(x => {
    if (x == id || usados.includes(x)) return false;
    if (!temEq(x, !casa) || INFO[x]?.eq.some(falta)) return false;
    return NV[x] <= teto && podeEx(x) && !doeu(x);
  });
}

function variacoesHTML(id: string, ids: string[]) {
  const lista = outras(id, ids);
  if (!lista.length) return '';
  const botao = (x: string) =>
    `<button class="ghost" data-de="${id}" data-para="${x}">${EX[x].n}</button>`;
  return `<p class="dim">Ou troque por:</p><div class="row">${lista.map(botao).join('')}</div>`;
}
