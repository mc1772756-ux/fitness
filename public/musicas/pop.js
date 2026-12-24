/* Pop: climas de pop internacional, MPB pop, baião, axé e samba-pop. Composições próprias.
   Linha: [exercício, nome, frase, tom, [riffs A], [riffs B], refrão, [solos], bateria] */
(() => {
const R = [
  [[0,0,0.9],[1.5,4,0.4],[2,7,0.9],[3,4,0.9]],
  [[0,0,0.4],[0.5,4,0.4],[1,7,0.4],[1.5,4,0.4],[2,9,0.4],[2.5,7,0.4],[3,4,0.4],[3.5,7,0.4]],
  [[0,0,0.4],[0.75,0,0.4],[1.5,7,0.4],[2,9,0.9],[3,7,0.9]],
  [[0,12,0.9],[1,9,0.4],[1.5,7,0.4],[2,4,1.9]],
  [[0,0,1.4],[1.5,7,0.4],[2,5,1.4],[3.5,4,0.4]],
  [[0,-3,0.9],[1,0,0.9],[2,4,0.9],[3,7,0.9]],
  [[0,5,0.4],[0.5,9,0.4],[1,12,0.9],[2,9,0.4],[2.5,7,0.4],[3,5,0.9]],
  [[0,0,0.4],[1,0,0.2,1],[1.5,4,0.4],[2.5,5,0.4],[3,7,0.9]],
  [[0,7,0.9],[1,5,0.9],[2,4,0.9],[3,0,0.9]],
  [[0,-5,0.4],[0.5,-1,0.4],[1,2,0.9],[2,7,1.9]],
];
const REFRAO = [[0,7,-3,5],[0,-3,5,7],[5,7,0,-3],[0,5,-3,7],[-3,5,0,7],[0,7,5,5],[5,0,7,-3]];
const SOLO = [[[0,3,0.9],[1,5,0.9],[2,7,1.9]],[[0,10,1.5],[1.5,7,0.5],[2,5,1.9]],[[0,7,0.4],[0.5,10,0.4],[1,12,0.9],[2,10,0.9],[3,7,0.9]],[[0,12,1.9],[2,15,1.9]],[[0,5,0.75],[0.75,7,0.75],[1.5,10,0.4],[2,12,1.9]],[[0,15,0.9],[1,12,0.9],[2,10,0.9],[3,7,0.9]],[[0,7,3.5]]];
const BAT = [[[0,2,2.5],42],[[0,1.5,2],42],[[0,1.5,2,3.5],42],[[0,0.75,2,2.75],46],[[0,2],51]];
const M = [
  ["agachamento","Janela Aberta","Cante junto e siga.",40,[0,3],[1,5],0,[0,2],0],
  ["cadeira","Sol da Manhã","Vai no seu tempo.",45,[3,6],[5,9],2,[3,5],1],
  ["parede","Feira de Domingo","Um dia bom se constrói.",44,[6,9],[9,3],4,[6,1],2],
  ["joelhos","Praia Cedo","Hoje está do seu lado.",43,[9,2],[3,7],6,[2,4],3],
  ["flexao","Bicicleta Amarela","Já está quase lá.",41,[2,5],[7,1],1,[5,0],4],
  ["remada","Café Passado","Balance e não pare.",39,[5,8],[1,5],3,[1,3],1],
  ["ponte","Varal Colorido","Leve como manhã de sábado.",38,[8,1],[5,9],5,[4,6],2],
  ["terra","Riso Solto","Gostoso é continuar.",42,[1,4],[9,3],1,[0,3],3],
  ["afundo","Cartão Postal","Cuidar de você é festa.",43,[4,7],[5,9],3,[3,6],4],
  ["desenvolvimento","Pé na Areia","Sorria: você começou.",41,[7,0],[9,3],5,[6,2],0],
  ["prancha","Dia Bom","Cante junto e siga.",39,[0,4],[4,8],0,[2,5],2],
  ["pranchaj","Quintal em Festa","Vai no seu tempo.",38,[3,7],[8,2],2,[5,1],3],
  ["ponte1","Sorvete de Manga","Um dia bom se constrói.",42,[6,0],[2,6],4,[1,4],4],
  ["goblet","Balanço","Hoje está do seu lado.",40,[9,3],[6,0],6,[4,0],0],
  ["inseto","Rua de Casa","Já está quase lá.",45,[2,6],[0,4],2,[0,4],1],
  ["panturrilha","Céu de Brigadeiro","Balance e não pare.",44,[5,9],[6,0],4,[3,0],3],
  ["perdigueiro","Carta na Mesa","Leve como manhã de sábado.",38,[8,2],[0,4],6,[6,3],4],
  ["marcha","Girassol","Gostoso é continuar.",42,[1,5],[4,8],1,[2,6],0],
  ["caminhada","Mar de Gente","Cuidar de você é festa.",40,[4,8],[8,2],3,[5,2],0],
  ["legpress","Abraço Longo","Sorria: você começou.",45,[7,1],[2,6],5,[1,5],2],
  ["supino","Sábado Cedo","Cante junto e siga.",44,[0,5],[7,1],0,[4,1],4],
  ["puxada","Vento na Saia","Vai no seu tempo.",43,[3,8],[1,5],3,[0,5],0],
  ["remadabaixa","Fim de Tarde","Um dia bom se constrói.",41,[6,1],[7,1],5,[3,1],1],
  ["extensora","Ladeira Florida","Hoje está do seu lado.",39,[9,4],[1,5],0,[6,4],2],
  ["flexora","Coração Leve","Já está quase lá.",45,[2,7],[5,9],2,[2,0],3],
  ["alongar","Bandeirinhas","Balance e não pare.",44,[5,0],[9,3],4,[5,3],0],
  ["agachaparede","Chuva de Verão","Leve como manhã de sábado.",43,[8,3],[3,7],6,[1,6],1],
  ["degrau","Roda de Amigos","Gostoso é continuar.",41,[1,6],[7,1],1,[4,2],2],
  ["agachaafastado","Laranjeira","Cuidar de você é festa.",39,[4,9],[1,5],4,[0,6],3],
  ["pelvica","Estrada de Terra","Sorria: você começou.",38,[7,2],[5,9],6,[3,2],4],
  ["coice","Pipa no Alto","Cante junto e siga.",42,[0,6],[2,6],1,[6,5],1],
  ["flexajoelho","Banho de Mangueira","Vai no seu tempo.",40,[3,9],[6,0],3,[2,1],2],
  ["extensaojoelho","Novo Fôlego","Um dia bom se constrói.",41,[6,2],[0,4],5,[5,4],3],
  ["marchasentada","Portão Azul","Hoje está do seu lado.",39,[9,5],[4,8],0,[1,0],0],
  ["bicicleta","Cantiga Nova","Já está quase lá.",38,[2,8],[8,2],2,[4,3],0],
  ["flexaoinclinada","Domingo de Sol","Balance e não pare.",42,[5,1],[2,6],5,[0,0],2],
  ["supinochao","Jangada","Leve como manhã de sábado.",40,[8,4],[6,0],0,[3,3],3],
  ["mergulho","Alegria Simples","Gostoso é continuar.",45,[1,7],[2,6],2,[6,6],4],
  ["rosca","Mesa na Calçada","Cuidar de você é festa.",44,[4,0],[6,0],4,[2,2],0],
  ["triceps","Lua Mansa","Sorria: você começou.",43,[7,3],[0,4],6,[5,5],1],
  ["elevacaofrontal","Viola e Riso","Cante junto e siga.",42,[0,7],[5,9],1,[1,1],3],
  ["superman","Passarinho","Vai no seu tempo.",40,[3,0],[9,3],3,[4,4],4],
  ["remadaunilateral","Festa Junina","Um dia bom se constrói.",45,[6,3],[3,7],6,[0,1],0],
  ["pullover","Caminho de Flores","Hoje está do seu lado.",44,[9,6],[7,1],1,[3,4],1],
  ["bomdia","Água de Coco","Já está quase lá.",43,[2,9],[3,7],3,[6,0],2],
  ["anjoparede","Amanheceu","Balance e não pare.",41,[5,2],[7,1],5,[2,3],4],
  ["pranchaalta","Primeiro Gole","Leve como manhã de sábado.",39,[8,5],[1,5],0,[5,6],0],
  ["escalador","Rede na Varanda","Gostoso é continuar.",38,[1,8],[5,9],2,[1,2],0],
  ["abdominal","Serenata","Cuidar de você é festa.",44,[4,1],[9,3],4,[4,5],2],
  ["abdominalinverso","Bom Motivo","Sorria: você começou.",43,[7,4],[3,7],0,[0,2],3],
];
for (const [id, nome, frase, tom, a, b, ref, solo, bt] of M) {
  const [bu, chimbal] = BAT[bt];
  Banda.cadastrar(id, {
    genero: 'pop', nome, frase, tom,
    a: a.map(i => R[i]), b: b.map(i => R[i]), refrao: REFRAO[ref], solo: solo.map(i => SOLO[i]),
    bateria: { a: { bu, cx: [1, 3], chimbal }, refrao: { bu, cx: [1, 3], chimbal: 51 } },
    calma: REFRAO[(ref + 3) % REFRAO.length],
  });
}
})();
