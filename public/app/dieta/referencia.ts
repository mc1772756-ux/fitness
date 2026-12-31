/* Energia de referência para montar o cardápio de quem não vê meta de calorias (gravidez,
   amamentação, menores de 18, "sem números"…). Nunca aparece na tela: só dá o tamanho das
   porções. Menores de 18 e os acréscimos de gravidez e amamentação seguem as DRI de energia
   (IOM, 2005, https://doi.org/10.17226/10490). */
function referenciaKcal(p: Perfil): number {
  const peso = +p.peso,
    altura = +p.altura,
    idade = +p.idade,
    homem = p.sexo == 'm';
  /* doença renal: porção maior aumentaria a proteína; fica para o nefrologista */
  if (!peso || !altura || !idade || p.care.d.renal) return 0;
  /* atividade "pouco ativa": 1,13 nos meninos e 1,16 nas meninas */
  const jovem = homem
    ? 88.5 - 61.9 * idade + 1.13 * (26.7 * peso + (903 * altura) / 100) + 25
    : 135.3 - 30.8 * idade + 1.16 * (10 * peso + (934 * altura) / 100) + 25;
  const bmr = 10 * peso + 6.25 * altura - 5 * idade + (homem ? 5 : -161);
  const emagrecer = p.obj == 'emagrecer' && imc(p) >= 25;
  const base = idade < 18 ? jovem : bmr * [1.4, 1.5, 1.6][L[p.nivel]] * (emagrecer ? 0.85 : 1);
  /* a marcação junta gravidez e amamentação: 340 kcal fica entre os acréscimos das duas */
  return Math.round(base + (p.care.d.gest ? 340 : 0));
}
