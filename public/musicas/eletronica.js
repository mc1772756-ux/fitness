/* Eletrônica: climas de synth-pop dos anos 80, house, trance e batida de baile brasileiro. Composições próprias.
   Linha: [exercício, nome, frase, tom, [riffs A], [riffs B], refrão, [solos], bateria] */
(() => {
const R = [
  [[0,0,0.4],[0.5,12,0.4],[1,0,0.4],[1.5,12,0.4],[2,0,0.4],[2.5,12,0.4],[3,0,0.4],[3.5,12,0.4]],
  [[0,0,0.4],[0.5,0,0.2,1],[1,7,0.4],[1.5,0,0.4],[2,0,0.2,1],[2.5,10,0.4],[3,0,0.4],[3.5,7,0.4]],
  [[0,0,0.4],[0.75,0,0.4],[1.5,7,0.4],[2,5,0.4],[2.75,3,0.4],[3.5,5,0.4]],
  [[0.5,0,0.4],[1.5,0,0.4],[2.5,3,0.4],[3.5,5,0.4]],
  [[0,0,0.4],[0.5,3,0.4],[1,7,0.4],[1.5,10,0.4],[2,7,0.4],[2.5,3,0.4],[3,7,0.4],[3.5,10,0.4]],
  [[0,-4,1.9],[2,-2,1.9]],
  [[0,0,0.9],[1,0,0.2,1],[1.5,3,0.4],[2,5,0.9],[3,7,0.4],[3.5,10,0.4]],
  [[0,12,0.4],[0.5,7,0.4],[1,3,0.4],[1.5,0,0.4],[2,12,0.4],[2.5,7,0.4],[3,3,0.4],[3.5,0,0.4]],
  [[0,0,1.4],[1.5,3,1.4],[3,5,0.9]],
  [[0,0,0.4],[0.5,-2,0.4],[1,0,0.4],[2,7,0.9],[3,5,0.9]],
];
const REFRAO = [[0,-4,3,-2],[0,-2,-4,-2],[-4,-2,0,0],[0,3,-2,5],[0,5,-4,-2],[0,-5,-4,-2],[3,-2,0,-4]];
const SOLO = [[[0,12,0.75],[0.75,10,0.75],[1.5,7,0.9],[3,5,0.9]],[[0,7,1.5],[1.5,10,1.5],[3,12,0.9]],[[0,0,0.4],[0.5,3,0.4],[1,7,0.4],[1.5,10,0.4],[2,12,1.9]],[[0,15,1.9],[2,12,1.9]],[[0,10,0.75],[0.75,10,0.75],[1.5,7,0.4],[2,5,1.9]],[[0,3,0.9],[1,5,0.9],[2,7,0.9],[3,10,0.9]],[[0,12,3.5]]];
const BAT = [[[0,1,2,3],46],[[0,1,2,3],42],[[0,0.75,1.5,2,3],42],[[0,2],42],[[0,1.5,2,3.5],46]];
const M = [
  ["agachamento","Néon","Ligue o corpo na tomada.",40,[0,3],[1,5],0,[0,2],0],
  ["cadeira","Pulso","Hoje a luz é sua.",45,[3,6],[5,9],2,[3,5],1],
  ["parede","Circuito","Constância é a sua corrente.",44,[6,9],[9,3],4,[6,1],2],
  ["joelhos","Aurora Digital","Siga o pulso.",43,[9,2],[3,7],6,[2,4],3],
  ["flexao","Frequência","Mais uma volta.",41,[2,5],[7,1],1,[5,0],4],
  ["remada","Pista Acesa","Respire e deixe a batida levar.",39,[5,8],[1,5],3,[1,3],1],
  ["ponte","Sinal Verde","Sua energia acende a pista.",38,[8,1],[5,9],5,[4,6],2],
  ["terra","Onda Curta","Firme no compasso.",42,[1,4],[9,3],1,[0,3],3],
  ["afundo","Madrugada Elétrica","Brilhe no seu ritmo.",43,[4,7],[5,9],3,[3,6],4],
  ["desenvolvimento","Laser","Um passo de cada batida.",41,[7,0],[9,3],5,[6,2],0],
  ["prancha","Órbita Baixa","Ligue o corpo na tomada.",39,[0,4],[4,8],0,[2,5],2],
  ["pranchaj","Satélite","Hoje a luz é sua.",38,[3,7],[8,2],2,[5,1],3],
  ["ponte1","Voltagem","Constância é a sua corrente.",42,[6,0],[2,6],4,[1,4],4],
  ["goblet","Cometa","Siga o pulso.",40,[9,3],[6,0],6,[4,0],0],
  ["inseto","Cidade Ligada","Mais uma volta.",45,[2,6],[0,4],2,[0,4],1],
  ["panturrilha","Batida Solar","Respire e deixe a batida levar.",44,[5,9],[6,0],4,[3,0],3],
  ["perdigueiro","Prisma","Sua energia acende a pista.",38,[8,2],[0,4],6,[6,3],4],
  ["marcha","Holograma","Firme no compasso.",42,[1,5],[4,8],1,[2,6],0],
  ["caminhada","Calçadão de Luz","Brilhe no seu ritmo.",40,[4,8],[8,2],3,[5,2],0],
  ["legpress","Estação Zero","Um passo de cada batida.",45,[7,1],[2,6],5,[1,5],2],
  ["supino","Turbina","Ligue o corpo na tomada.",44,[0,5],[7,1],0,[4,1],4],
  ["puxada","Faísca Azul","Hoje a luz é sua.",43,[3,8],[1,5],3,[0,5],0],
  ["remadabaixa","Magnético","Constância é a sua corrente.",41,[6,1],[7,1],5,[3,1],1],
  ["extensora","Ritmo de Cristal","Siga o pulso.",39,[9,4],[1,5],0,[6,4],2],
  ["flexora","Maré Sintética","Mais uma volta.",45,[2,7],[5,9],2,[2,0],3],
  ["alongar","Via Expressa","Respire e deixe a batida levar.",44,[5,0],[9,3],4,[5,3],0],
  ["agachaparede","Painel Aceso","Sua energia acende a pista.",43,[8,3],[3,7],6,[1,6],1],
  ["degrau","Ponto de Luz","Firme no compasso.",41,[1,6],[7,1],1,[4,2],2],
  ["agachaafastado","Eco de Metal","Brilhe no seu ritmo.",39,[4,9],[1,5],4,[0,6],3],
  ["pelvica","Vaga-lume","Um passo de cada batida.",38,[7,2],[5,9],6,[3,2],4],
  ["coice","Disco Voador","Ligue o corpo na tomada.",42,[0,6],[2,6],1,[6,5],1],
  ["flexajoelho","Sintonia","Hoje a luz é sua.",40,[3,9],[6,0],3,[2,1],2],
  ["extensaojoelho","Corrente Alternada","Constância é a sua corrente.",41,[6,2],[0,4],5,[5,4],3],
  ["marchasentada","Noite Clara","Siga o pulso.",39,[9,5],[4,8],0,[1,0],0],
  ["bicicleta","Giroflex","Mais uma volta.",38,[2,8],[8,2],2,[4,3],0],
  ["flexaoinclinada","Radar","Respire e deixe a batida levar.",42,[5,1],[2,6],5,[0,0],2],
  ["supinochao","Fibra Ótica","Sua energia acende a pista.",40,[8,4],[6,0],0,[3,3],3],
  ["mergulho","Ignição Elétrica","Firme no compasso.",45,[1,7],[2,6],2,[6,6],4],
  ["rosca","Supernova","Brilhe no seu ritmo.",44,[4,0],[6,0],4,[2,2],0],
  ["triceps","Nuvem de Pixels","Um passo de cada batida.",43,[7,3],[0,4],6,[5,5],1],
  ["elevacaofrontal","Sobrecarga Boa","Ligue o corpo na tomada.",42,[0,7],[5,9],1,[1,1],3],
  ["superman","Farol de Néon","Hoje a luz é sua.",40,[3,0],[9,3],3,[4,4],4],
  ["remadaunilateral","Pista Molhada","Constância é a sua corrente.",45,[6,3],[3,7],6,[0,1],0],
  ["pullover","Antena","Siga o pulso.",44,[9,6],[7,1],1,[3,4],1],
  ["bomdia","Contagem Luminosa","Mais uma volta.",43,[2,9],[3,7],3,[6,0],2],
  ["anjoparede","Gerador","Respire e deixe a batida levar.",41,[5,2],[7,1],5,[2,3],4],
  ["pranchaalta","Céu de LED","Sua energia acende a pista.",39,[8,5],[1,5],0,[5,6],0],
  ["escalador","Terraço","Firme no compasso.",38,[1,8],[5,9],2,[1,2],0],
  ["abdominal","Zênite","Brilhe no seu ritmo.",44,[4,1],[9,3],4,[4,5],2],
  ["abdominalinverso","Fliperama","Um passo de cada batida.",43,[7,4],[3,7],0,[0,2],3],
];
for (const [id, nome, frase, tom, a, b, ref, solo, bt] of M) {
  const [bu, chimbal] = BAT[bt];
  Banda.cadastrar(id, {
    genero: 'eletronica', nome, frase, tom,
    a: a.map(i => R[i]), b: b.map(i => R[i]), refrao: REFRAO[ref], solo: solo.map(i => SOLO[i]),
    bateria: { a: { bu, cx: [1, 3], chimbal }, refrao: { bu, cx: [1, 3], chimbal: 51 } },
    calma: REFRAO[(ref + 3) % REFRAO.length],
  });
}
})();
