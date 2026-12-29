/* Treinos recebidos de outra pessoa: em que dias entram, até quando e o que dá para fazer.
   Ficam no perfil (prof.recebidos), só no aparelho. As travas de saúde valem como sempre. */
(() => {
  const DATA = /^\d{4}-\d{2}-\d{2}$/;

  /* o perfil pode vir de um backup: só usa o que está no formato certo */
  const valido = (r: any): r is TreinoRecebido =>
    !!r &&
    /^R[0-9a-z]+$/.test(r.id) &&
    typeof r.nome == 'string' &&
    Array.isArray(r.dias) &&
    DATA.test(r.ini) &&
    (r.fim === '' || DATA.test(r.fim)) &&
    Array.isArray(r.itens) &&
    r.dias.every((d: unknown) => typeof d == 'number' && d >= 0 && d <= 6) &&
    r.itens.every(
      (x: any) => !!x && Object.hasOwn(EX, x.id) && [x.sets, x.reps, x.sec].every(Number.isFinite),
    );

  const todos = (): TreinoRecebido[] =>
    Array.isArray(prof?.recebidos) ? prof!.recebidos.filter(valido) : [];

  const achar = (v?: string) => (v?.[0] == 'R' ? todos().find(r => r.id == v) : undefined);

  const semana = (dt: string) => new Date(dt + 'T12:00Z').getUTCDay();

  /* o mais novo vale, quando dois caem no mesmo dia */
  const doDia = (dt: string) =>
    todos()
      .reverse()
      .find(r => r.dias.includes(semana(dt)) && dt >= r.ini && (!r.fim || dt <= r.fim));

  /* o exercício do treino recebido que está valendo naquele dia */
  function item(id: string, dt: string) {
    if (!todos().length) return undefined;
    return achar(planOf(dt).v)?.itens.find(x => x.id == id);
  }

  const nome = (v?: string) => {
    if (v?.[0] != 'R') return v || '';
    return achar(v)?.nome || 'recebido';
  };

  /* o que não combina com a saúde, o nível, os aparelhos ou o que a pessoa tirou */
  function serve(id: string, cs: boolean) {
    const p = pf();
    return podeEx(id) && temEq(id, cs) && PESO_NIVEL(id) <= L[p.nivel] + 2;
  }

  /* para a tela de receber: vale se der para fazer em algum dos lugares da pessoa */
  function cabe(id: string) {
    const p = pf();
    const lugares = p.local == 'ambos' ? [false, true] : [p.local == 'academia'];
    return !p.fora.includes(id) && !doeu(id) && lugares.some(cs => serve(id, cs));
  }

  /* semanas 0 = sem fim; sem repetir = uma semana, então cada dia marcado acontece uma vez */
  const ate = (ini: string, semanas: number) => (semanas ? somaD(ini, semanas * 7 - 1) : '');

  function guardar(lido: TreinoLido, dias: number[], semanas: number) {
    const ini = today();
    const novo: TreinoRecebido = {
      id: 'R' + Date.now().toString(36),
      nome: lido.nome,
      itens: lido.itens,
      dias,
      ini,
      fim: ate(ini, semanas),
    };
    save('perfil', { ...(prof || {}), recebidos: [...todos(), novo] });
    return novo;
  }

  function tirar(id: string) {
    save('perfil', { ...(prof || {}), recebidos: todos().filter(r => r.id != id) });
  }

  window.Recebidos = { todos, achar, doDia, item, nome, serve, cabe, ate, guardar, tirar };
})();
