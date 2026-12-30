// Do que a conversa na lupa está falando. Só na memória da página: nada é gravado.
(() => {
  const VALE = 5 * 60000;
  let atual: (Assunto & { at: number }) | null = null;

  const guardar = (a: Assunto) => (atual = { ...a, at: Date.now() });
  const ler = () => (atual && Date.now() - atual.at <= VALE ? atual : null);
  const fechar = () => (atual = null);

  /* a frase é uma continuação? `t` já vem sem acento e minúsculo */
  function continuar(t: string, hoje: string): Continuacao | null {
    if (/^(mas )?(por que|porque|pq)( isso| assim)?$/.test(t)) return { tipo: 'porque' };
    if (
      /^(troca|trocar|troque|outro|outra|nao gosto|nao quero)( isso| esse| essa| outro)?$/.test(t)
    )
      return { tipo: 'troca' };
    const e = /^(e|entao e|mas e) (.+)$/.exec(t);
    if (!e) return null;
    const resto = e[2];
    const ref = ['cafe', 'almoco', 'lanche', 'janta'].findIndex(n =>
      new RegExp(`\\b${n}`).test(resto),
    );
    const d = Datas.achar(resto, hoje);
    if (d) return { tipo: 'dia', dia: d.de, ...(ref >= 0 ? { refeicao: ref } : {}) };
    if (ref >= 0) return { tipo: 'refeicao', refeicao: ref };
    const alvo = /^(de|do|da|no|na|o|a|para|pro|pra) (.+)$/.exec(resto);
    return alvo ? { tipo: 'alvo', texto: alvo[2] } : null;
  }

  window.Assunto = { guardar, ler, fechar, continuar };
})();
