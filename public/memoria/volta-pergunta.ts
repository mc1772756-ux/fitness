// Perguntar de volta: exercício pulado, treinos que ficaram e o que a pessoa contou.
(() => {
  const dias = (de: string, ate: string) => diasEntre(de, ate);
  const botao = (r: string, faz: () => void): BotaoMemoria => ({ r, a: 'faz', faz });

  /* 3 pulos nos últimos 6 treinos com o exercício; pulo só vale com o treino salvo */
  function pulados(d: Record<string, Registro>, hoje: string) {
    const pulos = Object.values(d).filter(v => v.type == 'pulo' && d['treino-' + v.date]);
    for (const id of new Set(pulos.map(v => v.id as string))) {
      const com = Object.values(d)
        .filter(
          v =>
            v.type == 'treino' &&
            v.date! <= hoje &&
            ((v.ids as string[] | undefined)?.includes(id) ||
              pulos.some(p => p.id == id && p.date == v.date)),
        )
        .map(v => v.date!)
        .sort()
        .slice(-6);
      const meus = pulos.filter(p => p.id == id && com.includes(p.date!));
      if (meus.length < 3) continue;
      const motivos = new Set(meus.map(p => (p.m as string) || ''));
      return { id, n: meus.length, motivo: motivos.size == 1 ? [...motivos][0] : '' };
    }
    return null;
  }

  /* troca o exercício no perfil, com Desfazer */
  function trocarPor(de: string, para: string) {
    if (!para || !ready()) return toast('Não achei outro para o mesmo músculo.');
    const antes = { ...pf().troca };
    save('perfil', { ...(prof || {}), troca: { ...antes, [de]: para } });
    toast('Trocado por ' + EX[para].n.toLowerCase() + '.', 'Desfazer', () => {
      save('perfil', { ...(prof || {}), troca: antes });
      reabrir('pulo:' + de);
    });
  }

  function doer(id: string) {
    const chave = 'dor-' + today() + '-' + id;
    if (!ready()) return;
    save(chave, { type: 'dor', date: today(), at: Date.now(), id });
    toast('Alivio por 2 semanas. Se continuar, procure um profissional.', 'Desfazer', () => {
      save(chave, null);
      reabrir('pulo:' + id);
    });
  }

  function paraOFim(id: string) {
    const antes = ((docs.memoria || {}) as MemoriaApp).fim || [];
    Memoria.gravar({ fim: [...new Set([...antes, id])] });
    toast('Vai para o fim do treino.', 'Desfazer', () => {
      Memoria.gravar({ fim: antes });
      reabrir('pulo:' + id);
    });
  }

  /* "Não quero ver": sai do treino e entra outro do mesmo músculo */
  function esconder(id: string) {
    if (!ready()) return;
    const p = pf(),
      cs = onde(sel) == 'academia';
    const usados = session(planOf(today()).v || 'A');
    if (!substituto(id, usados, cs) && !p.care.d.gest)
      return toast('Fica no treino: não achei outro para o mesmo músculo.');
    const antes = { gosta: p.gosta, fora: p.fora };
    save('perfil', {
      ...(prof || {}),
      gosta: p.gosta.filter(x => x != id),
      fora: [...new Set([...p.fora, id])],
    });
    toast('Não aparece mais.', 'Desfazer', () => {
      save('perfil', { ...(prof || {}), ...antes });
      reabrir('pulo:' + id);
    });
  }

  function efeito(id: string, m: string) {
    if (m == 'dor') return doer(id);
    if (m == 'ocupado' || m == 'tempo') return paraOFim(id);
    const usados = session(planOf(today()).v || 'A');
    if (m == 'gosto') return trocarPor(id, substituto(id, usados, onde(sel) == 'academia'));
    trocarPor(id, viz(id, -1, usados));
  }

  const responder = (chave: string, faz: () => void, ate?: string) => () => {
    const m = (docs.memoria || {}) as MemoriaApp;
    Avisos.respondeu(chave);
    Memoria.gravar({ nao: { ...m.nao, [chave]: ate || Datas.soma(today(), 30) } });
    faz();
  };
  /* desfazer a ação traz a pergunta de volta */
  const reabrir = (chave: string) => {
    const m = (docs.memoria || {}) as MemoriaApp;
    const nao = { ...m.nao },
      visto = { ...m.visto };
    delete nao[chave];
    delete visto[chave];
    Memoria.gravar({ nao, visto });
  };

  function pulo(hoje: string): Recado | null {
    if (window.Nao?.calado('troca')) return null;
    const x = pulados(docs, hoje);
    if (!x || !EX[x.id] || pf().troca[x.id] || pf().fora.includes(x.id)) return null;
    const chave = 'pulo:' + x.id;
    if (!Avisos.pode(chave, hoje)) return null;
    const ex = EX[x.id].n.toLowerCase();
    const opcoes: [string, string][] = [
      ['Difícil', 'dificil'],
      ['Dói', 'dor'],
      ['É chato', 'gosto'],
      ['Falta tempo', 'tempo'],
    ];
    const escolhas = x.motivo ? opcoes.filter(o => o[1] == x.motivo) : opcoes;
    return {
      id: chave,
      pergunta: true,
      t: Frases.dizer(
        x.motivo ? 'perguntas.puloMotivo' : 'perguntas.pulo',
        { ex, n: x.n },
        { hoje },
      ),
      q: [`Pulado em ${x.n} dos últimos treinos com esse exercício.`],
      b: [
        ...(x.motivo
          ? [
              botao(
                'Pode ser',
                responder(chave, () => efeito(x.id, x.motivo)),
              ),
            ]
          : escolhas.map(([r, m]) =>
              botao(
                r,
                responder(chave, () => efeito(x.id, m)),
              ),
            )),
        ...(x.motivo == 'dor'
          ? []
          : [
              botao(
                'Não quero ver',
                responder(chave, () => esconder(x.id)),
              ),
            ]),
        botao(
          'Prefiro não dizer',
          responder(chave, () => Nao.anotar('troca')),
        ),
      ],
    };
  }

  /* 3 treinos do plano sem fazer em 14 dias, sem doença nem viagem */
  function faltas(d: Record<string, Registro>, hoje: string, plano: number[]) {
    const datas = Object.values(d)
      .filter(v => v.type == 'treino')
      .map(v => v.date!)
      .sort();
    if (!datas.length) return 0;
    let n = 0;
    for (let i = 1; i <= 14; i++) {
      const dia = Datas.soma(hoje, -i);
      if (dia <= datas[0]) break;
      const e = Imprevistos.no(d, dia);
      if (e?.tipo == 'doente' || e?.tipo == 'viagem') return 0;
      const mudado = d['dia-' + dia]?.k;
      const tinha = mudado ? mudado == 'forca' : plano.includes(Datas.semana(dia));
      if (tinha && !d['treino-' + dia]) n++;
    }
    return n;
  }

  function ficaram(hoje: string): Recado | null {
    const chave = 'ficaram';
    const n = faltas(docs, hoje, pf().dias.map(Number));
    if (n < 3 || !Avisos.pode(chave, hoje)) return null;
    const ir = (aba: string, alvo?: string) => responder(chave, () => Memoria.ir(aba, alvo));
    return {
      id: chave,
      pergunta: true,
      t: Frases.dizer('perguntas.ficaram', {}, { hoje }),
      q: [`${n} treinos do plano sem registro em 14 dias.`],
      b: [
        botao('Tempo', ir('exercicio', 'pouco')),
        botao('Horário', ir('perfil')),
        botao('Cansaço', ir('perfil')),
        botao('Vontade', ir('exercicio', 'gostos')),
        botao(
          'Prefiro não dizer',
          responder(chave, () => {}),
        ),
      ],
    };
  }

  /* volta ao que a pessoa contou */
  function conto(hoje: string, so?: 'incomodo' | 'data'): Recado | null {
    for (const c of Contos.lista()) {
      if (so && c.a != so) continue;
      const chave = 'conto:' + c.chave;
      /* na véspera e no dia, a data marcada passa na frente */
      const perto = c.a == 'data' && c.quando! >= hoje && dias(hoje, c.quando!) <= 1;
      if (so == 'data' && !perto) continue;
      if (!Avisos.pode(chave, hoje, perto)) continue;
      const passou = dias(c.ult || c.date, hoje);
      const feito = (campos: Partial<ContoSalvo>) =>
        responder(chave, () => Contos.mudar(c.chave, { ult: hoje, ...campos }));
      const base = { id: chave, pergunta: true, q: [`Você me contou: ${Contos.frase(c)}.`] };
      if (c.a == 'incomodo' && !c.fim && passou >= 7) {
        const profissional = () => toast('Procure um profissional.');
        return {
          ...base,
          incomodo: true,
          t: `E ${c.parte == 'costas' ? 'as costas' : 'o ' + c.parte}?`,
          b: [
            botao('Melhorou', feito({ fim: 1 })),
            botao('Igual', () => {
              if (c.igual) profissional();
              feito({ igual: 1 })();
            }),
            botao('Piorou', () => {
              profissional();
              feito({ igual: 1 })();
            }),
            botao('Marcar no Perfil', () => Memoria.ir('perfil')),
          ],
        };
      }
      if (c.a == 'data' && c.quando! >= hoje) {
        const falta = dias(hoje, c.quando!);
        if (falta > 1 && (falta > 30 || c.ult)) continue;
        const quando =
          falta == 0 ? 'é hoje' : falta == 1 ? 'é amanhã' : `é ${Datas.extenso(c.quando!)}`;
        return {
          ...base,
          t: Frases.dizer('perguntas.contoData', { txt: c.txt!, quando }, { hoje }),
          b: [
            botao(
              'Obrigado',
              responder(
                chave,
                () => Contos.mudar(c.chave, { ult: hoje }),
                falta > 1 ? Datas.soma(c.quando!, -1) : undefined,
              ),
            ),
          ],
        };
      }
      if (c.a == 'meta' && passou >= 30)
        return {
          ...base,
          t: Frases.dizer('perguntas.contoMeta', { txt: c.txt! }, { hoje }),
          b: [
            botao('Indo bem', feito({})),
            botao('Devagar', feito({})),
            botao(
              'Apagar',
              responder(chave, () => Contos.apagar(c.chave)),
            ),
          ],
        };
    }
    return null;
  }

  window.VoltaPergunta = { pulados, faltas, pulo, ficaram, conto };
})();
