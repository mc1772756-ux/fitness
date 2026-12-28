/* ---------- Base dos sons feitos no aparelho: sorteio e filtro ---------- */
/* sorteio com semente fixa: cada som sai sempre igual */
function sorteio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 48271) % 2147483647;
    return (s / 2147483647) * 2 - 1;
  };
}

/* filtro de 2ª ordem: deixa passar os graves (passa-baixa) ou os agudos (passa-alta) */
function filtrar(x: Float32Array, R: number, corte: number, agudos: boolean) {
  const w = (2 * Math.PI * corte) / R;
  const a = Math.sin(w) / Math.SQRT2;
  const c = Math.cos(w);
  const b = agudos ? (1 + c) / 2 : (1 - c) / 2;
  const meio = agudos ? -(1 + c) : 1 - c;
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = (b * x[i] + meio * x1 + b * x2 + 2 * c * y1 - (1 - a) * y2) / (1 + a);
    x2 = x1;
    x1 = x[i];
    y2 = y1;
    y1 = y;
    x[i] = y;
  }
  return x;
}
