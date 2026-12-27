// Frases com o tom do app (começo, volta, fim, "Exagerei hoje" e retrospectiva).
// {n} vira um número. Regra: rir da situação, nunca do corpo, da comida ou da pessoa.
(() => {
  window.Frases = {
    /* {n} é a duração do treino de hoje */
    comecar: 'São {n} minutos. Você já gastou mais que isso escolhendo filme.',
    volta: 'Olha só quem lembrou a senha. Hoje é leve, amanhã a gente conversa.',
    fim: 'Treino feito. O sofá já pode ser usado sem culpa.',
    deslize: [
      'Anotado. O plano já viu coisa pior e segue amanhã.',
      'Anotado. O planeta segue girando e o seu plano de amanhã é o mesmo.',
      'Registrado. Sem castigo: amanhã é só um dia normal.',
      'Feito. Ninguém vai te mandar viver de alface.',
      'Anotado. Um dia não desfaz a semana.',
    ],
    retro: {
      nenhum: 'Mês de descanso bem levado a sério. O tênis manda lembranças.',
      recorde: 'Recorde novo. O halter pediu para você pegar leve com ele.',
      mais: '{n} treinos a mais que no mês anterior. O sofá já sente sua falta.',
      menos: 'Menos treinos que no mês anterior. Acontece: o plano continua aqui.',
      muitos: '{n} treinos. Daqui a pouco a academia te cobra aluguel.',
      normal: 'Devagar e sempre. Mais sempre do que devagar.',
    },
  };
})();
