// Único lugar que lê e grava as preferências e os dados do app no aparelho (localStorage).
// Nada aqui dá erro para quem chama: em aba anônima ou sem espaço, vale o valor padrão.
// Exceção: app/aparencia.ts, que põe o tema antes de tudo e roda sozinho.
const Guardado = {
  /* conta as gravações: quem reaproveita uma conta sabe quando ela venceu */
  versao: 0,

  ler(chave: string, seFalhar: string | null = null): string | null {
    try {
      return localStorage.getItem(chave);
    } catch (e) {
      Erros.anotar('guardado.ler ' + chave, e);
      return seFalhar;
    }
  },

  /** false quando não deu para gravar. */
  gravar(chave: string, valor: string): boolean {
    try {
      Guardado.versao++;
      localStorage.setItem(chave, valor);
      return true;
    } catch (e) {
      Erros.anotar('guardado.gravar ' + chave, e);
      return false;
    }
  },

  /** padrao vale quando não há nada guardado ou o texto está estragado. */
  lerJson<T>(chave: string, padrao: T): T {
    try {
      return JSON.parse(localStorage.getItem(chave) || 'null') || padrao;
    } catch (e) {
      Erros.anotar('guardado.lerJson ' + chave, e);
      return padrao;
    }
  },

  gravarJson(chave: string, valor: unknown): boolean {
    return Guardado.gravar(chave, JSON.stringify(valor));
  },

  /** Texto que não abre como objeto ganha uma cópia em outra chave, para o próximo salvamento
   *  não apagar o que havia. */
  separarEstragado(chave: string) {
    const texto = Guardado.ler(chave);
    if (!texto) return;
    try {
      const v = JSON.parse(texto);
      if (v === null || (typeof v === 'object' && !Array.isArray(v))) return;
      Erros.anotar('guardado.separarEstragado ' + chave, new TypeError('formato'));
    } catch (e) {
      Erros.anotar('guardado.separarEstragado ' + chave, e);
    }
    /* o prefixo é outro para a cópia não entrar no backup */
    const prefixo = 'passo-estragado-';
    const jaTem = (k: string) => k.startsWith(prefixo) && Guardado.ler(k) === texto;
    if (Guardado.chaves().some(jaTem)) return;
    const copia = prefixo + new Date().toISOString();
    if (Guardado.gravar(copia, texto)) return;
    /* sem espaço para os dois: muda o original de chave */
    Guardado.apagar(chave);
    if (!Guardado.gravar(copia, texto)) Guardado.gravar(chave, texto);
  },

  apagar(chave: string) {
    try {
      Guardado.versao++;
      localStorage.removeItem(chave);
    } catch (e) {
      Erros.anotar('guardado.apagar ' + chave, e);
    }
  },

  chaves(): string[] {
    try {
      return Object.keys(localStorage);
    } catch (e) {
      Erros.anotar('guardado.chaves', e);
      return [];
    }
  },
};
