// Onde o ouvinte parou e os capítulos baixados. Os áudios ficam num cache à parte, que a
// atualização do app não apaga (sw.js).
type CapLivro = [arquivo: string, titulo: string, segundos: number, kb: number];
type ItemLivro = [
  id: string,
  titulo: string,
  autor: string,
  categoria: number,
  brasileiro: number,
  capitulos: CapLivro[],
];
/** c é o capítulo (começa em 0) e s o segundo em que parou. */
interface Marca {
  c: number;
  s: number;
}

const Estante = {
  livro(id: string): ItemLivro | undefined {
    return window.ACERVO?.livros.find(l => l[0] === id);
  },

  lido(): { ultimo?: string; marcas: Record<string, Marca> } {
    const v = Guardado.lerJson<{ ultimo?: string; marcas?: Record<string, Marca> }>(
      'passo-prato-livros',
      {},
    );
    return { ultimo: v.ultimo, marcas: v.marcas || {} };
  },

  marca(id: string): Marca {
    const m = Estante.lido().marcas[id];
    const l = Estante.livro(id);
    return m && l?.[5][m.c] ? m : { c: 0, s: 0 };
  },

  marcar(id: string, c: number, s: number) {
    const v = Estante.lido();
    v.ultimo = id;
    v.marcas[id] = { c, s: Math.floor(s) };
    Guardado.gravarJson('passo-prato-livros', v);
  },

  endereco(id: string, c: number): string {
    return `livro/${id}/${Estante.livro(id)![5][c][0]}_64kb.mp3`;
  },

  async cache(): Promise<Cache> {
    return caches.open('passo-prato-livros');
  },

  async guardado(id: string, c: number): Promise<Response | undefined> {
    try {
      return await (await Estante.cache()).match(Estante.endereco(id, c));
    } catch (e) {
      Erros.anotar('guardar.guardado', e);
      return undefined;
    }
  },

  /** false quando não deu para baixar (sem internet ou sem espaço). */
  async baixar(id: string, c: number): Promise<boolean> {
    try {
      const res = await fetch(Estante.endereco(id, c));
      if (res.status !== 200) return false;
      await (await Estante.cache()).put(Estante.endereco(id, c), res);
      return true;
    } catch (e) {
      Erros.anotar('guardar.baixar', e);
      return false;
    }
  },

  async apagar(id: string, c: number) {
    try {
      await (await Estante.cache()).delete(Estante.endereco(id, c));
    } catch (e) {
      Erros.anotar('guardar.apagar', e);
    }
  },
};
