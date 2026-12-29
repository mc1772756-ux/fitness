/* ---------- Foto do prato: a tela de análise ---------- */
/* antes da análise: texto opcional e o botão; depois: a lista para corrigir e salvar */
function renderScan() {
  const s = scan;
  if (!s) {
    $('scan').innerHTML = '';
    return;
  }
  $('scan').innerHTML =
    `<div class="panel">${s.url ? '<img class="photo" id="phImg" alt="Foto do seu prato">' : ''}` +
    (s.items ? htmlDaLista(s as PratoMontado) : htmlDoPedido(s)) +
    '</div>';
  if (s.url) $('phImg').src = s.url;
  if ($('scanTxt')) ligarPedido(s);
  if (s.items) ligarLista(s as PratoMontado);
}
function htmlDoPedido(s: AnalisePrato) {
  const pergunta = s.url
    ? 'Quer contar algo que a foto não mostra? (opcional)'
    : 'O que você comeu e quanto?';
  const exemplo = s.url
    ? 'Ex.: frango frito, suco com açúcar'
    : 'Ex.: 4 colheres de arroz, 1 concha de feijão, 1 bife';
  let analisar = s.url ? 'Analisar prato' : 'Calcular';
  if (s.busy) analisar = 'Analisando o prato…';
  else if (sampleState == 'load') analisar = 'Preparando…';
  return (
    `<label>${pergunta}<textarea id="scanTxt" rows="2" placeholder="${exemplo}"></textarea></label>` +
    (s.err ? `<p class="tip" role="alert">${esc(s.err)}</p>` : '') +
    (s.noteBtn ? '<div><button class="ghost" id="scanMao">Anotar à mão</button></div>' : '') +
    (sampleState == 'none'
      ? '<p>A análise automática não está disponível aqui. Abra o app pelo ' +
        'claude.ai com sua conta, ou marque os alimentos na lista.</p>'
      : '') +
    `<div class="row"><button class="btn" id="scanGo" ${s.busy || !sample ? 'disabled' : ''}>` +
    `${analisar}</button><button class="link" id="scanX">Cancelar</button></div>` +
    (sample
      ? `<p class="dim small">${s.url ? 'A foto é enviada ' : 'O texto é enviado '}` +
        (sample.web ? 'a um serviço de IA da Cloudflare' : 'ao Claude') +
        ' só para a análise, junto com seu objetivo e restrições alimentares. ' +
        'Suas doenças e remédios não são enviados.</p>'
      : '')
  );
}
function htmlDoItem(x: ItemDoPrato, i: number, hide: boolean) {
  const nome = esc(x.n);
  // contado em unidades: mostra quantas, e os botões andam de uma em uma
  const un = x.un ? Math.round(x.un * x.q * 10) / 10 : 0;
  const nun = String(un).replace('.', ',');
  const g = (x.gr ?? 0) * x.q;
  const peso = g ? (window.Caseira?.gramas(x.n, g) ?? R(g) + ' g') : '';
  const quantas = un ? `${nun} ${un > 1 ? 'unidades' : 'unidade'}, ` : '';
  const valores = hide
    ? ''
    : `${x.gr ? ', ' : ''}${R(x.kcal * x.q)} kcal, ${R(x.p * x.q)} g de proteína`;
  return (
    `<div class="item"><div><b>${nome}</b><br><span class="dim">` +
    `${quantas}${x.por && !peso.startsWith('<') ? esc(x.por) + ', ' : ''}${peso}${valores}</span>` +
    (x.costume ? `<br><span class="dim small">Pelo seu costume (IA: ${R(x.ia!)} g)</span>` : '') +
    (x.gr
      ? '<label class="gramas">Gramas<input type="number" inputmode="numeric" ' +
        `min="1" max="3000" data-g="${i}" value="${Math.round(x.gr * x.q)}" ` +
        `aria-label="Gramas de ${nome}"></label>`
      : '') +
    `</div><div class="step"><button data-q="-1" data-i="${i}" ` +
    `aria-label="Diminuir ${nome}">−</button><output>${un ? nun + ' un.' : Math.round(x.q * 100) + '%'}</output>` +
    `<button data-q="1" data-i="${i}" aria-label="Aumentar ${nome}">+</button>` +
    `<button data-rm="${i}" aria-label="Remover ${nome}">×</button></div></div>`
  );
}
/* s.est === false: a pessoa marca os alimentos à mão, sem estimativa da IA */
function tituloDaLista(s: PratoMontado) {
  const mao = s.est === false;
  const titulo = s.items.length ? 'Encontrei no prato' : 'Lista vazia';
  return (
    `<div><h2>${mao ? 'Monte seu prato' : titulo}</h2><p class="dim">` +
    (mao
      ? 'Toque nos alimentos e ajuste as quantidades. Valores médios aproximados.'
      : 'Valores estimados. Confira os alimentos e ajuste a quantidade.') +
    '</p>' +
    (s.blob && !mao
      ? '<p class="tip">É uma estimativa pela foto e pode errar, principalmente ' +
        'no tamanho das porções. Corrija os gramas antes de salvar.</p>'
      : '') +
    '</div>'
  );
}
function htmlDaDoacao(s: AnalisePrato) {
  if (!sample?.web || !s.blob) return '';
  return (
    '<label style="display:flex;gap:12px;align-items:flex-start;font-weight:500">' +
    `<input type="checkbox" id="doa" ${s.doa ? 'checked' : ''} ` +
    'style="width:24px;height:24px;flex:none">' +
    '<span>Quero doar esta foto para treinar a IA do app. Vão só a ' +
    'imagem e a lista de alimentos corrigida, sem nome nem dados de ' +
    'saúde. Ela fica guardada na Cloudflare, o serviço que hospeda o app, ' +
    'por até 1 ano, visível só para quem mantém o app, e você pode apagá-la na aba ' +
    'Perfil. Não doe fotos com rostos ou documentos.</span></label>'
  );
}
/* a foto não vê o que está misturado: com alergia, o aviso aparece sempre */
function avisoAlergia(s: PratoMontado) {
  const p = pf();
  if (!window.Alergia?.tem(p)) return '';
  return (
    Alergia.aviso(p, Alergia.texto(p, ...s.items.map((x: ItemDoPrato) => x.n))) ||
    (s.blob ? '<p class="tip small">A foto não serve para descartar alergia.</p>' : '')
  );
}
function htmlDaLista(s: PratoMontado) {
  const hide = pf().nums == 'nao';
  const T = sum(s.items);
  const refeicoes = MENU.map(
    (m, i) => `<option value="${i}" ${i == s.meal ? 'selected' : ''}>${m[0]}</option>`,
  ).join('');
  const dicas = s.items.length ? tips(s).map(t => `<p class="tip">${esc(t)}</p>`) : [];
  return (
    tituloDaLista(s) +
    avisoAlergia(s) +
    `<div>${s.items.map((x: ItemDoPrato, i: number) => htmlDoItem(x, i, hide)).join('')}</div>` +
    (hide
      ? ''
      : `<p><b style="font:700 26px Archivo">${R(T.kcal)} kcal</b><br>` +
        `${R(T.p)} g de proteína</p>`) +
    dicas.join('') +
    (s.add
      ? '<label>Buscar alimento<input id="fq" type="text" autocomplete="off" ' +
        'placeholder="Ex.: arroz"></label><div class="row flist" id="fl"></div>'
      : '<div><button class="ghost" id="addF">Adicionar alimento</button></div>') +
    `\n<label>Refeição<select id="scanMeal">${refeicoes}</select></label>` +
    htmlDaDoacao(s) +
    '<div class="row"><button class="btn" id="scanSave" ' +
    `${s.items.length ? '' : 'disabled'}>Salvar refeição</button>` +
    '<button class="link" id="scanBack">' +
    `${s.est === false ? 'Cancelar' : 'Corrigir e analisar de novo'}</button></div>`
  );
}
function ligarPedido(s: AnalisePrato) {
  $('scanTxt').value = s.txt;
  $('scanTxt').oninput = (e: Event) => (s.txt = e.target!.value);
  $('scanGo').onclick = analyze;
  if ($('scanMao')) $('scanMao').onclick = aMao;
  $('scanX').onclick = () => {
    clearScan();
    renderScan();
  };
}
function ligarLista(s: PratoMontado) {
  $('scanMeal').onchange = (e: Event) => (s.meal = +e.target!.value);
  if ($('doa')) $('doa').onchange = (e: Event) => (s.doa = e.target!.checked);
  $('scanBack').onclick = () => {
    if (s.est === false) clearScan();
    else {
      (s as AnalisePrato).items = null;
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
  if (s.add) ligarBusca(s);
  $('scanSave').onclick = () => salvarPrato(s);
}
function ligarBusca(s: AnalisePrato) {
  const nz = (t: string) =>
      t
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase(),
    lf = () => {
      const q = nz(s.fq || ''),
        pr = pf().food;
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
  $('fq').oninput = (e: Event) => {
    s.fq = e.target!.value;
    lf();
  };
  lf();
}
function salvarPrato(s: PratoMontado) {
  if (!ready()) return;
  const it = s.items.map(({ n, gr, kcal, p, q }) => ({ n, gr: gr || 0, kcal, p, q })),
    m = MENU[s.meal][0];
  if (s.blob && s.est !== false) Leitura.aprender(s.items as ItemDaFoto[]);
  if (s.doa && s.blob) donate(s.blob, it, s.orig);
  clearScan();
  renderScan();
  addMeal(m, it);
}
