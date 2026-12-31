// Milhares de frases montadas por combinação: cada jeito de falar, com começo, fim e erro.
// Cada item é [frase, "tipo:detalhe;..."], no formato de frases-livres.json.
const lista = s =>
  s
    .trim()
    .split('\n')
    .map(x => x.trim());

/* fato esperado -> jeitos de dizer */
export const JEITOS = {
  'sono:mal': lista(`
    dormi mal
    dormi muito mal
    dormi super mal
    dormi pessimamente
    mal dormi
    quase nao dormi
    nao consegui dormir
    num dormi nada
    n dormi direito
    passei a noite em claro
    rolei na cama a noite toda
    acordei várias vezes
    tive uma noite terrível
    meu sono foi péssimo
    dormi bem pouco
    durmi mal
    drumi mto mal`),
  'sono:bem': lista(`
    dormi bem
    dormi muito bem
    dormi que nem uma pedra
    dormi como um anjo
    dormi direitinho
    acordei descansado
    acordei bem descansada
    noite maravilhosa
    nao dormi mal`),
  'sono:medio': lista(`
    dormi mais ou menos
    dormi meia boca
    sono meia boca`),
  'sono:7.5h': lista(`
    dormi 7h30
    dormi 7 horas e meia
    dormi umas 7 e meia horas
    foram 7h30 de sono`).filter(f => !f.includes('e meia horas')),
  'sono:6h': lista(`
    dormi 6 horas
    dormi só 6h
    dormi apenas seis horas
    dormi umas 6 hrs
    dormi quase 6 horas
    dormi das 0 às 6
    6 horas de sono
    dormi por 6 horas`),
  'agua:2': lista(`
    bebi 2 copos de água
    tomei dois copos de agua
    tomei 500 ml de água
    bebi 500ml de agua
    tomei meio litro de agua
    mandei 2 copos dagua com agua
    virei uma garrafa de agua
    tomei 2 copu de agoa
    bebi 2 aguas`),
  'agua:6': lista(`
    tomei 1 litro e meio de água
    bebi 1,5 litro de agua
    bebi um litro e meio de agua`),
  cansaco: lista(`
    estou cansado
    to cansada
    tô mt cansado
    estou cansadão
    cansadinha hoje
    estou exausto
    estou esgotada
    to quebrado
    acordei moído
    me sinto destruída
    estou morto
    to morto de cansaço
    sem pique hoje
    sem disposição
    sem forças
    só o pó
    to um caco
    no bagaço
    que canseira
    com muito sono
    cansadooooo
    estou cansdo`),
  treino: lista(`
    treinei
    trenei hoje
    malhei perna
    fiz musculação
    fiz meu treino
    fiz exercício
    fiz uma caminhada
    fiz 40 min de esteira
    fui correr
    fui na academia
    voltei da academia
    corri 5 km
    andei 30 minutos
    andei de bicicleta
    joguei bola
    joguei vôlei
    dancei
    paguei o treino
    treino pago
    ta pago
    treino concluído
    fui nadar
    fiz agachamento`),
  'pulou:1': lista(`
    nao almocei
    nem almocei
    n almocei
    pulei o almoço
    esqueci de almoçar
    fiquei sem almoçar
    passei sem almoçar
    nao deu tempo de almoçar
    nao consegui almoçar
    nao comi nada no almoço
    sem tempo pra almoçar`),
  'pulou:3': lista(`
    nao jantei
    pulei a janta
    esqueci de jantar
    fiquei sem jantar
    cortei o jantar`),
  'pulou:0': lista(`
    nao tomei café da manhã
    pulei o café
    esqueci de tomar café
    nem tomei cafe`),
  'dor:joelho': lista(`
    meu joelho ta doendo
    dor no joelho
    joelho dolorido
    machuquei o joelho
    joelho inchado
    meu juelho doeu`),
  'dor:costas': lista(`
    dor nas costas
    costas travadas e dor nas costas
    to com dor nas costas
    minhas costas estão doendo`),
  'dor:cabeca': lista(`
    dor de cabeça
    minha cabeça dói`),
  atraso: lista(`
    me atrasei
    atrasei hoje
    cheguei muito tarde
    perdi a hora
    acordei tarde
    saí tarde do trabalho
    peguei um trânsito
    to atrasada`),
  evento: lista(`
    sábado tem churrasco
    amanhã vou viajar
    domingo tem festa
    sexta tem rodízio
    tô gripado
    estou com febre
    sabado tem churras
    domingo é o niver da minha mãe e tem festa
    semana que vem vou viajar
    a academia vai estar fechada amanhã`),
  'comida:arroz,feijao': lista(`
    comi arroz e feijão
    almocei arroz com feijão
    comi arros e fejão
    mandei um arroz e feijão
    devorei arroz e feijao
    de almoço foi arroz e feijão
    no almoço arroz e feijão
    papei arroz e feijão`),
  'comida:pao,ovo': lista(`
    comi pão e ovo
    tracei um pão com ovo
    lanchei pão e ovo`),
};

/* não podem virar fato */
export const ARMADILHAS = lista(`
  minha filha dormiu mal
  o meu marido treinou hoje
  a minha mãe está cansada
  meu cachorro está doente
  o joão dormiu mal
  o joão está cansado
  ela bebeu 2 copos de água
  o pessoal almoçou sem mim
  as crianças dormiram bem
  minha tia está com dor nas costas
  vou treinar mais tarde
  quero dormir bem
  amanhã vou almoçar arroz
  se eu comer pizza
  posso comer banana
  pode beber água com gás
  quantas horas eu dormi
  será que dormi bem
  talvez eu treine
  estou pensando em treinar
  preciso beber mais água
  nao treinei
  hoje não fui na academia
  não estou cansado
  nem cansei
  sem dor no joelho
  meu joelho não dói
  a dor nas costas passou
  nao comi arroz
  nao bebi agua
  corri pro trabalho
  morto de fome
  o celular quebrado
  o treino acabado de sair no app
  li que dormir pouco engorda
  não fui ao churrasco
  ontem teve churrasco
  o filme do ano passado foi bom
  tomei agua de coco nenhuma
  bom dia tudo bem
  obrigado pelo app
  o elevador travou`);

const ANTES = ['', 'hoje ', 'oi, ', 'então, ', 'nossa, ', 'hj ', 'aí, '];
const DEPOIS = ['', ' kkk', ' viu', ' rsrs', '.', '!!'];
const LIGA = [', ', ' e ', ' mas ', ', aí ', ' e tambem ', '. ', ' e dps '];

/* sem sorte: o mesmo índice dá sempre a mesma frase */
const de = (l, n) => l[n % l.length];

export function gerar() {
  const todos = Object.entries(JEITOS).flatMap(([fato, l]) => l.map(f => [f, fato]));
  const sozinhas = todos.flatMap(([f, fato], n) =>
    ANTES.map((a, k) => [a + f + de(DEPOIS, n + k), fato]),
  );
  const pares = todos.flatMap(([f, fato], n) =>
    [1, 2, 3, 4, 5].flatMap(k => {
      const [g, outro] = todos[(n + k * 53) % todos.length];
      /* dois fatos do mesmo tipo se somam ou se anulam: não entram */
      if (outro.split(':')[0] == fato.split(':')[0]) return [];
      return [[f + de(LIGA, n + k) + g, `${fato};${outro}`]];
    }),
  );
  const armadas = ARMADILHAS.flatMap(f => ANTES.map((a, k) => [a + f + de(DEPOIS, k), '']));
  return [...sozinhas, ...pares, ...armadas];
}
