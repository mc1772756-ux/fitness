/* Exercícios extras: registro, restrições e variações. */
/* INFO guarda o que o filtro de aparelhos e de limitações precisa. */
/* eq usa os mesmos nomes da escolha de aparelhos: halteres, banco, bike... */
/* evitar: joelho, coluna, ombro, gest (gestação), pressao (pressão alta ou coração) */
const INFO = {};

function novo(id, info, fig) {
  EX[id] = fig;
  INFO[id] = info;
  NV[id] = info.nivel;
  HL[id] = info.musc;
  if (info.abre) ABRE[id] = info.abre;
}

const emPe = mais => ({ ...UP, ...mais });

function vetado(id) {
  const info = INFO[id];
  if (!info) return false;
  const p = pf();
  const d = p.care.d;
  const tem = x => info.evitar.includes(x);
  return p.lim.some(tem) || (!!d.gest && tem('gest')) || (!!(d.has || d.cardio) && tem('pressao'));
}

/* Cada família começa no exercício que o plano já usa */
const FAMILIAS = [
  ['cadeira', 'extensaojoelho'],
  ['agachamento', 'agachaparede', 'degrau', 'agachaafastado'],
  ['ponte', 'coice', 'pelvica'],
  ['terra', 'bomdia', 'flexajoelho'],
  ['parede', 'flexaoinclinada'],
  ['supino', 'supinochao', 'mergulho'],
  ['remada', 'remadaunilateral', 'rosca', 'anjoparede'],
  ['puxada', 'pullover'],
  ['desenvolvimento', 'elevacaofrontal', 'triceps'],
  ['perdigueiro', 'superman'],
  ['prancha', 'pranchaalta', 'escalador'],
  ['inseto', 'abdominal', 'abdominalinverso'],
  ['marcha', 'marchasentada', 'bicicleta'],
];

/* Variações que a pessoa pode usar no lugar de um exercício */
function outras(id, usados) {
  const familia = FAMILIAS.find(f => f.includes(id));
  const p = pf();
  if (!familia || p.pend) return [];
  const casa = onde() != 'academia';
  const tem = casa ? p.eqcasa : p.eqacad;
  /* em casa o peso pode ser improvisado; banco e bicicleta, não */
  const falta = e => !(casa && e == 'halteres') && !tem.includes(e);
  const teto = L[p.nivel] + 2;
  return familia.filter(x => {
    if (x == id || usados.includes(x)) return false;
    if (!temEq(x, !casa) || INFO[x]?.eq.some(falta)) return false;
    return NV[x] <= teto && podeEx(x) && !doeu(x);
  });
}

function variacoesHTML(id, ids) {
  const lista = outras(id, ids);
  if (!lista.length) return '';
  const botao = x => `<button class="ghost" data-de="${id}" data-para="${x}">${EX[x].n}</button>`;
  return `<p class="dim">Ou troque por:</p><div class="row">${lista.map(botao).join('')}</div>`;
}
