// A pessoa inventada da simulação de 1 ano: o que ela responde no perfil e os hábitos de verdade.
// O app só vê o que ela toca ou anota. A verdade serve para conferir o que ele achou.
export const INICIO = '2027-01-04';
export const DIAS = 364;

export const PERFIL = {
  nome: 'Carla',
  sexo: 'f',
  idade: '38',
  altura: '164',
  peso: '78',
  cintura: '92',
  obj: 'emagrecer',
  nivel: 'ini',
  hist: 'pouco',
  local: 'casa',
  eqcasa: ['halteres'],
  dias: [1, 3, 5],
  hora: '18:30',
  lib: 'sim',
  temAlergia: 'nao',
  compromissos: [{ n: 'Trabalho', de: '08:30', ate: '17:30', dias: [1, 2, 3, 4, 5] }],
  ok: ['1'],
};

export const VERDADE = {
  treino: [
    { ate: 2, hora: '18:30', porque: 'igual ao perfil' },
    { ate: 8, hora: '07:00', porque: 'passou a treinar de manhã em março' },
    { ate: 12, hora: '20:00', porque: 'mudou de emprego em setembro' },
  ],
  /* chance de fazer o treino em cada dia do plano */
  faz: { 1: 0.9, 3: 0.82, 5: 0.25, outro: 0.5 },
  naoGosta: ['pranchaj', 'cadeira'],
  /* depois de noite ruim o treino pesa bem mais: é o padrão que o app deveria achar */
  pesa: { noiteRuim: 0.75, noiteBoa: 0.12 },
  gosta: ['ponte', 'remada'],
  dorJoelho: 0.05,
  /* a chave é o dia em que ela acorda: dorme mal de domingo para segunda */
  noiteRuim: { 1: 0.7, 3: 0.35, outro: 0.15 },
  cansada: { 5: 0.6, outro: 0.08 },
  copos: [2, 4],
  peixe: 'não come',
  cafe: 'o mesmo café quase todo dia (78% dos dias)',
  esquece: 0.18,
};

/* períodos especiais, em datas */
export const PERIODOS = [
  { nome: 'carnaval', de: '2027-02-06', ate: '2027-02-10', festa: true, treina: 0.1 },
  { nome: 'gripe', de: '2027-05-10', ate: '2027-05-21', doente: true, treina: 0 },
  { nome: 'festa junina', de: '2027-06-12', ate: '2027-06-13', festa: true, treina: 0.3 },
  { nome: 'viagem', de: '2027-07-12', ate: '2027-07-22', viagem: true, treina: 0.35 },
  { nome: 'parada', de: '2027-09-20', ate: '2027-10-24', parada: true, treina: 0 },
  { nome: 'festas de fim de ano', de: '2027-12-18', ate: '2028-01-02', festa: true, treina: 0.25 },
];

/* o que ela conta ao app na lupa (imprevistos e lembranças) */
export const CONTA = {
  '2027-02-05': 'amanhã vou viajar',
  '2027-03-24': 'meu joelho está doendo',
  '2027-04-07': 'minha formatura é dia 20 de junho',
  '2027-05-10': 'estou com gripe',
  '2027-06-09': 'sábado tem churrasco',
  '2027-08-04': 'quero conseguir correr 5 km',
  '2027-12-20': 'sexta tem festa',
};
