// Contas do "Medir pela foto": o esperado para peso, altura e sexo, e onde falta ou sobra.
(() => {
  const NOMES: Record<string, string> = {
    chest: 'Peito',
    waist: 'Cintura',
    hip: 'Quadril',
    bicep: 'Braço',
    forearm: 'Antebraço',
    thigh: 'Coxa',
    calf: 'Panturrilha',
    'shoulder-breadth': 'Largura dos ombros',
  };
  /* metade da faixa mostrada, em cm: perto do erro de 9 em cada 10 pessoas no teste */
  const FOLGA: Record<string, number> = {
    chest: 4,
    waist: 4,
    hip: 3,
    bicep: 2,
    forearm: 1.5,
    thigh: 2,
    calf: 2,
    'shoulder-breadth': 1,
  };
  /* letras do treino (HL). Cintura e quadril nunca entram como fraco ou forte. */
  const LETRA: Record<string, string> = {
    chest: 'p',
    bicep: 'b',
    forearm: 'b',
    thigh: 't',
    calf: 'k',
    'shoulder-breadth': 's',
  };
  /* estas medidas a foto erra mais: só apontam falta ou sobra com a fita */
  const SO_FITA = ['bicep', 'forearm'];
  const ORDEM: Record<string, string[]> = {
    musculo: ['chest', 'bicep', 'shoulder-breadth', 'thigh', 'calf', 'forearm'],
    outro: ['thigh', 'calf', 'chest', 'bicep', 'shoulder-breadth', 'forearm'],
  };
  /* corte de 3% do esperado, o mesmo do teste */
  const CORTE = 0.03;

  const imc = (p: Perfil) => +p.peso / (+p.altura / 100) ** 2;
  const dados = (p: Perfil) => [+p.altura, +p.peso, p.sexo === 'm' ? 1 : 0, imc(p)];

  /* o que a conta espera para este peso, altura e sexo (regressão do treino) */
  function esperado(cfg: CfgCorpo, p: Perfil) {
    const v = dados(p);
    const b = cfg.base;
    const termos = b.expoentes.map(
      (e, i) => (e.reduce((t, n, j) => t * v[j]! ** n, 1) - b.media[i]!) / b.escala[i]!,
    );
    return cfg.medidas.map((_, m) =>
      termos.reduce((t, x, i) => t + x * b.coef[m]![i]!, b.fixo[m]!),
    );
  }
  const entrada = (cfg: CfgCorpo, p: Perfil) =>
    dados(p).map((x, i) => (x - cfg.media_dados[i]!) / cfg.desvio_dados[i]!);

  /* uma saída da rede por par de fotos; vale a média */
  function ler(cfg: CfgCorpo, p: Perfil, saidas: SaidaCorpo[]) {
    const base = esperado(cfg, p);
    const lidas: Record<string, LidaCorpo> = {};
    cfg.medidas.forEach((m, i) => {
      const media = (f: (s: SaidaCorpo) => number) =>
        saidas.reduce((t, s) => t + f(s), 0) / saidas.length;
      const cm = base[i]! + media(s => s.desvio[i]! * cfg.sd[i]!);
      const duvida = media(s => Math.exp(s.log_duvida[i]!) * cfg.sd[i]!) / cm;
      lidas[m] = { cm: Math.round(cm * 2) / 2, fita: !(duvida <= cfg.limite_duvida[m]!) };
    });
    return lidas;
  }

  /* falta ou sobra, medida a medida. A fita vale mais que a foto. */
  function situacao(cfg: CfgCorpo, p: Perfil, g: CorpoGuardado) {
    const base = esperado(cfg, p);
    const falta: string[] = [];
    const forte: string[] = [];
    const ordem = ORDEM[p.obj === 'musculo' ? 'musculo' : 'outro']!;
    for (const m of ordem) {
      const fita = g.fita?.[m];
      const foto = g.foto?.[m];
      const cm = fita || (foto && !foto.fita && !SO_FITA.includes(m) ? foto.cm : 0);
      if (!cm) continue;
      const d = cm / base[cfg.medidas.indexOf(m)]! - 1;
      if (d < -CORTE) falta.push(m);
      else if (d > CORTE) forte.push(m);
    }
    return { falta, forte };
  }

  /* dor ou lesão na região: o app não oferece treinar mais */
  const DOI: Record<string, string[]> = {
    joelho: ['thigh', 'calf'],
    coluna: ['thigh'],
    ombro: ['shoulder-breadth', 'chest', 'bicep', 'forearm'],
  };
  const podeOferecer = (p: Perfil, m: string) =>
    !p.lesao && !(p.lim || []).some(l => DOI[l]?.includes(m));

  /* menor, gestante, transtorno alimentar ou quem não quer números: não aparece */
  const esconder = (p: Perfil) =>
    !!(p.care?.d.ta || p.care?.d.gest || p.care?.noGoal) ||
    p.nums === 'nao' ||
    (+p.idade > 0 && +p.idade < 18) ||
    (p.doe || []).includes('gest');

  const pronto = (p: Perfil) => !!(+p.idade >= 18 && +p.peso && +p.altura && p.sexo);

  window.CorpoContas = {
    NOMES,
    FOLGA,
    LETRA,
    SO_FITA,
    esperado,
    entrada,
    ler,
    situacao,
    podeOferecer,
    esconder,
    pronto,
  };
})();
