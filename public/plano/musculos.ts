/* Medidas opcionais dos músculos e caminhada extra para emagrecer.
   Panturrilha baixa: Gonzalez e colegas, 2021 (adultos, NHANES),
   https://doi.org/10.1093/ajcn/nqab029 — cortes 34 cm (homens) e 33 cm (mulheres),
   com ajuste pelo IMC. Braço e coxa não têm corte confiável: só ficam anotados.
   Caminhada: ACSM, 2009, https://doi.org/10.1249/MSS.0b013e3181949333 */
(() => {
  const LIMITES: Record<string, [string, number, number]> = {
    braco: ['Braço', 15, 70],
    coxa: ['Coxa', 30, 100],
    panturrilha: ['Panturrilha', 20, 70],
  };

  const adulto = (p: Perfil) => +p.idade >= 18 && !(p.doe || []).includes('gest');

  // Gordura em volta do músculo engana a fita: o estudo corrige pelo IMC.
  const ajuste = (imc: number) =>
    imc < 18.5 ? 4 : imc >= 40 ? -12 : imc >= 30 ? -7 : imc >= 25 ? -3 : 0;

  function panturrilhaBaixa(p: Perfil) {
    const cm = +p.panturrilha;
    const imc = +p.peso && +p.altura ? p.peso / (p.altura / 100) ** 2 : 0;
    if (!adulto(p) || !imc || !(cm >= 20 && cm <= 70)) return false;
    return cm + ajuste(imc) < (p.sexo === 'm' ? 34 : 33);
  }

  /* Grupos com uma série a mais: só os que a pessoa aceitou (corpo-foto/). Medida baixa
     vira pergunta no Perfil, nunca muda o treino sozinha. */
  const prioridade = (p: Perfil) => (adulto(p) ? window.CorpoGuardar?.letras() || [] : []);

  // Só para adulto abaixo de 60 anos, sem doença, remédio ou limitação informada.
  function minutosExtra(p: Perfil) {
    const livre = !p.pend && !(p.doe || []).length && !(p.rem || []).length;
    const inteiro = !(p.lim || []).length && !p.lesao;
    const vale = p.obj === 'emagrecer' && p.nivel !== 'ini' && +p.idade < 60;
    return adulto(p) && livre && inteiro && vale ? 50 : 0;
  }

  function texto(p: Perfil) {
    const partes = [];
    if (panturrilhaBaixa(p)) {
      partes.push(
        'Sua panturrilha ficou abaixo da referência para o seu corpo. No Perfil, em Meu ' +
          'corpo, você escolhe se quer treinar mais.' +
          (+p.idade >= 60
            ? ' Depois dos 60, vale comentar com um médico: a fita não dá diagnóstico.'
            : ''),
      );
    }
    if (minutosExtra(p)) {
      partes.push('Como seu objetivo é emagrecer, a meta de caminhada da semana é maior.');
    }
    return partes.join(' ');
  }

  // Devolve a mensagem de erro do primeiro campo fora da faixa, ou null.
  function erro(o: Record<string, string>) {
    for (const [id, [nome, min, max]] of Object.entries(LIMITES)) {
      if (o[id] && !(+o[id] >= min && +o[id] <= max)) {
        return [`${nome}: use centímetros, de ${min} a ${max}, ou deixe em branco.`, id];
      }
    }
    return null;
  }

  window.Musculos = { LIMITES, panturrilhaBaixa, prioridade, minutosExtra, texto, erro };
})();
