/* Whey e creatina: quem pode ver, quem recebe a recomendação de creatina e a pergunta na Dieta.
   Nada é obrigatório: "não" nunca é perguntado de novo; "sim" é conferido a cada 3 meses. */
(() => {
  const REVER = 90;
  const NOMES: Record<string, string> = { whey: 'Whey', creatina: 'Creatina' };

  /* menor de 19, doença renal, gravidez, transtorno alimentar ou saúde não respondida: nada */
  const liberado = (p: Perfil) => !p.pend && +p.idade >= 19 && !['renal', 'gest', 'ta'].some(temD);
  function temD(d: string) {
    return !!pf().care.d[d];
  }

  const semWhey = (p: Perfil) =>
    p.dieta.includes('e') || !!window.Alergia?.chaves(p).includes('whey');

  const pode = (p: Perfil) =>
    liberado(p) ? Object.keys(NOMES).filter(k => k != 'whey' || !semWhey(p)) : [];

  /* o que vale hoje: uma alergia marcada depois tira o whey */
  const ativos = (p: Perfil) => pode(p).filter(k => p.supl.includes(k));

  /* musculação com peso de verdade, fora do nível iniciante */
  const pesado = (p: Perfil) =>
    p.nivel != 'ini' &&
    (p.local == 'academia' ||
      p.eqcasa.includes('halteres') ||
      (p.local == 'ambos' && !!(p.acad.length || p.eqacad.length)));

  /* ganho alto nos estudos: homem ou vegetariano, buscando músculo ou força */
  const ganhoAlto = (p: Perfil) =>
    (p.sexo == 'm' || p.dieta.includes('v') || p.dieta.includes('e')) &&
    (p.obj == 'musculo' || p.obj2 == 'forca');

  const indicaCreatina = (p: Perfil) =>
    liberado(p) && pesado(p) && (p.gasto == 'livre' || (ganhoAlto(p) && p.gasto != 'eco'));

  const dias = (de: string) => (Date.parse(today()) - Date.parse(de)) / 86400000;

  /* '' não pergunta; 'nova' primeira vez; 'rever' quem toma, depois de 3 meses */
  function pergunta(p: Perfil) {
    if (!pode(p).length || !p.temAlergia) return '';
    if (!p.suplVisto) return 'nova';
    return ativos(p).length && dias(p.suplVisto) >= REVER ? 'rever' : '';
  }

  const oferta = (p: Perfil) =>
    pode(p).filter(k => k != 'creatina' || p.supl.includes(k) || indicaCreatina(p));

  function explica(p: Perfil) {
    const t: string[] = [];
    if (pode(p).includes('whey')) {
      t.push(
        'Whey é proteína do leite em pó. Serve para completar a proteína do dia, não é ' +
          'obrigatório. 1 medida (30 g) tem cerca de 24 g.',
      );
      if (p.dieta.includes('l'))
        t.push('Sem lactose: o whey concentrado tem lactose; o isolado tem bem menos.');
    }
    t.push(
      'Creatina: os estudos usam de 3 a 5 g por dia, junto de musculação pesada. O ganho é ' +
        'pequeno em muita gente e o peso pode subir um pouco, em parte água.',
      'Ela pode subir um pouco a creatinina no exame de sangue: avise o médico antes do exame.',
      'Tem alguma doença ou usa remédio todo dia? Fale com um médico antes.',
    );
    return t.map(x => `<p>${x}</p>`).join('');
  }

  function salvar(supl: string[]) {
    if (ready()) save('perfil', { ...prof, supl, suplVisto: today() });
  }

  function render() {
    const caixa = $('suplCard');
    if (!caixa) return;
    caixa.onclick = (e: MouseEvent) => {
      const acao = (e.target as Element).closest<HTMLElement>('[data-s]')?.dataset.s;
      if (acao) salvar(acao == 'ok' ? marcadas() : []);
    };
    const p = pf();
    const tipo = prof ? pergunta(p) : '';
    caixa.hidden = !tipo;
    const chave = tipo ? [tipo, oferta(p), p.supl, p.dieta] + '' : '';
    if (caixa.dataset.chave === chave) return;
    caixa.dataset.chave = chave;
    if (!tipo) return void (caixa.innerHTML = '');
    const nova = tipo == 'nova';
    const lista = oferta(p);
    const titulo = nova
      ? `Quer incluir ${lista.map(k => NOMES[k].toLowerCase()).join(' ou ')}?`
      : 'Ainda toma?';
    caixa.innerHTML =
      `<details class="ajuda"><summary><b id="suplT">${titulo}</b></summary>` +
      `<div class="chips">` +
      lista
        .map(
          k =>
            `<label><input type="checkbox" value="${k}"` +
            `${p.supl.includes(k) ? ' checked' : ''}><span>${NOMES[k]}</span></label>`,
        )
        .join('') +
      `</div><div id="suplInfo">${explica(p)}</div>` +
      `<div class="row"><button class="ghost" type="button" data-s="ok">Salvar</button>` +
      `<button class="link" type="button" data-s="nao">` +
      `${nova ? 'Não quero' : 'Parei'}</button></div></details>`;
  }

  function marcadas() {
    const todas = $('suplCard').querySelectorAll<HTMLInputElement>('input:checked');
    return [...todas].map(i => i.value);
  }

  /* no Perfil a escolha é livre; só a recomendação segue a regra */
  function perfil(p: Perfil) {
    const caixa = $('suplBox');
    if (!caixa) return;
    const lista = pode(p);
    caixa.hidden = !lista.length;
    for (const k of Object.keys(NOMES))
      $('supl-' + k)!.closest('label')!.hidden = !lista.includes(k);
    const texto = lista.length ? explica(p) : '';
    if ($('suplInfoP').innerHTML !== texto) $('suplInfoP').innerHTML = texto;
    $('suplDica').hidden = !indicaCreatina(p);
  }

  window.Suplementos = { pode, ativos, indicaCreatina, pergunta, oferta, render, perfil };
})();
