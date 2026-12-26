// Gera um PDF A4 simples no próprio aparelho: texto, linhas e retângulos.
(() => {
  const LARG = 595,
    ALT = 842;
  const TROCA: Record<string, string> = {
    '’': "'",
    '‘': "'",
    '“': '"',
    '”': '"',
    '–': '-',
    '—': '-',
    '…': '...',
  };
  const limpa = (s: any) =>
    String(s)
      .replace(/[’‘“”–—…]/g, c => TROCA[c])
      .replace(/[^\x20-\xff]/g, '?')
      .replace(/[\\()]/g, '\\$&');
  const n = (v: any) => Math.round(v * 100) / 100;
  // Largura aproximada da Helvetica, suficiente para alinhar e quebrar linhas.
  const largura = (s: string, tam: number) => String(s).length * tam * 0.52;

  function quebrar(s: any, tam: any, max: number) {
    const linhas = [''];
    for (const palavra of String(s).split(/\s+/)) {
      const junta = (linhas.at(-1) + ' ' + palavra).trim();
      if (largura(junta, tam) > max && linhas.at(-1)) linhas.push(palavra);
      else linhas[linhas.length - 1] = junta;
    }
    return linhas;
  }

  function criar() {
    const paginas: any[][] = [[]];
    const por = (cmd: any) => paginas.at(-1)!.push(cmd);

    const caneta = (ox: any, oy: number) => ({
      texto(x: any, y: number, s: any, { tam = 11, forte, ancora }: any = {}) {
        const recuo =
          ancora === 'fim' ? largura(s, tam) : ancora === 'meio' ? largura(s, tam) / 2 : 0;
        por(
          `BT /${forte ? 'F2' : 'F1'} ${tam} Tf 0 g ${n(ox + x - recuo)} ${n(ALT - oy - y)} Td ` +
            `(${limpa(s)}) Tj ET`,
        );
      },
      linha(x1: any, y1: number, x2: any, y2: number, { fraca, tracejada }: any = {}) {
        por(
          `q ${fraca ? '0.8 G 0.5 w' : '0 G 1.2 w'} ${tracejada ? '[4 3] 0 d' : ''} ` +
            `${n(ox + x1)} ${n(ALT - oy - y1)} m ${n(ox + x2)} ${n(ALT - oy - y2)} l S Q`,
        );
      },
      barra(x: any, y: number, l: any, a: number) {
        por(`q 0.25 g ${n(ox + x)} ${n(ALT - oy - y - a)} ${n(l)} ${n(a)} re f Q`);
      },
    });

    function bytes() {
      const fonte = (nome: string) =>
        `<< /Type /Font /Subtype /Type1 /BaseFont /${nome} /Encoding /WinAnsiEncoding >>`;
      const objs = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '',
        fonte('Helvetica'),
        fonte('Helvetica-Bold'),
      ];
      const filhos = paginas.map(cmds => {
        const fluxo = cmds.join('\n');
        objs.push(`<< /Length ${fluxo.length} >>\nstream\n${fluxo}\nendstream`);
        objs.push(
          `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${LARG} ${ALT}] ` +
            `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${objs.length} 0 R >>`,
        );
        return `${objs.length} 0 R`;
      });
      objs[1] = `<< /Type /Pages /Kids [${filhos.join(' ')}] /Count ${filhos.length} >>`;
      let doc = '%PDF-1.4\n';
      const pos = objs.map((o, i) => {
        const p = doc.length;
        doc += `${i + 1} 0 obj\n${o}\nendobj\n`;
        return p;
      });
      const inicio = doc.length;
      doc +=
        `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
        pos.map(p => `${String(p).padStart(10, '0')} 00000 n \n`).join('') +
        `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${inicio}\n%%EOF`;
      return Uint8Array.from(doc, c => c.charCodeAt(0) & 255);
    }

    return { caneta, bytes, novaPagina: () => paginas.push([]) };
  }

  globalThis.RelPdf = { criar, quebrar, LARG, ALT };
})();
