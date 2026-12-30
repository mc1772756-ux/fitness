// Avisar antes: das 17h até dormir, olhando só amanhã. Um motivo por vez.
(() => {
  const DIA = () => Datas.NOME;
  const forca = (d: string) => planOf(d).k == 'forca';
  const livre = (d: string) => !docs['treino-' + d] && !!horaTreino(Datas.semana(d), 40, d);

  function noHorario() {
    const d = new Date(),
      agora = d.getHours() * 60 + d.getMinutes();
    const dorme = emMin(pf().hdorme || '23:00');
    return agora >= 17 * 60 && (dorme < 17 * 60 || agora < dorme);
  }

  function destino(amanha: string) {
    return Imprevistos.destinos({
      de: amanha,
      hoje: today(),
      fora: () => false,
      forca,
      livre,
    })[0];
  }
  const nome = (d: string, hoje: string) => (d == hoje ? 'hoje' : DIA()[Datas.semana(d)]);

  const trocar = (de: string, para: string, id: string) => () => {
    Avisos.respondeu(id);
    trocarDias(de, para);
  };

  function recusar(id: string) {
    Nao.anotar('dia');
    Memoria.adiar(id, 30);
  }

  function falha(hoje: string, amanha: string): Recado | null {
    const id = 'antes';
    const f = Habitos.falha(docs, hoje, pf().dias.map(Number));
    if (!f || f.wd != Datas.semana(amanha) || !forca(amanha) || !Avisos.pode(id, hoje)) return null;
    /* o mesmo aviso, uma vez por semana */
    const ini = ((docs.memoria || {}) as MemoriaApp).perg?.[id];
    if (ini && ini != hoje && diasEntre(ini, hoje) < 7) return null;
    const para = destino(amanha);
    if (!para) return null;
    return {
      id,
      pergunta: true,
      proposta: { para, paraHoje: para == hoje },
      t: Frases.dizer('perguntas.falha', { dia: DIA()[f.wd], para: nome(para, hoje) }, { hoje }),
      q: [`Feito em ${f.fez} das últimas ${f.de} semanas.`],
      b: [
        { r: 'Passar para ' + nome(para, hoje), a: 'faz', faz: trocar(amanha, para, id) },
        { r: 'Deixar como está', a: 'faz', faz: () => recusar(id) },
      ],
    };
  }

  function semBrecha(hoje: string, amanha: string): Recado | null {
    const id = 'brecha';
    if (!forca(amanha) || docs['treino-' + amanha] || !Avisos.pode(id, hoje)) return null;
    const h = horaTreino(Datas.semana(amanha), 40, amanha);
    if (h && !h.curto) return null;
    const para = destino(amanha);
    if (!para && !h) return null;
    return {
      id,
      pergunta: true,
      ...(para ? { proposta: { para, paraHoje: para == hoje } } : {}),
      t: h
        ? Frases.dizer('perguntas.brechaCurta', {}, { hoje })
        : Frases.dizer('perguntas.brechaPassar', { para: nome(para!, hoje) }, { hoje }),
      q: ['Olhei os seus compromissos e refeições de amanhã.'],
      b: [
        ...(para
          ? [
              {
                r: 'Passar para ' + nome(para, hoje),
                a: 'faz' as const,
                faz: trocar(amanha, para, id),
              },
            ]
          : []),
        { r: 'Entendi', a: 'faz', faz: () => Avisos.respondeu(id) },
      ],
    };
  }

  function evento(hoje: string, amanha: string): Recado | null {
    const e = Imprevistos.no(docs, amanha);
    if (!e || e.date != amanha || !Avisos.pode('evento', hoje)) return null;
    return {
      id: 'evento',
      pergunta: true,
      t: Frases.dizer('perguntas.evento', Imprevistos.partes(e, 'Amanhã'), { hoje }),
      q: ['Você me contou, e o plano já conta com isso.'],
      b: [{ r: 'Entendi', a: 'faz', faz: () => Avisos.respondeu('evento') }],
    };
  }

  function recado(hoje: string): Recado | null {
    if (!noHorario() || Nao.calado('dia')) return null;
    const amanha = Datas.soma(hoje, 1);
    return falha(hoje, amanha) || semBrecha(hoje, amanha) || evento(hoje, amanha);
  }

  window.Antes = { recado };
})();
