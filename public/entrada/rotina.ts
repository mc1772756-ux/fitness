// Ideia 121: a rotina numa frase vira horários. Só regras; nada sai do aparelho.
(() => {
  const H =
    '(\\d{1,2})(?:\\s*(?:h|:|hrs?|horas?)\\s*(\\d{2})?)?(\\s*e meia)?' +
    '(\\s*da (?:tarde|noite|manha))?';
  type Nome = HoraRotina['n'];
  const REGRAS: [Nome, string][] = [
    ['Acordar', 'acord\\w*|levanto|desperto'],
    ['Café', 'tomo cafe|cafe(?: da manha)?'],
    ['Almoço', 'almoc\\w*'],
    ['Lanche', 'lanch\\w*'],
    ['Jantar', 'jant\\w*'],
    ['Dormir', 'durmo|deito|dormir|vou (?:para a|pra) cama'],
  ];

  /* lê a hora a partir do grupo i; "janto às 8" é à noite */
  function hora(m: RegExpMatchArray, i: number, n?: Nome) {
    let h = +m[i]!;
    const min = m[i + 1] ? +m[i + 1]! : m[i + 2] ? 30 : 0;
    const quando = m[i + 3] || '';
    const tarde =
      /tarde|noite/.test(quando) ||
      (!quando &&
        ((n == 'Jantar' && h >= 5) ||
          (n == 'Almoço' && h <= 3) ||
          (n == 'Dormir' && h >= 8) ||
          (n == 'Lanche' && h >= 2 && h <= 6)));
    if (h < 12 && tarde) h += 12;
    if (h > 23 || min > 59) return '';
    return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
  }

  const minutos = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  const relogio = (n: number) =>
    `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

  function ler(texto: string) {
    const t = ` ${window.FraseSeparar.semAcento(texto)} `
      .replace(/(ao )?meio[- ]dia e meia/g, '12:30')
      .replace(/(ao )?meio[- ]dia/g, '12:00')
      .replace(/(a )?meia[- ]noite/g, '00:00');
    const r: HoraRotina[] = [];
    const por = (n: Nome, h: string) => {
      if (h && !r.some(x => x.n == n)) r.push({ n, h });
    };
    const faixa = new RegExp(
      `(trabalh\\w*|estud\\w*|faculdade|escola|aula)[^\\d]*?\\b(?:das?|de)\\s+${H}` +
        `\\s*(?:as|ate as?|ate|a)\\s+${H}`,
    );
    const saida = new RegExp(`(trabalh\\w*|estud\\w*|saio|expediente)[^\\d]*?${H}`);
    for (const f of t.split(/[.;,\n]| e (?!meia)(?=[a-z])/)) {
      const o = faixa.exec(f);
      if (o) {
        por('Ocupado desde', hora(o, 2));
        por('Ocupado até', hora(o, 6));
        continue;
      }
      const a = saida.exec(f);
      if (a) {
        por('Ocupado até', hora(a, 2));
        continue;
      }
      if (/\bnao\b/.test(f)) continue;
      for (const [n, v] of REGRAS) {
        const m = new RegExp(`\\b(?:${v})\\b[^\\d]*?${H}`).exec(f);
        if (m) {
          por(n, hora(m, 1, n));
          break;
        }
      }
    }
    const ordem = (x: HoraRotina) =>
      minutos(x.h) + (x.n == 'Dormir' && minutos(x.h) < 300 ? 1440 : 0);
    return r.sort((a, b) => ordem(a) - ordem(b));
  }

  /* primeira brecha depois do trabalho; senão, antes dele. Longe das refeições e do sono */
  function treino(l: HoraRotina[], dura: number) {
    const de = (n: Nome) => {
      const x = l.find(q => q.n == n);
      return x ? minutos(x.h) : undefined;
    };
    const acorda = de('Acordar') ?? 420;
    let deita = de('Dormir') ?? 1380;
    if (deita < 300) deita += 1440;
    const sai = de('Ocupado até');
    const entra = de('Ocupado desde') ?? (sai === undefined ? undefined : acorda + 60);
    const refs = (['Café', 'Almoço', 'Lanche', 'Jantar'] as Nome[])
      .map(de)
      .filter(x => x !== undefined);
    const serve = (h: number) =>
      h >= acorda + 15 &&
      h + dura <= deita - 60 &&
      !refs.some(r => h < r + 90 && h + dura > r - 20) &&
      !(entra !== undefined && sai !== undefined && h < sai + 30 && h + dura > entra - 30);
    const comeca = Math.ceil(((sai ?? 1020) + 30) / 15) * 15;
    for (let h = comeca; h < 1440; h += 15) if (serve(h)) return relogio(h);
    for (let h = Math.ceil(acorda / 15) * 15; h < comeca; h += 15) if (serve(h)) return relogio(h);
    return '';
  }

  /* os campos do Perfil; o que a pessoa não disse fica como está */
  function campos(l: HoraRotina[], dura: number) {
    const o: Partial<Perfil> = {};
    const de = (n: Nome) => l.find(q => q.n == n)?.h;
    const PARA: [Nome, 'hacorda' | 'hcafe' | 'halm' | 'hlan' | 'hjan' | 'hdorme'][] = [
      ['Acordar', 'hacorda'],
      ['Café', 'hcafe'],
      ['Almoço', 'halm'],
      ['Lanche', 'hlan'],
      ['Jantar', 'hjan'],
      ['Dormir', 'hdorme'],
    ];
    for (const [n, k] of PARA) if (de(n)) o[k] = de(n)!;
    const h = treino(l, dura);
    if (h && l.length) o.hora = h;
    const desde = de('Ocupado desde'),
      ate = de('Ocupado até');
    if (desde && ate)
      o.compromissos = [{ n: 'Trabalho ou estudo', de: desde, ate, dias: [1, 2, 3, 4, 5] }];
    return o;
  }

  window.EntradaRotina = { ler, treino, campos };
})();
