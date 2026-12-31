// Outros jeitos de perguntar, por expressão. O texto já vem sem acento, em minúsculas.
(() => {
  /* monta uma expressão a partir de partes, cada uma entre limites de palavra */
  const re = (...partes: string[]) => new RegExp(partes.map(p => `\\b(?:${p})\\b`).join('.*'));
  const PQ = 'porque|pq|por que|motivo|razao|o que (?:me )?(?:deixa|esta me deixando)';
  const SEM_ENERGIA =
    'cansad[oa]|cansaco|cansei|exaust[oa]|esgotad[oa]|acabad[oa]|quebrad[oa]|moid[oa]|' +
    'fadiga|fraqueza|fra[cq]u?[oa]|moleza|mole|lent[oa]|lerd[oa]|murch[oa]|zumbi|trapo|' +
    'desanim\\w*|preguica|indisposicao|disposicao|energias?|vigor|na lona|sem bateria|sem gas|' +
    'sem forcas?|sem combustivel|sem vontade|com sono|sono de dia|bate (?:o )?sono';
  const QUINZE = '15 ?(?:m|min|mins|minutos?|minutinhos?)?|quinze|quarto de hora';
  const TREINAR = 'treinar|treino|malhar|musculacao|academia';
  const PODE = 'posso|pode|devo|da|rola|liberad[oa]|preciso|sera|consigo|recomendado|tem problema';
  const DIA_TREINO =
    'amanha|proxim[oa]|seguinte|depois|segunda|terca|quarta|quinta|sexta|sabado|domingo';
  const REFEICAO =
    'comida|comer|lanche|janta|jantar|almoco|cafe|refeicao|marmita|receita|sobremesa';
  const FEZ = 'treinei|trabalhei|malhei|foquei|fiz|nao treino|sem treinar|nao foco|nao faco';

  const TAMBEM: Record<string, RegExp[]> = {
    porque: [re(PQ, SEM_ENERGIA), re(SEM_ENERGIA, 'por que|qual o motivo')],
    cansado: [re('fundid[oa]|farrapo|super ?exaust[oa]|nao aguento mais|cansei')],
    treinar: [
      re(PODE, 'treinar|malhar'),
      re(PODE, 'musculacao|academia'),
      re('posso|da pra|consigo|devo', 'fazer|treinar', 'treino|abdominal|circuito|agachamento'),
      re('hoje|hj', 'treinar|malhar|treino', 'ou|posso|pode|da|rola|devo|consigo|liberado'),
      re('treinar|treino|malhar|academia', 'ou', 'descanso|descansar|nao|pular|deixo|fico'),
      re('treinar|treino|malhar', 'hoje|hj', 'da|pode|liberad[oa]'),
      re('hoje|hj', 'rola|tem', 'treino'),
      re('hoje|hj', 'treino ou descanso|dia de (?:treinar|treino|academia|folga)'),
      re('vou|quero', 'treinar|malhar', 'hoje|hj', 'pode|da|ne|certo'),
    ],
    semana: [
      re('resumo|relatorio|balanco|saldo|placar|sumari\\w*|panorama|visao geral', 'semana|dias'),
      re('semana', 'foi|fiz|fui|cumpri|resumo|saldo|produtiva|boa'),
      re('como|foi|fiz|mostra|cumpri|quantos treinos|o que', 'semana'),
    ],
    dormir: [
      re(
        'que horas?|q horas?|que hr|q hr|horario|hora',
        'dorm\\w*|deit\\w*|durmo|cama|sono|acordad[oa]|travesseiro',
      ),
      re('dorm\\w*|deit\\w*|cama', 'que horas?|q horas?|horario'),
      re('devo|posso|pode|melhor', 'dormir|deitar'),
      re('dormir|deitar', 'muito tarde|muito cedo|cedo ou tarde'),
    ],
    quinze: [
      re(QUINZE, 'treino\\w*|treinar|malhar|exercicio\\w*'),
      re(
        'treino\\w*|treinar|malhar|exercicio\\w*|fazer',
        '15 ?(?:m|min|mins|minutos?|minutinhos?)|quinze min\\w*|quarto de hora',
      ),
    ],
    proximo: [
      re('qual|que|q|quando|o que', 'treino|academia|musculacao|exercicio', DIA_TREINO),
      re('qual|que|q|quando|o que|tem', DIA_TREINO, 'treino|academia|musculacao'),
      re('amanha|depois', 'tem treino'),
      re('treino', 'amanha|depois', 'qual|que'),
      re('quando', 'volto', 'academia|treinar|treino'),
    ],
    peso: [
      re(
        'carga|peso|quanto|qto',
        'levant\\w*|carreg\\w*|usando|usei|peguei|puxando|botei|fazendo|uso|usava',
      ),
      re('me (?:diz|fala|mostra)', 'carga|cargas|pesos'),
    ],
    quando: [
      re('quando|qdo|ultima vez|quantos dias|quantas semanas|quanto tempo|faz muito tempo', FEZ),
      re('qual|que|q', 'data|dia', FEZ),
      re('ultim[oa]', 'dia|data|treino', FEZ + '|de (?:perna|peito|costas|ombro|braco|biceps)'),
    ],
    comer: [
      re(
        'ideia|opcao|sugestao|sugere|indica|qual|que',
        REFEICAO,
        'agora|hoje|amanha|levar|pra mim|rapid[oa]',
      ),
      re(
        'o que|oq|q',
        'posso comer|como|vou comer',
        'agora|hoje|jantar|almoco|lanche|cafe|antes|pra',
      ),
    ],
    falta: [re('quant\\w*|qto', 'ainda (?:posso|da pra)')],
    mudou: [
      re(
        PQ + '|o que (?:fez|levou)',
        'treino|sessao|serie\\w*|exercicios',
        'curt\\w*|rapid[oa]|leve|menor|reduz\\w*|mud\\w*',
      ),
    ],
    dormi: [
      re('sono', 'bagunca|agitado|interrompido|desastre|picad\\w*|ruim|leve|ma qualidade'),
      re('acordei', 'meio da noite|de madrugada|varias vezes'),
      re('nao (?:consegui|voltei)', 'pegar no sono|a dormir|dormir'),
      re('dormi', 'menos de|so \\d'),
    ],
  };

  /* quando a frase casa mas é de outra coisa */
  const MENOS: Record<string, RegExp> = {
    porque: /\btreino (ficou|esta|ta|mudou)|sono (atrasa|demora)|dormir/,
    treinar: /\b(15|quinze)\b|quarto de hora|\b(como (se )?(faz|fazer)|roupa|bermuda)\b/,
    dormir: /\b(porque|pq|por que|apneia|insonia)\b|quantas calorias/,
    quando: /\b(proxim\w*|amanha|de novo|que vem)\b/,
    falta: /\bquant\w* .*\btem\b|\bcrianca\b/,
    semana: /\b(fim de semana|proxima semana|semana que vem)\b/,
    peso: /\b(perder|ganhar) peso\b|\bmeu peso\b(?! n[oa]\b)/,
  };

  /* "como fazer", "o que é": o app não ensina isso na lupa */
  const NAO_SEI = /^(como (se )?(eu )?(faz|fazer|faco)\b|o que e\b|qual a melhor marca\b)/;

  window.Jeitos = { TAMBEM, MENOS, NAO_SEI };
})();
