// Junta o que o plano de avisos precisa saber, a partir dos dados do aparelho.
(() => {
  const escolha = () => Guardado.lerJson<EscolhaAvisos>('passo-prato-avisos', {} as EscolhaAvisos);

  function dia(d: string): DiaDoAviso {
    const p = pfDia(d);
    const wd = D8(d).getDay();
    const x = planOf(d, weekPlan());
    const treino =
      x.k == 'descanso' || p.care.block ? '' : horaTreino(wd, duracaoDo(x, wd, d), d)?.h || '';
    const podeAgua = !p.care.noWater && !p.care.d.renal;
    const horas = podeAgua ? window.Lembretes.horariosDeAgua(p) : [];
    const feitas = mealsOf(d).map(([, v]) => v.name);
    const compromissos = window.Especiais?.compromissos(p.compromissos, d) ?? p.compromissos;
    return {
      treino,
      treinou: !!docs['treino-' + d],
      refeicoes: [p.hcafe, p.halm, p.hlan, p.hjan].map((h, i) => (naoDa(p, i, wd) ? '' : h)),
      comeu: MENU.map(m => feitas.includes(m[0])),
      agua: horas.length > 1 ? [horas[0], horas[2] ?? horas[1]] : horas,
      copos: window.Agua.doDia(docs, d),
      deitar: p.hdorme,
      hora: p.hora,
      acorda: emMin(p.hacorda || p.hcafe || '07:00'),
      dorme: emMin(p.hdorme || '23:00'),
      ocupado: window.Rotina.ocupado(compromissos, wd),
    };
  }

  /* dor recente, doença ou remédio: frase calma */
  function calmo(p: ReturnType<typeof pf>, hoje: string) {
    const desde = soma(hoje, -3);
    const doeu = Object.values(docs).some(
      v => (v.type == 'dor' || v.fb == 'dor') && v.date! >= desde,
    );
    return doeu || Object.values(p.care.d).some(Boolean) || Object.values(p.care.m).some(Boolean);
  }

  function contexto(): ContextoAvisos {
    const p = pf();
    const hoje = today();
    const ultimoTreino = treinosFeitos()
      .map(t => t.date!)
      .sort()
      .at(-1);
    return {
      agora: Date.now(),
      hoje,
      escolha: escolha(),
      nome: (window.Nomes?.arrumar(p.nome) || '').split(' ')[0],
      calmo: calmo(p, hoje),
      semComida: !!p.care.d.ta,
      ultimoTreino,
      dia,
      dizer: (k, dados, onde) => Frases.dizer(k, dados, onde),
      dados: (tipo, d) => {
        if (tipo != 'treino') return {} as DadosFrase;
        const x = planOf(d, weekPlan());
        return {
          min: duracaoDo(x, D8(d).getDay(), d) || 30,
          dias: ultimoTreino ? Math.round((Date.parse(d) - Date.parse(ultimoTreino)) / 864e5) : 0,
        };
      },
    };
  }

  window.AvisosDados = { escolha, contexto };
})();
