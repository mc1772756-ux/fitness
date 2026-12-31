/* ---------- Foto do prato: a tela de análise ---------- */
/* antes da análise: texto opcional e o botão; depois: a lista para corrigir e salvar */
function renderScan() {
  const s = scan;
  if (!s) {
    $('scan').innerHTML = '';
    return;
  }
  const foto = s.url ? '<img class="photo" id="phImg" alt="Foto do seu prato">' : '';
  $('scan').innerHTML = s.items
    ? `<div class="panel prato">${htmlDoAlto(s as PratoMontado, foto)}` +
      `<div class="corpo">${htmlDaLista(s as PratoMontado)}</div></div>`
    : `<div class="panel">${foto}${htmlDoPedido(s)}</div>`;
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
        'claude.ai com sua conta, ou cadastre o seu prato.</p>'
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
function htmlDoItem(x: ItemDoPrato, i: number, hide: boolean, s: AnalisePrato) {
  const nome = esc(x.n);
  // contado em unidades: mostra quantas, e os botões andam de uma em uma
  const un = x.un ? Math.round(x.un * x.q * 10) / 10 : 0;
  const nun = String(un).replace('.', ',');
  const g = (x.gr ?? 0) * x.q;
  const peso = g ? (window.Caseira?.gramas(x.n, g) ?? R(g) + ' g') : '';
  const valores = hide ? '' : `${R(x.kcal * x.q)} kcal, ${R(x.p * x.q)} g de proteína`;
  const linha = [x.por && !peso.startsWith('<') ? esc(x.por) : '', peso, valores]
    .filter(Boolean)
    .join(', ');
  /* um só controle de quantidade: gramas, unidades ou porcentagem */
  const meio =
    !un && x.gr
      ? '<label class="gramas"><input type="number" inputmode="numeric" ' +
        `min="1" max="3000" data-g="${i}" value="${Math.round(x.gr * x.q)}" ` +
        `aria-label="Gramas de ${nome}"><span>g</span></label>`
      : `<output>${un ? nun + ' un.' : Math.round(x.q * 100) + '%'}</output>`;
  return (
    `<div class="item"><div class="info">${window.Trocar.nome(x, i, s)}` +
    `<br><span class="dim small">${linha}</span>` +
    `<button type="button" class="tira" data-rm="${i}" aria-label="Remover ${nome}">×</button>` +
    (x.costume ? `<br><span class="dim small">Pelo seu costume (IA: ${R(x.ia!)} g)</span>` : '') +
    window.Trocar.abaixo(x, i, s) +
    `</div><div class="step"><button data-q="-1" data-i="${i}" aria-label="Diminuir ${nome}">` +
    `−</button>${meio}<button data-q="1" data-i="${i}" aria-label="Aumentar ${nome}">+</button>` +
    '</div></div>'
  );
}
const ESTIMATIVA =
  'É uma estimativa pela foto e pode errar, principalmente no tamanho das porções. ' +
  'Confira os alimentos e corrija os gramas antes de salvar.';
/* o alto: calorias grandes e a foto; a estimativa fica sempre à vista, o texto no toque.
   s.est === false: a pessoa marca os alimentos à mão, sem estimativa da IA */
function htmlDoAlto(s: PratoMontado, foto: string) {
  const mao = s.est === false,
    hide = pf().nums == 'nao',
    T = sum(s.items);
  const titulo = mao ? 'Monte seu prato' : s.items.length ? 'Encontrei no prato' : 'Lista vazia';
  return (
    '<div class="alto"><div class="num">' +
    (hide
      ? '<h2>Seu prato</h2>'
      : `<b class="grande">${R(T.kcal)} </b><p>kcal, ${R(T.p)} g de proteína</p>`) +
    `<h2 class="${hide ? 'sr' : 'rotulo'}">${titulo}</h2>` +
    (mao
      ? '<p class="small">Toque nos alimentos. Valores médios aproximados.</p>'
      : '<p class="estim">Estimativa <button type="button" class="duvida" data-est ' +
        'aria-label="Por que é uma estimativa">?</button></p>') +
    `</div>${foto}</div>`
  );
}
function explicarEstimativa() {
  let d = $('estim') as unknown as HTMLDialogElement | null;
  if (!d) {
    d = document.createElement('dialog');
    d.id = 'estim';
    d.setAttribute('aria-label', 'Estimativa pela foto');
    d.innerHTML =
      `<h3>Estimativa pela foto</h3><p>${ESTIMATIVA}</p>` +
      '<form method="dialog"><button class="ghost">Fechar</button></form>';
    document.body.append(d);
  }
  d.showModal();
}
function htmlDaDoacao(s: AnalisePrato) {
  if (!sample?.web || !s.blob) return '';
  return (
    `<details class="doar" ${s.doa ? 'open' : ''}><summary>Doar a foto</summary>` +
    '<label style="display:flex;gap:12px;align-items:flex-start;font-weight:500">' +
    `<input type="checkbox" id="doa" ${s.doa ? 'checked' : ''} ` +
    'style="width:24px;height:24px;flex:none">' +
    '<span>Quero doar esta foto para treinar a IA do app. Vão só a ' +
    'imagem e a lista de alimentos corrigida, sem nome nem dados de ' +
    'saúde. Ela fica guardada na Cloudflare, o serviço que hospeda o app, ' +
    'por até 1 ano, visível só para quem mantém o app, e você pode apagá-la na aba ' +
    'Perfil. Não doe fotos com rostos ou documentos.</span></label></details>'
  );
}
/* a foto não vê o que está misturado: com alergia, o aviso aparece sempre */
function avisoAlergia(s: PratoMontado) {
  const p = pf();
  if (!window.Alergia?.tem(p)) return '';
  /* sem troca aceita, confere os dois nomes: o da IA e o escolhido da outra vez */
  const sugeridos = s.items.flatMap(x => {
    const n = window.Trocar.lembrado(x);
    return n ? [{ n, ing: window.MeusPratos.ingredientes(n) }] : [];
  });
  return (
    Alergia.avisoItens(p, [...s.items, ...sugeridos]) ||
    (s.blob ? '<p class="tip small">A foto não serve para descartar alergia.</p>' : '')
  );
}
function htmlDaLista(s: PratoMontado) {
  const hide = pf().nums == 'nao';
  const refeicoes = MENU.map(
    (m, i) => `<option value="${i}" ${i == s.meal ? 'selected' : ''}>${m[0]}</option>`,
  ).join('');
  const dicas = s.items.length ? tips(s).map(t => `<p class="tip">${esc(t)}</p>`) : [];
  return (
    avisoAlergia(s) +
    `<div>${s.items.map((x: ItemDoPrato, i: number) => htmlDoItem(x, i, hide, s)).join('')}</div>` +
    (s.add
      ? '<label>Buscar alimento<input id="fq" type="text" autocomplete="off" ' +
        'placeholder="Ex.: arroz"></label><div class="row flist" id="fl"></div>'
      : '<button class="linha" id="addF">+ Adicionar alimento</button>') +
    `<label class="linha">Refeição<select id="scanMeal">${refeicoes}</select></label>` +
    dicas.join('') +
    '<button class="btn" id="scanSave" ' +
    `${s.items.length ? '' : 'disabled'}>Salvar refeição</button>` +
    '<div class="fins"><button class="link" id="scanBack">' +
    `${s.est === false ? 'Cancelar' : 'Analisar de novo'}</button>${htmlDaDoacao(s)}</div>`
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
  const est = $('scan').querySelector<HTMLElement>('[data-est]');
  if (est) est.onclick = explicarEstimativa;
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
  window.Trocar.ligar(s);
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
      const chip = (atributo: string, nome: string, marca = '') =>
        `<button type="button" class="fchip" ${atributo}>${esc(nome)}${marca}</button>`;
      const comuns = Object.entries(FOOD)
        .filter(([, f]) => nz(f[0]).includes(q))
        .sort(
          (a, b) =>
            (pr[b[0]] || 0) - (pr[a[0]] || 0) || (CP[a[0]]?.[1] || 2) - (CP[b[0]]?.[1] || 2),
        )
        .slice(0, q ? 20 : 14);
      const meus = window.MeusPratos.buscar(q).map(x => x.n);
      const jaTem = new Set(comuns.map(([, f]) => nz(f[0])));
      const tabela = Tabela.daTabela(q, 8).filter(a => !jaTem.has(nz(a[0])));
      $('fl').innerHTML =
        meus
          .map(n => chip(`data-al="${esc(n)}"`, n, ' <span class="marca">meu prato</span>'))
          .join('') +
          comuns.map(([k, f]) => chip(`data-f="${k}"`, f[0])).join('') +
          tabela.map(a => chip(`data-al="${esc(a[0])}"`, a[0])).join('') ||
        '<span class="dim">Nada encontrado. Tente outro nome ou descreva em texto.</span>' +
          '<button type="button" class="ghost" data-cadb>Cadastrar meu prato</button>';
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
  const it = s.items.map(({ n, gr, kcal, p, q, ing }) => ({
      n,
      gr: gr || 0,
      kcal,
      p,
      q,
      ...(ing && { ing }),
    })),
    m = MENU[s.meal][0];
  if (s.blob && s.est !== false) {
    Leitura.aprender(s.items as ItemDaFoto[]);
    window.Trocar.aprender(s.items);
  }
  if (s.doa && s.blob) donate(s.blob, it, s.orig);
  clearScan();
  renderScan();
  addMeal(m, it);
}
