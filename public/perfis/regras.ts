// Perfil da entrada no dia a dia: qual vale, a ordem do Início e a meta da semana. Só contas.
(() => {
  const ORDEM: Record<string, string[]> = {
    iniciante: ['exercicio', 'agua', 'dieta', 'sono'],
    saude: ['exercicio', 'agua', 'dieta', 'sono'],
    musculo: ['dieta', 'exercicio', 'sono', 'agua'],
    peso: ['dieta', 'agua', 'exercicio', 'sono'],
    forca: ['exercicio', 'sono', 'dieta', 'agua'],
    corredor: ['exercicio', 'sono', 'agua', 'dieta'],
  };
  const PRIMEIRO: Record<string, string> = {
    sono: 'sono',
    comida: 'dieta',
    folego: 'exercicio',
    forca: 'exercicio',
  };
  const VERBO: Record<string, string> = {
    agachar: 'agachar',
    empurrar: 'empurrar',
    puxar: 'puxar',
    chao: 'tirar do chão',
  };

  /* transtorno alimentar, gravidez, menor ou sem meta: sem cobrança, em qualquer perfil */
  const cuidado = (p: Perfil) =>
    !!(p.care.d.ta || p.care.d.gest || p.care.noGoal) || (+p.idade > 0 && +p.idade < 18);

  /* a saúde vale acima do perfil: quem pede cuidado vira "Saúde" */
  function id(p: Perfil) {
    const e = p.perfilEntrada || '';
    if (!e || cuidado(p)) return e && 'saude';
    const imc = +p.peso && +p.altura ? p.peso / (p.altura / 100) ** 2 : 0;
    return e == 'peso' && imc && imc < 18.5 ? 'saude' : e;
  }

  /* com doença, remédio ou dor, as frases ficam calmas */
  const calmo = (p: Perfil) => !!(p.doe?.length || p.rem?.length || p.lim?.length);

  function ordem(p: Perfil) {
    const e = id(p),
      l = ORDEM[e];
    if (!l) return [];
    const sobe = e == 'saude' && PRIMEIRO[p.cuidar];
    return sobe ? [sobe, ...l.filter(x => x != sobe)] : l;
  }

  const barra = (t: string, s: string, feito: number, total: number, un: string): MetaPerfil => ({
    t,
    s,
    feito,
    total,
    un,
  });

  function noites(c: CtxMeta) {
    const n = c.semana.filter(d => {
      const s = c.docs['sono-' + d];
      return !!s && (s.h ? s.h >= 7 : s.como == 'bem');
    }).length;
    return barra('Meta da semana', '5 noites de 7 horas ou mais', n, 5, 'noites');
  }
  const feitos = (c: CtxMeta) => c.semana.map(d => c.docs['treino-' + d]).filter(Boolean);
  const treinos = (c: CtxMeta, total: number, s: string, t = 'Meta da semana') =>
    barra(t, s, feitos(c).length, total, 'treinos');
  const dosDias = (c: CtxMeta) =>
    barra(
      'Meta da semana',
      'Anotar as refeições em 5 dias',
      c.semana.filter(c.anotou).length,
      5,
      'dias',
    );

  const cargas = (c: CtxMeta) => Object.values(c.docs).filter(v => v.type == 'carga') as Registro[];
  /* exercícios em que o peso desta semana passou o maior de antes */
  function subiram(l: Registro[], inicio: string) {
    const maior = (x: Registro[]) => Math.max(0, ...x.map(v => v.kg));
    return [...new Set(l.map(v => v.id as string))].filter(e => {
      const dele = l.filter(v => v.id == e);
      const antes = maior(dele.filter(v => v.date! < inicio));
      return antes > 0 && maior(dele.filter(v => v.date! >= inicio)) > antes;
    }).length;
  }

  function meta(p: Perfil, c: CtxMeta): MetaPerfil | null {
    const e = id(p);
    if (!ORDEM[e] || p.pend) return null;
    /* quem pede cuidado não recebe meta de treino, carga ou comida */
    if (cuidado(p)) return noites(c);
    const dias = p.dias.length || 3;
    if (e == 'peso' || (e == 'saude' && p.cuidar == 'comida')) return dosDias(c);
    /* treino bloqueado: a meta não cobra exercício */
    if (p.care.block || (e == 'saude' && p.cuidar == 'sono')) return noites(c);
    if (e == 'iniciante') return treinos(c, dias, `${dias} treinos, de qualquer tamanho`);
    if (e == 'saude')
      return barra('Meta da semana', 'Mexer o corpo em 4 dias', feitos(c).length, 4, 'dias');
    if (e == 'corredor') {
      const l = feitos(c).filter(v => v!.kind == 'caminhada');
      const min = l.reduce((t, v) => t + (+v!.min || 0), 0);
      const s = `3 caminhadas ou corridas${min ? ` · ${min} minutos feitos` : ''}`;
      return barra('Meta da semana', s, l.length, 3, 'saídas');
    }
    const normal = () => treinos(c, dias, `${dias} treinos na semana`);
    if (e == 'musculo') {
      const l = cargas(c);
      if (!l.length) return { t: 'Meta da semana', s: 'Anote a carga para ver o que subiu' };
      const n = subiram(l, c.semana[0]!);
      return barra('Meta da semana', 'Subir a carga em 3 exercícios', n, 3, 'subiram');
    }
    const re = c.movimento;
    if (!re) return normal();
    const titulo = `Seu movimento: ${VERBO[p.mov]}`;
    const melhor = cargas(c)
      .filter(v => re.test(v.id))
      .sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
    const s = melhor
      ? `Melhor: ${String(melhor.kg).replace('.', ',')} kg × ${melhor.reps}`
      : 'Anote a carga para guardar o seu recorde';
    return treinos(c, dias, s, titulo);
  }

  window.PerfisRegras = { id, calmo, ordem, meta };
})();
