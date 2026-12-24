// Liga o relatório aos dados do app. Só é chamado com a aba Perfil aberta.
window.pintarRelatorio = () => {
  if (tab !== 'perfil') return;
  const p = base();
  const nomes = (campo) => p[campo]
    .map((x) => $(`${campo}-${x}`)?.nextElementSibling.textContent)
    .filter(Boolean)
    .join(', ') || 'não informado';
  const semNumeros = pf().nums === 'nao';
  Relatorio.pintar({
    docs,
    hoje: today(),
    ficha: [
      `Idade: ${p.idade || '?'}. Altura: ${p.altura || '?'} cm.`,
      `Condições: ${nomes('doe')}${p.outra ? '; ' + p.outra : ''}.`,
      `Remédios: ${nomes('rem')}${p.outrem ? '; ' + p.outrem : ''}.`,
      `Lesões ou cirurgias: ${p.lesao || 'não informado'}.`,
    ],
    nome: (id) => EX[id]?.n || id,
    meta: semNumeros ? 0 : goals().p || 0,
    semNumeros,
  });
};
