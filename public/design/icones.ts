// Ícones próprios, família "Recorte": cheios, cortados como adesivo.
(() => {
  // [corpo, detalhe, 1 quando o detalhe fica dentro do corpo]
  const G: Record<string, [string, string, number]> = {
    inicio: ['M6 22 24 6l18 16v20H6z', 'M20 28h8v14h-8z', 1],
    exercicio: ['M10 11h8v26h-8zM30 11h8v26h-8z', 'M18 21h12v6H18zM3 18h7v12H3zM38 18h7v12h-7z', 0],
    dieta: [
      'M8 5h3v12h3V5h3v12h3V5h3v15q0 5-5 7v17h-5V27q-5-2-5-7z',
      'M31 5q9 5 9 21h-4v18h-5z',
      0,
    ],
    dormir: [
      'M27 6A18 18 0 1 0 42 31 15.500 15.500 0 0 1 27 6z',
      'M38 6l2.500 5.500L46 14l-5.500 2.500L38 22l-2.500-5.500L30 14l5.500-2.500z',
      0,
    ],
    agua: [
      'M24 4C33 16 39 23 39 30a15 15 0 0 1-30 0C9 23 15 16 24 4z',
      'M14 28h4a7 7 0 0 0 7 7v4a11 11 0 0 1-11-11z',
      1,
    ],
    foto: ['M4 14h10l4-7h12l4 7h10v27H4z', 'M24 18a9 9 0 1 0 .01 0z', 1],
    perfil: ['M7 43q0-18 17-18t17 18z', 'M24 5a8.500 8.500 0 1 0 .01 0z', 0],
    ajustes: [
      'M5 12h38v5H5zM5 31h38v5H5z',
      'M31 7.500a7 7 0 1 0 .01 0zM16 26.500a7 7 0 1 0 .01 0z',
      0,
    ],
  };
  /* o fundo (--fu) separa o detalhe do corpo, como um corte de tesoura */
  function svg(nome: string) {
    const abre = '<svg class="rec" viewBox="0 0 48 48" aria-hidden="true">';
    if (nome == 'lupa')
      return `${abre}<path class="traco" d="M31 31 43 43M34 21a13 13 0 1 1-26 0 13 13 0 0 1 26 0"/></svg>`;
    const [corpo, detalhe, dentro] = G[nome];
    return (
      `${abre}<path d="${corpo}"/>` +
      `<path class="${dentro ? 'furo' : 'corte'}" d="${detalhe}"/></svg>`
    );
  }
  window.Icones = { svg };
})();
