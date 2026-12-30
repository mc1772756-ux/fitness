// Alimentos e preços do cardápio.
/* id:[nome, kcal/100 g, proteína/100 g, porção, gramas]. Médias aproximadas para comida pronta. */
/* "falar o que comi" (fala/interpretar.js) também lê daqui */
const FOOD: Record<string, Alimento> = {
  arroz: ['Arroz branco', 128, 2.5, '4 colheres de sopa', 100],
  integral: ['Arroz integral', 124, 2.6, '4 colheres de sopa', 100],
  feijao: ['Feijão', 76, 4.8, '1 concha', 100],
  lentilha: ['Lentilha', 93, 6.3, '1 concha', 100],
  grao: ['Grão-de-bico', 164, 8.9, '3 colheres de sopa', 80],
  macarrao: ['Macarrão', 150, 5, '1 pegador', 110],
  batata: ['Batata cozida', 52, 1.2, '1 unidade', 130],
  doce: ['Batata-doce', 77, 0.6, '1 fatia grossa', 100],
  mandioca: ['Mandioca', 125, 0.6, '1 pedaço', 100],
  cuscuz: ['Cuscuz de milho', 113, 2.2, '1 fatia', 120],
  tapioca: ['Tapioca', 240, 0, '1 unidade', 80],
  paof: ['Pão francês', 300, 8, '1 unidade', 50],
  pao: ['Pão integral', 253, 9.4, '2 fatias', 50],
  aveia: ['Aveia', 394, 13.9, '2 colheres de sopa', 30],
  ovo: ['Ovo cozido', 146, 13.3, '1 unidade', 50],
  ovof: ['Ovo frito', 240, 15.6, '1 unidade', 50],
  frango: ['Frango grelhado', 159, 32, '1 filé', 100],
  carne: ['Carne bovina grelhada', 219, 35.9, '1 bife', 100],
  moida: ['Carne moída', 212, 26.7, '3 colheres de sopa', 90],
  porco: ['Lombo de porco', 210, 35.7, '1 fatia', 90],
  peixe: ['Peixe assado', 110, 24, '1 filé', 120],
  atum: ['Atum em lata', 166, 26.2, 'meia lata', 60],
  sardinha: ['Sardinha em lata', 285, 15.9, '2 unidades', 60],
  linguica: ['Linguiça', 296, 23, '1 gomo', 60],
  tofu: ['Tofu', 64, 6.6, '1 fatia', 100],
  queijo: ['Queijo branco', 264, 17.4, '1 fatia', 30],
  mussarela: ['Mussarela', 330, 22.6, '1 fatia', 20],
  leite: ['Leite', 61, 3.2, '1 copo', 200],
  iogurte: ['Iogurte natural', 51, 4.1, '1 pote', 170],
  whey: ['Whey protein', 400, 80, '1 medida', 30],
  banana: ['Banana', 98, 1.3, '1 unidade', 70],
  maca: ['Maçã', 56, 0.3, '1 unidade', 130],
  laranja: ['Laranja', 37, 1, '1 unidade', 140],
  mamao: ['Mamão', 40, 0.5, '1 fatia', 150],
  manga: ['Manga', 64, 0.4, 'meia unidade', 120],
  morango: ['Morango', 30, 0.9, '8 unidades', 100],
  salada: ['Salada de folhas', 14, 1.3, '1 prato raso', 50],
  tomate: ['Tomate', 15, 1.1, '4 fatias', 80],
  cenoura: ['Cenoura', 30, 0.8, '3 colheres de sopa', 60],
  brocolis: ['Brócolis', 25, 2.1, '3 ramos', 80],
  couve: ['Couve refogada', 90, 1.7, '2 colheres de sopa', 45],
  abobora: ['Abóbora', 48, 1.4, '2 pedaços', 100],
  castanha: ['Castanhas', 643, 14.5, '1 punhado', 20],
  amendoim: ['Pasta de amendoim', 590, 25, '1 colher de sopa', 15],
  azeite: ['Azeite ou óleo', 884, 0, '1 colher de sopa', 8],
  farofa: ['Farofa', 406, 2.1, '2 colheres de sopa', 30],
  fritas: ['Batata frita', 267, 5, '1 porção', 100],
  pizza: ['Pizza', 247, 11, '1 fatia', 120],
  lanche: ['Hambúrguer com pão', 250, 13, '1 unidade', 200],
  bolo: ['Bolo', 311, 5, '1 fatia', 60],
  chocolate: ['Chocolate', 540, 7, '4 quadradinhos', 25],
  refri: ['Refrigerante', 34, 0, '1 copo', 240],
  suco: ['Suco de laranja', 37, 0.7, '1 copo', 240],
  cerveja: ['Cerveja', 41, 0.6, '1 lata', 350],
};
window.FOOD = FOOD;
/* Custo aproximado da porção pronta em reais (Procon-SP/Dieese, setembro de 2026) e
   popularidade: 1 comum no país, 2 conhecido, 3 pouco comum */
const CP = Object.fromEntries(
  (
    'arroz .2 1,integral .5 2,feijao .35 1,lentilha .8 2,grao 1.2 3,' +
    'macarrao .4 1,batata .9 1,doce .7 2,mandioca .7 1,cuscuz .4 1,' +
    'tapioca .8 2,paof .9 1,pao 1.2 2,aveia .6 2,ovo 1 1,ovof 1.1 1,' +
    'frango 3 1,carne 7 1,moida 4.4 1,porco 2.8 2,peixe 8 2,atum 4 2,' +
    'sardinha 3 2,linguica 1.5 1,tofu 4 3,queijo 1.6 1,mussarela 1 1,' +
    'leite 1.2 1,iogurte 3 2,whey 5 3,banana .6 1,maca 1.7 1,laranja 1 1,' +
    'mamao 1.2 2,manga 1 2,morango 4 2,salada 1 1,tomate .8 1,cenoura .4 ' +
    '1,brocolis 1.5 2,couve .6 2,abobora .5 2,castanha 3 2,amendoim .8 2'
  )
    .split(',')
    .map(x => {
      const [k, c, n] = x.split(' ');
      return [k, [+c, +n]];
    }),
);
