/* Frutas e verduras da época. Meses de oferta alta na CEAGESP (São Paulo), mapa de sazonalidade
   de 2025; em outras regiões pode variar. Banana tem o ano todo e fica de fora.
   A fonte aparece no Perfil (app/referencias.ts). */
const Safra = {
  MESES: {
    maca: '2 3 4',
    laranja: '1 2 3',
    mamao: '1 2 5 6 8',
    manga: '1 12',
    morango: '7 8 9',
    goiaba: '2 3',
    caju: '1 10',
    cupuacu: '1 2 3 4 5 6 7 8 9',
    tomate: '1 2 3 11 12',
    cenoura: '12',
    brocolis: '7 8 9 10 11',
    couve: '7 8 9',
    abobora: '1 3 4 5 6',
    abobrinha: '1 5 10 11',
    chuchu: '3 10 11',
    repolho: '3 4 5',
    beterraba: '1 10 11',
    vagem: '1 11 12',
    salada: '1 2 3 4',
    cebola: '1 7 8 9 10 11 12',
    milho: '6',
    mandioca: '5 6 7 8',
    doce: '1 4 5 6 7 8 9',
    cara: '5 6 7 8 9 10 11',
  } as Record<string, string>,

  /* dia no formato AAAA-MM-DD */
  tem(k: string, dia: string) {
    return !!this.MESES[k]?.split(' ').includes(String(+dia.slice(5, 7)));
  },

  /* desempate na montagem da semana: até 1 ponto, bem menos que a marca de saúde */
  pontos(f: string[], dia: string) {
    return Math.min(2, new Set(f.filter(k => this.tem(k, dia))).size) / 2;
  },
};
window.Safra = Safra;
