// Frase livre: o cartão "Entendi isto". Nada é anotado antes do toque; o texto não é guardado.
(() => {
  const REF = ['café', 'almoço', 'lanche', 'jantar'];
  const ACENTO: Record<string, string> = {
    pe: 'pé',
    pescoco: 'pescoço',
    braco: 'braço',
    cabeca: 'cabeça',
    mao: 'mão',
  };
  const DOR = (p: string) => ACENTO[p] || p;

  const nomeComida = (f: Fato) => f.item!.alimento[0].split(',')[0].toLowerCase();
  const nomeEvento = (f: Fato) => {
    const e = f.evento!;
    const nome = window.Imprevistos.TIPOS[e.tipo].nome;
    return e.de ? `${nome}, ${Datas.extenso(e.de)}` : nome;
  };
  const quando = (f: Fato) => (f.ontem ? ' (ontem)' : '');

  function linha(f: Fato): string {
    const semNum = pf().nums == 'nao';
    if (f.tipo == 'comida') {
      const g = semNum ? '' : `, cerca de ${f.item!.gramas} g`;
      return `${nomeComida(f)} no ${REF[f.i!]}${g}${quando(f)}`;
    }
    if (f.tipo == 'agua') return `${f.n} ${f.n == 1 ? 'copo' : 'copos'} de água${quando(f)}`;
    if (f.tipo == 'sono')
      return f.h
        ? `Sono: ${String(f.h).replace('.', ',')} horas`
        : `Sono: ${{ bem: 'bem', medio: 'mais ou menos', mal: 'mal' }[f.como!]}`;
    if (f.tipo == 'cansaco') return 'Cansaço hoje';
    if (f.tipo == 'treino') return `Treino feito${quando(f)}`;
    if (f.tipo == 'pulou') return `Pulou o ${REF[f.i!]}`;
    if (f.tipo == 'dor') return `Dor: ${DOR(f.parte!)} (pergunto à parte)`;
    if (f.tipo == 'evento') return `${nomeEvento(f)} (vejo o treino à parte)`;
    return 'Atraso: vejo o resto do dia';
  }

  const ontem = () => window.SonoAnalise.somaDia(today(), -1);

  function anotarComida(fatos: Fato[]) {
    const grupos = new Map<string, Fato[]>();
    for (const f of fatos) {
      const k = `${f.i}|${f.ontem ? ontem() : today()}`;
      grupos.set(k, [...(grupos.get(k) || []), f]);
    }
    for (const [k, l] of grupos) {
      const [i, dia] = k.split('|');
      const itens = l.map(f => {
        const { alimento: a, gramas } = f.item!;
        return {
          n: a[0],
          kcal: (a[1] * gramas) / 100,
          p: (a[2] * gramas) / 100,
          q: 1,
        } as ItemRefeicao;
      });
      addMeal(MENU[+i][0], itens, true, false, dia);
    }
  }

  function anotarUm(f: Fato) {
    const hj = today(),
      dia = f.ontem ? ontem() : hj;
    if (f.tipo == 'agua') {
      const k = 'agua-' + dia;
      const n = +((docs[k]?.n as number) || 0) + f.n!;
      save(k, { ...docs[k], type: 'agua', date: dia, n });
    } else if (f.tipo == 'cansaco')
      save('humor-' + hj, { type: 'humor', date: hj, v: 'cansado', at: Date.now() });
    else if (f.tipo == 'treino') {
      const d = planOf(dia);
      if (d.k == 'descanso' || docs['treino-' + dia]) return;
      const wd = D8(dia).getDay();
      const ids = d.k == 'forca' ? session(d.v!, wd) : ['caminhada'];
      finish(dia, d.k, d.k == 'forca' ? mins(d.v!, wd, dia) : d.min || 0, ids);
      /* de ontem, a hora certa é desconhecida: não vale a de agora */
      const t = docs['treino-' + dia];
      if (f.ontem && t) save('treino-' + dia, { ...t, at: Date.parse(dia + 'T12:00:00') });
    } else if (f.tipo == 'pulou' && !window.Remedios?.riscos(pf(), f.i!).length)
      window.Remedios?.pular(f.i!, true);
  }

  /* a noite nova substitui a antiga inteira: horas e "como" não se misturam */
  function anotarSono(fatos: Fato[]) {
    if (!fatos.length) return;
    const hj = today(),
      k = 'sono-' + hj;
    const h = fatos.find(f => f.h)?.h,
      como = fatos.find(f => f.como)?.como;
    save(k, {
      ...docs[k],
      type: 'sono',
      date: hj,
      h,
      como,
      normal: undefined,
      at: Date.now(),
    });
  }

  /* um só Desfazer: volta tudo o que mudou */
  function anotar(fatos: Fato[]) {
    if (!ready()) return;
    const antes = { ...docs };
    anotarComida(fatos.filter(f => f.tipo == 'comida'));
    anotarSono(fatos.filter(f => f.tipo == 'sono'));
    fatos.filter(f => f.tipo != 'comida' && f.tipo != 'sono').forEach(anotarUm);
    const mudou = [...new Set([...Object.keys(antes), ...Object.keys(docs)])].filter(
      k => antes[k] !== docs[k],
    );
    toast('Anotado.', 'Desfazer', () => mudou.forEach(k => save(k, antes[k] || null)));
  }

  const jaTem = (f: Fato) =>
    f.tipo == 'comida' &&
    mealsOf(today()).some(
      ([, m]) =>
        Date.now() - (m.at as number) < 2 * 36e5 &&
        (m.items as ItemRefeicao[]).some(x => x.n == f.item!.alimento[0]),
    );

  /* comida ouvida numa frase tem o mesmo aviso de alergia da busca e da foto */
  function alergia(fatos: Fato[]): string[] {
    const comidas = fatos.filter(f => f.tipo == 'comida').map(f => f.item!.alimento[0]);
    const lista = comidas.map(n => ({ n, ing: window.MeusPratos?.ingredientes(n) }));
    const achados = window.Alergia?.itens(pf(), lista) || [];
    const fora = window.Alergia?.duvidas(pf(), lista) || [];
    const pode = achados.join(', ').toLowerCase();
    return [
      ...(pode ? [`Atenção, alergia: pode conter ${pode}. Confira antes de comer.`] : []),
      ...(fora.length ? [`Não sei se ${fora.join(', ')} tem algo da sua alergia.`] : []),
    ];
  }

  function cartao(l: Leitura): RespostaLupa {
    const avisos = l.fatos
      .filter(f => f.tipo == 'pulou')
      .flatMap(f => window.Remedios?.riscos(pf(), f.i!) || []);
    const anotaveis = l.fatos.filter(f => !['dor', 'atraso', 'evento'].includes(f.tipo));
    const linhas = [
      ...(l.trava == 'remedio' ? ['Remédio eu não anoto: isso é com o médico.'] : []),
      ...l.fatos.map(linha),
      ...alergia(l.fatos),
      ...(l.fatos.some(jaTem) ? ['Atenção: há comida igual anotada há pouco.'] : []),
      ...avisos,
      ...(l.antigo ? ['Anoto só hoje e ontem.'] : []),
      ...(l.sobrou.length ? [`Não entendi: ${l.sobrou.join('; ')}`] : []),
    ];
    const b: NonNullable<RespostaLupa['b'][number]>[] = [];
    if (anotaveis.length)
      b.push({
        r: 'Anotar tudo',
        faz: () => anotar(anotaveis),
      });
    if (l.fatos.length > 1)
      l.fatos.forEach((f, n) =>
        b.push({
          r: `✕ ${f.tipo == 'comida' ? nomeComida(f) : linha(f).split(':')[0].toLowerCase()}`,
          faz: () => cartao({ ...l, fatos: l.fatos.filter((_, i) => i != n) }),
          fica: true,
        }),
      );
    const dor = l.fatos.find(f => f.tipo == 'dor');
    if (dor)
      b.push({
        r: 'Falar da dor',
        faz: () =>
          window.Contos.cartao({ a: 'incomodo', parte: DOR(dor.parte!), txt: DOR(dor.parte!) }),
        fica: true,
      });
    for (const f of l.fatos.filter(x => x.tipo == 'evento'))
      b.push({
        r: `Ajustar: ${window.Imprevistos.TIPOS[f.evento!.tipo].nome.toLowerCase()}`,
        faz: () => ImprevistoTela.cartao(f.evento!, f.evento!.palavra),
        fica: true,
      });
    if (l.fatos.some(f => f.tipo == 'atraso'))
      b.push({
        r: 'Refazer o dia',
        faz: () => {
          Memoria.ir('inicio');
          setTimeout(() => window.MeuDia?.propor('atraso'), 50);
        },
      });
    if (anotaveis.some(f => f.tipo == 'comida'))
      b.push({ r: 'Corrigir', faz: () => Memoria.ir('dieta') });
    return { t: 'Entendi isto:', linhas, b };
  }

  window.FraseLivre.cartao = cartao;
})();
