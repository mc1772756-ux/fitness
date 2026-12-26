// Bebidas prontas: anota calorias e proteína como refeição e soma a água delas na água do dia.
// Por 100 ml. TACO (com a umidade); leite, soja, abacaxi, uva, maçã, manga e refrigerante
// zero: tabelas USDA e CoFID. "Outro suco" é a média dos sucos da lista.
(() => {
  // [nome, % de água que conta, kcal, proteína em g, tamanho mais comum em ml]
  // Bebida alcoólica não conta como água.
  const LISTA: Bebida[] = [
    ['Água', 100, 0, 0, 250],
    ['Suco de laranja', 91.3, 33, 0.7, 250],
    ['Suco de uva integral', 84.5, 60, 0.4, 250],
    ['Suco de maçã', 88.2, 46, 0.1, 250],
    ['Suco de abacaxi', 88, 41, 0.3, 250],
    ['Néctar de manga', 86.6, 51, 0.1, 250],
    ['Suco de tangerina', 90.4, 36, 0.5, 250],
    ['Outro suco', 88.2, 45, 0.4, 250],
    ['Leite integral', 88, 61, 3.2, 250],
    ['Leite semidesnatado', 90, 41, 3.5, 250],
    ['Leite desnatado', 91, 34, 3.5, 250],
    ['Leite de soja sem açúcar', 93, 26, 2.4, 250],
    ['Leite achocolatado', 80.9, 83, 2.1, 250],
    ['Iogurte de morango', 84.6, 70, 2.7, 200],
    ['Refrigerante cola', 91.3, 34, 0, 350],
    ['Refrigerante guaraná', 90, 39, 0, 350],
    ['Refrigerante laranja', 88.2, 46, 0, 350],
    ['Refrigerante limão', 89.7, 40, 0, 350],
    ['Refrigerante zero', 99, 0, 0, 350],
    ['Água de coco', 94.3, 22, 0, 250],
    ['Café sem açúcar', 97.4, 9, 0.7, 50],
    ['Chá sem açúcar', 99.4, 2, 0, 200],
    ['Caldo de cana', 81.7, 65, 0, 250],
    ['Isotônico', 93.5, 26, 0, 500],
    ['Cerveja', 0, 41, 0.6, 350],
  ];
  const TAMANHOS: [number, string][] = [
    [50, 'Xícara de café, 50 ml'],
    [190, 'Copo americano, 190 ml'],
    [200, 'Xícara de chá, 200 ml'],
    [250, 'Copo, 250 ml'],
    [350, 'Lata, 350 ml'],
    [500, 'Garrafa, 500 ml'],
    [600, 'Garrafa, 600 ml'],
  ];

  function medir([nome, agua, kcal, p]: Bebida, ml: number): BebidaMedida {
    return {
      item: {
        n: `${nome}, ${ml} ml`,
        kcal: Math.round((kcal * ml) / 100),
        p: Math.round((p * ml) / 10) / 10,
        q: 1,
      },
      // em copos de 250 ml, com uma casa
      agua: Math.round((ml * agua) / 100 / 25) / 10,
    };
  }

  // o que a foto disse vira uma bebida da lista; sem saber qual é, vale a média dos sucos
  function daFoto(r: { bebida?: unknown; ml?: unknown } | null) {
    const ml = Math.round((Number(r?.ml) || 0) / 10) * 10;
    if (!(ml >= 20 && ml <= 2000)) return null;
    const i = LISTA.findIndex(b => b[0] === r!.bebida);
    return { i: i < 0 ? LISTA.findIndex(b => b[0] === 'Outro suco') : i, ml };
  }

  window.Bebidas = { LISTA, medir, daFoto };
  if (typeof document === 'undefined') return;

  const opcoes = (lista: [string | number, string][]) =>
    lista.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  const foto = (id: string, texto: string, extra: string) =>
    `<label class="ghost">${texto}<input type="file" accept="image/*" id="${id}" ${extra} hidden></label>`;
  const caixa = document.createElement('details');
  caixa.id = 'bebidas';
  caixa.innerHTML =
    '<summary>Outras bebidas</summary>' +
    `<div class="row">${foto('copoCam', 'Foto do copo', 'capture="environment"')}` +
    `${foto('copoGal', 'Da galeria', '')}</div>` +
    '<p class="small dim">A foto é enviada a um serviço de IA da Cloudflare só para a análise.</p>' +
    '<p class="small" id="copoAviso" aria-live="polite"></p>' +
    `<label>Bebida<select id="bebidaQual">${opcoes(LISTA.map((b, i) => [i, b[0]]))}</select></label>` +
    `<label>Tamanho<select id="bebidaMl">${opcoes(TAMANHOS)}</select></label>` +
    '<p class="small dim" id="bebidaPrevia" aria-live="polite"></p>' +
    '<button type="button" class="btn" id="bebidaOk">Adicionar</button>';
  $('waterTxt').parentElement!.append(caixa);

  const escolhida = () => medir(LISTA[+$('bebidaQual').value], +$('bebidaMl').value);

  function previa() {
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
    s.querySelector('[data-foto]')?.remove();
    if (!TAMANHOS.some(t => t[0] === ml)) {
      const o = new Option(`Pela foto, ${ml} ml`, String(ml));
      o.dataset.foto = '1';
      s.add(o);
    }
    s.value = String(ml);
  }
  function tamanhoComum() {
    escolherMl(LISTA[+$('bebidaQual').value][4]);
    previa();
  }
  // trocar a bebida depois da foto não muda o volume que ela viu
  let viuVolume = false;
  $('bebidaQual').onchange = () => (viuVolume ? previa() : tamanhoComum());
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
      const visto = daFoto(r);
      if (!visto) return aviso('Não vi uma bebida. Tente de novo ou escolha abaixo.');
      viuVolume = true;
      $('bebidaQual').value = String(visto.i);
      escolherMl(visto.ml);
      previa();
      aviso(
        LISTA[visto.i][0] === 'Outro suco'
          ? 'Não sei qual é a bebida: usei a média dos sucos. Confira antes de adicionar.'
          : 'Estimativa pela foto. Confira a bebida e o volume.',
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
  $('copoCam').onchange = $('copoGal').onchange = analisar;

  tocoUnico($('bebidaOk'), () => {
    if (!ready()) return;
    const { item, agua } = escolhida();
    const eraAgua = LISTA[+$('bebidaQual').value][0] === 'Água';
    viuVolume = false;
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
      items: [item],
      bebida: 1,
      agua,
    });
    toast(item.n + ' anotado.', 'Desfazer', () => save(id, null));
  });
})();
