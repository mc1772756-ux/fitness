/* ---------- Ajuste de cada exercício pelo que já foi anotado ---------- */
/* Sem pergunta nova: usa a resposta do treino, as repetições que sobraram e as cargas.
   Sem registro, não muda nada. Os tamanhos dos ajustes (15 s, 2 repetições) são do app */
function historico(id: string | number) {
  return treinosFeitos()
    .filter(t => t.kind == 'forca' && t.ids?.includes(id))
    .sort((a, b) => a.date!.localeCompare(b.date!) || a.at! - b.at!);
}
const achouDificil = (t: Registro | undefined, id: string | number) =>
  !!t && pesou(t) && (!t.dif || t.dif.includes(id));
const pesou = (t: Registro) => t.fb == 'dificil' && t.falta != 'folego';
/* repetições caíram 3 ou mais da primeira para a última série, com o mesmo peso ou menos */
function caiu(id: string | number) {
  const s = cargas(id).at(-1)?.series || [];
  if (s.length < 2) return false;
  const [a, z] = [s[0], s.at(-1)];
  return z.kg <= a.kg && a.reps - z.reps >= 3;
}
const Ajuste = {
  de(id: string | number) {
    const r = {
      rest: 0,
      reps: 0,
      sec: 0,
      linhas: [] as { o: string; porque: string }[],
      versao: 0,
    };
    if (pf().pend) return r;
    const h = historico(id);
    const u = h.at(-1);
    const sobrou = h.filter(t => t.rir?.[id] !== undefined).slice(-2);
    const cuidado = lento(pf()) || pf().care.d.has || pf().care.d.cardio || pf().care.d.gest;
    const muda = (o: string, porque: string) => r.linhas.push({ o, porque });
    if (achouDificil(u, id)) muda('Mais leve', 'Você achou difícil da última vez.');
    const limite = sobrou.at(-1)?.rir[id] === 0;
    if (limite || caiu(id)) {
      r.rest = 15;
      muda(
        'Mais 15 s de descanso',
        limite
          ? 'Na última vez não sobrou nenhuma repetição.'
          : 'As repetições caíram muito entre a primeira e a última série.',
      );
    } else if (
      !cuidado &&
      !comPeso(id) &&
      !achouDificil(u, id) &&
      sobrou.length == 2 &&
      sobrou.every(t => t.rir[id] == 3)
    ) {
      r.reps = 2;
      r.sec = 5;
      muda(
        EX[id].time ? 'Mais 5 segundos' : 'Mais 2 repetições',
        'Sobraram 3 ou mais repetições nos 2 últimos treinos.',
      );
    }
    const dois = h.slice(-2);
    if (dois.length == 2 && dois.every(t => achouDificil(t, id) && t.dif)) r.versao = -1;
    const facil = dois.length == 2 && dois.every(t => t.fb == 'facil');
    if (facil && evo()[id]?.st == 4) r.versao = 1;
    return r;
  },
  /* uma linha por mudança; o porquê abre com um toque */
  html(id: string, ids: string[]) {
    const r = Ajuste.de(id);
    const para = r.versao ? viz(id, r.versao, ids) : '';
    const linhas = r.linhas.map(
      l => `<details class="small"><summary>${l.o}</summary>${l.porque}</details>`,
    );
    if (para) {
      const texto = r.versao > 0 ? 'Subir para' : 'Facilitar com';
      linhas.push(
        `<button class="ghost" data-de="${id}" data-para="${para}">` +
          `${texto} ${EX[para].n.toLowerCase()}</button>`,
      );
    }
    return linhas.length ? `<div class="ajuste">${linhas.join('')}</div>` : '';
  },
};
window.Ajuste = Ajuste;
