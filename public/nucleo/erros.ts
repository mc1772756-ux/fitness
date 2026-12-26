// Anota no aparelho os erros que o app contorna sozinho, para achar a causa depois.
// Guarda só onde foi, o tipo e a hora: a mensagem fica de fora porque pode citar dados da pessoa.
// A chave não começa com "passo-prato-": não entra no backup, e sai com "Apagar meus dados".
const Erros = {
  CHAVE: 'passo-erros',
  MAXIMO: 50,

  lista(): { onde: string; tipo: string; vezes: number; quando: string }[] {
    try {
      return JSON.parse(localStorage.getItem(Erros.CHAVE) || '[]');
    } catch {
      return [];
    }
  },

  /** onde: arquivo e função, como "voz.ouvir". */
  anotar(onde: string, erro: unknown) {
    try {
      const tipo = (erro as Error)?.name || 'Erro';
      const lista = Erros.lista();
      const igual = lista.find(e => e.onde == onde && e.tipo == tipo);
      const quando = new Date().toISOString();
      if (igual) Object.assign(igual, { vezes: igual.vezes + 1, quando });
      else lista.push({ onde, tipo, vezes: 1, quando });
      localStorage.setItem(Erros.CHAVE, JSON.stringify(lista.slice(-Erros.MAXIMO)));
    } catch {
      // sem espaço ou sem permissão: não há onde anotar
    }
  },
};
