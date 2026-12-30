// O que a pessoa marcou de gosto não é para sempre: depois de 4 meses o app pergunta se ainda
// vale; sem resposta em 30 dias, volta ao normal. Alergia e restrição alimentar ficam fora disso.
(() => {
  const PEIXES = ['peixe', 'pintado', 'atum', 'sardinha'];
  const VALE = 120,
    ESPERA = 30;
  const memoria = () => (docs.memoria || {}) as MemoriaApp;

  /* o perfil visto como lista de marcas: "tipo:item" */
  function marcas() {
    const p = pf();
    const comida = Object.entries(p.food)
      .filter(([, v]) => v)
      .map(([k, v]) => `${v < 0 ? 'nao' : 'sim'}:${PEIXES.includes(k) ? 'peixe' : k}`);
    return [
      ...new Set([
        ...comida,
        ...p.fora.map(k => 'fora:' + k),
        ...p.gosta.map(k => 'gosta:' + k),
        ...Object.keys(p.troca).map(k => 'troca:' + k),
      ]),
    ];
  }

  /* tira a marca do perfil */
  function soltar(chave: string) {
    const [tipo, k] = chave.split(':');
    const p = pf();
    const campos: Partial<Perfil> = {};
    if (tipo == 'fora') campos.fora = p.fora.filter(x => x != k);
    else if (tipo == 'gosta') campos.gosta = p.gosta.filter(x => x != k);
    else if (tipo == 'troca') {
      campos.troca = { ...p.troca };
      delete campos.troca[k];
    } else {
      campos.food = { ...p.food };
      for (const c of k == 'peixe' ? PEIXES : [k]) delete campos.food[c];
    }
    save('perfil', { ...(prof || {}), ...campos });
  }

  const sem = (o: Record<string, string> | undefined, chave: string) => {
    const r = { ...o };
    delete r[chave];
    return r;
  };

  /* dá data às marcas novas, esquece as que saíram e solta as que ninguém confirmou */
  function atualizar(hoje: string) {
    if (!ready() || !prof) return;
    const l = marcas(),
      m = memoria();
    const vencidas = l.filter(c => m.pedi?.[c] && diasEntre(m.pedi[c], hoje) >= ESPERA);
    const ficam = l.filter(c => !vencidas.includes(c));
    const desde = Object.fromEntries(ficam.map(c => [c, m.desde?.[c] || hoje]));
    const pedi = Object.fromEntries(
      Object.entries(m.pedi || {}).filter(([c]) => ficam.includes(c)),
    );
    const igual = (a: object, b?: object) => JSON.stringify(a) == JSON.stringify(b || {});
    if (!igual(desde, m.desde) || !igual(pedi, m.pedi)) Memoria.gravar({ desde, pedi });
    vencidas.forEach(soltar);
  }

  function perguntou(chave: string, hoje: string) {
    if (!memoria().pedi?.[chave]) Memoria.gravar({ pedi: { ...memoria().pedi, [chave]: hoje } });
  }

  function frase(chave: string) {
    const [tipo, k] = chave.split(':');
    if (tipo == 'nao' || tipo == 'sim') {
      const nome = k == 'peixe' ? 'peixe' : (window.FOOD[k]?.[0] || k).toLowerCase();
      return `${tipo == 'nao' ? 'não gosta' : 'gosta'} de ${nome}`;
    }
    const ex = EX[k]?.n.toLowerCase() || k;
    if (tipo == 'gosta') return `gosta de ${ex}`;
    return tipo == 'fora' ? `não quer ver ${ex}` : `quer trocar ${ex}`;
  }

  function recado(hoje: string): Recado | null {
    const m = memoria();
    const chave = marcas().find(c => m.desde?.[c] && diasEntre(m.desde[c], hoje) >= VALE);
    const id = 'val:' + chave;
    if (!chave || !Avisos.pode(id, hoje)) return null;
    const responder = (faz: () => void) => () => {
      Avisos.respondeu(id);
      faz();
    };
    return {
      id,
      pergunta: true,
      t: `Há uns meses você marcou que ${frase(chave)}. Ainda vale?`,
      q: ['Gosto muda. Sem resposta em 30 dias, volto ao normal.'],
      b: [
        {
          r: 'Ainda vale',
          a: 'faz',
          faz: responder(() =>
            Memoria.gravar({
              desde: { ...memoria().desde, [chave]: today() },
              pedi: sem(memoria().pedi, chave),
            }),
          ),
        },
        { r: 'Mudou', a: 'faz', faz: responder(() => soltar(chave)) },
      ],
    };
  }

  window.Validade = { atualizar, perguntou, recado };
})();
