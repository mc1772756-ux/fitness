/* ---------- O que muda no treino conforme a resposta "Como foi?" ---------- */
/* Usado pelos botões da tela e pela conversa por voz. Tudo fica nos registros de treino */
const nomes = (ids: string[]) => ids.map(x => EX[x].n.toLowerCase()).join(', ');
/* Faltou fôlego ou força: vale até 2 treinos tranquilos ou 28 dias (prazos escolhidos pelo app) */
function faltando(tipo: string, dt: string) {
  const t = treinosFeitos()
    .filter(x => x.kind == 'forca' && x.date! < dt)
    .sort((a, b) => a.date!.localeCompare(b.date!) || a.at! - b.at!);
  const i = t.findLastIndex(x => x.falta);
  if (i < 0 || t[i].falta != tipo || diasEntre(t[i].date!, dt) > 28) return null;
  const tranquilos = t.slice(i + 1).filter(x => x.fb == 'facil' || x.fb == 'bom');
  return tranquilos.length >= 2 ? null : t[i];
}
/* Dor nos últimos 14 dias: o exercício sai ou dá lugar a um mais fácil */
function doeuHaPouco(id: string, dt: string) {
  return Object.values(docs).some(v => {
    const aqui =
      (v.type == 'treino' && v.fb == 'dor' && v.dor?.includes(id)) ||
      (v.type == 'dor' && v.id == id);
    return aqui && v.date! < dt && diasEntre(v.date!, dt) <= 14;
  });
}
const Resposta = {
  folego: (dt: string) => faltando('folego', dt),
  forca: (dt: string) => faltando('forca', dt),
  /* caminhada leve cresce 5 minutos por semana, até 15 */
  minutosExtras(dt: string) {
    const t = faltando('folego', dt);
    return t && !pf().care.block
      ? Math.min(15, 5 * (1 + Math.floor(diasEntre(t.date!, dt) / 7)))
      : 0;
  },
  exercicios(dt: string) {
    const ids = docs['treino-' + dt]?.ids || session(planOf(dt).v!);
    return ids.filter((x: string) => EX[x]).map((id: string) => ({ id, nome: EX[id].n }));
  },
  /* r = { fb, ids, falta }. Devolve uma linha com o que mudou */
  aplicar(dt: string, r: RespostaTreino) {
    const doc = docs['treino-' + dt];
    if (!doc || !ready()) return '';
    const { fb, dif, dor, falta, ...limpo } = doc;
    const ids = (r.ids || []).filter(x => doc.ids.includes(x));
    if (r.fb == 'dor' && !ids.length) return '';
    const x: Partial<Registro> = { fb: r.fb };
    if (r.fb == 'dor') x.dor = ids;
    else if (r.fb == 'dificil' && ids.length) x.dif = ids;
    else if (r.fb == 'dificil' && r.falta) x.falta = r.falta;
    const antes = evo();
    save('treino-' + dt, { ...limpo, ...x });
    return Resposta.linha(x, doc.ids, antes);
  },
  linha(x: Partial<Registro>, ids: string[], antes: Record<string, Grau>) {
    const E = evo();
    const subiu = ids.filter(i => (E[i]?.st || 0) > (antes[i]?.st || 0));
    if (x.fb == 'dor') {
      const q = x.dor.length > 1 ? 'esses exercícios' : 'esse exercício';
      return (
        `Anotado. Vamos aliviar ${q}: por 2 semanas, ${nomes(x.dor)} sai ou fica mais fácil. ` +
        'Se a dor continuar, procure um profissional.'
      );
    }
    if (x.dif) return `O próximo treino vem mais leve só em: ${nomes(x.dif)}.`;
    if (x.falta == 'folego') {
      return 'Nos próximos treinos, mais 30 segundos de descanso e caminhada leve crescendo.';
    }
    if (x.falta == 'forca') return 'Os próximos treinos vêm com menos séries e mais fáceis.';
    if (x.fb == 'dificil') return 'O próximo treino vem um pouco mais leve.';
    if (subiu[0] == 'caminhada') return 'Sua caminhada vai ficar 5 minutos mais longa.';
    if (subiu.length) {
      const q = subiu.length == 1 ? 'exercício' : 'exercícios';
      return `Você evoluiu em ${subiu.length} ${q}. O próximo treino já vem ajustado.`;
    }
    return 'Treino anotado. Bom trabalho!';
  },
  desfazer(dt: string) {
    const doc = docs['treino-' + dt];
    if (!doc || !ready()) return;
    const { fb, dif, dor, falta, ...limpo } = doc;
    save('treino-' + dt, limpo);
  },
};
window.Resposta = Resposta;
