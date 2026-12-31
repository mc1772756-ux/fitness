/* ---------- Descanso de cada tipo de exercício ----------
   Força com peso descansa mais que exercício de uma articulação, abdômen ou alongamento
   (Grgic e outros, 2018; Singer e outros, 2024; fontes no Perfil). Os segundos dos três
   últimos são escolha do app. */
/* uma articulação só, mesmo quando leva peso ou usa aparelho */
const ISOLADOS = new Set(
  (
    'extensora flexora rosca roscaalterna roscaconcentrada triceps tricepscoice testa frances ' +
    'tricepsum elevacaofrontal frontalalterna elevacaolateral lateralsentado bracoemv ' +
    'circulobraco crucifixo crucifixochao crucifixoinverso pullover puxadareta panturrilha ' +
    'pantsentado pantpeso pantuma pontapecima extensaojoelho flexajoelho coice coiceempe ' +
    'coiceteto abducaoempe hidrante anjoparede'
  ).split(' '),
);
const CENTRO = new Set(['perdigueiro', 'superman', 'nadador', 'brucostras']);
const FOLEGO = new Set(
  (
    'marcha marchasentada caminhada bicicleta polichinelo polisemsalto joelhoalto ' +
    'corridaparada calcanharbumbum chutefrente socos passolado esquiador joelhopalma'
  ).split(' '),
);
const ALONGA = new Set(
  (
    'alongar gatovaca crianca cobra alongacoxa alongaquad alongapant alongapeito ' +
    'alongaombro abrequadril'
  ).split(' '),
);
type TipoDescanso = 'pesado' | 'corpo' | 'isolado' | 'centro' | 'folego' | 'alonga';
function tipoDescanso(id: string): TipoDescanso {
  if (ALONGA.has(id)) return 'alonga';
  if (FOLEGO.has(id)) return 'folego';
  if (ISOLADOS.has(id)) return 'isolado';
  if (CENTRO.has(id) || HL[id]?.[0] == 'a') return 'centro';
  return EX[id].w || EX[id].cable || id == 'legpress' ? 'pesado' : 'corpo';
}
/* segundos para iniciante, intermediário e avançado */
const POR_TIPO: Record<TipoDescanso, number[]> = {
  pesado: [90, 90, 120],
  corpo: [60, 60, 75],
  isolado: [45, 60, 60],
  centro: [45, 45, 45],
  folego: [45, 45, 45],
  alonga: [30, 30, 30],
};
/* qualquer doença ou remédio marcado, 65+, gravidez ou perfil sem resposta: nunca descansa
   menos do que antes */
function descansoDe(id: string) {
  const p = pf(),
    l = L[p.nivel],
    d = p.care.d,
    antes = d.has || d.cardio ? 90 : [60, 60, 75][l],
    doTipo = POR_TIPO[tipoDescanso(id)][l];
  const marcado = Object.values(d).some(Boolean) || Object.values(p.care.m).some(Boolean);
  const poupa = marcado || !podeEncurtar(p);
  const normal = poupa ? Math.max(antes, doTipo) : doTipo;
  return descansoEscolhido(normal + (window.Foco?.descanso(p) || 0), p);
}
