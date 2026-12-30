// Plano B do dia (perto do horário) e dia parecido (noite curta ou cansaço).
(() => {
  /* minutos de agora até o horário; o aviso vale de 20 antes até 2 horas depois */
  const naJanela = (agora: number, hora: number) => agora >= hora - 20 && agora <= hora + 120;

  function planoB(hoje: string): Recado | null {
    const p = pf(),
      id = 'planob';
    if (p.care.block || p.pend || docs['treino-' + hoje] || planOf(hoje).k != 'forca') return null;
    if (Nao.calado('curto') || !Avisos.pode(id, hoje)) return null;
    const wd = Datas.semana(hoje),
      t = horaTreino(wd, mins(planOf(hoje).v!, wd, hoje), hoje),
      d = new Date();
    if (!t || !naJanela(d.getHours() * 60 + d.getMinutes(), emMin(t.h))) return null;
    const responder = (faz: () => void) => () => {
      Avisos.respondeu(id);
      faz();
    };
    return {
      id,
      pergunta: true,
      t: Frases.dizer('perguntas.planob', { h: t.h }, { hoje }),
      q: ['É a hora do treino de hoje e ele ainda não foi marcado.'],
      b: [
        { r: 'Fazer a curta', a: 'faz', faz: responder(() => Memoria.ir('exercicio', 'pouco')) },
        { r: 'Vou fazer o normal', a: 'faz', faz: responder(() => {}) },
        {
          r: 'Hoje não',
          a: 'faz',
          faz: responder(() => {
            Nao.anotar('curto');
            const para = Imprevistos.destinos({
              de: hoje,
              hoje,
              fora: () => false,
              forca: d => planOf(d).k == 'forca',
              livre: d => !docs['treino-' + d],
            })[0];
            if (para)
              toast('Passo para ' + Datas.NOME[Datas.semana(para)] + '?', 'Passar', () =>
                trocarDias(hoje, para),
              );
          }),
        },
      ],
    };
  }

  /* os últimos treinos avaliados num dia como o de hoje */
  function parecidos(
    d: Record<string, Registro>,
    hoje: string,
    marca: 'leve' | 'cansado',
  ): { n: number; bem: number } | null {
    const l = Object.values(d)
      .filter(v => v.type == 'treino' && v.date! < hoje && v[marca] && v.fb)
      .sort((a, b) => b.date!.localeCompare(a.date!))
      .slice(0, 4);
    if (l.length < 3 || l.some(v => v.fb == 'dor')) return null;
    return { n: l.length, bem: l.filter(v => v.fb != 'dificil').length };
  }

  function parecido(hoje: string): Recado | null {
    const id = 'parecido';
    const p = pf();
    if (p.care.block || p.pend || docs['treino-' + hoje] || planOf(hoje).k != 'forca') return null;
    const leve = Sono.leve(docs, hoje),
      cansado = humorDe(hoje) == 'cansado';
    if (!leve && !cansado) return null;
    const x = parecidos(docs, hoje, leve ? 'leve' : 'cansado');
    if (!x || !Avisos.pode(id, hoje)) return null;
    /* noites é feminino e dias é masculino */
    const jeito = leve
      ? { quando: 'noites curtas', ult: 'últimas', nas: 'nas', das: 'das' }
      : { quando: 'dias de cansaço', ult: 'últimos', nas: 'nos', das: 'dos' };
    const mantem = x.bem * 2 >= x.n;
    return {
      id,
      pergunta: true,
      t: Frases.dizer(
        mantem ? 'perguntas.parecidoMantem' : 'perguntas.parecidoCurta',
        { n: x.n, bem: x.bem, ...jeito },
        { hoje },
      ),
      q: [`${x.bem} de ${x.n} treinos desses dias ficaram fáceis ou na medida.`],
      b: [
        {
          r: mantem ? 'Manter' : 'Fazer a curta',
          a: 'faz',
          faz: () => {
            Avisos.respondeu(id);
            if (!mantem) Memoria.ir('exercicio', 'pouco');
          },
        },
        { r: 'Entendi', a: 'faz', faz: () => Avisos.respondeu(id) },
      ],
    };
  }

  window.Dia = { naJanela, planoB, parecidos, parecido };
})();
