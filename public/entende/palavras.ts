// Quebra a frase nos pedaços de palavra que a IA conhece (WordPiece, com maiúsculas). Puro.
(() => {
  const PONTUACAO = /([!-/:-@[-`{-~\p{P}])/gu;

  function criar(vocab: string) {
    const ids = new Map(vocab.split('\n').map((p, i) => [p, i]));
    const UNK = ids.get('[UNK]')!;

    function palavra(p: string): number[] {
      const letras = [...p];
      if (letras.length > 100) return [UNK];
      const saida: number[] = [];
      let i = 0;
      while (i < letras.length) {
        let j = letras.length,
          id: number | undefined;
        /* o maior pedaço que existir, a partir de i */
        for (; j > i; j--) {
          id = ids.get((i ? '##' : '') + letras.slice(i, j).join(''));
          if (id !== undefined) break;
        }
        if (id === undefined) return [UNK];
        saida.push(id);
        i = j;
      }
      return saida;
    }

    return (texto: string, max = 64) => {
      const limpo = texto
        .normalize('NFC')
        .replace(/[\u0000\ufffd]|(?![\t\n\r])\p{Cc}|\p{Cf}/gu, '')
        .replace(PONTUACAO, ' $1 ');
      const meio = limpo
        .split(/\s+/)
        .filter(Boolean)
        .flatMap(palavra)
        .slice(0, max - 2);
      return [ids.get('[CLS]')!, ...meio, ids.get('[SEP]')!];
    };
  }

  (globalThis as unknown as { EntendePalavras: typeof criar }).EntendePalavras = criar;
})();
