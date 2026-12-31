// Replanejar na hora: um novo resto do dia. Nada muda sem o toque em "Aceitar".
(() => {
  const CHAVES = ['hcafe', 'halm', 'hlan', 'hjan'] as const;
  const PADRAO = ['07:30', '12:30', '16:00', '20:00'];
  const NOMES = ['Café', 'Almoço', 'Lanche', 'Jantar'];
  const ENTRE = 150;

  const min = (h: string) => +h.slice(0, 2) * 60 + +h.slice(3, 5);
  const hora = (m: number) => {
    const t = ((m % 1440) + 1440) % 1440;
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  const acima = (m: number) => Math.ceil(m / 15) * 15;

  /* o replano de um dia por cima do perfil: todas as abas mudam juntas */
  function aplicar(dt: string, p: Perfil): Perfil {
    const r = docs['replano-' + dt];
    if (!r) return p;
    const q = { ...p };
    if (r.hora) q.hora = r.hora as string;
    for (const [i, h] of Object.entries((r.refs || {}) as Record<string, string>))
      q[CHAVES[+i]] = h;
    return q;
  }

  /* o treino num começo a partir de `pref`, terminando antes da folga de deitar */
  function encaixe(dt: string, p: Perfil, pref: number, dur: number, deitar: string) {
    const R = window.CerebroRegras,
      acorda = p.hacorda || p.hcafe || '07:00';
    const wd = D8(dt).getDay();
    const t = window.Rotina?.livre({
      compromissos: window.Especiais?.compromissos(p.compromissos, dt) ?? p.compromissos,
      wd,
      duracao: dur,
      pref: hora(pref),
      acorda: hora(pref),
      dorme: deitar,
      refeicoes: [],
    });
    const h = window.Rotina ? t?.h : hora(pref);
    if (!h || R.desde(h, acorda) < R.desde(hora(pref), acorda)) return null;
    return R.cabe(h, dur, acorda, deitar) && !ocupada(dt, p, h, dur, acorda) ? h : null;
  }

  /* depois da meia-noite a agenda de hoje ainda vale (ida e volta incluídas) */
  function ocupada(dt: string, p: Perfil, h: string, dur: number, acorda: string) {
    const R = window.CerebroRegras,
      wd = D8(dt).getDay(),
      t = R.desde(h, acorda);
    const l = window.Especiais?.compromissos(p.compromissos, dt) ?? p.compromissos ?? [];
    return l.some(c => {
      const dias = c.dias.map(Number),
        amanha = min(c.de) < min(acorda) && dias.includes((wd + 1) % 7);
      if (!dias.includes(wd) && !amanha) return false;
      const ida = +(c.ida || 0),
        a = R.desde(c.de, acorda) - ida,
        fim = a + ((min(c.ate) - min(c.de) + 1440) % 1440) + 2 * ida;
      return t < fim && t + dur > a;
    });
  }

  function propor(m: MotivoReplano, agora: number): Proposta | null {
    const hoje = today(),
      p = pfDia(hoje),
      R = window.CerebroRegras,
      e = window.Cerebro.ler(hoje);
    const acorda = e.acorda,
      deitar = e.deitar;
    const rel = (h: string) => R.desde(h, acorda);
    const jaE = rel(hora(agora));
    /* depois da meia-noite o calendário já é outro dia: não mexe */
    if (jaE >= rel(deitar) || agora < min(acorda) - 240) return null;
    const x: Proposta = { m, linhas: [] };
    const hipo = !!p.care.hipo;

    /* treino: nunca em hora ocupada nem perto de deitar */
    if (m != 'pulou' && e.tipo != 'descanso' && !e.feito && !e.travado && !e.doente && !hipo) {
      const curto = m != 'atraso';
      const atual = e.hora || p.hora;
      const pref = acima(Math.max(rel(atual), jaE + 15) + min(acorda));
      let dur = curto ? Math.min(15, e.duracao) : e.duracao;
      let h = encaixe(hoje, p, pref, dur, deitar);
      let encurtou = curto;
      if (!h && !curto) {
        dur = Math.min(15, e.duracao);
        h = encaixe(hoje, p, pref, dur, deitar);
        encurtou = true;
      }
      if (h) {
        if (h != atual || (encurtou && !e.curto)) {
          if (h != atual) x.hora = h;
          if (encurtou) x.curto = 1;
          x.linhas.push({
            o: 'Treino',
            de: atual,
            para: h + (encurtou ? `, ${dur} min` : ''),
          });
        }
      } else {
        const para =
          e.tipo == 'forca'
            ? window.Imprevistos.destinos({
                de: hoje,
                hoje,
                fora: () => false,
                forca: d => planOf(d).k == 'forca',
                livre: d => !docs['treino-' + d] && !!horaTreino(D8(d).getDay(), 40, d),
              })[0]
            : undefined;
        if (para) {
          x.passar = para;
          x.linhas.push({ o: 'Treino', de: 'hoje', para: window.Datas.NOME[D8(para).getDay()] });
        } else x.aviso = 'Melhor deixar o treino passar. O plano segue.';
      }
    }

    /* refeições: só atrasam; nenhuma some sozinha */
    if (!hipo && !p.care.d.ta) {
      const refs: Record<string, string> = {};
      /* a que passou há mais de 3 horas já foi: sem anotação não dá para saber, não se mexe */
      const faltam = e.refeicoes.filter(r => !r.feita && !r.pulada && rel(r.h) + 180 > jaE);
      /* sem refeição colada no treino, o novo ou o que já está marcado */
      const marcado = x.hora || (!e.feito && !x.passar ? e.hora : null),
        treino = marcado ? rel(marcado) : null,
        fimTreino =
          treino === null
            ? 0
            : treino + (x.curto || e.curto || e.replanoCurto ? Math.min(15, e.duracao) : e.duracao);
      if (m == 'pulou') {
        const atrasada = faltam.find(r => rel(r.h) + 90 <= jaE);
        if (atrasada) {
          x.pular = atrasada.i;
          x.linhas.push({ o: NOMES[atrasada.i], de: atrasada.h, para: 'pulado' });
        }
      }
      let antes = -ENTRE;
      for (const r of faltam) {
        if (r.i === x.pular) continue;
        const plano = rel(r.h);
        let novo = Math.max(plano, antes + ENTRE);
        if (plano < jaE) novo = Math.max(novo, jaE);
        /* só desvia do treino marcado quem já ia mudar */
        const desvia = !!x.hora || novo != plano;
        const noTreino = (n: number) => treino !== null && n > treino - 60 && n < fimTreino;
        if (desvia && noTreino(novo)) novo = fimTreino;
        if (novo == plano) {
          antes = plano;
          continue;
        }
        novo = acima(novo);
        /* jantar não cola na hora de deitar; e nunca volta para antes de agora */
        if (r.i == 3) {
          const teto = Math.max(plano, rel(deitar) - 150, jaE);
          if (novo > teto) novo = noTreino(teto) ? acima(fimTreino) : teto;
        }
        if (novo >= rel(deitar) - 30) {
          if (r.i == 2) x.aviso = 'Lanche só se tiver fome.';
          continue;
        }
        antes = novo;
        const h = hora(novo + min(acorda));
        if (h == r.h) continue;
        refs[r.i] = h;
        x.linhas.push({ o: NOMES[r.i], de: r.h || PADRAO[r.i], para: h });
      }
      /* sem espaço para a próxima, a anterior fica como estava */
      for (let k = faltam.length - 2; k >= 0; k--) {
        const [a, b] = [faltam[k], faltam[k + 1]];
        if (!(a.i in refs) && !(b.i in refs)) continue;
        const vao = rel(refs[b.i] || b.h) - rel(refs[a.i] || a.h);
        if (vao >= Math.min(60, rel(b.h) - rel(a.h)) || !(a.i in refs)) continue;
        delete refs[a.i];
        x.linhas = x.linhas.filter(l => l.o != NOMES[a.i]);
        if (a.i == 2) x.aviso = 'Lanche só se tiver fome.';
      }
      if (Object.keys(refs).length) x.refs = refs;
    }
    const mudou = x.hora || x.curto || x.passar || x.refs || x.pular !== undefined;
    return mudou || x.aviso ? x : null;
  }

  /* aviso de saúde antes de pular: se houver, mostra e não muda nada */
  function risco(x: Proposta): string[] {
    if (x.pular === undefined) return [];
    return window.Remedios?.riscos(pf(), x.pular) || [];
  }

  function aceitar(x: Proposta) {
    if (!ready()) return;
    const hoje = today(),
      chave = 'replano-' + hoje,
      antes = docs[chave] ? { ...docs[chave]! } : null,
      pulaAntes = docs['pula-' + hoje] ? { ...docs['pula-' + hoje]! } : null;
    const velho = (antes || {}) as Registro;
    /* a hora do treino se ajusta às refeições: ao mover refeição, ela fica onde estava */
    const e = x.refs && !x.hora && !x.passar ? window.Cerebro.ler(hoje) : null;
    const fixa = x.hora || velho.hora || (e && !e.feito ? e.hora : null);
    const d = {
      type: 'replano',
      date: hoje,
      at: Date.now(),
      m: x.m,
      ...(fixa ? { hora: fixa } : {}),
      ...(x.curto || velho.curto || (fixa && e?.curto) ? { curto: 1 } : {}),
      ...(x.refs || velho.refs ? { refs: { ...(velho.refs as object), ...x.refs } } : {}),
    } as Registro;
    const voltar = () => {
      save(chave, antes);
      if (x.pular !== undefined) save('pula-' + hoje, pulaAntes);
    };
    save(chave, d);
    if (x.pular !== undefined && !risco(x).length) window.Remedios?.pular(x.pular, true);
    window.Conselhos?.respondeu('replano', true);
    if (x.passar) trocarDias(hoje, x.passar, voltar);
    else toast('Dia atualizado.', 'Desfazer', voltar);
  }

  window.Replano = { propor, aplicar, aceitar, risco };
})();
