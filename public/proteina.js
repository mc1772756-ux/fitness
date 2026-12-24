/* Aviso de proteína: quando o objetivo pede mais do que 1/4 do prato costuma dar. */
const Proteina = (() => {
  const OPCOES = ['frango', 'peixe', 'carne', 'ovo', 'tofu', 'lentilha', 'feijao', 'iogurte'];
  const ANIMAL = ['frango', 'peixe', 'carne'];
  const DERIVADOS = ['ovo', 'iogurte'];
  const ISSN = 'https://doi.org/10.1186/s12970-017-0177-8';

  function permitidos(p) {
    const termos = p.evitar
      .toLowerCase()
      .split(/[,;/\n]+|\s+(?:e|ou)\s+/)
      .map(s => s.trim())
      .filter(s => s.length > 2);
    const fora = vetados(termos);
    if (p.dieta.includes('v') || p.dieta.includes('e')) ANIMAL.forEach(k => fora.add(k));
    if (p.dieta.includes('e')) DERIVADOS.forEach(k => fora.add(k));
    if (p.dieta.includes('l')) fora.add('iogurte');
    return OPCOES.filter(k => !fora.has(k));
  }

  /* quanta proteína tem uma porção caseira */
  const porPorcao = k => (FOOD[k][2] * FOOD[k][4]) / 100;
  const gramas = (k, prot) => Math.round((prot * 100) / FOOD[k][2] / 10) * 10;
  const porcoes = (k, prot) => Math.max(0.5, Math.round((prot / porPorcao(k)) * 2) / 2);

  /* "1 filé" vira "1,5 filé" ou "2 filés" */
  function medida(k, prot) {
    const n = porcoes(k, prot);
    const nome = FOOD[k][3].replace(/^1 /, '');
    return `${n.toLocaleString('pt-BR')} ${nome}${n >= 2 ? 's' : ''}`;
  }

  function item(k, prot) {
    const f = FOOD[k];
    return `<li><b>${f[0]}</b>: cerca de ${gramas(k, prot)} g (${medida(k, prot)})</li>`;
  }

  function hoje(meta, comido, lista) {
    const falta = Math.round(meta - comido);
    if (!comido || falta < 5 || !lista.length) return '';
    return (
      `<p><b>Hoje faltam ${falta} g.</b> Uma destas opções completa:</p>` +
      `<ul>${lista
        .slice(0, 3)
        .map(k => item(k, falta))
        .join('')}</ul>`
    );
  }

  function acima(p) {
    const peso = +p.peso;
    const altura = +p.altura / 100;
    if (!peso || !altura || p.doe.length || +p.idade >= 60) return '';
    const ref = Math.min(peso, 25 * altura ** 2);
    return (
      `<p class="dim small">Quem treina força pode chegar a 2,0 g/kg, cerca de ` +
      `${Math.round((ref * 2) / 5) * 5} g por dia (<a href="${ISSN}">ISSN</a>).</p>`
    );
  }

  function render(meta, comido) {
    const caixa = $('protPrato');
    if (!caixa) return;
    const p = pf();
    const mostrar =
      meta.p && p.nums != 'nao' && !p.care.d.renal && ['emagrecer', 'musculo'].includes(p.obj);
    caixa.hidden = !mostrar;
    if (!mostrar) return;
    const refeicao = Math.round((meta.p * 0.3) / 5) * 5;
    const lista = permitidos(p);
    caixa.innerHTML =
      `<h3>Proteína: 1/4 do prato pode não bastar</h3>` +
      `<p>Sua meta é ${R(meta.p)} g por dia, perto de ${refeicao} g no almoço e no ` +
      `jantar. Com ovo ou feijão, o quarto do prato costuma ficar abaixo disso.</p>` +
      `<p>Para ${refeicao} g, escolha um:</p>` +
      `<ul>${lista.map(k => item(k, refeicao)).join('')}</ul>` +
      `<p class="dim small">Também vale somar dois ou três alimentos em porções menores.</p>` +
      hoje(meta.p, comido, lista) +
      acima(p);
  }

  return { render, permitidos };
})();
window.Proteina = Proteina;
