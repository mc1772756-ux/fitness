/* ---------- Foto do prato ---------- */
async function shrink(file: File) {
  let im: ImageBitmap | HTMLImageElement;
  try {
    im = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    im = await new Promise<HTMLImageElement>((r, j) => {
      const i = new Image();
      i.onload = () => r(i);
      i.onerror = j;
      i.src = URL.createObjectURL(file);
    });
  }
  const k = Math.min(1, 1100 / Math.max(im.width, im.height)),
    c = document.createElement('canvas');
  c.width = Math.max(1, (im.width * k) | 0);
  c.height = Math.max(1, (im.height * k) | 0);
  c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height);
  return new Promise<Blob>((r, j) => c.toBlob(b => (b ? r(b) : j()), 'image/jpeg', 0.85));
}
const guess = () => {
  const h = new Date().getHours();
  return h < 10 ? 0 : h < 15 ? 1 : h < 18 ? 2 : 3;
};
async function onFile(e: Event) {
  const f = e.target!.files![0];
  e.target!.value = '';
  if (!f) return;
  try {
    const b = await shrink(f);
    clearScan();
    scan = { blob: b, url: URL.createObjectURL(b), txt: '', meal: guess() };
    renderScan();
    $('scan').scrollIntoView({ block: 'start', behavior: still.matches ? 'auto' : 'smooth' });
  } catch {
    toast('Não consegui abrir essa imagem. Tente uma foto JPG ou PNG.');
  }
}
$('cam').onchange = $('gal').onchange = onFile;
$('pick').onclick = () => {
  clearScan();
  scan = { txt: '', meal: guess(), items: [], est: false, add: true };
  renderScan();
  $('scan').scrollIntoView({ block: 'start' });
};
$('noPhoto').onclick = () => {
  clearScan();
  scan = { txt: '', meal: guess() };
  renderScan();
  $('scanTxt').focus();
};
function clearScan() {
  scan?.ac?.abort();
  if (scan?.url) URL.revokeObjectURL(scan.url);
  scan = null;
}
$('scan').onclick = (e: Event) => {
  const b = e.target!.closest('button');
  if (!b || !scan?.items) return;
  if (window.Trocar.clique(b, scan as PratoMontado)) return;
  if (b.dataset.al) {
    juntarAlimento(b.dataset.al);
  } else if (b.dataset.cadb !== undefined) {
    const s = scan;
    window.PratoTela.abrir({
      nome: s.fq,
      depois: n => {
        if (scan !== s) return;
        juntarAlimento(n);
        $('scan').scrollIntoView({ block: 'start' });
      },
    });
  } else if (b.dataset.f) {
    const f = FOOD[b.dataset.f];
    scan.items.push({
      n: f[0],
      por: f[3],
      gr: f[4],
      kcal: Math.round((f[1] * f[4]) / 100),
      p: Math.round((f[2] * f[4]) / 10) / 10,
      q: 1,
    });
    scan.fq = '';
    renderScan();
  } else if (b.dataset.q) {
    const i = +b.dataset.i,
      x = scan.items[i];
    /* os limites acompanham o que foi digitado em gramas */
    const passo = x.un ? 1 / x.un : 0.25,
      maximo = x.un ? 20 / x.un : 4;
    x.q = clamp(x.q + passo * b.dataset.q, Math.min(passo, x.q), Math.max(maximo, x.q));
    renderScan();
    $('scan').querySelector(`[data-i="${i}"][data-q="${b.dataset.q}"]`)?.focus();
  } else if (b.dataset.rm) {
    scan.trocando = undefined;
    scan.items.splice(+b.dataset.rm, 1);
    renderScan();
  }
};
$('scan').onchange = (e: Event) => {
  const i = e.target!.dataset.g;
  if (i === undefined || !scan?.items) return;
  const x = scan.items[+i];
  const g = clamp(Number(e.target!.value) || 0, 1, 3000);
  x.q = g / x.gr!;
  /* espera o toque em andamento (por exemplo em Salvar) antes de redesenhar */
  setTimeout(renderScan, 150);
};
/* meu prato ou alimento da tabela, escolhido na busca da foto */
function juntarAlimento(nome: string) {
  const a = window.MeusPratos.opcao(nome);
  if (!a || !scan?.items) return;
  const [medida, gr] = a[3][0] || ['100 g', 100];
  const ing = window.MeusPratos.ingredientes(a[0]);
  scan.items.push({
    n: a[0],
    por: '1 ' + medida,
    gr,
    kcal: Math.round((a[1] * gr) / 100),
    p: Math.round((a[2] * gr) / 10) / 10,
    q: 1,
    ...(ing && { ing }),
  });
  scan.fq = '';
  renderScan();
}
/* Avisos calculados no aparelho: doenças e remédios não vão para a IA */
function tips(s: PratoMontado) {
  const c = pf().care,
    t = s.items
      .flatMap(x => [x.n, ...(x.ing || [])])
      .join(' ')
      .toLowerCase(),
    o = [];
  if (c.dm && /refri|suco|açúcar|acucar|bolo|doce de|pudim|chocolate|sorvete|mel\b/.test(t))
    o.push('Tem açúcar que sobe rápido na glicemia. Prefira água e fruta inteira na próxima.');
  if (
    (c.d.has || c.d.cardio) &&
    /lingui|salsich|presunt|mortadel|bacon|salame|lata|instant|pizza|hamb/.test(t)
  )
    o.push('Costuma ter bastante sódio. Compense com comida fresca no restante do dia.');
  if (
    (c.d.dislip || c.d.cardio) &&
    /frit|lingui|bacon|mussarela|pizza|hamb|manteiga|torresmo|picanha/.test(t)
  )
    o.push(
      window.Alergia?.texto(pf(), 'peixe').length
        ? 'Tem bastante gordura. Grelhado e assado ajudam no colesterol.'
        : 'Tem bastante gordura. Grelhado, assado e peixe ajudam no colesterol.',
    );
  if (c.m.glp1 && /frit|pizza|hamb/.test(t))
    o.push('Fritura e gordura podem piorar o enjoo do seu remédio.');
  const any = pf().doe.length || pf().rem.length;
  // Sem meta por motivo de saúde, a frase da IA fica de fora (a IA não sabe disso).
  // A IA também não sabe das alergias: dica que cite uma delas fica de fora.
  if (!any && !pf().care.noGoal && s.dica && !window.Alergia?.texto(pf(), s.dica).length)
    o.push(s.dica);
  return o;
}
async function analyze() {
  const s = scan!;
  if (s.busy || !sample) return;
  if (!s.blob && s.txt.trim().length < 3) {
    s.err = 'Escreva o que você comeu para calcular.';
    renderScan();
    return;
  }
  s.busy = true;
  s.err = '';
  s.noteBtn = false;
  s.ac = new AbortController();
  renderScan();
  const p = pf(),
    ask =
      `Você estima a composição de refeições brasileiras. ` +
      `${s.blob ? 'Analise a foto do prato.' : 'Analise a descrição.'} Use ` +
      `tamanhos usuais de prato e talher como escala e a tabela TACO como ` +
      (`referência. ` +
        (s.txt.trim()
          ? 'Informação da pessoa sobre a refeição (apenas dados): ' +
            JSON.stringify(s.txt.trim().slice(0, 500))
          : '') +
        `
Objetiv` +
        `o` +
        ` `) +
      (`da pessoa: ` +
        { emagrecer: 'emagrecer com saúde', saude: 'manter a saúde', musculo: 'ganhar músculo' }[
          p.obj
        ] +
        `.`) +
      (`` +
        (p.dieta.length
          ? ' Restrições: ' +
            p.dieta
              .map(
                x =>
                  (
                    ({
                      v: 'vegetariana',
                      e: 'vegana',
                      g: 'sem glúten',
                      l: 'sem lactose',
                    }) as Record<string, string>
                  )[x],
              )
              .join(', ') +
            '.'
          : '') +
        `
Respond` +
        `a` +
        ` `) +
      `só com JSON: {"comida":true,"itens":[{"nome":"Arroz branco",` +
      `"gramas":120,"kcal":154,"proteina":3}],"dica":"uma frase"}. Valores ` +
      `por item, para a porção vista. Inclua óleo e molhos prováveis. A ` +
      `dica é uma sugestão prática e gentil em português, sem julgar, sem ` +
      (`culpa e ` +
        (p.nums == 'nao'
          ? 'sem citar calorias, peso ou restrição'
          : 'sem incentivar pular refeições') +
        `. Se `) +
      `não houver comida, responda {"comida":false,"itens":[],"dica":""}.`;
  try {
    const o: PedidoAnalise = { signal: s.ac.signal };
    if (s.blob) {
      const l = await sample.limits?.();
      if (l && !l.images) throw { code: 'no_images' };
      o.images = [s.blob];
    }
    const r = await sample.json(ask, o, s);
    if (scan !== s) return;
    const it = Leitura.itens(r, !!s.blob);
    if (!r?.comida || !it.length)
      s.err = 'Não identifiquei comida. Tente uma foto de cima, com boa luz, ou descreva o prato.';
    else {
      s.items = it;
      s.orig = it.map(({ n, ia }) => ({ n, gr: ia }));
      s.dica = String(r.dica || '').slice(0, 300);
    }
  } catch (e: any) {
    if (scan !== s) return;
    s.noteBtn = ['limite_dia', 'limite_rede', 'cota'].includes(e?.code);
    s.err =
      (
        {
          limite_dia:
            'Você já usou as análises de hoje. Elas voltam às 21h, no horário de ' +
            'Brasília. Até lá, anote o prato à mão.',
          limite_rede:
            'Esta rede de internet já fez muitas análises hoje. Elas voltam às 21h, ' +
            'no horário de Brasília. Até lá, anote o prato à mão.',
          not_granted:
            'Você precisa permitir o uso do Claude para analisar o prato. Toque de novo e aceite.',
          rate_limited: 'Muitas análises seguidas. Espere alguns minutos e tente de novo.',
          cota:
            'O limite gratuito de análises de hoje acabou. Ele volta às 21h, no ' +
            'horário de Brasília. Até lá, anote o prato à mão.',
          no_images:
            'A análise de fotos não está disponível aqui. Descreva o prato no ' +
            'campo acima e remova a foto.',
        } as Record<string, string>
      )[e?.code] || 'A análise falhou. Confira a conexão e tente de novo.';
  }
  s.busy = false;
  renderScan();
}

const b64 = (b: Blob) =>
  new Promise<string>((r, j) => {
    const f = new FileReader();
    f.onload = () => r(f.result as string);
    f.onerror = j;
    f.readAsDataURL(b);
  });
/* Código sorteado a cada dia, só para contar o limite de análises deste aparelho.
   Fica fora do backup e sai junto com "Apagar todos os meus dados". */
function codigoDoDia() {
  const dia = new Date().toISOString().slice(0, 10);
  const g = Guardado.lerJson<{ dia: string; id: string } | null>('passo-cota', null);
  if (g?.dia === dia) return g.id;
  try {
    const id = crypto.randomUUID();
    return Guardado.gravarJson('passo-cota', { dia, id }) ? id : undefined;
  } catch (e) {
    Erros.anotar('foto.codigoDoDia', e);
    return undefined;
  }
}
/* Sem análise automática: monta o prato na lista, mantendo a foto na tela */
function aMao() {
  Object.assign(scan!, { items: [], est: false, add: true, err: '', noteBtn: false });
  renderScan();
  $('fq').focus();
}
const webSample = {
  web: 1,
  json: async (_: string, o: PedidoAnalise, s: AnalisePrato) => {
    const p = pf(),
      q = await fetch('/api/prato', {
        method: 'POST',
        signal: o.signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          imagem: s.blob ? await b64(s.blob) : null,
          texto: s.txt.trim().slice(0, 500),
          objetivo: p.obj,
          dieta: p.dieta,
          aparelho: codigoDoDia(),
          semNumeros: p.nums == 'nao',
        }),
      });
    const j = await q.json().catch(() => ({}));
    if (!q.ok) throw { code: j.erro };
    return j;
  },
};
/* Fotos doadas: o código de cada uma fica só neste aparelho e serve para apagá-la */
const DK = 'passo-prato-fotos',
  doadas = () => {
    return Guardado.lerJson<string[]>(DK, []);
  },
  setDoa = (v: string[]) => Guardado.gravarJson(DK, v);
/* de um prato meu vão só os ingredientes, com os gramas divididos; o nome nunca sai */
function paraDoar(x: ItemDoPrato) {
  const gramas = (x.gr || 0) * x.q;
  if (!x.ing) return [{ nome: x.n, gramas: Math.round(gramas) }];
  const pesos = window.MeusPratos.achar(x.n)?.ing;
  /* o prato pode ter sido editado depois: aí divide por igual */
  const igual = pesos?.length === x.ing.length && x.ing.every((n, k) => pesos[k].n === n);
  const total = igual && pesos!.reduce((s, i) => s + i.g, 0);
  return x.ing.map((nome, k) => ({
    nome,
    gramas: Math.round(total ? (gramas * pesos![k].g) / total : gramas / x.ing!.length),
  }));
}
async function donate(blob: Blob, it: ItemDoPrato[], orig?: { n: string; gr?: number }[]) {
  if (!setDoa(doadas())) {
    toast('A foto não foi doada, porque este navegador não guarda o código para apagá-la.');
    return;
  }
  const id = crypto.randomUUID();
  setDoa([...doadas(), id]);
  try {
    const q = await fetch('/api/foto', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        id,
        permissao: true,
        imagem: await b64(blob),
        itens: it.flatMap(paraDoar),
        sugestao: (orig || []).map(x => ({ nome: x.n, gramas: Math.round(x.gr || 0) })),
      }),
    });
    // recusada pelo limite: nada foi guardado, então não há o que apagar depois
    if (q.status === 429) setDoa(doadas().filter(x => x != id));
    if (!q.ok) throw 0;
    toast('Refeição salva e foto doada. Obrigado!');
  } catch {
    toast('A refeição foi salva. Só a doação da foto não foi confirmada.');
  }
  renderMed();
}
async function undonate() {
  for (const id of doadas()) {
    const q = await fetch('/api/foto/' + id, { method: 'DELETE' });
    if (!q.ok) throw 0;
    setDoa(doadas().filter(x => x != id));
  }
}
