/* Dossiê "Por que esse treino?".
   Cada frase com fonte diz só o que o estudo sustenta. O que é escolha do app
   fica dito como escolha do app, em LIMITES. Fontes conferidas no PubMed em 2026-12-23. */
(() => {
  const TREINO = [
    {
      t: 'Por que fazer força?',
      x:
        'Quem faz exercícios de força tem, em média, risco menor de morrer cedo e de ter ' +
        'doença do coração, câncer e diabetes. São estudos de observação: mostram ' +
        'ligação, não prova de causa.',
      f: [['Momma e colegas, 2022', '10.1136/bjsports-2021-105061']],
    },
    {
      t: 'Por que 8 a 12 repetições, 2 a 3 vezes por semana?',
      x:
        'É a faixa que o Colégio Americano de Medicina do Esporte indica para quem está ' +
        'começando. O app fica em 10 a 12.',
      f: [['ACSM, 2009', '10.1249/MSS.0b013e3181915670']],
    },
    {
      t: 'Por que aumentar as séries aos poucos?',
      x: 'Mais séries por semana costumam trazer mais ganho de músculo.',
      f: [['Schoenfeld e colegas, 2017', '10.1080/02640414.2016.1210197']],
    },
    {
      t: 'Quanto descansar entre as séries?',
      x:
        'Descansos curtos (até 1 minuto) e longos podem funcionar para ganhar músculo. ' +
        'Os longos talvez ajudem quem já treina há tempo.',
      f: [['Grgic e colegas, 2017', '10.1080/17461391.2017.1340524']],
    },
    {
      t: 'Como o treino fica mais pesado?',
      x:
        'A recomendação é aumentar a carga quando você passa da meta de repetições. ' +
        'A regra do app de esperar treinos fáceis seguidos é uma escolha cautelosa nossa.',
      f: [['ACSM, 2009', '10.1249/MSS.0b013e3181915670']],
    },
    {
      t: 'Por que o treino não fica colado nas refeições?',
      x:
        'A posição conjunta de entidades de nutrição e medicina do esporte indica comer de 1 ' +
        'a 4 horas antes do exercício. No almoço e no jantar o app deixa pelo menos 1 hora. ' +
        'Os 30 minutos do café e do lanche são escolha do app. Quem usa remédio que pode ' +
        'baixar a glicose talvez precise comer antes do exercício; nesse caso o app não afasta ' +
        'o treino das refeições, por cautela.',
      f: [
        ['Thomas, Erdman e Burke, 2016', '10.1016/j.jand.2015.12.006'],
        ['Colberg e colegas, 2016', '10.2337/dc16-1728'],
      ],
    },
    {
      t: 'Por que aquecer?',
      x: 'Na maioria das medidas estudadas, quem aqueceu teve desempenho melhor.',
      f: [['Fradkin e colegas, 2010', '10.1519/JSC.0b013e3181c643a0']],
    },
    {
      t: 'Por que alongar no fim?',
      x: 'Alongar com regularidade aumenta a amplitude dos movimentos.',
      f: [['Konrad e colegas, 2024', '10.1016/j.jshs.2023.06.002']],
    },
    {
      t: 'Por que caminhar?',
      x:
        'A OMS indica de 150 a 300 minutos por semana de atividade moderada. Dar mais ' +
        'passos por dia também aparece ligado a viver mais.',
      f: [
        ['OMS, 2020', '10.1136/bjsports-2020-102955'],
        ['Paluch e colegas, 2022', '10.1016/S2468-2667(21)00302-9'],
      ],
    },
    {
      t: 'Por que o treino diminui depois de uma pausa?',
      x:
        'Parar reduz a força, mais quanto maior a pausa, e mais em quem passou dos 65. ' +
        'Os prazos de 10 e 21 dias são escolha do app.',
      f: [['Bosquet e colegas, 2013', '10.1111/sms.12047']],
    },
  ];

  // Só para pressão alta ou doença do coração.
  const PRESSAO = {
    t: 'Por que descansar 90 segundos com pressão alta?',
    x:
      'A diretriz brasileira de hipertensão indica pausas paradas de 90 a 120 segundos ' +
      'entre as séries, com 10 a 15 repetições.',
    f: [['Diretriz Brasileira de Hipertensão 2025', '10.36660/abc.20250624']],
  };

  const DIETA = [
    {
      t: 'Por que cada refeição tem a sua meta?',
      x:
        'Repartir a proteína ao longo do dia, em cerca de 4 refeições, é o que os estudos com ' +
        'quem treina força sugerem. A parte de cada refeição é escolha do app.',
      f: [['Schoenfeld e Aragon, 2018', '10.1186/s12970-018-0215-1']],
    },
    {
      t: 'Como é feita a previsão de 3 meses?',
      x:
        'O efeito de comer ou gastar um pouco diferente chega devagar ao peso, e cada vez ' +
        'menor. É uma estimativa em faixa, não uma promessa.',
      f: [
        ['Hall e Chow, 2011', '10.3945/ajcn.111.014399'],
        ['Hall e colegas, 2011', '10.1016/S0140-6736(11)60812-X'],
        ['Tobiassen e colegas, 2024', '10.1111/obr.13652'],
      ],
    },
    {
      t: 'Como a meta de calorias é calculada?',
      x:
        'Pela fórmula de Mifflin-St Jeor. Entre as fórmulas comparadas, foi a que mais ' +
        'chegou perto do medido, mas ainda pode errar bastante em algumas pessoas.',
      f: [
        ['Mifflin e colegas, 1990', '10.1093/ajcn/51.2.241'],
        ['Frankenfield e colegas, 2005', '10.1016/j.jada.2005.02.005'],
      ],
    },
    {
      t: 'E o gasto com a rotina e os treinos?',
      x:
        'Se você disser como é o seu dia, somamos a rotina (faixas da FAO/OMS) e os treinos ' +
        'do plano (valores do Compêndio de Atividades Físicas). É uma estimativa: quem acerta ' +
        'o resto é o seu peso, pesado algumas vezes ao longo de 3 semanas ou mais.',
      f: [
        ['Herrmann e colegas, 2024', '10.1016/j.jshs.2023.10.010'],
        ['Hall e colegas, 2011', '10.1016/S0140-6736(11)60812-X'],
      ],
    },
    {
      t: 'Existe um mínimo de calorias?',
      x:
        'O app não desce de 1.200 para mulheres e 1.500 para homens. É o começo da faixa ' +
        'que uma diretriz americana usa para perder peso com acompanhamento. Com ' +
        'semaglutida e similares, o mínimo para homens sobe para 1.800.',
      f: [
        ['AHA, ACC e TOS, 2013', '10.1161/01.cir.0000437739.71477.ee'],
        ['Consenso sobre semaglutida e similares, 2025', '10.1002/oby.24336'],
      ],
    },
    {
      t: 'Quanta proteína?',
      x:
        'Em quem faz musculação, passar de cerca de 1,6 g por quilo por dia não trouxe ' +
        'mais músculo, em média.',
      f: [['Morton e colegas, 2018', '10.1136/bjsports-2017-097608']],
    },
    {
      t: 'E a água?',
      x:
        'A necessidade muda muito com o corpo, a atividade e o clima. A meta do app é só ' +
        'uma referência.',
      f: [['Yamada e colegas, 2022', '10.1126/science.abm8668']],
    },
  ];

  // Só para quem toma betabloqueador: a fala como medida de esforço.
  const FALA = {
    t: 'Por que se guiar pela fala?',
    x:
      'Conseguir falar com conforto acompanha bem o limite do esforço moderado em ' +
      'pessoas com doença do coração.',
    f: [['Vieira e colegas, 2022', '10.31083/j.rcm2307225']],
  };

  const LIMITES = [
    'Tirar um exercício que doeu 2 vezes em 60 dias.',
    'Prazos de 10 e 21 dias para aliviar o treino depois de uma pausa.',
    'Água calculada em 35 ml por quilo e os fatores de atividade das calorias.',
    'Avisar antes do treino com a pressão abaixo de 90 por 60.',
    'Começar pelas versões fáceis aos 70 anos ou com IMC de 40 ou mais.',
    'Mandar ao médico ou nutricionista em doença renal e em IMC abaixo de 18,5.',
    'As calorias do dia em 25% no café, 35% no almoço, 15% no lanche e 25% no jantar.',
    'Na previsão, contar de metade a toda a mudança e 0,5 kg de água para cada lado.',
  ];

  const item = (i: { t: string; x: string }) =>
    `<details><summary>${i.t}</summary><p>${i.x}</p></details>`;

  // Parte que abre e fecha dentro da seção.
  const grupo = (titulo: string, corpo: string) =>
    `<details class="grupo"><summary><h3>${titulo}</h3></summary>${corpo}</details>`;

  function montar(perfil: Perfil) {
    const c = perfil.care;
    const treino = [...TREINO];
    if (c?.d?.has || c?.d?.cardio) treino.push(PRESSAO);
    if (c?.m?.betab) treino.push(FALA);
    const escolhas =
      '<p class="small">Não achamos estudo que fixe estes números. Ficamos do lado ' +
      'cauteloso:</p><ul class="small">' +
      LIMITES.map(x => `<li>${x}</li>`).join('') +
      '</ul>';
    return (
      '<details class="tudo"><summary><h2>Por que esse treino?</h2></summary>' +
      treino.map(item).join('') +
      grupo('De onde vêm as metas de comida', DIETA.map(item).join('')) +
      grupo('O que é escolha do app', escolhas) +
      '<p class="dim small">Os estudos ficam no Perfil, em Fontes científicas. ' +
      'Isto não substitui médico, nutricionista ou professor.</p></details>'
    );
  }

  let ultimo = '';
  function mostrar(caixa: HTMLElement, perfil: Perfil) {
    if (!caixa) return;
    const html = montar(perfil);
    if (html === ultimo) return; // não fecha o que a pessoa abriu
    ultimo = html;
    const aberta = caixa.querySelector?.('.tudo')?.open;
    caixa.innerHTML = html;
    if (aberta) caixa.querySelector('.tudo')!.open = true;
    caixa.hidden = false;
  }

  window.Porque = { montar, mostrar, TREINO, DIETA, FALA, PRESSAO };
})();
