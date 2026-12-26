// Contas da medição: carrega as regras do app e compara as respostas com o que se sabe das fotos.
import { readFileSync } from 'node:fs';

const ler = f => readFileSync(new URL(`../gerado/${f}`, import.meta.url), 'utf8');

// as mesmas regras que o app usa, sem nenhuma correção guardada
export function regrasDoApp() {
  const window = {};
  const arquivos = [
    'tabela/dados.js',
    'foto/casar.js',
    'foto/correcoes.js',
    'foto/unidades.js',
    'foto/leitura.js',
  ];
  const vazio = { getItem: () => null, setItem() {} };
  new Function('window', 'localStorage', arquivos.map(ler).join('\n'))(window, vazio);
  return window;
}

// como cada alimento da lista de fotos comuns aparece em português
const CLASSES = {
  beans: /feij|cozido de gr/,
  beet: /beterraba/,
  cabbage: /repolho/,
  carrot: /cenoura/,
  egg: /\bovos?\b/,
  farofa: /farofa/,
  mashed: /pure/,
  'mayo(potato salad)': /maionese|salada.*batata/,
  rice: /arroz/,
  salad: /salada|alface|folha|rucula|agriao/,
  tomato: /tomate/,
  corn: /milho/,
  milanesesteak: /milanesa|empanad/,
  noodles: /macarr|espaguete|massa|talharim|noodle/,
  pastaredsauce: /macarr|espaguete|massa|penne/,
};
const limpo = s =>
  String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

export const acertou = (classe, itens) => itens.some(x => CLASSES[classe].test(limpo(x.n)));

const soma = (itens, campo) => itens.reduce((s, x) => s + x[campo], 0);
export const totais = itens => ({
  gramas: soma(itens, 'gr'),
  kcal: soma(itens, 'kcal'),
  proteina: soma(itens, 'p'),
});

// o que o app mostrava antes: os números da própria IA
export const semTabela = resposta =>
  (Array.isArray(resposta?.itens) ? resposta.itens : []).map(x => ({
    n: String(x?.nome || ''),
    gr: Number(x?.gramas) || 0,
    kcal: Number(x?.kcal) || 0,
    p: Number(x?.proteina) || 0,
  }));

const media = v => (v.length ? v.reduce((a, b) => a + b, 0) / v.length : null);
const porcento = v => (v === null ? 'sem dados' : `${Math.round(v * 100)}%`);

// erro médio em relação ao valor pesado, por campo; conta só pratos lidos nos dois pedidos
export function resumir(comuns, pesados) {
  const linhas = [];
  const valem = comuns.filter(c => c.antes && c.depois);
  for (const [nome, k] of [
    ['Pedido antigo', 'antes'],
    ['Pedido novo', 'depois'],
  ]) {
    const certo = valem.map(c => +c[k].acertou);
    linhas.push(`- ${nome}: alimento certo em ${porcento(media(certo))} de ${certo.length} fotos`);
  }
  const lidos = pesados.filter(p => p.antes && p.antesTaco && p.depois);
  linhas.push('', '| Erro médio | Gramas | Calorias | Proteínas |', '| --- | --- | --- | --- |');
  for (const [nome, k] of [
    ['Antes', 'antes'],
    ['Antes + tabela TACO', 'antesTaco'],
    ['Depois (tudo)', 'depois'],
  ]) {
    const erro = c => media(lidos.map(p => Math.abs(p[k][c] - p.real[c]) / p.real[c]));
    const colunas = ['gramas', 'kcal', 'proteina'].map(c => porcento(erro(c)));
    linhas.push(`| ${nome} | ${colunas.join(' | ')} |`);
  }
  linhas.push('', `Pratos pesados comparados: ${lidos.length}.`);
  return linhas.join('\n');
}
