/* ---------- Carga inicial ---------- */
/* Sem histórico, o app parte de um peso cauteloso e acerta pela primeira série (repetições que
   sobraram). As frações do peso corporal são escolha do app, baixas de propósito. */
(() => {
  /* quilos por quilo do corpo: homem adulto começando, por mão (ou o total, em aparelho) */
  const BASE: Record<string, number> = {
    remada: 0.11,
    terra: 0.13,
    desenvolvimento: 0.065,
    goblet: 0.11,
    legpress: 0.6,
    supino: 0.11,
    puxada: 0.38,
    remadabaixa: 0.38,
    supinochao: 0.11,
    rosca: 0.07,
    triceps: 0.07,
    elevacaofrontal: 0.04,
    remadaunilateral: 0.12,
    pullover: 0.09,
    terraunilateral: 0.08,
    elevacaolateral: 0.04,
    crucifixo: 0.065,
    crucifixoinverso: 0.04,
    tricepscoice: 0.045,
    sumopeso: 0.13,
    agachafrente: 0.08,
    agachahalter: 0.1,
    agachadesenvolve: 0.055,
    passadapeso: 0.07,
    recuopeso: 0.07,
    bulgaropeso: 0.055,
    degraupeso: 0.055,
    romeno: 0.13,
    terrasumo: 0.13,
    bomdiapeso: 0.08,
    balanco: 0.08,
    pontepeso: 0.15,
    pantpeso: 0.12,
    supinoum: 0.11,
    supinofechado: 0.08,
    supinochaoum: 0.11,
    crucifixochao: 0.065,
    desenvsentado: 0.065,
    desenvum: 0.07,
    frontalalterna: 0.04,
    lateralsentado: 0.035,
    bracoemv: 0.035,
    remadaalta: 0.07,
    roscaalterna: 0.07,
    roscaconcentrada: 0.06,
    testa: 0.055,
    frances: 0.07,
    tricepsum: 0.045,
    remadaalterna: 0.1,
    remadapalmas: 0.09,
    remadaaberta: 0.07,
    extensora: 0.3,
    flexora: 0.25,
    puxadafechada: 0.35,
    puxadareta: 0.2,
    remadacaboum: 0.16,
  };
  const PERNA = 'gtk';
  const HALTERES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30];
  const APARELHO = Array.from({ length: 40 }, (_, i) => (i + 1) * 5);
  const aparelho = (id: string) => !!(EX[id].cable || EX[id].maquina || EX[id].prop == 'press');
  const onde = () => lugar || pf().local;
  const improvisado = (id: string) =>
    !aparelho(id) && onde() == 'casa' && !pf().eqcasa.includes('halteres');

  /* "2 4 6,5" ou "2,4,6": vírgula só é decimal antes de um 5 */
  function lerPesos(texto: string) {
    return (texto || '')
      .split(/[\s;/]+|,(?!5(?!\d))/)
      .map(x => +x.replace(',', '.'))
      .filter(x => x > 0 && x <= 100)
      .sort((a, b) => a - b);
  }

  /* os pesos que dá para pegar: os da pessoa em casa, senão a escala comum */
  function degraus(id: string) {
    if (aparelho(id)) return APARELHO;
    const meus = onde() == 'casa' ? lerPesos(pf().pesos) : [];
    if (meus.length) return meus;
    if (improvisado(id)) return Array.from({ length: 40 }, (_, i) => (i + 1) / 2);
    return HALTERES;
  }

  /* para baixo: na dúvida, o mais leve */
  const caber = (id: string, kg: number) => {
    const d = degraus(id);
    return d.filter(x => x <= kg + 0.01).at(-1) ?? d[0];
  };
  const vizinho = (id: string, kg: number, sobe: boolean) => {
    const d = degraus(id);
    return (sobe ? d.find(x => x > kg) : d.filter(x => x < kg).at(-1)) ?? kg;
  };

  const cauteloso = (id: string) => {
    const p = pf(),
      c = p.care.d;
    return !!(
      c.has ||
      c.cardio ||
      c.gest ||
      p.lim.length ||
      p.lesao ||
      p.hist == 'nunca' ||
      evo()[id]?.dor
    );
  };

  /* a conta pelo perfil, ainda sem arredondar */
  function peloPerfil(id: string) {
    const p = pf(),
      idade = +p.idade,
      altura = +p.altura / 100;
    let corpo = +p.peso;
    if (!BASE[id] || !corpo || !idade) return null;
    /* gordura não levanta peso: conta no máximo o peso de IMC 27 */
    corpo = Math.min(corpo, altura ? 27 * altura * altura : 100);
    let kg = corpo * BASE[id];
    if (p.sexo != 'm') kg *= PERNA.includes(HL[id]?.[0] || '-') ? 0.7 : 0.55;
    kg *= [1, 1.35, 1.7][L[p.nivel]] || 1;
    kg *= idade < 18 ? 0.6 : idade >= 65 ? 0.7 : idade >= 50 ? 0.85 : 1;
    return cauteloso(id) ? kg * 0.75 : kg;
  }

  /* quanto a pessoa levanta, comparado com a conta, em exercícios parecidos */
  function aprendido(id: string) {
    const outros = Object.keys(BASE).filter(
      x => x != id && EX[x] && aparelho(x) == aparelho(id) && cargas(x).length,
    );
    const mesmo = outros.filter(x => HL[x]?.[0] == HL[id]?.[0]);
    const razoes = (mesmo.length ? mesmo : outros)
      .map(x => {
        const conta = peloPerfil(x);
        return conta ? cargas(x).at(-1)!.kg / conta : 0;
      })
      .filter(r => r > 0)
      .sort((a, b) => a - b);
    if (!razoes.length) return null;
    const meio = razoes[Math.floor((razoes.length - 1) / 2)];
    return Math.min(cauteloso(id) ? 1.2 : 1.8, Math.max(0.6, meio));
  }

  function inicial(id: string) {
    const conta = peloPerfil(id);
    return conta ? caber(id, conta * (aprendido(id) ?? 1)) : null;
  }

  /* depois da primeira série: sobrou muito sobe um degrau; faltou, baixa */
  function ajustar(id: string, kg: number, reps: number, rir: number, alvo: number) {
    const sobe = rir >= 3 && reps >= alvo && !pf().care.d.gest;
    const desce = rir == 0 || reps < alvo - 3;
    if (!sobe && !desce) return { kg, txt: 'Peso certo, mantenha.' };
    const novo = vizinho(id, kg, sobe);
    if (novo == kg) return { kg, txt: 'Mantenha este peso.' };
    return { kg: novo, txt: sobe ? 'Sobrou bastante, subiu.' : 'Pesado, baixou.' };
  }

  /* "4 kg em cada mão" */
  function texto(id: string, kg: number) {
    const e = EX[id];
    const fim = aparelho(id) || e.um || e.side ? '' : ' em cada mão';
    return `${virgula(kg)} kg${fim}`;
  }

  window.CargaInicial = { inicial, ajustar, texto, improvisado, lerPesos };
})();
