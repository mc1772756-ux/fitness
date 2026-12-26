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

  /** Texto que não abre como objeto sai da chave e fica à parte, para o próximo salvamento
   *  não passar por cima. Mudar de chave, em vez de copiar, funciona sem espaço livre. */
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
    Guardado.apagar(chave);
    /* o prefixo é outro para a cópia não entrar no backup */
    const copia = `passo-estragado-${new Date().toISOString()}`;
    if (!Guardado.gravar(copia, texto)) Guardado.gravar(chave, texto);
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
