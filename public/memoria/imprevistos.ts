// Imprevistos ("sábado tem churrasco"): acha o tipo e os dias que podem receber o treino. Puro.
(() => {
  const TIPOS: Record<TipoEvento, { nome: string; re: RegExp }> = {
    doente: {
      nome: 'Doente',
      re: /\b(gripe|gripado|gripada|febre|virose|resfriado|resfriada|doente)\b/,
    },
    viagem: { nome: 'Viagem', re: /\b(viajar|viajo|viagem|viajando|hotel|praia)\b/ },
    semacademia: {
      nome: 'Sem academia',
      re: /\b(sem academia|academia (vai estar |esta |estara )?fechada|academia fecha|academia (\w+ ){0,4}fech\w+)\b/,
    },
    chuva: { nome: 'Chuva', re: /\b(chuva|chove|chovendo|chover|temporal)\b/ },
    festa: {
      nome: 'Festa ou comer fora',
      re: /\b(churrasco|aniversario|casamento|rodizio|festa|confraternizacao|jantar fora|sair pra jantar)\b/,
    },
    semtempo: {
      nome: 'Dia sem tempo',
      re: new RegExp(
        '\\b(nao vou poder|nao vou conseguir|nao posso|reuniao|reunioes|plantao|prova|consulta|' +
          'hora extra|correria|dia (muito |bem )?(corrido|cheio))\\b',
      ),
    },
  };
  const INTENCAO = /\b(vou|tem|tenho|estou|to|esta|vai ter|peguei|fiquei|estarei)\b/;

  /* `t` já vem sem acento; sem dia só vale com "vou", "tem", "estou"... */
  function achar(t: string, hoje: string): Imprevisto | null {
    const tipo = (Object.keys(TIPOS) as TipoEvento[]).find(k => TIPOS[k].re.test(t));
    if (!tipo) return null;
    const d = Datas.achar(t, hoje);
    if (tipo == 'doente') {
      /* só a própria pessoa, e sem "não" antes */
      const outro = /\b(filh\w+|mae|pai|marido|esposa|amig\w+|chefe|cachorro|gato)\b/;
      if (/\b(nao|nem) (estou|to|tenho|fiquei|peguei)\b|\bnao (estou |to )?doente\b/.test(t))
        return null;
      if (outro.test(t) || (!d && !/\b(estou|to|tenho|peguei|fiquei|estarei)\b/.test(t)))
        return null;
    } else if (!d && !INTENCAO.test(t)) return null;
    const palavra = TIPOS[tipo].re.exec(t)![1];
    const agora = tipo == 'doente' || tipo == 'chuva';
    return {
      tipo,
      palavra,
      de: d?.de || (agora ? hoje : ''),
      ate: d?.ate || (agora ? hoje : ''),
      febre: /\bfebre\b/.test(t),
    };
  }

  /* dias que podem receber o treino de `de`, do melhor para o pior */
  function destinos(p: PedidoDestino) {
    const { de, hoje, fora, forca, livre } = p;
    const serve = (d: string) => {
      if (d < hoje || d == de || fora(d) || forca(d) || !livre(d)) return false;
      /* depois da troca, `de` fica sem força e `d` passa a ter */
      const f = (x: string) => (x == d ? true : x == de ? false : forca(x));
      for (let i = -2; i <= 0; i++) if ([0, 1, 2].every(j => f(Datas.soma(d, i + j)))) return false;
      return true;
    };
    const perto = (s: number) => [1, 2, 3, 4].map(i => Datas.soma(de, s * i)).filter(serve);
    return [...perto(-1), ...perto(1)];
  }

  /* o evento salvo que cobre o dia */
  const no = (docs: Record<string, Registro>, dia: string) =>
    Object.values(docs).find(
      v => v.type == 'evento' && v.date! <= dia && String(v.ate || v.date) >= dia,
    );

  /* "Hoje tem churrasco": a palavra dita nem sempre cabe na frase */
  function frase(e: Registro, quando: string) {
    const p = String(e.palavra || '');
    const fixas: Record<string, string> = {
      viagem: `${quando} é dia de viagem`,
      doente: `${quando} é dia de se cuidar`,
      semacademia: `${quando} é dia sem academia`,
      semtempo: `${quando} o dia é corrido`,
    };
    const nomes: Record<string, string> = { aniversario: 'aniversário', rodizio: 'rodízio' };
    nomes.confraternizacao = 'confraternização';
    nomes.chovendo = nomes.chover = 'chuva';
    return fixas[String(e.tipo)] || `${quando} tem ${nomes[p] || p}`;
  }

  /* a frase inteira, e a mesma com inicial minúscula para vir depois de dois-pontos */
  function partes(e: Registro, quando: string) {
    const t = frase(e, quando);
    return { frase: t, f: t.charAt(0).toLowerCase() + t.slice(1) };
  }

  const emCasa = (dia: string) => no(docs, dia)?.tipo == 'semacademia';

  window.Imprevistos = { TIPOS, achar, destinos, no, emCasa, frase, partes };
})();
