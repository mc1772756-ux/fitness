// Gasto de energia: dia a dia, treinos e correção aos poucos pelo peso registrado.
(() => {
  /* MET do Compêndio de Atividades Físicas 2024 (códigos 02054, 17190 e 17170) */
  const MET = { forca: 3.5, caminhada: 3.8, leve: 3 };
  /* faixas de atividade FAO/OMS/UNU: 1,40 a 1,69 leve; 1,70 a 1,99 ativa */
  const TRABALHO: Record<string, number> = { sentado: 1.4, pe: 1.55, pesado: 1.7 };
  const TETO = 1.9;
  const PASSO = 100;
  const MAXIMO = 300;
  const DIAS = 21; // menos que isso é quase só água
  const JANELA = 42;
  const PESAGENS = 4;

  // Gasto além do repouso, que já está na conta do corpo parado.
  const kcal = (met: number, peso: number, min: number) =>
    Math.round(((met - 1) * peso * min) / 60 / 10) * 10;

  const met = (tipo: string, p: any) =>
    tipo === 'forca' ? MET.forca : p.pend || +p.idade >= 65 ? MET.leve : MET.caminhada;

  // Sem resposta sobre o trabalho, vale a conta antiga (antigo).
  function fator({ trabalho, antigo, semana, bmr }: any) {
    const base = TRABALHO[trabalho];
    if (!base) return antigo;
    return Math.min(TETO, base + semana / 7 / bmr);
  }

  const dias = (de: any, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / 864e5);

  // Uma pesagem por dia (a média), dentro da janela.
  function pesagens(docs: Record<string, Registro>, hoje: any, desde = '') {
    const porDia: Record<string, any> = {};
    for (const v of Object.values(docs)) {
      if (v?.type !== 'med' || v.k !== 'peso' || !(v.a > 0)) continue;
      const idade = dias(v.date, hoje);
      if (idade < 0 || idade > JANELA || v.date! < desde) continue;
      (porDia[v.date!] ||= []).push(+v.a);
    }
    return Object.keys(porDia)
      .sort()
      .map(d => [d, porDia[d].reduce((s: any, x: any) => s + x, 0) / porDia[d].length]);
  }

  // Tendência em % do peso por semana (reta que melhor acompanha todas as pesagens).
  function ritmo(lista: any) {
    if (lista.length < PESAGENS) return null;
    const x = lista.map(([d]: any) => dias(lista[0][0], d));
    if (x.at(-1) < DIAS) return null;
    const y = lista.map((v: any) => v[1]);
    const media = (a: any) => a.reduce((s: any, v: any) => s + v, 0) / a.length;
    const mx = media(x),
      my = media(y);
    const cima = x.reduce(
      (s: number, v: number, i: string | number) => s + (v - mx) * (y[i] - my),
      0,
    );
    const baixo = x.reduce((s: number, v: number) => s + (v - mx) ** 2, 0);
    return ((cima / baixo) * 7 * 100) / my;
  }

  // Faixa esperada de cada plano: perder, manter ou ganhar.
  const faixa = (f: any) => (f < 1 ? [-1, -0.25] : f > 1 ? [0.1, 0.5] : [-0.25, 0.25]);

  // Fase do plano. O ajuste só vale na fase em que foi feito: o corte de quem perdia peso
  // não continua quando a meta vira manutenção.
  const fase = (f: any) => (f < 1 ? 'perder' : f > 1 ? 'ganhar' : 'manter');
  const FASE_DO_OBJETIVO: Record<string, string> = {
    emagrecer: 'perder',
    musculo: 'ganhar',
    saude: 'manter',
  };
  const vale = (ajuste: any, obj: string | number, f: any) =>
    ajuste?.obj === obj && (ajuste.fase || FASE_DO_OBJETIVO[obj]) === fase(f);

  const atual = (ajuste: any, obj: any, f: any) => (vale(ajuste, obj, f) ? +ajuste.kcal || 0 : 0);

  // Devolve o novo ajuste a propor, ou null.
  function propor({ docs, hoje, ajuste, obj, f, meta, piso }: any) {
    const antes = vale(ajuste, obj, f) ? ajuste : null;
    if (antes && dias(antes.date, hoje) < DIAS) return null;
    const r = ritmo(pesagens(docs, hoje, antes?.date));
    if (r === null) return null;
    const [min, max] = faixa(f);
    const passo = r > max ? -PASSO : r < min ? PASSO : 0;
    if (!passo || (passo < 0 && meta + passo < piso)) return null;
    const total = atual(ajuste, obj, f) + passo;
    if (Math.abs(total) > MAXIMO) return null;
    return { kcal: total, passo, ritmo: r };
  }

  globalThis.Energia = { kcal, met, fator, pesagens, ritmo, propor, atual, fase };
})();
