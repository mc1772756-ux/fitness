/* ---------- Treino guiado: o alongamento do fim, um movimento de cada vez ---------- */
/* Cada vaga traz o preferido e o substituto, para quem tem limitação ou sentiu dor */
const VAGAS_ALONGAR = {
  peito: ['alongapeito', 'alongaombro'],
  coxa: ['alongaquad'],
  panturrilha: ['alongapant'],
  atras: ['alongacoxa', 'alongaombro'],
};
function passosAlongar(total: number): Passo[] {
  const { peito, coxa, panturrilha, atras } = VAGAS_ALONGAR;
  /* no treino curto, só peito e panturrilha */
  const vagas = total < 120 ? [peito, panturrilha] : [peito, coxa, panturrilha, atras];
  const ids: string[] = [];
  for (const vaga of vagas) {
    const id = vaga.find(x => podeEx(x) && !doeu(x) && !ids.includes(x));
    if (id) ids.push(id);
  }
  if (!ids.length) return [{ id: 'alongar', cool: 1, sec: total }];
  /* o tempo se divide igual; quem tem dois lados leva o dobro */
  const partes = ids.reduce((t, id) => t + (EX[id].side ? 2 : 1), 0);
  return ids.map(id => ({ id, cool: 1, sec: Math.round(total / partes) }));
}
/* texto da tela: qual é, quanto tempo e como fazer */
function textoAlongar(g: Guiado, s: Passo) {
  if (s.respira)
    return `Respiração calma: ${s.sec} segundos.<br>Puxe o ar e solte devagar, sem prender.`;
  const todos = g.steps.filter(x => x.cool && !x.respira);
  const lado = EX[s.id!].side ? ' de cada lado' : '';
  return (
    `Alongamento ${todos.indexOf(s) + 1} de ${todos.length}: ${s.sec} segundos${lado}.` +
    `<br>${EX[s.id!].s.join(' ')}`
  );
}
