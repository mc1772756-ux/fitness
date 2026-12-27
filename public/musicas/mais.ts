/* Segunda música de eletrônica e de pop de cada exercício, com outro arranjo (banda/generos.ts):
   eletrônica de pista e pop no balanço do baião. Composições próprias.
   Linha: [exercício, nome na eletrônica, nome no pop] */
(() => {
  /* acordes dos 4 compassos, em semitons sobre o tom */
  const ELETRONICA = [
    [0, 8, 3, 10],
    [0, 3, 10, 5],
    [0, 10, 8, 10],
    [0, 5, 8, 7],
    [0, -2, -4, -2],
    [0, 7, 8, 5],
    [0, 0, 8, 10],
  ];
  const POP = [
    [0, 9, 5, 7],
    [0, 5, 9, 7],
    [0, 4, 5, 7],
    [5, 7, 4, 9],
    [0, 7, 5, 5],
    [0, 2, 5, 7],
    [9, 5, 0, 7],
  ];
  type Frase = Musica['solo'][number];
  /* frases de um compasso: [tempo, semitons na pentatônica, duração] */
  const FRASES: Frase[] = [
    [
      [0, 12, 0.75],
      [0.75, 10, 0.75],
      [1.5, 7, 1],
      [3, 10, 1],
    ],
    [
      [0, 7, 0.5],
      [0.5, 10, 0.5],
      [1, 12, 1.5],
      [3, 15, 0.9],
    ],
    [
      [0, 15, 1.5],
      [1.5, 12, 0.5],
      [2, 10, 2],
    ],
    [
      [0.5, 7, 0.5],
      [1.5, 7, 0.5],
      [2.5, 10, 0.5],
      [3, 12, 1],
    ],
    [
      [0, 0, 1],
      [1, 7, 1],
      [2, 5, 0.75],
      [2.75, 3, 1.25],
    ],
    [
      [0, 12, 0.5],
      [0.75, 12, 0.5],
      [1.5, 15, 1],
      [2.5, 12, 0.5],
      [3, 10, 1],
    ],
    [
      [0, 3, 0.75],
      [0.75, 5, 0.75],
      [1.5, 7, 2],
    ],
    [
      [0, 17, 1],
      [1, 15, 1],
      [2, 12, 1.9],
    ],
    [
      [0, 10, 0.5],
      [0.5, 7, 0.5],
      [1, 5, 0.5],
      [1.5, 7, 2],
    ],
  ];
  const FRASES_DO_NOME = [
    ['Acende a pista no seu ritmo.', 'Balance e não pare.'],
    ['Um passo de cada batida.', 'Leve como manhã de sábado.'],
    ['Hoje a luz é sua.', 'Hoje está do seu lado.'],
    ['Constância é a sua corrente.', 'Sorria: você começou.'],
    ['Siga o pulso.', 'Gostoso é continuar.'],
  ];
  const M: [string, string, string][] = [
    ['agachamento', 'Trem de Luz', 'Sol de Feira'],
    ['cadeira', 'Elevador Neon', 'Banco da Praça'],
    ['parede', 'Muro de Som', 'Parede Pintada'],
    ['joelhos', 'Passo Magnético', 'Pé de Valsa'],
    ['flexao', 'Hélice de Néon', 'Força de Maré'],
    ['remada', 'Frequência Azul', 'Canoa Nova'],
    ['ponte', 'Arco Voltaico', 'Ponte do Riacho'],
    ['terra', 'Núcleo', 'Terra Molhada'],
    ['afundo', 'Profundidade', 'Bem-te-vi'],
    ['desenvolvimento', 'Antigravidade', 'Pipa no Céu'],
    ['prancha', 'Linha Contínua', 'Água Parada'],
    ['pranchaj', 'Trava de Aço', 'Calçada Fresca'],
    ['goblet', 'Cristal Líquido', 'Pote de Ouro'],
    ['inseto', 'Besouro Digital', 'Joaninha'],
    ['panturrilha', 'Molas', 'Ponta do Pé'],
    ['perdigueiro', 'Equilíbrio Zero', 'Gato no Telhado'],
    ['marcha', 'Metrônomo', 'Banda na Rua'],
    ['caminhada', 'Avenida Acesa', 'Ladeira do Sol'],
    ['legpress', 'Êmbolo', 'Empurra o Carro'],
    ['supino', 'Potência Máxima', 'Braço Forte'],
    ['puxada', 'Cabo de Força', 'Rede de Pesca'],
    ['remadabaixa', 'Subwoofer', 'Remo de Madeira'],
    ['extensora', 'Impulso', 'Chute a Gol'],
    ['flexora', 'Retorno', 'Volta e Meia'],
    ['alongar', 'Órbita Lenta', 'Espreguiçar'],
    ['agachaparede', 'Sinal Firme', 'Sombra da Mangueira'],
    ['degrau', 'Escada de Luz', 'Ladrilho'],
    ['agachaafastado', 'Viga Mestra', 'Roda de Capoeira'],
    ['pelvica', 'Baixa Frequência', 'Maracujá'],
    ['coice', 'Fagulha Elétrica', 'Potro Solto'],
    ['flexajoelho', 'Placa Acesa', 'Dobradinha'],
    ['extensaojoelho', 'Catapulta', 'Estica e Puxa'],
    ['marchasentada', 'Modo Avião', 'Cadeira de Balanço'],
    ['bicicleta', 'Dínamo', 'Bicicleta na Orla'],
    ['flexaoinclinada', 'Ângulo Aberto', 'Alpendre'],
    ['supinochao', 'Grave Profundo', 'Chão de Estrelas'],
    ['mergulho', 'Submarino', 'Mergulho no Açude'],
    ['rosca', 'Bobina', 'Rosca Doce'],
    ['triceps', 'Raio Verde', 'Três Marias'],
    ['elevacaofrontal', 'Decolagem', 'Bandeira no Alto'],
    ['superman', 'Voo Noturno', 'Asa Delta'],
    ['remadaunilateral', 'Canal Único', 'Passo de Formiga'],
    ['pullover', 'Arco de Plasma', 'Cachoeira'],
    ['bomdia', 'Aurora Sintética', 'Bom Dia, Vizinho'],
    ['anjoparede', 'Miragem Digital', 'Anjo da Guarda'],
    ['pranchaalta', 'Plataforma', 'Alto da Serra'],
    ['escalador', 'Vertical', 'Subindo o Morro'],
    ['abdominal', 'Blocos de Som', 'Gomo de Laranja'],
    ['abdominalinverso', 'Espelho Invertido', 'De Ponta-Cabeça'],
  ];
  M.forEach(([id, eletronica, pop], i) => {
    for (const [genero, nome] of [
      ['eletronica', eletronica],
      ['pop', pop],
    ]) {
      const e = genero === 'eletronica';
      const acordes = e ? ELETRONICA : POP;
      /* cada música anda de um jeito diferente pelas frases, para nenhum solo se repetir */
      const k = e ? i : i + 4;
      Banda.cadastrar(id, {
        genero,
        arranjo: 2,
        nome,
        frase: FRASES_DO_NOME[i % FRASES_DO_NOME.length][e ? 0 : 1],
        tom: 38 + ((i * 3 + (e ? 0 : 2)) % 8),
        /* riffs e bateria do rock não são usados por este arranjo */
        a: [[[0, 0, 0.4]]],
        b: [[[0, 0, 0.4]]],
        refrao: acordes[k % acordes.length],
        solo: [0, 2, 4, 7].map(s => FRASES[(k + s * (1 + (Math.floor(k / 9) % 3))) % 9]),
        bateria: {
          a: { bu: [0, 2], cx: [1, 3], chimbal: 42 },
          refrao: { bu: [0], cx: [2], chimbal: 51 },
        },
        calma: acordes[(k + 3) % acordes.length],
      });
    }
  });
})();
