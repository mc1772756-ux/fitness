// Monta os avisos dos próximos 14 dias: quando e qual frase. Só contas, sem tela nem rede.
// Nunca de madrugada, nem em horário ocupado, nem do que já foi feito.
(() => {
  const DIAS = 14;
  /* a partir daqui o app supõe que a pessoa não voltou: um aviso de saudade por dia */
  const SUMIU = 3;
  const ESPACA = 7;
  const CEDO = 5 * 60;
  const MAX_ADIAR = 90;
  const PERTO = 30;
  const REFEICAO = ['cafe', 'almoco', '', 'jantar'];
  const TITULO: Record<string, string> = {
    treino: 'Treino',
    cafe: 'Café da manhã',
    almoco: 'Almoço',
    jantar: 'Jantar',
    agua: 'Água',
    deitar: 'Hora de dormir',
    volta: 'Passo e Prato',
  };
  const ABRIR: Record<string, string> = {
    treino: 'exercicio',
    cafe: 'dieta',
    almoco: 'dieta',
    jantar: 'dieta',
    agua: 'dieta',
    deitar: 'sono',
    volta: 'inicio',
  };

  const emMinutos = (h: string) => {
    const [a, b] = (h || '').split(':').map(Number);
    return a * 60 + (b || 0);
  };
  const somaDia = (dia: string, n: number) => {
    const [a, m, d] = dia.split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
  };
  const distancia = (de: string, ate: string) =>
    Math.round((Date.parse(ate) - Date.parse(de)) / 864e5);
  const noRelogio = (dia: string, min: number) => {
    const [a, m, d] = dia.split('-').map(Number);
    return new Date(a, m - 1, d, 0, min).getTime();
  };

  /* dentro de um compromisso, espera ele acabar; longe demais ou tarde demais, não avisa */
  function ajustar(min: number, d: DiaDoAviso) {
    let t = min;
    const ocupados = [...d.ocupado].sort((a, b) => a[0] - b[0]);
    for (const [de, ate] of ocupados) if (t >= de && t < ate) t = ate + 1;
    const acorda = Math.max(CEDO, d.acorda);
    const dorme = d.dorme <= d.acorda ? 1439 : d.dorme;
    return t - min > MAX_ADIAR || t < acorda || t > dorme ? null : t;
  }

  function aviso(c: ContextoAvisos, dia: string, tipo: string, min: number, frase: string) {
    const dados = c.dados(tipo, dia);
    const chave = c.calmo ? 'avisos.calmo.' + frase : 'avisos.' + frase;
    let texto = c.dizer(chave, dados, { hoje: dia, ocasiao: tipo + dia + min });
    /* o nome entra dia sim, dia não */
    if (c.nome && !c.calmo && +dia.slice(8) % 2)
      texto = `${c.nome}, ${texto.charAt(0).toLowerCase()}${texto.slice(1)}`;
    return {
      quando: noRelogio(dia, min),
      tipo,
      titulo: TITULO[tipo],
      texto,
      abrir: ABRIR[tipo],
    };
  }

  function doDia(c: ContextoAvisos, dia: string, n: number): Aviso[] {
    const d = c.dia(dia);
    const e = c.escolha;
    const saida: Aviso[] = [];
    const por = (tipo: string, min: number | null, frase: string) => {
      const t = min == null ? null : ajustar(min, d);
      if (t != null) saida.push(aviso(c, dia, tipo, t, frase));
    };
    if (n >= SUMIU) {
      if (n >= ESPACA && !(n % 2)) return [];
      por('volta', emMinutos(d.hora), 'volta');
      return saida;
    }
    const parado = c.ultimoTreino ? distancia(c.ultimoTreino, dia) : 0;
    if (e.treino && d.treino && !d.treinou)
      por('treino', emMinutos(d.treino), !c.calmo && parado >= 3 ? 'treino.volta' : 'treino');
    if (e.refeicao && !c.semComida)
      REFEICAO.forEach((tipo, i) => {
        const h = d.refeicoes[i];
        if (tipo && h && !d.comeu[i]) por(tipo, emMinutos(h), tipo);
      });
    if (e.deitar && d.deitar) {
      let t = emMinutos(d.deitar) - 30;
      /* quem deita depois da meia-noite ainda recebe antes dela */
      if (t < CEDO) t = 23 * 60 + 30;
      por('deitar', t, 'deitar');
    }
    if (e.agua)
      d.agua.forEach((min, i) => {
        if (d.copos >= 2 * (i + 1)) return;
        const t = ajustar(min, d);
        const perto =
          t != null && saida.some(a => Math.abs(a.quando - noRelogio(dia, t)) < PERTO * 6e4);
        if (!perto) por('agua', min, 'agua');
      });
    return saida;
  }

  function montar(c: ContextoAvisos): Aviso[] {
    if (!Object.values(c.escolha).some(Boolean)) return [];
    const saida: Aviso[] = [];
    for (let n = 0; n < DIAS; n++) saida.push(...doDia(c, somaDia(c.hoje, n), n));
    return saida.filter(a => a.quando > c.agora + 6e4).sort((a, b) => a.quando - b.quando);
  }

  window.AvisosPlano = { montar, DIAS };
})();
