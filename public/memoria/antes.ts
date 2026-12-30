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
    const n = (((docs.memoria || {}) as MemoriaApp).recusas || 0) + 1;
    Memoria.gravar({ recusas: n });
    if (n < 3) return Memoria.adiar(id, 30);
    Memoria.nunca(id);
    toast('Se esse dia não dá, mude no Perfil.', 'Abrir', () => Memoria.ir('perfil'));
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
      t: `Amanhã é ${DIA()[f.wd]}, o treino que mais fica para trás. Quer passar para ${nome(para, hoje)}?`,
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
      t: h
        ? 'Amanhã só há uma brecha curta. Que tal o treino de 15 minutos?'
        : `Amanhã não achei brecha para treinar. Quer passar para ${nome(para!, hoje)}?`,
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
      t: `Amanhã tem ${e.palavra}. Está tudo combinado.`,
      q: ['Você me contou, e o plano já conta com isso.'],
      b: [{ r: 'Entendi', a: 'faz', faz: () => Avisos.respondeu('evento') }],
    };
  }

  function recado(hoje: string): Recado | null {
    if (!noHorario()) return null;
    const amanha = Datas.soma(hoje, 1);
    return falha(hoje, amanha) || semBrecha(hoje, amanha) || evento(hoje, amanha);
  }

  window.Antes = { recado };
})();
