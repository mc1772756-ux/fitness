// Seção "Relatório do mês" no Perfil: gráficos na tela e PDF para levar ao médico.
// Tudo é calculado e gerado no aparelho; nada é enviado.
(() => {
  const MESES = [
    'janeiro',
    'fevereiro',
    'março',
    'abril',
    'maio',
    'junho',
    'julho',
    'agosto',
    'setembro',
    'outubro',
    'novembro',
    'dezembro',
  ];
  const nomeMes = (m: string) => `${MESES[+m.slice(5) - 1]} de ${m.slice(0, 4)}`;
  const xml = (s: string) => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  let ctx: PedidoRelatorio,
    escolhido = '',
    antigo = '';

  // Caneta que desenha em SVG, na cor do texto da página.
  function telaSvg(
    larg: number,
    alto: number,
    desenho: NonNullable<BlocoRelatorio['desenho']>,
    rotulo: string,
  ) {
    const partes: string[] = [];
    const anc: Record<string, string> = { fim: 'end', meio: 'middle' };
    desenho(
      {
        texto: (x, y, s, { tam, ancora }) =>
          partes.push(
            `<text x="${x}" y="${y}" font-size="${tam}" ` +
              `text-anchor="${anc[ancora!] || 'start'}" fill="currentColor">${xml(s)}</text>`,
          ),
        linha: (x1, y1, x2, y2, { fraca, tracejada } = {}) =>
          partes.push(
            `<line x1="${x1}" ` +
              (`y1="${y1}" x2="${x2}" y2="${y2}" stroke="` +
                `${fraca ? 'var(--line)' : 'currentColor'}" `) +
              `stroke-width="${fraca ? 1 : 2}"${tracejada ? ' stroke-dasharray="5 4"' : ''}/>`,
          ),
        barra: (x, y, l, a) =>
          partes.push(`<rect x="${x}" y="${y}" width="${l}" height="${a}" fill="var(--accent)"/>`),
      },
      larg,
    );
    return (
      `<svg viewBox="0 0 ${larg} ${alto}" style="width:100%;height:auto" role="img" ` +
      `aria-label="${xml(rotulo)}">${partes.join('')}</svg>`
    );
  }

  const blocos = () => RelBlocos.montar(RelDados.mes(ctx.docs, escolhido), ctx);

  function gerarPdf() {
    const { criar, quebrar, LARG, ALT } = RelPdf;
    const pdf = criar(),
      margem = 40,
      util = LARG - 2 * margem;
    let y = margem;
    const cabe = (h: number) => {
      if (y + h > ALT - margem) {
        pdf.novaPagina();
        y = margem;
      }
    };
    const escrever = (s: string, tam = 10, forte = false) => {
      for (const l of quebrar(s, tam, util)) {
        cabe(tam * 1.4);
        pdf.caneta(margem, y).texto(0, tam, l, { tam, forte });
        y += tam * 1.4;
      }
    };
    escrever(`Passo e Prato: relatório de ${nomeMes(escolhido)}`, 17, true);
    for (const l of ctx.ficha) escrever(l);
    for (const b of blocos()) {
      y += 12;
      // Título, texto e gráfico ficam na mesma página.
      cabe(40 + b.linhas.length * 14 + (b.alto || 0));
      escrever(b.titulo, 13, true);
      for (const l of b.linhas) escrever(l);
      if (b.desenho) {
        cabe(b.alto!);
        b.desenho(pdf.caneta(margem, y), util);
        y += b.alto!;
      }
    }
    y += 16;
    escrever('Registros anotados pela própria pessoa. Não substitui avaliação profissional.', 8);
    return new File([pdf.bytes()], `relatorio-${escolhido}.pdf`, { type: 'application/pdf' });
  }

  function baixar(arquivo: File) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(arquivo);
    a.download = arquivo.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }

  async function enviar() {
    const arquivo = gerarPdf();
    if (navigator.canShare?.({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo] });
        return;
      } catch (e: any) {
        if (e.name === 'AbortError') return;
      }
    }
    baixar(arquivo);
  }

  function html() {
    const opcoes = RelDados.meses(ctx.docs, ctx.hoje).map(
      (m: string) =>
        `<option value="${m}"${m === escolhido ? ' selected' : ''}>${nomeMes(m)}</option>`,
    );
    const corpo = blocos().map(
      (b: BlocoRelatorio) =>
        `<div style="margin-top:20px"><h3>${xml(b.titulo)}</h3>` +
        b.linhas
          .map((l: string) => `<p class="small" style="margin-top:4px">${xml(l)}</p>`)
          .join('') +
        (b.desenho ? telaSvg(340, b.alto!, b.desenho, `${b.titulo}. ${b.linhas[0]}`) : '') +
        '</div>',
    );
    // No claude.ai o download é bloqueado; o botão só aparece no site.
    const botoes = window.claude
      ? ''
      : '<div class="row" style="margin-top:14px">' +
        '<button type="button" class="btn" data-rel="baixar">Baixar PDF</button>' +
        '<button type="button" class="ghost" data-rel="enviar">Enviar ao médico</button></div>';
    return (
      '<h2>Relatório do mês</h2>' +
      '<p class="dim" style="margin:6px 0 12px">Feito no seu aparelho, para levar à consulta.</p>' +
      `<label style="max-width:260px">Mês<select id="relMes">${opcoes.join('')}</select></label>` +
      botoes +
      corpo.join('')
    );
  }

  // c: { docs, hoje, ficha: [texto], nome(id), meta, semNumeros }
  function pintar(c: PedidoRelatorio) {
    const el = document.getElementById('relS');
    if (!el) return;
    ctx = c;
    const meses = RelDados.meses(c.docs, c.hoje);
    if (!meses.includes(escolhido)) escolhido = meses[0];
    const novo = html();
    if (novo === antigo) return;
    const focado = el.contains(document.activeElement) && document.activeElement!.id;
    el.innerHTML = antigo = novo;
    if (focado) document.getElementById(focado)?.focus();
    el.onchange = (e: Event) => {
      if (e.target!.id !== 'relMes') return;
      escolhido = e.target!.value;
      pintar(ctx);
    };
    el.onclick = e => {
      const acao = e.target!.closest('[data-rel]')?.dataset.rel;
      if (acao === 'baixar') baixar(gerarPdf());
      if (acao === 'enviar') enviar();
    };
  }

  globalThis.Relatorio = { pintar, gerarPdf };
})();
