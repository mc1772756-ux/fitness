// Datas, treino perdido, próxima carga e plano de 12 semanas.
const emMin = (h: string) => {
  const [a, b] = (h || '').split(':').map(Number);
  return a * 60 + b || 0;
};
/* @evolucao: datas em texto, sem depender do aparelho */
const somaD = (i: string, n: number) => {
    const [a, m, d] = i.split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
  },
  segD = (i: string) => somaD(i, -((new Date(i + 'T12:00Z').getUTCDay() + 6) % 7));
/* Treino de força que passou sem registro nesta semana e o dia livre que pode recebê-lo (nunca dois no mesmo dia) */
function remarcar(hoje: string, planoDe: (d: string) => DiaPlano, feito: (d: string) => unknown) {
  const seg = segD(hoje),
    dias = [0, 1, 2, 3, 4, 5, 6].map(i => somaD(seg, i)),
    faltas = dias.filter(d => d < hoje && planoDe(d).k == 'forca' && !feito(d)),
    de = faltas.at(-1);
  if (!de) return null;
  const livres = dias.filter(d => d >= hoje && planoDe(d).k == 'caminhada' && !feito(d)),
    f = (n: number) => (d: string) => {
      const x = somaD(d, n);
      return planoDe(x).k == 'forca' && (x >= hoje || feito(x));
    },
    antes = f(-1),
    depois = f(1),
    colado = (d: string) => antes(d) || depois(d),
    tres = (d: string) =>
      (antes(d) && depois(d)) || (antes(d) && f(-2)(d)) || (depois(d) && f(2)(d));
  /* prefere dia sem força ao lado; nunca forma três dias de força seguidos */
  return {
    de,
    para: livres.find(d => !colado(d)) || livres.find(d => !tres(d)) || null,
    v: planoDe(de).v,
  };
}
/* Próxima carga: só aumenta quando as repetições do plano saem completas */
function sugerirCarga(hist: Registro[], alvo: number, opcoes: OpcoesCarga = {}) {
  const { dor = false, lento = false, segurar = false, agora } = opcoes;
  const h = [...hist].sort((a, b) => a.at! - b.at!),
    u = h.at(-1);
  if (!u) return null;
  const meio = (x: number) => Math.round(x * 2) / 2,
    menos = Math.max(0.5, Math.min(meio(u.kg * 0.9), u.kg - 0.5)),
    leve = u.kg < 5,
    mais = leve ? u.kg + 0.5 : Math.max(u.kg + 0.5, meio(u.kg * 1.05)),
    /* sobraram 3 ou mais repetições: uma vez no alvo basta, salvo para quem evolui devagar */
    folga = !lento && u.rir >= 3,
    n = lento ? 2 : 1,
    cheias = h.slice(-(n + (leve ? 1 : 0))).filter(x => x.kg == u.kg && x.reps >= alvo).length;
  if (dor)
    return {
      kg: menos,
      acao: 'baixar',
      txt: `Como doeu, use ${String(menos).replace('.', ',')} kg ou pule.`,
    };
  if (u.reps < alvo - 3)
    return {
      kg: menos,
      acao: 'baixar',
      txt: `Pesado demais. Tente ${String(menos).replace('.', ',')} kg.`,
    };
  /* mais de 21 dias parado ou último treino "Difícil": repete a carga */
  const parado = !!agora && agora - u.at! > 21 * 864e5;
  if (parado || segurar)
    return {
      kg: u.kg,
      acao: 'manter',
      txt:
        `Não suba agora: ${parado ? 'faz tempo' : 'o último treino foi difícil'}. ` +
        `Use ${String(u.kg).replace('.', ',')} kg ou menos.`,
    };
  if (u.rir === 0 && u.reps >= alvo)
    return {
      kg: u.kg,
      acao: 'manter',
      txt:
        `Você foi até o limite. Mantenha ${String(u.kg).replace('.', ',')} kg até ` +
        `sobrar 1 ou 2 repetições.`,
    };
  if (cheias >= n + (leve ? 1 : 0) || (folga && cheias >= 1))
    return {
      kg: mais,
      acao: 'subir',
      txt: `Tente ${String(mais).replace('.', ',')} kg no próximo treino.`,
    };
  return {
    kg: u.kg,
    acao: 'manter',
    txt:
      `Mantenha ${String(u.kg).replace('.', ',')} kg até fazer ${alvo} ` +
      `repetições${n + (leve ? 1 : 0) > 1 ? ` em ${n + (leve ? 1 : 0)} treinos` : ''}.`,
  };
}
/* Conta para a semana leve: dor, ou difícil no treino todo (não num exercício só, nem fôlego) */
function semanaPuxada(t: Registro) {
  return t.fb == 'dor' || (t.fb == 'dificil' && !t.dif && t.falta != 'folego');
}
/* Plano de 12 semanas: a semana só avança com pelo menos metade dos treinos; cansaço ou dor deixam a semana leve */
function plano12({ ini, hoje, treinos, porSemana }: PedidoPlano12) {
  const atual = segD(hoje),
    na = (x: string) => {
      const ate = somaD(x, 6); // uma vez só: com um ano de treinos, repetir pesa no celular
      return treinos.filter(t => t.kind == 'forca' && t.date! >= x && t.date! <= ate);
    };
  let s = 1,
    rep = false;
  for (let w = segD(ini); w < atual; w = somaD(w, 7)) {
    const resta =
      w < ini
        ? Math.max(1, Math.round((porSemana * (7 - (Date.parse(ini) - Date.parse(w)) / 864e5)) / 7))
        : porSemana;
    if (na(w).length >= Math.ceil(resta / 2)) {
      s++;
      rep = false;
    } else rep = true;
  }
  const fim = s > 12;
  s = Math.min(s, 12);
  const ruins = na(somaD(atual, -7)).filter(semanaPuxada).length,
    cansado = ruins >= 2,
    desc = s % 4 == 0;
  return {
    semana: s,
    fim,
    fase: s <= 4 ? 'Adaptação' : s <= 8 ? 'Base' : 'Progressão',
    leve: cansado || desc,
    repetida: rep,
    motivo: cansado
      ? 'A semana passada foi puxada, então esta vem mais leve.'
      : desc
        ? 'Semana de recuperação, com menos séries.'
        : rep
          ? 'Como faltaram treinos, esta etapa se repete.'
          : s <= 4
            ? 'Aprenda os movimentos com poucas séries.'
            : s <= 8
              ? 'Volume normal para ganhar constância.'
              : 'Suba repetições e carga conforme o treino ficar fácil.',
  };
}
