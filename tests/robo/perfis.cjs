// Pessoas, telas e letras que o robô usa.
const treino = (d, extra = {}) => ({
  data: d,
  feito: true,
  min: 42,
  tipo: 'A',
  quando: d + 'T18:40:00',
  ...extra,
});
const DOCS = {
  'treino-2026-12-14': treino('2026-12-14'),
  'treino-2026-12-16': treino('2026-12-16'),
  'treino-2026-12-18': treino('2026-12-18'),
  'treino-2026-12-21': treino('2026-12-21'),
};
const PERFIS = {
  comum: { docs: DOCS },
  nome_longo: {
    prof: { nome: 'Maria Aparecida das Graças', sexo: 'f', nivel: 'ini', local: 'ambos' },
    docs: DOCS,
  },
  saude: {
    prof: {
      sexo: 'f',
      doe: ['dm2', 'has'],
      rem: ['insulina', 'glp1'],
      gi: ['enjoo'],
      lib: 'sim',
      ok: ['1'],
      dieta: ['l', 'g'],
    },
  },
  idoso_noite: {
    prof: { idade: '78', lim: ['joelho', 'coluna'], nivel: 'ini' },
    agora: '2026-12-23T22:40',
  },
  novo: { prof: null },
};
const TAMANHOS = [
  [320, 568],
  [360, 740],
  [390, 844],
  [768, 1024],
  [740, 360],
];
const LETRAS = ['normal', 'grande', 'sistema'];
const TELAS = ['inicio', 'exercicio', 'dieta', 'dormir', 'perfil', 'ajustes', 'agenda'];
module.exports = { PERFIS, TAMANHOS, LETRAS, TELAS };
