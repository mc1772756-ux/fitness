// Único lugar que lê e grava as preferências e os dados do app no aparelho (localStorage).
// Nada aqui dá erro para quem chama: em aba anônima ou sem espaço, vale o valor padrão.
// Exceção: app/aparencia.ts, que põe o tema antes de tudo e roda sozinho.
const Guardado = {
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

  apagar(chave: string) {
    try {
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
