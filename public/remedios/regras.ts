/* Encaixe entre remédios e refeições. Só contas: não lê nem escreve na tela. */
const Encaixe = (() => {
  const limpo = (s?: string | null) =>
    String(s || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  const min = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  const hora = (m: number) => {
    const t = ((m % 1440) + 1440) % 1440;
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  /* acha pelo nome digitado; o apelido mais comprido vence ("semaglutida oral" e "semaglutida") */
  function achar(texto: string) {
    const t = ` ${limpo(texto).replace(/[^a-z0-9]+/g, ' ')} `;
    let melhor: InfoRemedio | null = null,
      tam = 0;
    for (const r of window.REMEDIOS)
      for (const n of r.nomes) {
        const a = limpo(n)
          .replace(/[^a-z0-9]+/g, ' ')
          .trim();
        if (a.length > tam && t.includes(` ${a} `)) {
          melhor = r;
          tam = a.length;
        }
      }
    return melhor;
  }
  const SEM: Record<string, EvitarNaRefeicao> = {
    ferro: {
      comidas: ['leite', 'iogurte', 'queijo', 'mussarela', 'ricota', 'ovo', 'ovof'],
      nome: /caf[eé](?! da manh)|\bch[aá]\b|leite|iogurte/i,
    },
  };

  /* horas que o remédio b precisa guardar do remédio a: [antes, depois, regra específica?] */
  function faixa(a: RemedioNaConta, b: RemedioNaConta): [number, number, boolean] {
    const e = a.info?.longe?.[b.info?.g!] || a.info?.longe?.[limpo(b.info?.nome)];
    const geral = a.info?.longe?.todos || [0, (a.info?.so || 0) / 60];
    return e
      ? ([...e, true] as unknown as [number, number, boolean])
      : ([...geral, false] as unknown as [number, number, boolean]);
  }
  /* minutos de um horário ao outro pelo lado mais curto: de 23:30 a 01:00 são 90 */
  const distancia = (de: number, ate: number) => ((((ate - de + 720) % 1440) + 1440) % 1440) - 720;
  const colide = (a: RemedioNaConta, b: RemedioNaConta, t: number) => {
    const [antes, depois] = faixa(a, b);
    const d = distancia(a.t, t);
    return d >= 0 ? d < depois * 60 : -d < antes * 60;
  };
  /* primeiro horário, a partir de "de", que respeita todos os outros; nunca de madrugada.
     Remédio tomado com comida só vai para horário de refeição. */
  function vaga(m: RemedioNaConta, de: number, itens: RemedioNaConta[], refeicoes: number[]) {
    const comComida = m.q == 'com' || m.q == 'depois';
    const meias = Array.from({ length: 48 }, (_, k) => k * 30);
    const opcoes = comComida ? refeicoes : [...refeicoes, ...meias];
    const livre = (t: number) =>
      t >= Math.max(de, 360) &&
      t <= 1380 &&
      itens.every(o => o === m || (!colide(o, m, t) && !colide({ ...m, t }, o, o.t)));
    return opcoes.filter(livre).sort((x: number, y: number) => x - y)[0] ?? null;
  }

  /* lista: [{n, h, r}] cadastrada; refeicoes: [{i, nome, h}] que a pessoa faz hoje */
  function analisar(lista: RemedioDaPessoa[], refeicoes: RefeicaoDoDia[]) {
    const notas: Record<string, string[]> = {},
      novaHora: Record<string, number> = {},
      sem: Record<string, EvitarNaRefeicao> = {},
      conflitos: { texto: string; sugestao?: string }[] = [],
      itens = lista.map((m): RemedioNaConta => {
        const info = achar(m.n);
        /* sem informação, vale o que a pessoa leu na receita */
        const q = info?.q || m.r || '';
        const w = info?.w ?? (q == 'jejum' || q == 'antes' ? 30 : 0);
        return { n: m.n.trim(), h: m.h, t: min(m.h), info, q, w };
      });
    const nota = (i: string | number, texto: string) => (notas[i] ??= []).push(texto);
    const horaDe = (r: RefeicaoDoDia) => novaHora[r.i] ?? min(r.h);
    const conflito = (m: RemedioNaConta, texto: string, sugestao: string) =>
      conflitos.push({ texto, sugestao: m.info && !m.info.risco ? sugestao : '' });

    /* 1) o app ajusta a refeição: horário e conteúdo */
    /* os de jejum por último: as refeições já estão no horário novo */
    const jejum = (m: RemedioNaConta) => (m.q == 'jejum' || m.q == 'antes' ? 1 : 0);
    for (const m of [...itens].sort((a, b) => jejum(a) - jejum(b))) {
      if (!refeicoes.length) break;
      const perto = [...refeicoes].sort(
        (a, b) => Math.abs(horaDe(a) - m.t) - Math.abs(horaDe(b) - m.t),
      )[0];
      const dist = Math.abs(horaDe(perto) - m.t);
      if (m.q == 'jejum' || m.q == 'antes') {
        const antes = refeicoes.find(r => horaDe(r) <= m.t && m.t - horaDe(r) < 120);
        const depois = refeicoes.find(r => horaDe(r) > m.t);
        if (antes)
          conflito(
            m,
            `${m.n} é ${m.q == 'jejum' ? 'em jejum' : 'antes de comer'}, mas está às ${m.h}, ` +
              `pouco depois do ${antes.nome.toLowerCase()}.`,
            `${m.n} às ${hora(horaDe(refeicoes[0]) - m.w)}, antes de comer.`,
          );
        else if (depois && horaDe(depois) - m.t < m.w) {
          novaHora[depois.i] = m.t + m.w;
          nota(depois.i, `Coma a partir das ${hora(m.t + m.w)}: ${m.n} é em jejum, às ${m.h}.`);
        } else if (depois) {
          const como = m.q == 'jejum' ? 'em jejum, antes' : 'antes';
          nota(depois.i, `${m.n} às ${m.h}, ${como} desta refeição.`);
        }
      } else if (m.q == 'com' || m.q == 'depois') {
        const como = m.q == 'com' ? 'junto com esta refeição' : 'logo depois desta refeição';
        if (dist <= 45) nota(perto.i, `${m.n} (${m.h}): tome ${como}.`);
        else if (dist <= 150) {
          novaHora[perto.i] = m.t;
          nota(perto.i, `Faça esta refeição às ${m.h}: ${m.n} é para tomar ${como}.`);
        } else
          conflito(
            m,
            `${m.n} é para tomar com comida, mas às ${m.h} não há refeição perto.`,
            `${m.n} às ${hora(horaDe(perto))}, no ${perto.nome.toLowerCase()}, ou um lanche às ${m.h}.`,
          );
      }
    }
    for (const m of itens) {
      const regra = SEM[m.info?.sem!];
      if (!regra) continue;
      for (const r of refeicoes) {
        if (Math.abs(horaDe(r) - m.t) > 60) continue;
        sem[r.i] = regra;
        nota(r.i, `Evite ovo, leite, queijo, café e chá nesta refeição: ${m.n} é às ${m.h}.`);
      }
    }

    /* 2) o que sobra: dois remédios perto demais */
    for (const a of itens)
      for (const b of itens) {
        if (a === b || !a.info) continue;
        if (a.info.com2?.[b.info?.nome!]) conflitos.push({ texto: a.info.com2[b.info!.nome] });
        const [antes, depois, especifica] = faixa(a, b);
        const d = distancia(a.t, b.t);
        const junto = d >= 0 ? d < depois * 60 : -d < antes * 60;
        /* regra geral não repete o par que uma regra específica já cobre */
        if (!junto || (!especifica && faixa(b, a)[2])) continue;
        const quanto =
          d >= 0
            ? `${depois >= 1 ? depois + ' h' : depois * 60 + ' min'} depois`
            : `${antes} h antes`;
        const texto =
          `${a.n} (${a.h}) e ${b.n} (${b.h}) estão perto demais: ` +
          `deixe ${b.n} ${quanto} de ${a.n}.`;
        const nova = vaga(b, a.t + depois * 60, itens, refeicoes.map(horaDe));
        conflito(b, texto, nova === null ? '' : `${b.n} às ${hora(nova)}.`);
      }
    const unicos = [...new Map(conflitos.map(c => [c.texto, c])).values()];
    const horas = Object.fromEntries(Object.entries(novaHora).map(([i, m]) => [i, hora(m)]));
    return { itens, notas, horas, sem, conflitos: unicos };
  }
  return { achar, analisar, min, hora };
})();
window.Encaixe = Encaixe;
