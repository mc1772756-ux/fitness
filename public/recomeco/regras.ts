// Recomeço de ano: metas de 7 dias, qual sugerir e a contagem pelos registros. Sem tela.
(() => {
  const METAS: Record<IdMeta, MetaRecomeco> = {
    mexer: { nome: 'Treinar em 3 dias', alvo: 3, como: 'Vale treino ou caminhada feitos no app.' },
    sono: { nome: '4 noites de 7 horas', alvo: 4, como: 'Vale o que você responder sobre o sono.' },
    agua: { nome: '4 copos de água em 5 dias', alvo: 5, como: 'Conta os copos anotados.' },
    comida: { nome: 'Anotar 1 refeição em 5 dias', alvo: 5, como: 'Só anotar, sem julgamento.' },
  };
  const soma = (dia: string, n: number) => SonoAnalise.somaDia(dia, n);
  const dias = (de: string, n: number) => Array.from({ length: n }, (_, i) => soma(de, i));

  function feitoEm(id: IdMeta, docs: Record<string, Registro>, dia: string): boolean {
    if (id == 'mexer') return !!docs['treino-' + dia];
    if (id == 'agua') return Agua.doDia(docs, dia) >= 4;
    if (id == 'sono') {
      const s = docs['sono-' + dia];
      return !!s && (s.h ? +s.h >= 7 : s.como == 'bem');
    }
    return Object.values(docs).some(v => v.type == 'meal' && v.date == dia && !v.bebida);
  }

  const permitidas = (t: TravasRecomeco): IdMeta[] =>
    (Object.keys(METAS) as IdMeta[]).filter(
      id => !(id == 'mexer' && t.semTreino) && !(id == 'agua' && t.semAgua),
    );

  // Olha as 4 semanas antes de hoje e aponta o que mais faltou, dizendo por quê.
  function sugerir(docs: Record<string, Registro>, hoje: string, t: TravasRecomeco) {
    const antes = dias(soma(hoje, -28), 28);
    const conta = (id: IdMeta) => antes.filter(d => feitoEm(id, docs, d)).length;
    const pode = permitidas(t);
    const treinos = conta('mexer'),
      noites = antes.filter(d => docs['sono-' + d]?.como || docs['sono-' + d]?.h).length,
      curtas = noites - conta('sono'),
      agua = conta('agua'),
      comida = conta('comida');
    const vezes = (n: number) => (n > 1 ? `${n} treinos` : `${n || 'nenhum'} treino`);
    const opcoes: [boolean, IdMeta, string][] = [
      [treinos < 8, 'mexer', `Nas últimas 4 semanas o app viu ${vezes(treinos)}.`],
      [
        noites >= 5 && curtas / noites >= 0.4,
        'sono',
        `${curtas} de ${noites} noites foram curtas.`,
      ],
      [agua < 10, 'agua', `A água chegou a 4 copos em ${agua} dos últimos 28 dias.`],
      [comida < 14, 'comida', `Você anotou comida em ${comida} dos últimos 28 dias.`],
    ];
    const achada = opcoes.find(([vale, id]) => vale && pode.includes(id));
    if (achada) return { id: achada[1], porque: achada[2] };
    return { id: pode[0], porque: 'Você vem bem. Esta é para manter o ritmo.' };
  }

  // Situação da meta em andamento; null quando não há (ou ficou esquecida há 3 semanas).
  function andamento(docs: Record<string, Registro>, hoje: string) {
    const m = (docs.recomeco || {}) as MemoriaRecomeco;
    if (!m.meta || !METAS[m.meta] || !m.ini) return null;
    const dia = Math.round((Date.parse(hoje) - Date.parse(m.ini)) / 864e5) + 1;
    if (!(dia >= 1 && dia <= 21)) return null;
    const semana = dias(m.ini, 7);
    // o que a pessoa corrigiu com um toque vale sobre os registros
    const marcas = semana.map(d => m.ajustes?.[d] ?? feitoEm(m.meta!, docs, d));
    return {
      id: m.meta,
      dia: Math.min(dia, 7),
      fim: dia > 7,
      datas: semana,
      marcas,
      feitos: marcas.filter(Boolean).length,
    };
  }

  // Os ajustes depois de tocar num dia; igual ao registro, o ajuste deixa de existir.
  function trocarDia(docs: Record<string, Registro>, hoje: string, dia: string) {
    const a = andamento(docs, hoje),
      i = a ? a.datas.indexOf(dia) : -1,
      ajustes = { ...((docs.recomeco || {}) as MemoriaRecomeco).ajustes };
    if (!a || i < 0 || dia > hoje) return ajustes;
    if (!a.marcas[i] == feitoEm(a.id, docs, dia)) delete ajustes[dia];
    else ajustes[dia] = !a.marcas[i];
    return ajustes;
  }

  // Só se começa em janeiro; uma semana em andamento pode terminar em fevereiro.
  function aberto(docs: Record<string, Registro>, hoje: string) {
    const m = (docs.recomeco || {}) as MemoriaRecomeco;
    if (m.fora == hoje.slice(0, 4)) return false;
    return hoje.slice(5, 7) == '01' || !!andamento(docs, hoje);
  }

  const ativo = (docs: Record<string, Registro>, hoje: string) =>
    aberto(docs, hoje) && andamento(docs, hoje)?.fim === false;

  window.Recomeco = {
    METAS,
    permitidas,
    sugerir,
    andamento,
    trocarDia,
    aberto,
    ativo,
  };
})();
