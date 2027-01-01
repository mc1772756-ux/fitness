// Painel "Outras bebidas" da água: escolher, fotografar o copo e anotar.
(() => {
  const tamanhos: [number, string][] = [
    [50, 'Xícara de café, 50 ml'],
    [190, 'Copo americano, 190 ml'],
    [200, 'Xícara de chá, 200 ml'],
    [250, 'Copo ou garrafa, 250 ml'],
    [350, 'Lata, 350 ml'],
    [500, 'Garrafa, 500 ml'],
    [600, 'Garrafa, 600 ml'],
  ];

  const opcoes = (lista: [string | number, string][]) =>
    lista.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  const foto = (id: string, texto: string, extra: string) =>
    `<label class="ghost">${texto}<input type="file" accept="image/*" id="${id}" ${extra} hidden></label>`;
  const caixa = document.createElement('details');
  caixa.id = 'bebidas';
  // xícara só para o que se toma em xícara
  const DE_XICARA = /^(Café|Chá|Leite|Bebida de soja)/;
  const tamanhosDe = (i: number) =>
    tamanhos.filter(t => !t[1].startsWith('Xícara') || DE_XICARA.test(Bebidas.LISTA[i][0]));
  caixa.innerHTML =
    '<summary>Outras bebidas</summary>' +
    `<div class="row">${foto('copoCam', 'Foto do copo', 'capture="environment"')}` +
    `${foto('copoGal', 'Da galeria', '')}</div>` +
    '<p class="small dim">A foto é enviada a um serviço de IA da Cloudflare só para a análise.</p>' +
    '<p class="small" id="copoAviso" aria-live="polite"></p>' +
    pesquisaHTML('Pesquisar bebida') +
    `<label>Bebida<select id="bebidaQual">${opcoes(Bebidas.LISTA.map((b, i) => [i, b[0]]))}</select></label>` +
    `<label>Tamanho<select id="bebidaMl">${opcoes(tamanhos)}</select></label>` +
    '<label id="bebidaDoce"><input type="checkbox" id="bebidaAcucar"> Com açúcar</label>' +
    '<p class="small dim" id="bebidaPrevia" aria-live="polite"></p>' +
    '<button type="button" class="btn" id="bebidaOk">Adicionar</button>';
  $('waterTxt').parentElement!.append(caixa);

  const escolhida = () =>
    Bebidas.medir(
      Bebidas.LISTA[+$('bebidaQual').value],
      +$('bebidaMl').value,
      ($('bebidaAcucar') as HTMLInputElement).checked,
    );

  function previa() {
    $('bebidaDoce').hidden = !Bebidas.adoca(Bebidas.LISTA[+$('bebidaQual').value]);
    const { item, agua } = escolhida();
    const copos = agua
      ? `${Agua.mostrar(agua)} ${agua == 1 ? 'copo' : 'copos'} de água`
      : 'não conta como água';
    $('bebidaPrevia').textContent =
      pf().nums == 'nao' ? copos : `${item.kcal} kcal · ${R(item.p)} g de proteína · ${copos}`;
  }
  // o volume visto na foto pode não ser um dos tamanhos prontos
  function escolherMl(ml: number) {
    const s = $('bebidaMl') as unknown as HTMLSelectElement;
    const lista = tamanhosDe(+$('bebidaQual').value);
    s.innerHTML = opcoes(lista);
    if (!lista.some(t => t[0] === ml)) {
      const o = new Option(`Pela foto, ${ml} ml`, String(ml));
      o.dataset.foto = '1';
      s.add(o);
    }
    s.value = String(ml);
  }
  function tamanhoComum() {
    escolherMl(Bebidas.LISTA[+$('bebidaQual').value][4]);
    previa();
  }
  // trocar a bebida depois da foto não muda o volume que ela viu
  let viuVolume = false;
  const semAcucar = () => (($('bebidaAcucar') as HTMLInputElement).checked = false);
  $('bebidaAcucar').onchange = previa;
  $('bebidaQual').onchange = () => {
    semAcucar();
    if (!viuVolume) return tamanhoComum();
    escolherMl(+$('bebidaMl').value);
    previa();
  };
  $('bebidaMl').onchange = previa;
  caixa.ontoggle = previa;
  // a água já tem o "+ copo": a lista abre no primeiro suco
  $('bebidaQual').value = '1';
  tamanhoComum();

  async function analisar(e: Event) {
    const campo = e.target as HTMLInputElement;
    const arquivo = campo.files?.[0];
    campo.value = '';
    if (!arquivo) return;
    const aviso = (t: string) => ($('copoAviso').textContent = t);
    aviso('Olhando o copo…');
    try {
      const q = await fetch('/api/prato', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          modo: 'copo',
          imagem: await b64(await shrink(arquivo)),
          aparelho: codigoDoDia(),
        }),
      });
      const r = await q.json().catch(() => ({}));
      if (!q.ok) throw { code: r.erro };
      const visto = Bebidas.daFoto(r);
      if (!visto) return aviso('Não vi uma bebida. Tente de novo ou escolha abaixo.');
      viuVolume = true;
      semAcucar();
      $('bebidaQual').value = String(visto.i);
      escolherMl(visto.ml);
      previa();
      aviso(
        Bebidas.LISTA[visto.i][0] === 'Outro suco'
          ? 'Não sei qual é a bebida: usei a média dos sucos. Confira antes de adicionar.'
          : 'Estimativa pela foto. Confira a bebida, o volume e o açúcar.',
      );
    } catch (erro: any) {
      Erros.anotar('cardapio/bebidas.analisar', erro);
      aviso(
        ['limite_dia', 'limite_rede', 'cota'].includes(erro?.code)
          ? 'As análises de hoje acabaram. Escolha a bebida abaixo.'
          : 'Não consegui analisar a foto. Escolha a bebida abaixo.',
      );
    }
  }
  /* o botão ao lado de "Tirar foto" abre o painel, para conferir o resultado */
  $('copoTopo').onchange = (e: Event) => {
    if (!(e.target as HTMLInputElement).files?.length) return;
    caixa.open = true;
    caixa.scrollIntoView({ block: 'center' });
    analisar(e);
  };
  $('copoCam').onchange = $('copoGal').onchange = analisar;

  tocoUnico($('bebidaOk'), () => {
    if (!ready()) return;
    const { item, agua } = escolhida();
    const eraAgua = Bebidas.LISTA[+$('bebidaQual').value][0] === 'Água';
    viuVolume = false;
    semAcucar();
    $('copoAviso').textContent = '';
    caixa.open = false;
    // água pura entra na própria linha da água, com o "desfazer" de sempre
    if (eraAgua) return water(agua);
    const id = 'ref-' + Date.now() + '-bebida';
    save(id, {
      type: 'meal',
      date: today(),
      at: Date.now(),
      name: 'Bebida',
      items: [{ ...item, agua }],
      bebida: 1,
    });
    toast(item.n + ' anotado.', 'Desfazer', () => save(id, null));
  });
})();
