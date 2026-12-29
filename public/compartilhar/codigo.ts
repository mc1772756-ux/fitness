/* Treino em texto curto, para caber num QR ou num link: só exercícios, séries e repetições
   (ou segundos) e o nome, se a pessoa escrever um. O que chega é dado de fora: tudo é conferido. */
(() => {
  const MARCA = 'treino=',
    VERSAO = '1',
    MAX_ITENS = 20,
    MAX_TEXTO = 2000;

  const limparNome = (s: string) =>
    s
      .replace(/[<>`\\\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g, '')
      .trim()
      .slice(0, 30);

  const entre = (t: string, a: number, b: number) =>
    /^\d{1,3}$/.test(t || '') && +t >= a && +t <= b ? +t : 0;

  function escrever(nome: string, itens: ItemManual[]) {
    const lista = itens
      .slice(0, MAX_ITENS)
      .map(x => `${x.id}.${x.sets}.${EX[x.id].time ? x.sec : x.reps}`)
      .join(',');
    return `${VERSAO};${encodeURIComponent(limparNome(nome))};${lista}`;
  }

  /* um exercício: id.séries.quantidade. Só entra o que este app conhece e é de força */
  function item(texto: string): ItemManual | null {
    const [id, s, q, sobra] = texto.split('.');
    if (sobra !== undefined || !Object.hasOwn(EX, id) || CARDIO.includes(id)) return null;
    const tempo = !!EX[id].time;
    const sets = entre(s, 1, 5),
      n = tempo ? entre(q, 10, 90) : entre(q, 5, 20);
    if (!sets || !n) return null;
    return { id, sets, reps: tempo ? 10 : n, sec: tempo ? n : 30 };
  }

  /* aceita o link inteiro, o código solto ou uma mensagem com o link dentro */
  function ler(texto: string): TreinoLido | null {
    let t = String(texto || '').trim();
    if (!t || t.length > MAX_TEXTO) return null;
    const i = t.indexOf(MARCA);
    if (i >= 0) t = t.slice(i + MARCA.length);
    t = t.split(/\s/)[0];
    try {
      /* alguns aplicativos de mensagem trocam o ; por %3B */
      if (!t.includes(';')) t = decodeURIComponent(t);
      const [versao, nome, lista, sobra] = t.split(';');
      if (versao !== VERSAO || lista === undefined || sobra !== undefined) return null;
      const partes = lista.split(',');
      if (partes.length > MAX_ITENS) return null;
      const itens: ItemManual[] = [];
      let ignorados = 0;
      for (const parte of partes) {
        const x = item(parte);
        if (x && !itens.some(y => y.id == x.id)) itens.push(x);
        else ignorados++;
      }
      if (!itens.length) return null;
      return { nome: limparNome(decodeURIComponent(nome)), itens, ignorados };
    } catch (e) {
      Erros.anotar('compartilhar/codigo.ler', e);
      return null;
    }
  }

  const link = (codigo: string) => `${location.origin}${location.pathname}#${MARCA}${codigo}`;

  window.CodigoTreino = { escrever, ler, link, limparNome, MAX_ITENS };
})();
