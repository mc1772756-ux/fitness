// Liga o relatório aos dados do app. Só é chamado com a aba Perfil aberta.
window.pintarRelatorio = () => {
  if (tab !== 'perfil') return;
  const p = base();
  const nomes = (campo: string) =>
    p[campo]
      .map((x: string) => $(`${campo}-${x}`)?.nextElementSibling!.textContent)
      .filter(Boolean)
      .join(', ') || 'não informado';
  const semNumeros = pf().nums === 'nao';
  // A massa magra não tem histórico: vale a atual (bioimpedância ou estimativa).
  const corpoAtual = semNumeros ? null : window.Corpo?.ver(p);
  const origem: Record<string, string> = {
    bio: 'bioimpedância',
    cintura: 'estimada pela cintura',
    imc: 'estimada',
  };
  const corpo = [
    p.cintura ? `Cintura atual: ${p.cintura} cm.` : '',
    corpoAtual ? `Massa magra: ${corpoAtual.magra}% (${origem[corpoAtual.origem]}).` : '',
  ]
    .filter(Boolean)
    .join(' ');
  Relatorio.pintar({
    docs,
    hoje: today(),
    ficha: [
      `Idade: ${p.idade || '?'}. Altura: ${p.altura || '?'} cm.`,
      ...(corpo ? [corpo] : []),
      `Condições: ${nomes('doe')}${p.outra ? '; ' + p.outra : ''}.`,
      `Remédios: ${nomes('rem')}${p.outrem ? '; ' + p.outrem : ''}.`,
      `Lesões ou cirurgias: ${p.lesao || 'não informado'}.`,
    ],
    nome: (id: string) => EX[id]?.n || id,
    meta: semNumeros ? 0 : goals().p || 0,
    semNumeros,
  });
};
