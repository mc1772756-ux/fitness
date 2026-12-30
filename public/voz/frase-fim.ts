/* Escolhe a frase falada ao terminar o treino, pela situação (lista em tools/frases_fim.py).
   Calorias e dor ficam de fora: ainda não há o número gravado, e a dor é perguntada depois. */
(() => {
  const DIAS = [
    'domingo',
    'segunda-feira',
    'terca-feira',
    'quarta-feira',
    'quinta-feira',
    'sexta-feira',
    'sabado',
  ];
  const QUANTAS: Record<string, number> = {
    piadas: 12,
    'volta-depois-de-dias-parado': 4,
    cedo: 2,
    noite: 2,
  };

  const emDias = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

  /* sorteios comuns: dia da semana, piadas e, conforme a hora, manhã ou noite */
  function gerais(d: FimDoTreino) {
    const l = [DIAS[new Date(d.data + 'T12:00Z').getUTCDay()], 'piadas'];
    if (d.hora < 8) l.push('cedo');
    if (d.hora >= 20) l.push('noite');
    return l;
  }

  /* d: {data, hora, anteriores (datas), recorde, dormiuMal, seguidos, curto} */
  function situacao(d: FimDoTreino, sorte = Math.random) {
    const dia = d.data.slice(5);
    const ultimo = [...d.anteriores].sort().at(-1);
    if (!d.anteriores.length) return 'primeiro-treino';
    if (emDias(ultimo!, d.data) >= 7) return 'volta-depois-de-dias-parado';
    if (d.recorde) return 'recorde-de-carga';
    if (d.dormiuMal) return 'dormiu-mal-e-treinou';
    if (dia === '12-24' || dia === '12-25') return 'natal';
    if (dia === '12-31' || dia === '01-01') return 'ano-novo';
    if (d.seguidos) return 'sequencia-de-treinos';
    if (d.curto) return 'treino-curto';
    const l = gerais(d);
    return l[Math.floor(sorte() * l.length)];
  }

  const ids = (s: string, d: FimDoTreino) =>
    Array.from({ length: QUANTAS[s] || 3 }, (_, n) => `${s}-${n}`)
      /* "O dia não começou bem" não combina com a manhã. */
      .filter(id => id !== 'dormiu-mal-e-treinou-0' || d.hora >= 12);

  /* usadas: falas dos últimos 7 dias. Se a situação esgotou, vem uma das comuns. */
  function escolher(d: FimDoTreino, sorte = Math.random, usadas: (string | number)[] = []) {
    const da = ids(situacao(d, sorte), d);
    const nova = (l: string[]) => l.filter(id => !usadas.includes(id));
    let l = nova(da);
    if (!l.length) l = nova(gerais(d).flatMap(s => ids(s, d)));
    if (!l.length) l = da;
    return l[Math.floor(sorte() * l.length)];
  }

  window.FraseFim = { situacao, escolher };
})();
