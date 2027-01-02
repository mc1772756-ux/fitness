/* Funções aos poucos: o que a pessoa usa sobe, o que nunca abre vai para "Mais". Sem tela. */
(() => {
  /* quantos dias para trás contam */
  const JANELA = 28;
  /* cartão novo fica no lugar pelo menos este tempo */
  const CARENCIA = 14;
  /* nunca recolhem */
  const SEMPRE = ['remedios'];
  /* só passa na frente quem foi usado estes dias a mais: evita troca à toa */
  const FOLGA = 2;

  const DIA = 864e5;
  const dias = (de: string, ate: string) => Math.round((Date.parse(ate) - Date.parse(de)) / DIA);
  function segunda(hoje: string) {
    const t = Date.parse(hoje);
    const desde = (new Date(t).getUTCDay() + 6) % 7;
    return new Date(t - desde * DIA).toISOString().slice(0, 10);
  }

  const vazio = (): EstadoUso => ({ visto: {}, dias: {}, ordem: {}, mais: {} });
  const recentes = (lista: string[] | undefined, hoje: string) =>
    (lista || []).filter(d => dias(d, hoje) < JANELA);

  function abrir(e: EstadoUso | null, id: string, hoje: string): EstadoUso {
    const s = e || vazio();
    const lista = recentes(s.dias[id], hoje);
    if (!lista.includes(hoje)) lista.push(hoje);
    return { ...s, dias: { ...s.dias, [id]: lista } };
  }

  /* a ordem da semana, partindo da anterior */
  function ordenar(ids: string[], antes: string[], n: (id: string) => number) {
    const base = antes.filter(i => ids.includes(i));
    base.push(...ids.filter(i => !base.includes(i)));
    const saida: string[] = [];
    for (const id of base) {
      const p = saida.findIndex(x => n(id) >= n(x) + FOLGA);
      saida.splice(p < 0 ? saida.length : p, 0, id);
    }
    return saida;
  }

  /* abas: todos os cartões de cada uma; visiveis: os que o perfil mostra hoje */
  function atualizar(
    e: EstadoUso | null,
    abas: Record<string, string[]>,
    visiveis: string[],
    hoje: string,
  ): EstadoUso {
    const s = e || vazio();
    const visto = { ...s.visto };
    for (const id of visiveis) visto[id] ||= hoje;
    const semana = segunda(hoje);
    /* a arrumação muda no máximo uma vez por semana */
    if (!s.semana || semana <= s.semana) return { ...s, visto, semana: s.semana || semana };
    const ordem: Record<string, string[]> = {},
      mais: Record<string, string[]> = {};
    const n = (id: string) => recentes(s.dias[id], hoje).length;
    for (const [aba, ids] of Object.entries(abas)) {
      const velho = (id: string) => !!visto[id] && dias(visto[id]!, hoje) >= CARENCIA;
      /* quem não abriu nada na aba não perde a tela toda para o "Mais" */
      mais[aba] = ids.some(n) ? ids.filter(id => velho(id) && !n(id) && !SEMPRE.includes(id)) : [];
      ordem[aba] = ordenar(ids, s.ordem[aba] || [], n);
    }
    return { ...s, visto, semana, ordem, mais };
  }

  window.UsoRegras = { abrir, atualizar };
})();
