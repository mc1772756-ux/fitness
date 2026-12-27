/* Pratos favoritos: o coração faz o prato voltar mais vezes. Saúde, restrições e "não gostei"
   vêm antes, porque só entra o que opts() já liberou. */
const Favoritos = {
  CHAVE: 'passo-prato-favoritos',

  ler() {
    return Guardado.lerJson<string[]>(this.CHAVE, []);
  },

  tem(nome: string) {
    return this.ler().includes(nome);
  },

  alternar(nome: string) {
    const lista = this.ler();
    const nova = lista.includes(nome) ? lista.filter(n => n !== nome) : [...lista, nome];
    Guardado.gravarJson(this.CHAVE, nova);
    return nova.includes(nome);
  },

  /* a cada 3 dias, um favorito passa à frente da roda; nos outros dias ela segue igual */
  vez(roda: PratoPontuado[], podem: PratoPontuado[], dia: number, i: number) {
    if ((dia + i) % 3) return roda;
    const lista = this.ler();
    const favoritos = podem
      .filter(o => lista.includes(o.x[0]) && o.rep! < 4)
      .sort((a, b) => a.x[0].localeCompare(b.x[0]));
    if (!favoritos.length) return roda;
    const o = favoritos[Math.floor((dia + i) / 3) % favoritos.length];
    return [o, ...roda.filter(x => x !== o)];
  },

  /* na semana: entra pelo menos uma vez; até a terceira ainda ganha pontos */
  pontos(nome: string, jaEntrou: number) {
    if (jaEntrou >= 3 || !this.tem(nome)) return 0;
    return jaEntrou ? 8 : 100;
  },
};
window.Favoritos = Favoritos;
