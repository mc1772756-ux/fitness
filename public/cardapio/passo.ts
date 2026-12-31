// Passo da semana: quem pode ver cada passo, o que conta num dia e a meta seguinte. Sem tela.
(() => {
  const PASSOS: Record<IdPasso, MetaPasso> = {
    fruta: { nome: 'Fruta', dois: '2 frutas no dia', como: 'Fruta inteira; suco não conta.' },
    verdura: {
      nome: 'Verdura ou legume',
      dois: 'Verdura no almoço e no jantar',
      como: 'No almoço ou no jantar. Batata, mandioca e cará não contam.',
    },
    feijao: { nome: 'Feijão, lentilha ou grão-de-bico', como: 'Uma vez no dia.' },
    integral: { nome: 'Arroz ou pão integral', como: 'No lugar do branco, uma vez no dia.' },
    bebida: { nome: 'Água no lugar de refrigerante ou suco', como: 'Você marca com um toque.' },
    lanche: { nome: 'Lanche de comida de verdade', como: 'Você marca com um toque.' },
  };
  const IDS = Object.keys(PASSOS) as IdPasso[];
  const TOQUE: IdPasso[] = ['bebida', 'lanche'];
  const SO_SOMA: IdPasso[] = ['fruta', 'verdura', 'feijao'];
  const TETO = 5;

  const FRUTAS = 'banana maca laranja mamao manga morango goiaba caju cupuacu acai'.split(' ');
  const VERDURAS = (
    'salada tomate cenoura brocolis couve abobora abobrinha chuchu repolho ' +
    'beterraba vagem maxixe quiabo'
  ).split(' ');
  const FEIJOES = 'feijao preto fradinho lentilha grao'.split(' ');
  /* o que precisa sobrar para o passo fazer sentido: ao menos 2 */
  const ALIMENTOS: Partial<Record<IdPasso, string[]>> = {
    fruta: FRUTAS,
    verdura: VERDURAS,
    feijao: FEIJOES,
    integral: ['integral', 'pao'],
  };

  const norm = (t: string) =>
    t
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/-/g, ' ');

  /* ---------- Saúde: vale sempre a regra mais restrita ---------- */
  function permitidos(p: Perfil, docs: Record<string, Registro> = {}): IdPasso[] {
    const c = p.care;
    if (p.pend || c.d.ta || c.d.renal || c.d.outra) return [];
    if (c.m.glp1 && p.gi.length) return [];
    let pode = IDS;
    const so = (ids: IdPasso[]) => (pode = pode.filter(id => ids.includes(id)));
    if (c.noDef) so(['verdura']);
    if (c.d.gest || (+p.idade && +p.idade < 18)) so(SO_SOMA);
    if (imc(p) && imc(p) < 18.5) so(['fruta', 'feijao']);
    if (varfarina(p, docs)) pode = pode.filter(id => id != 'verdura');
    const veto = vetados(
      p.evitar
        .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
        .map(s => s.trim())
        .filter(s => s.length > 2),
    );
    const come = (k: string) =>
      !veto.has(k) && !(p.food[k] < 0) && !window.Alergia?.texto(p, FOOD[k]?.[0]).length;
    return pode.filter(id => !ALIMENTOS[id] || ALIMENTOS[id]!.filter(come).length >= 2);
  }

  const varfarina = (p: Perfil, docs: Record<string, Registro>) =>
    [...((docs.remedios?.lista || []) as RemedioDaPessoa[]).map(m => m.n), p.outrem || ''].some(n =>
      /varfarin|warfarin|marevan/.test(norm(n)),
    );

  /* ---------- O que foi anotado ---------- */
  let pratos = new Map<string, string[]>();
  function ingredientes(nome: string): string[] | undefined {
    if (!pratos.size)
      pratos = new Map(MENU.flatMap(([, l]) => l.map(x => [x[0], x[4].split(' ')] as const)));
    const branco = pratos.get(nome.replace(/ integral/i, ''));
    if (pratos.has(nome)) return pratos.get(nome);
    return branco?.includes('arroz') ? branco.map(k => (k == 'arroz' ? 'integral' : k)) : undefined;
  }

  const NAO_E_COMIDA = /\b(suco|refresco|nectar|sorvete|picole|bolo|geleia|torta|biscoito|bala)\b/;
  const uma = (lista: string, flags = '') =>
    new RegExp(`\\b(${lista.split(' ').join('|')})s?\\b`, flags);
  const PALAVRAS = {
    fruta: uma(
      'banana maca laranja mamao manga morango goiaba caju acai pera uva abacaxi melancia ' +
        'melao kiwi tangerina mexerica bergamota abacate ameixa pessego caqui fruta',
      'g',
    ),
    verdura: uma(
      'salada(?!.de.fruta) couve tomate(?!.seco) cenoura brocolis abobora abobrinha ' +
        'chuchu repolho beterraba vagem alface espinafre quiabo maxixe rucula agriao pepino ' +
        'berinjela legume verdura',
    ),
    feijao: /\b(feijao|feijoada|lentilha|grao de bico|homus)\b/,
    integral: /\b(arroz|pao|paes|torrada) integra/,
  };

  /* quantos alimentos do passo há num item anotado */
  function quantos(id: IdPasso, nome: string): number {
    const ks = ingredientes(nome);
    if (ks) {
      const tem = (l: string[]) => ks.filter(k => l.includes(k)).length;
      if (id == 'fruta') return tem(FRUTAS);
      if (id == 'verdura') return tem(VERDURAS);
      if (id == 'feijao') return tem(FEIJOES);
      return tem(['integral', 'pao']);
    }
    const t = norm(nome);
    if (id != 'feijao' && (NAO_E_COMIDA.test(t) || /\b(doce de|molho|extrato|sabor)\b/.test(t)))
      return 0;
    if (id == 'fruta') return t.match(PALAVRAS.fruta)?.length || 0;
    return PALAVRAS[id as 'verdura'].test(t) ? 1 : 0;
  }

  const refeicoes = (docs: Record<string, Registro>, dia: string) =>
    Object.values(docs).filter(v => v.type == 'meal' && v.date == dia && !v.bebida);

  /* almoço (0) ou jantar (1), pelo nome ou pela hora */
  function turno(m: Registro) {
    const n = norm(String(m.name || ''));
    if (/almo/.test(n)) return 0;
    if (/jant/.test(n)) return 1;
    if (/cafe|lanche|reforco/.test(n) || !m.at) return -1;
    const h = new Date(m.at).getHours();
    return h >= 11 && h < 16 ? 0 : h >= 18 ? 1 : -1;
  }

  function feitoEm(id: IdPasso, nivel: number, docs: Record<string, Registro>, dia: string) {
    if (TOQUE.includes(id)) return false;
    const comidas = refeicoes(docs, dia);
    const conta = (m: Registro) =>
      (m.items as ItemRefeicao[]).reduce((s, x) => s + quantos(id, x.n), 0);
    if (id == 'verdura')
      return new Set(comidas.filter(m => turno(m) >= 0 && conta(m)).map(turno)).size >= nivel;
    return comidas.reduce((s, m) => s + conta(m), 0) >= (id == 'fruta' ? nivel : 1);
  }

  /* ---------- A semana ---------- */
  const soma = (dia: string, n: number) => SonoAnalise.somaDia(dia, n);
  const dias = (de: string, n: number) => Array.from({ length: n }, (_, i) => soma(de, i));
  const distancia = (de: string, ate: string) =>
    Math.round((Date.parse(ate) - Date.parse(de)) / 864e5);

  function andamento(docs: Record<string, Registro>, hoje: string): AndamentoPasso | null {
    const m = (docs.passo || {}) as MemoriaPasso;
    if (m.fora || m.pausado || !m.id || !PASSOS[m.id] || !m.ini || !m.meta) return null;
    const n = distancia(m.ini, hoje) + 1;
    if (!(n >= 1)) return null;
    const semana = dias(m.ini, 7);
    const marcas = semana.map(d => m.ajustes?.[d] ?? feitoEm(m.id!, m.nivel || 1, docs, d));
    return {
      id: m.id,
      nivel: m.nivel || 1,
      meta: m.meta,
      dia: Math.min(n, 7),
      fim: n > 7,
      parado: n > 7 + 14,
      datas: semana,
      marcas,
      feitos: marcas.filter(Boolean).length,
    };
  }

  /* menos de 3 dias com registro ou toque, ou semana de viagem, doença ou festa: não conta */
  function valida(docs: Record<string, Registro>, a: AndamentoPasso) {
    const fora = Object.values(docs).some(
      v =>
        v.type == 'evento' &&
        ['viagem', 'doente', 'festa'].includes(String(v.tipo)) &&
        v.date! <= a.datas[6] &&
        String(v.ate || v.date) >= a.datas[0],
    );
    const m = docs.passo as MemoriaPasso;
    const anotados = a.datas.filter(d => refeicoes(docs, d).length || m.ajustes?.[d] != null);
    return !fora && anotados.length >= 3;
  }

  /* O que propor no fim da semana. Sem resposta ao "Como foi?", valem só os dias. */
  function resultado(docs: Record<string, Registro>, a: AndamentoPasso): ResultadoPasso {
    const m = docs.passo as MemoriaPasso;
    if (a.parado) return { conta: false, meta: Math.max(2, a.meta - 1) };
    if (!valida(docs, a)) return { conta: false, meta: a.meta };
    const antes = m.hist?.at(-1),
      seguida = antes?.id == a.id && antes.nivel == a.nivel ? antes : null,
      baixa = a.feitos < a.meta / 2;
    let meta = a.meta;
    if (a.feitos >= a.meta && m.como != 'dificil') meta = Math.min(TETO, a.meta + 1);
    else if (baixa) meta = Math.max(2, a.meta - 1);
    const firme =
      a.meta == TETO && a.feitos >= TETO && seguida?.meta == TETO && seguida.feitos >= TETO;
    return {
      conta: true,
      meta,
      firme: !!firme,
      naoEncaixou: baixa && !!seguida && seguida.feitos < seguida.meta / 2,
    };
  }

  /* dias dos últimos 14 em que o passo já acontece, e quantos têm alguma anotação */
  function historico(docs: Record<string, Registro>, hoje: string, id: IdPasso, nivel = 1) {
    const antes = dias(soma(hoje, -14), 14);
    return {
      feitos: antes.filter(d => feitoEm(id, nivel, docs, d)).length,
      anotados: antes.filter(d => refeicoes(docs, d).length).length,
      semana: antes.slice(7).filter(d => feitoEm(id, nivel, docs, d)).length,
    };
  }

  /* Os passos que cabem oferecer, o indicado primeiro: o que menos aconteceu. */
  function opcoes(docs: Record<string, Registro>, hoje: string, p: Perfil) {
    const m = (docs.passo || {}) as MemoriaPasso;
    const lista = permitidos(p, docs).flatMap((id): OpcaoPasso[] => {
      const firme = m.firmes?.[id] || 0,
        dois = !!PASSOS[id].dois;
      const h = historico(docs, hoje, id);
      /* passo firme que sumiu volta a ser oferecido, uma vez */
      const caiu = firme && h.anotados >= 3 && h.feitos < 3 && !m.reoferta?.includes(id);
      if (firme && !caiu && (!dois || firme >= 2)) return [];
      const nivel = firme && !caiu ? 2 : 1;
      const feitos = historico(docs, hoje, id, nivel);
      return [{ id, nivel, meta: Math.min(TETO, Math.max(3, feitos.semana + 2)) }];
    });
    const poucos = dias(soma(hoje, -14), 14).filter(d => refeicoes(docs, d).length).length < 5;
    const peso = (o: OpcaoPasso) =>
      TOQUE.includes(o.id) ? 99 : poucos ? 0 : historico(docs, hoje, o.id, o.nivel).feitos;
    return { poucos, lista: lista.sort((a, b) => peso(a) - peso(b)) };
  }

  const nome = (id: IdPasso, nivel: number) => (nivel == 2 ? PASSOS[id].dois! : PASSOS[id].nome);

  /* ---------- No cardápio ---------- */
  /* arroz branco trocado por integral, com o mesmo peso */
  function integral(x: Prato): Prato | null {
    const ks = x[4].split(' ');
    if (!ks.includes('arroz') || !/arroz(?! integral)/i.test(x[0])) return null;
    const g = x[5]?.arroz ?? FOOD.arroz[4],
      y = [...x] as Prato;
    y[0] = x[0].replace(/arroz/i, '$& integral');
    y[1] = Math.round(x[1] + ((FOOD.integral[1] - FOOD.arroz[1]) * g) / 100);
    y[2] = Math.round(x[2] + ((FOOD.integral[2] - FOOD.arroz[2]) * g) / 100);
    y[4] = ks.map(k => (k == 'arroz' ? 'integral' : k)).join(' ');
    if (x[5]) {
      const { arroz, ...resto } = x[5];
      y[5] = { ...resto, integral: arroz ?? g };
    }
    return y;
  }

  const variantes = (i: number) => MENU[i][1].map(integral).filter((x): x is Prato => !!x);

  /* o passo em andamento que já pode mexer no cardápio, e os firmes */
  function valendo(p: Perfil) {
    const m = (docs.passo || {}) as MemoriaPasso;
    if (m.fora || (!m.id && !m.firmes)) return null;
    const pode = permitidos(p, docs);
    let ativo = m.pausado || !m.id || !pode.includes(m.id) ? undefined : m.id;
    /* com a compra fixa, o passo escolhido no meio da semana só entra na próxima */
    const compra = window.Compra?.ativa();
    if (compra && m.ini && compra.de <= m.ini) ativo = undefined;
    const firmes = pode.filter(id => m.firmes?.[id] && id != ativo);
    return ativo || firmes.length ? { ativo, firmes, meta: m.meta || 0 } : null;
  }

  /* quanto o prato ajuda num passo, nesta refeição */
  function ajuda(id: IdPasso, f: string[], i: number) {
    const tem = (l: string[]) => f.some(k => l.includes(k));
    if (id == 'fruta') return tem(FRUTAS);
    if (id == 'verdura') return i % 2 == 1 && tem(VERDURAS);
    if (id == 'feijao') return tem(FEIJOES);
    return id == 'integral' && tem(['pao']);
  }

  /* para opts(): os pratos da refeição e os pontos de cada um. Sem passo, nada muda. */
  function noCardapio(i: number, p: Perfil) {
    const v = valendo(p);
    /* o integral já comprado continua no cardápio, mesmo com o passo pausado ou desligado */
    const comprado = !!docs.passo && !!window.Compra?.ativa()?.itens.integral;
    if (!v && !comprado) return null;
    const usaIntegral = comprado || v?.ativo == 'integral' || !!v?.firmes.includes('integral');
    const versoes = usaIntegral && i % 2 ? variantes(i) : [];
    /* abaixo do peso: só somar, sem o passo escolher o prato no lugar de outro */
    const soma = !!imc(p) && imc(p) < 18.5;
    return {
      pratos: versoes.length ? [...MENU[i][1], ...versoes] : MENU[i][1],
      pontos: (f: string[]) =>
        !v || soma
          ? 0
          : (v.ativo && ajuda(v.ativo, f, i) ? 3 : 0) +
            (v.firmes.some(id => ajuda(id, f, i)) ? 1 : 0),
    };
  }

  /* volta da pausa: a semana anda os dias parados, sem perder o que já estava marcado */
  function retomar(docs: Record<string, Registro>, hoje: string): Partial<MemoriaPasso> {
    const m = (docs.passo || {}) as MemoriaPasso;
    if (!m.pausado || !m.ini) return { pausado: undefined };
    const antes = andamento(
      { ...docs, passo: { ...m, pausado: undefined } as Registro },
      m.pausado,
    );
    const ini = soma(m.ini, Math.max(0, distancia(m.pausado, hoje)));
    const ajustes: Record<string, boolean> = {};
    antes?.marcas.forEach((v, k) => v && (ajustes[soma(ini, k)] = true));
    return { pausado: undefined, ini, ajustes };
  }

  /* para semana(): até N almoços e jantares passam a usar arroz integral */
  function trocarArroz(semana: DiaCardapio[], pools: PratoPontuado[][][], de: number) {
    const v = valendo(pf());
    if (!v) return;
    const quer = v.ativo == 'integral' ? v.meta : v.firmes.includes('integral') ? 2 : 0;
    const tem = (dia: DiaCardapio) => dia.some(o => o?.f.includes('integral'));
    let feitos = semana.filter(tem).length;
    for (let d = de; d < semana.length && feitos < quer; d++) {
      if (tem(semana[d])) continue;
      for (const i of [1, 3]) {
        const o = semana[d][i];
        if (!o || o.fixa || o.marmita) continue;
        const nome = integral(o.x)?.[0],
          novo = pools[d][i]?.find(x => x.x[0] == nome);
        if (!novo) continue;
        semana[d][i] = novo;
        feitos++;
        break;
      }
    }
  }

  /* diz se trocar um prato pelo outro tira o que o passo pede; lê o perfil uma vez só */
  function guarda() {
    const id = valendo(pf())?.ativo;
    return (o: PratoPontuado, outro: PratoPontuado, i: number) =>
      !!id && ajuda(id, o.f, i) && !ajuda(id, outro.f, i);
  }

  const versao = (nome: string, i: number) => variantes(i).find(x => x[0] == nome);

  /* muda quando o que o cardápio faz muda: a próxima compra é refeita */
  const assinatura = () => {
    const m = (docs.passo || {}) as MemoriaPasso;
    return [m.fora, m.pausado, m.id, m.meta, m.firmes];
  };

  window.Passo = {
    ...{ PASSOS, TOQUE, nome, permitidos, feitoEm, andamento, resultado, opcoes, ajuda },
    ...{ noCardapio, trocarArroz, guarda, retomar, versao, assinatura, integral },
  };
})();
