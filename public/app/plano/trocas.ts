// Tira ou troca exercícios: dor, limitação, gosto e treino recebido.
/* Tira o que doeu (ou troca por um mais fácil) e alivia quando faltou força */
function semDor(r: string[], cs: boolean, d: number) {
  const usados: string[] = [],
    out: string[] = [];
  tirados = r.filter(doeu);
  const dia = dateOf(d);
  const sai = (x: string) => doeu(x) || (!!window.Resposta && doeuHaPouco(x, dia));
  poupados = r.filter(x => sai(x) && !doeu(x));
  const fraco = window.Resposta?.forca(dia);
  for (let x of r) {
    if (!sai(x)) {
      /* faltou força: a versão mais fácil, quando existe */
      if (fraco) x = viz(x, -1, [...r, ...usados]) || x;
      out.push(x);
      continue;
    }
    const t = viz(x, -1, [...r, ...usados]);
    if (t && !sai(t) && temEq(t, cs)) {
      usados.push(t);
      out.push(t);
    }
  }
  return { out, sai };
}
/* Treino recebido: os exercícios que vieram, com as mesmas travas; nada é acrescentado */
function sessaoRecebida(itens: ItemManual[], d: number, cs: boolean) {
  const p = pf();
  const serve = (x: string) => window.Recebidos!.serve(x, cs) && !p.fora.includes(x);
  const lista: string[] = [];
  for (const { id } of itens) {
    const troca = p.troca[id];
    const x = troca && serve(troca) ? troca : serve(id) ? id : (SEM[id] || []).find(serve) || '';
    if (x && !lista.includes(x)) lista.push(x);
  }
  const { out } = semDor(lista, cs, d);
  return out.length ? out : ['alongar'];
}
/* Tira o que a pessoa não quer e inclui o que ficou para este treino */
function ajustarRotina(lista: string[], p: Perfil, cs: boolean) {
  const r = lista.filter((x: string) => !p.fora.includes(x));
  for (const x of p.depois) {
    if (EX[x] && !r.includes(x) && !p.fora.includes(x) && podeEx(x) && temEq(x, cs) && !doeu(x))
      r.push(x);
  }
  return r.length ? r : ['alongar'];
}
/* Exercício que doeu 2 vezes ou mais em 60 dias sai do treino, trocado por um mais fácil quando houver */
let tirados: string[] = [];
let poupados: string[] = [];
const doeu = (id: string) => {
  const de = Date.parse(today()) - 60 * 864e5;
  const dias = Object.values(docs)
    .filter(
      v =>
        Date.parse(v.date!) >= de &&
        ((v.type == 'treino' && v.fb == 'dor' && v.dor?.includes(id)) ||
          (v.type == 'dor' && v.id == id)),
    )
    .map(v => v.date);
  return new Set(dias).size >= 2;
};
/* Exercícios que não combinam com a limitação informada */
function podeEx(id: string) {
  const p = pf(),
    g = p.care.d.gest;
  return (
    !(
      (p.lim.includes('joelho') &&
        ['agachamento', 'goblet', 'afundo', 'extensora', 'legpress'].includes(id)) ||
      (p.lim.includes('coluna') && ['goblet', 'terra', 'remada'].includes(id)) ||
      (p.lim.includes('ombro') &&
        [
          'parede',
          'joelhos',
          'flexao',
          'prancha',
          'pranchaj',
          'supino',
          'desenvolvimento',
        ].includes(id)) ||
      ((p.care.d.has || p.care.d.cardio) && ['prancha', 'pranchaj'].includes(id)) ||
      (g &&
        [
          'ponte',
          'ponte1',
          'extensora',
          'flexora',
          'joelhos',
          'flexao',
          'prancha',
          'pranchaj',
          'inseto',
          'supino',
          'goblet',
          'afundo',
        ].includes(id))
    ) && !vetado(id)
  );
}
const viz = (id: string, d: number, ids: string[]) => {
  const q = FILA.find(f => f.includes(id));
  const p = pf();
  /* "mais difícil" não vale para quem evolui devagar, nem passa do nível da pessoa */
  if (!q || p.pend || (d > 0 && (lento(p) || evo()[id]?.dor || cansou(id)))) return '';
  /* com 70 anos ou mais, ou IMC 40 ou mais, não oferece nível difícil */
  const teto = +p.idade >= 70 || imc(p) >= 40 ? 2 : 3;
  for (let i = q.indexOf(id) + d; i >= 0 && i < q.length; i += d)
    if (
      PESO_NIVEL(q[i]) <= teto &&
      (d < 0 || NV[q[i]] <= L[p.nivel] + 2) &&
      podeEx(q[i]) &&
      temEq(q[i], onde() == 'academia') &&
      !doeu(q[i]) &&
      !ids.includes(q[i])
    )
      return q[i];
  return '';
};
function trocar(de: string, para: string) {
  if (!ready()) return;
  const t: Record<string, string> = { ...base().troca },
    b = Object.keys(t).find(k => t[k] == de) || de;
  if (b == para) delete t[b];
  else t[b] = para;
  save('perfil', { ...(prof || {}), troca: t });
  const el = $('exList').querySelector(`details[data-ex="${para}"]`);
  if (el) {
    el.open = true;
    el.querySelector('summary')!.focus();
  }
  toast('Trocado por ' + EX[para].n.toLowerCase() + '.');
}
const dose = (): Dose => {
  const p = pf(),
    l = L[p.nivel],
    h = p.care.d.has || p.care.d.cardio;
  return {
    sets: h ? Math.min(3, l + 2) : Math.min(p.care.d.gest ? 3 : 4, [2, 3, 4][l]),
    reps: [10, 12, 12][l],
    sec: h ? 20 : [20, 30, 45][l],
    rest: descansoEscolhido((h ? 90 : [60, 60, 75][l]) + (window.Foco?.descanso(p) || 0), p),
  };
};
