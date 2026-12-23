/* Abdômen, cardio e descanso. Formato em musicas/FORMATO.md
   Exercícios deste arquivo: prancha, pranchaj, inseto, perdigueiro, caminhada, alongar */

/* prancha: poucas notas longas sobre um pulso abafado, para sustentar sem pressa */
Banda.cadastrar('prancha', {
  nome: 'Muralha', frase: 'Fique firme: você é a parede.', tom: 38,
  a: [ [[0,0,1.9],[2,0,.2,1],[2.5,0,.2,1],[3,0,.2,1],[3.5,0,.2,1]],
       [[0,0,.2,1],[.5,0,.2,1],[1,0,.2,1],[1.5,0,.2,1],[2,-2,1.9]],
       [[0,3,1.9],[2,0,.2,1],[2.5,0,.2,1],[3,0,.2,1],[3.5,0,.2,1]],
       [[0,0,.2,1],[.5,0,.2,1],[1,0,.2,1],[1.5,0,.2,1],[2,5,.9],[3,7,.9]] ],
  b: [ [[0,0,.2,1],[.5,0,.2,1],[1,7,.9],[2,0,.2,1],[2.5,0,.2,1],[3,5,.9]],
       [[0,0,.2,1],[.5,0,.2,1],[1,8,.9],[2,7,1.9]] ],
  refrao: [0, -4, -2, 0],
  solo: [ [[0,7,3]], [[0,10,1.5],[2,7,1.9]], [[0,5,1.5],[2,10,1.9]], [[0,12,3.9]] ],
  bateria: { a: { bu:[0,2], cx:[2], chimbal:42 }, refrao: { bu:[0,2,2.5], cx:[1,3], chimbal:51 } },
  calma: [0, -4, 3, -2],
});

/* prancha com joelhos: o mesmo apoio, mais leve e aberto */
Banda.cadastrar('pranchaj', {
  nome: 'Alicerce', frase: 'Toda força começa numa base.', tom: 43,
  a: [ [[0,0,1.4],[1.5,0,.2,1],[2,3,.9],[3,5,.9]],
       [[0,7,1.4],[1.5,0,.2,1],[2,5,.9],[3,3,.9]] ],
  b: [ [[0,-4,1.9],[2,-2,1.9]], [[0,0,1.9],[2,0,.2,1],[2.5,3,.4],[3,5,.9]] ],
  refrao: [3, -2, -4, 0],
  solo: [ [[0,3,1.5],[1.5,5,.5],[2,7,1.9]], [[0,10,1.5],[1.5,7,.5],[2,5,1.9]],
          [[0,7,1],[1,10,1],[2,12,1.9]], [[0,10,1],[1,7,1],[2,0,1.9]] ],
  bateria: { a: { bu:[0,2], cx:[1,3], chimbal:42 }, refrao: { bu:[0,1.5,2], cx:[1,3], chimbal:51 } },
});

/* inseto morto: riff contado e controlado, com respiro entre as notas */
Banda.cadastrar('inseto', {
  nome: 'Eixo Calmo', frase: 'Devagar e com controle: o centro manda.', tom: 45,
  a: [ [[0,0,.2,1],[.75,0,.2,1],[1.5,3,.4],[2,5,.9],[3.5,3,.4]],
       [[0,0,.2,1],[.75,0,.2,1],[1.5,-2,.4],[2,0,.9],[3.5,-4,.4]] ],
  b: [ [[0,7,.4],[1,5,.4],[2,3,.4],[2.5,0,.2,1],[3,0,.2,1]],
       [[0,5,.4],[1,3,.4],[2,-2,.4],[2.5,0,.2,1],[3,0,.9]] ],
  refrao: [0, 3, -2, -4],
  solo: [ [[0,0,1],[1,3,1],[2,7,1.9]], [[0,5,1.5],[2,3,1.9]],
          [[0,7,1],[1,10,1],[2,5,1.9]], [[0,3,1.5],[2,0,1.9]] ],
  bateria: { a: { bu:[0,1.5,2], cx:[1,3], chimbal:42 }, refrao: { bu:[0,2,2.75], cx:[1,3], chimbal:51 } },
});

/* perdigueiro: pergunta num compasso, resposta no outro, como os lados que se alternam */
Banda.cadastrar('perdigueiro', {
  nome: 'Ponto de Equilíbrio', frase: 'Um lado pergunta, o outro responde.', tom: 41,
  a: [ [[0,0,.4],[.5,3,.4],[1,5,.4],[1.5,7,1.4],[3,0,.2,1],[3.5,0,.2,1]],
       [[0,12,.4],[.5,10,.4],[1,7,.4],[1.5,5,1.4],[3,0,.2,1],[3.5,0,.2,1]],
       [[0,0,.4],[.5,3,.4],[1,5,.4],[1.5,10,1.4],[3,0,.2,1],[3.5,0,.2,1]],
       [[0,7,.4],[.5,5,.4],[1,3,.4],[1.5,0,2]] ],
  b: [ [[0,-4,.9],[1,0,.2,1],[1.5,0,.2,1],[2,3,1.4],[3.5,0,.2,1]],
       [[0,-2,.9],[1,0,.2,1],[1.5,0,.2,1],[2,5,1.4],[3.5,0,.2,1]] ],
  refrao: [-4, -2, 0, 3],
  solo: [ [[0,12,.9],[1,10,.9],[2,7,1.5]], [[0,5,.9],[1,7,.9],[2,10,1.5]],
          [[0,12,.9],[1,15,.9],[2,12,1.5]], [[0,10,.9],[1,7,.9],[2,5,1.5]] ],
  bateria: { a: { bu:[0,2,2.5], cx:[1,3], chimbal:42 }, refrao: { bu:[0,.5,2], cx:[1,3], chimbal:51 } },
});

/* caminhada: um tempo por passo, em tom maior, solto e para a frente (Fôlego) */
Banda.cadastrar('caminhada', {
  nome: 'Estrada Aberta', frase: 'Respire fundo: o caminho é seu.', tom: 45,
  a: [ [[0,0,.9],[1,4,.4],[1.5,7,.4],[2,9,.9],[3,7,.9]],
       [[0,5,.9],[1,9,.4],[1.5,12,.4],[2,9,.9],[3,5,.9]],
       [[0,0,.9],[1,4,.4],[1.5,7,.4],[2,9,.9],[3,12,.9]],
       [[0,7,.9],[1,11,.4],[1.5,7,.4],[2,2,1.9]] ],
  b: [ [[0,-3,.4],[.5,-3,.2,1],[1,0,.4],[2,4,.9],[3,7,.9]],
       [[0,-5,.4],[.5,-5,.2,1],[1,-1,.4],[2,2,.9],[3,7,.9]] ],
  refrao: [0, 7, -3, 5],
  solo: [ [[0,3,.9],[1,5,.9],[2,7,1.9]], [[0,10,1.5],[1.5,7,.5],[2,5,1.9]],
          [[0,7,.9],[1,10,.9],[2,12,1.9]], [[0,15,1.5],[1.5,12,.5],[2,10,1.9]] ],
  bateria: { a: { bu:[0,2], cx:[1,3], chimbal:42 }, refrao: { bu:[0,1,2,3], cx:[1,3], chimbal:51 } },
  calma: [0, 5, -3, -5],
});

/* alongamento: o app toca só a parte calma, na metade da velocidade (Calmaria) */
Banda.cadastrar('alongar', {
  nome: 'Maré Mansa', frase: 'Solte o corpo. Você já fez a sua parte.', tom: 40,
  a: [ [[0,0,1.9],[2,3,1.9]], [[0,-4,1.9],[2,-2,1.9]] ],
  b: [ [[0,3,3.9]], [[0,-2,3.9]] ],
  refrao: [0, -4, 3, -2],
  solo: [ [[0,7,3.9]], [[0,10,1.9],[2,7,1.9]] ],
  bateria: { a: { bu:[0], cx:[2], chimbal:51 }, refrao: { bu:[0,2], cx:[2], chimbal:51 } },
  calma: [0, 3, -2, 5, 0, -4, -7, -2],
});
