/* Corpo: massa magra e cintura.
   Massa magra, nesta ordem:
   1. bioimpedância informada pela pessoa;
   2. RFM (cintura, altura e sexo), adultos a partir de 20 anos:
      Woolcott e Bergman 2018, https://doi.org/10.1038/s41598-018-29362-1
   3. CUN-BAE (IMC, idade e sexo), adultos de 18 a 80 anos:
      Gómez-Ambrosi 2012, https://doi.org/10.2337/dc11-1334
   Aviso de risco: cintura a partir da metade da altura:
      Browning 2010, https://doi.org/10.1017/S0954422410000144 */
(() => {
  const link = doi => `<a href="https://doi.org/${doi}">fonte</a>`;

  const rfm = (altura, cintura, mulher) => 64 - (20 * altura) / cintura + (mulher ? 12 : 0);

  function cunBae(idade, imc, mulher) {
    const s = mulher ? 1 : 0;
    const q = imc * imc;
    return (
      -44.988 +
      0.503 * idade +
      10.689 * s +
      3.172 * imc -
      0.026 * q +
      0.181 * imc * s -
      0.02 * imc * idade -
      0.005 * q * s +
      0.00021 * q * idade
    );
  }

  // Nada é calculado para menores de 18 anos nem para gestantes.
  const adulto = p => +p.idade >= 18 && !(p.doe || []).includes('gest');

  const cinturaValida = p => {
    const c = +p.cintura;
    return c >= 40 && c <= 200 ? c : 0;
  };

  // p: perfil. Devolve null quando não dá para informar com segurança.
  function ver(p) {
    if (!adulto(p)) return null;
    const idade = +p.idade;
    const peso = +p.peso;
    const altura = +p.altura;
    const cintura = cinturaValida(p);
    const mulher = p.sexo !== 'm';
    let magra = +p.magra;
    let origem = 'bio';
    if (!(magra >= 40 && magra <= 97)) {
      if (cintura && altura && idade >= 20) {
        origem = 'cintura';
        magra = 100 - rfm(altura, cintura, mulher);
      } else if (peso && altura && idade <= 80) {
        origem = 'imc';
        magra = 100 - cunBae(idade, peso / (altura / 100) ** 2, mulher);
      } else {
        return null;
      }
    }
    magra = Math.round(Math.min(97, Math.max(30, magra)));
    // Faixa de gordura alta usada no estudo do CUN-BAE: acima de 25% (H) ou 35% (M).
    return { magra, origem, alta: 100 - magra > (mulher ? 35 : 25) };
  }

  const risco = p => adulto(p) && +p.altura > 0 && cinturaValida(p) >= p.altura / 2;

  const ORIGEM = {
    bio: 'pela sua bioimpedância',
    cintura:
      'estimativa por cintura, altura e sexo, que pode errar em vários pontos (' +
      link('10.1038/s41598-018-29362-1') +
      ')',
    imc:
      'estimativa por IMC, idade e sexo, que pode errar em vários pontos (' +
      link('10.2337/dc11-1334') +
      ')',
  };

  function texto(p) {
    const partes = [];
    const r = ver(p);
    if (r) {
      partes.push(`Massa magra: cerca de ${r.magra}%, ${ORIGEM[r.origem]}.`);
      if (r.alta) {
        partes.push(
          'A gordura está na faixa alta: a força protege o músculo ' +
            `e a caminhada ajuda a reduzir gordura (${link('10.1111/obr.13273')}).`,
        );
      }
    }
    if (risco(p)) {
      partes.push(
        'Sua cintura chega à metade da altura ou passa disso: sinal de risco ' +
          `maior para o coração e para diabetes (${link('10.1017/S0954422410000144')}). ` +
          'Exercício e alimentação ajudam a reduzir a cintura ' +
          `(${link('10.1038/s41574-019-0310-7')}); vale conversar com um profissional.`,
      );
    }
    return partes.join(' ');
  }

  window.Corpo = { ver, risco, texto };
})();
