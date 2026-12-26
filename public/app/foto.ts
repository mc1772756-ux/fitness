/* ---------- Foto do prato ---------- */
async function shrink(file: any) {
  let im: any;
  try {
    im = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    im = await new Promise((r, j) => {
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
  return new Promise((r, j) => c.toBlob(b => (b ? r(b) : j()), 'image/jpeg', 0.85));
}
const guess = () => {
  const h = new Date().getHours();
  return h < 10 ? 0 : h < 15 ? 1 : h < 18 ? 2 : 3;
};
async function onFile(e: any) {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const b: any = await shrink(f);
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
  scan = { txt: '', meal: guess(), items: [] as any[], est: false, add: true };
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
function renderScan() {
  const s: any = scan,
    b = $('scan');
  if (!s) {
    b.innerHTML = '';
    return;
  }
  const hide = pf().nums == 'nao';
  const T = s.items && sum(s.items);
  b.innerHTML =
    `<div class="panel">${s.url ? '<img class="photo" id="phImg" alt="Foto do seu prato">' : ''}` +
    (`` +
      (s.items
        ? `<div><h2>` +
          (s.est === false
            ? 'Monte seu prato'
            : s.items.length
              ? 'Encontrei no prato'
              : 'Lista vazia') +
          `</h2><p ` +
          `class="dim">${
            s.est === false
              ? 'Toque nos alimentos e ajuste as quantidades. Valores médios ' + 'aproximados.'
              : 'Valores estimados. Confira os alimentos e ajuste a quantidade.'
          }</p>` +
          `${
            s.blob && s.est !== false
              ? '<p class="tip">É uma estimativa pela foto e pode errar, principalmente ' +
                'no tamanho das porções. Corrija os gramas antes de salvar.</p>'
              : ''
          }` +
          `</div><div>${s.items
            .map(
              (x: any, i: any) =>
                `<div class="item"><div><b>${esc(x.n)}</b><br><span class="dim">` +
                `${x.por ? esc(x.por) + ', ' : ''}${x.gr ? R(x.gr * x.q) + ' g' : ''}` +
                (`` +
                  (hide
                    ? ''
                    : (x.gr ? ', ' : '') +
                      R(x.kcal * x.q) +
                      ' kcal, ' +
                      R(x.p * x.q) +
                      ' g de proteína') +
                  `</span>`) +
                (x.costume
                  ? `<br><span class="dim small">Pelo seu costume (IA: ${R(x.ia)} g)</span>`
                  : '') +
                (x.gr
                  ? `<label class="gramas">Gramas<input type="number" inputmode="numeric" ` +
                    `min="1" max="3000" data-g="${i}" value="${Math.round(x.gr * x.q)}" ` +
                    `aria-label="Gramas de ${esc(x.n)}"></label>`
                  : '') +
                `</div><div class="step"><button data-q="-1" data-i="${i}" ` +
                `aria-label="Diminuir ${esc(x.n)}">−</button><output>` +
                `${Math.round(x.q * 100)}%</output><button data-q="1" data-i="${i}" ` +
                `aria-label="Aumentar ${esc(x.n)}">+</button><button data-rm="${i}" ` +
                `aria-label="Remover ${esc(x.n)}">×</button></div></div>`,
            )
            .join('')}</div>` +
          `${
            hide
              ? ''
              : `<p><b style="font:700 26px Archivo">${R(T.kcal)} kcal</b><br>` +
                `${R(T.p)} g de proteína</p>`
          }` +
          `${
            s.items.length
              ? tips(s)
                  .map(t => `<p class="tip">${esc(t)}</p>`)
                  .join('')
              : ''
          }` +
          `${
            s.add
              ? `<label>Buscar alimento<input id="fq" type="text" autocomplete="off" ` +
                `placeholder="Ex.: arroz"></label><div class="row flist" id="fl">` +
                `</div>`
              : '<div><button class="ghost" id="addF">Adicionar alimento</button>' + '</div>'
          }
<label>` +
          (`Refeição<select id="scanMeal">${MENU.map(
            (m, i) => `<option value="${i}" ${i == s.meal ? 'selected' : ''}>${m[0]}</option` + `>`,
          ).join('')}</select` +
            `>`) +
          `</label>${
            sample?.web && s.blob
              ? `<label style="display:flex;gap:12px;align-items:flex-start;` +
                `font-weight:500"><input type="checkbox" id="doa" ` +
                `${s.doa ? 'checked' : ''} style="width:24px;height:24px;flex:none">` +
                `<span>Quero doar esta foto para treinar a IA do app. Vão só a ` +
                `imagem e a lista de alimentos corrigida, sem nome nem dados de ` +
                `saúde. Ela fica guardada na Cloudflare, o serviço que hospeda o app, ` +
                `por até 1 ano, visível só para quem mantém o app, e você pode apagá-la na aba ` +
                `Perfil. Não doe fotos com rostos ` +
                `ou documentos.</span></label>`
              : ''
          }<div ` +
          `class="row"><button class="btn" id="scanSave" ` +
          `${s.items.length ? '' : 'disabled'}>Salvar refeição</button><button ` +
          (`class="link" id="scanBack">` +
            (s.est === false ? 'Cancelar' : 'Corrigir e analisar de novo') +
            `</button` +
            `>`) +
          `</div>`
        : `<label>` +
          (s.url
            ? 'Quer contar algo que a foto não mostra? (opcional)'
            : 'O que você comeu e quanto?') +
          `<textare` +
          `a` +
          ` ` +
          `id="scanTxt" rows="2" placeholder="` +
          (`` +
            (s.url
              ? 'Ex.: frango frito, suco com açúcar'
              : 'Ex.: 4 colheres de arroz, 1 concha de feijão, 1 bife') +
            `">`) +
          `</textarea></label>${s.err ? `<p class="tip" role="alert">${esc(s.err)}</p>` : ''}` +
          `${s.noteBtn ? '<div><button class="ghost" id="scanMao">Anotar à mão</button></div>' : ''}` +
          `${
            sampleState == 'none'
              ? '<p>A análise automática não está disponível aqui. Abra o app pelo ' +
                'claude.ai com sua conta, ou marque os alimentos na lista.</p>'
              : ''
          }<div ` +
          `class="row"><button class="btn" id="scanGo" ` +
          `${s.busy || !sample ? 'disabled' : ''}>` +
          (`` +
            (s.busy
              ? 'Analisando o prato…'
              : sampleState == 'load'
                ? 'Preparando…'
                : s.url
                  ? 'Analisar prato'
                  : 'Calcular') +
            `</button` +
            `>`) +
          `<button class="link" id="scanX">Cancelar</button></div>` +
          `${
            sample
              ? '<p class="dim small">' +
                (s.url ? 'A foto é enviada ' : 'O texto é enviado ') +
                (sample.web ? 'a um serviço de IA da Cloudflare' : 'ao Claude') +
                (' só para a análise, junto com seu objetivo e restrições alimentares. ' +
                  'Suas doenças e remédios não são enviados.</p>')
              : ''
          }`) +
      `</div>`);
  if (s.url) $('phImg').src = s.url;
  if ($('scanTxt')) {
    $('scanTxt').value = s.txt;
    $('scanTxt').oninput = (e: any) => (s.txt = e.target.value);
    $('scanGo').onclick = analyze;
    if ($('scanMao')) $('scanMao').onclick = aMao;
    $('scanX').onclick = () => {
      clearScan();
      renderScan();
    };
  }
  if (s.items) {
    $('scanMeal').onchange = (e: any) => (s.meal = +e.target.value);
    if ($('doa')) $('doa').onchange = (e: any) => (s.doa = e.target.checked);
    $('scanBack').onclick = () => {
      if (s.est === false) clearScan();
      else {
        s.items = null;
        s.add = false;
      }
      renderScan();
    };
    if ($('addF'))
      $('addF').onclick = () => {
        s.add = true;
        renderScan();
        $('fq').focus();
      };
    if (s.add) {
      const nz = (t: any) =>
          t
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase(),
        lf = () => {
          const q = nz(s.fq || ''),
            pr: any = pf().food;
          $('fl').innerHTML =
            Object.entries(FOOD)
              .filter(([, f]) => nz(f[0]).includes(q))
              .sort(
                (a, b) =>
                  (pr[b[0]] || 0) - (pr[a[0]] || 0) || (CP[a[0]]?.[1] || 2) - (CP[b[0]]?.[1] || 2),
              )
              .slice(0, q ? 20 : 14)
              .map(([k, f]) => `<button type="button" class="fchip" data-f="${k}">${f[0]}</button>`)
              .join('') ||
            '<span class="dim">Nada encontrado. Tente outro nome ou descreva em texto.</span>';
        };
      $('fq').value = s.fq || '';
      $('fq').oninput = (e: any) => {
        s.fq = e.target.value;
        lf();
      };
      lf();
    }
    $('scanSave').onclick = () => {
      if (!ready()) return;
      const it = s.items.map(({ n, gr, kcal, p, q }: any) => ({ n, gr: gr || 0, kcal, p, q })),
        m = MENU[s.meal][0];
      if (s.blob && s.est !== false) Leitura.aprender(s.items);
      if (s.doa && s.blob) donate(s.blob, it, s.orig);
      clearScan();
      renderScan();
      addMeal(m, it);
    };
  }
}
$('scan').onclick = (e: any) => {
  const b = e.target.closest('button');
  if (!b || !scan?.items) return;
  if (b.dataset.f) {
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
    x.q = clamp(x.q + 0.25 * b.dataset.q, Math.min(0.25, x.q), Math.max(4, x.q));
    renderScan();
    $('scan').querySelector(`[data-i="${i}"][data-q="${b.dataset.q}"]`)?.focus();
  } else if (b.dataset.rm) {
    scan.items.splice(+b.dataset.rm, 1);
    renderScan();
  }
};
$('scan').onchange = (e: any) => {
  const i = e.target.dataset.g;
  if (i === undefined || !scan?.items) return;
  const x = scan.items[+i];
  const g = clamp(Number(e.target.value) || 0, 1, 3000);
  x.q = g / x.gr;
  /* espera o toque em andamento (por exemplo em Salvar) antes de redesenhar */
  setTimeout(renderScan, 150);
};
/* Avisos calculados no aparelho: doenças e remédios não vão para a IA */
function tips(s: any) {
  const c = pf().care,
    t = s.items
      .map((x: any) => x.n)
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
    o.push('Tem bastante gordura. Grelhado, assado e peixe ajudam no colesterol.');
  if (c.m.glp1 && /frit|pizza|hamb/.test(t))
    o.push('Fritura e gordura podem piorar o enjoo do seu remédio.');
  const any = pf().doe.length || pf().rem.length;
  // Sem meta por motivo de saúde, a frase da IA fica de fora (a IA não sabe disso).
  if (!any && !pf().care.noGoal && s.dica) o.push(s.dica);
  return o;
}
async function analyze() {
  const s: any = scan;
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
    const o: any = { signal: s.ac.signal };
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
      s.orig = it.map(({ n, ia }: any) => ({ n, gr: ia }));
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

const b64 = (b: any) =>
  new Promise((r, j) => {
    const f = new FileReader();
    f.onload = () => r(f.result);
    f.onerror = j;
    f.readAsDataURL(b);
  });
/* Código sorteado a cada dia, só para contar o limite de análises deste aparelho.
   Fica fora do backup e sai junto com "Apagar todos os meus dados". */
function codigoDoDia() {
  const dia = new Date().toISOString().slice(0, 10);
  try {
    const g = JSON.parse(localStorage.getItem('passo-cota') || 'null');
    if (g?.dia === dia) return g.id;
    const id = crypto.randomUUID();
    localStorage.setItem('passo-cota', JSON.stringify({ dia, id }));
    return id;
  } catch {
    return undefined;
  }
}
/* Sem análise automática: monta o prato na lista, mantendo a foto na tela */
function aMao() {
  Object.assign(scan, { items: [] as any[], est: false, add: true, err: '', noteBtn: false });
  renderScan();
  $('fq').focus();
}
const webSample = {
  web: 1,
  json: async (_: any, o: any, s: any) => {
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
    try {
      return JSON.parse(localStorage.getItem(DK) || '[]');
    } catch {
      return [];
    }
  },
  setDoa = (v: any) => {
    try {
      localStorage.setItem(DK, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };
async function donate(blob: any, it: any, orig: any) {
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
        itens: it.map((x: any) => ({ nome: x.n, gramas: Math.round((x.gr || 0) * x.q) })),
        sugestao: (orig || []).map((x: any) => ({ nome: x.n, gramas: Math.round(x.gr || 0) })),
      }),
    });
    // recusada pelo limite: nada foi guardado, então não há o que apagar depois
    if (q.status === 429) setDoa(doadas().filter((x: any) => x != id));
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
    setDoa(doadas().filter((x: any) => x != id));
  }
}
