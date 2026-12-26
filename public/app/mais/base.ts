/* Poses, apoios e famílias usados pelos exercícios desta pasta. */
const PZ = {
  FUNDO: { ...UP, t: -60, h: 15, s: 110, h2: 20, s2: 114 },
  MEIO: { ...UP, t: -74, h: 48, s: 101, h2: 52, s2: 104 },
  com: (
    pose: {
      t: number;
      h: number;
      s: number;
      h2: number;
      s2: number;
      a: number;
      b: number;
      a2: number;
      b2: number;
      fa: number;
      fa2: number;
    },
    mais: { a: number; b: number; a2: number; b2: number },
  ) => ({ ...pose, ...mais }),

  /* a troca da tela mostra juntos os exercícios da mesma família */
  familia(base: string, ids: string[]) {
    let f = FAMILIAS.find(f => f.includes(base));
    if (!f) FAMILIAS.push((f = [base]));
    f.push(...ids);
  },

  /* cadeira atrás, para apoiar o pé */
  cadeiraAtras({ banco, par }: FerramentasDesenho) {
    banco(40, 70, 114);
    par(46, 114, 46, 140, 5, 9);
    par(66, 114, 66, 140, 5, 9);
  },
  /* cadeira firme onde as mãos apoiam no tríceps */
  cadeiraAtras2({ banco, par }: FerramentasDesenho) {
    banco(50, 84, 108);
    par(54, 108, 54, 140, 5, 9);
  },
  cadeiraFrente({ banco, par }: FerramentasDesenho) {
    banco(128, 164, 109);
    par(134, 109, 134, 140, 5, 9);
    par(158, 109, 158, 140, 5, 9);
  },
  cadeiraPes({ banco, par }: FerramentasDesenho) {
    banco(22, 54, 111);
    par(28, 111, 28, 140, 5, 9);
    par(50, 111, 50, 140, 5, 9);
  },
  degrau({ banco, par }: FerramentasDesenho) {
    banco(112, 156, 122);
    par(116, 122, 116, 140, 5, 9);
  },
};
