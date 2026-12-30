// FrasesRecado do recado do dia. A versão sai da data: não muda a cada desenho nem repete a de ontem.
(() => {
  type Dados = Record<string, string | number>;
  const FRASES: Record<string, string[]> = {
    // dor, volta e saúde: sem piada
    dor: [
      'Você marcou dor em {ex}. Aliviei esse exercício.',
      'Como {ex} doeu, deixei esse exercício mais leve no plano.',
      'Anotei a dor em {ex} e aliviei o treino nessa parte.',
    ],
    sono: [
      'Você dormiu {h}, então deixei o treino de hoje mais curto.',
      'A noite foi curta: {h}. Tirei séries do treino de hoje.',
      'Com {h} de sono, achei melhor encurtar o treino de hoje.',
    ],
    sonoRuim: [
      'Você dormiu mal, então deixei o treino de hoje mais curto.',
      'A noite não ajudou. Tirei séries do treino de hoje.',
      'Depois dessa noite, achei melhor encurtar o treino de hoje.',
    ],
    volta: [
      'Faz {dias} dias do último treino. Voltei com menos séries.',
      'São {dias} dias desde o último treino, então recomecei com menos séries.',
      'Depois de {dias} dias parado, deixei este treino mais curto.',
    ],
    leve: [
      'Esta semana é mais leve: tirei séries do treino.',
      'Deixei os treinos desta semana com menos séries.',
      'Semana de pegar leve: preparei o treino com menos séries.',
    ],
    reps: [
      'Sobrou repetição nos 2 últimos treinos. Aumentei {ex}.',
      'Você andou com folga em {ex}, então pus mais um pouco.',
      'Nos 2 últimos treinos sobrou fôlego em {ex}. Subi a meta.',
    ],
    descanso: [
      'Dei mais 15 segundos de descanso em {ex}.',
      'A última série de {ex} pesou. Aumentei o descanso.',
      'Em {ex} você chegou no limite, então pus mais descanso.',
    ],
    hora: [
      'Você tem treinado mais perto das {h}. Mudo o horário?',
      'Reparei que seu treino anda saindo perto das {h}. Ajusto o plano?',
      'Seu relógio e o meu discordam: você treina perto das {h}. Mudo?',
    ],
    carga: [
      'Na última vez em {ex} você fez {kg} kg × {reps}.',
      'Guardei aqui: {ex}, {kg} kg × {reps} da última vez.',
      'Lembrete de {ex}: a última marca foi {kg} kg × {reps}.',
    ],
  };
  const n = (hoje: string) => Math.floor(Date.parse(hoje + 'T12:00Z') / 864e5);
  function dizer(chave: string, hoje: string, dados: Dados = {}) {
    const l = FRASES[chave];
    return l[n(hoje) % l.length].replace(/\{(\w+)\}/g, (_, k) => String(dados[k]));
  }
  window.FrasesRecado = { FRASES, dizer };
})();
