/* ---------- Treino guiado ---------- */
/* Afundo alterna as pernas, então a meta conta os dois lados */
const treinar = (id, meta, aoConcluir, aoFechar) =>
  window.Treinador.abrir({
    id,
    nome: EX[id].n,
    meta: id == 'afundo' ? meta * 2 : meta,
    mudo: !somLig,
    bip: () => som('marca'),
    aoConcluir,
    aoFechar,
  });
let iv;
function play(ids, dt, curto) {
  treinando = true;
  pintar();
  const E = evo(),
    D = id => {
      const q = doseDe(id, E, dt);
      return curto ? { ...q, sets: Math.min(2, q.sets) } : q;
    },
    t0 = Date.now(),
    steps = [{ id: 'marcha', warm: 1, sec: curto ? 120 : 180 }],
    feitos = new Set();
  ids.forEach(id => {
    const q = D(id);
    for (let s = 1; s <= q.sets; s++) {
      steps.push({ id, s, sec: EX[id].time ? q.sec : 0 });
      steps.push({ rest: 1, sec: q.rest });
    }
  });
  steps.pop();
  steps.push({ id: 'alongar', cool: 1, sec: curto ? 60 : 180 });
  /* mede o ritmo só no treino completo: o curto tem outro aquecimento */
  const planejadas = steps.filter(s => s.s).length,
    feitas = new Set();
  const ritmo = () =>
    curto
      ? null
      : window.Duracao?.medir(
          (Date.now() - t0) / 1000,
          [...feitas].map(f => ({ lado: !!EX[f.id].side, descanso: D(f.id).rest })),
          planejadas,
        );
  let i = 0;
  const nx = () => {
      const f = steps[i];
      if (f.s) {
        feitos.add(f.id);
        feitas.add(f);
      }
      i++;
      i < steps.length
        ? show()
        : (close(),
          feitos.size
            ? (window.Voz?.fim(),
              finish(
                dt,
                'forca',
                Math.max(1, Math.round((Date.now() - t0) / 60000)),
                [...feitos],
                ritmo(),
              ))
            : toast('Nenhuma série feita, então o treino não foi registrado.'));
    },
    close = () => {
      clearInterval(iv);
      parar();
      window.Voz?.parar();
      $('dlg').close();
    };
  const musica = () => {
    const s = steps[i];
    tocar((s.rest ? steps[i + 1] : s).id, !!(s.rest || s.cool));
    if (s.rest) figPausa = 0;
  }; /* no descanso a figura fica parada */
  function show() {
    window.Treinador?.fechar();
    clearInterval(iv);
    const s = steps[i],
      n = s.rest ? steps[i + 1] : s,
      e = EX[n.id],
      q = D(n.id),
      cam = !!(s.s && window.Treinador?.suporta(s.id));
    $('play').innerHTML =
      `<div class="row" style="justify-content:space-between;flex-wrap:nowrap"><div class="bar" style="flex:1"><i style="width:${(i / steps.length) * 100}%"></i></div><button class="link" id="quit">Sair</button></div><svg class="stage" data-live id="pf" role="img"></svg><div class="in"><h2>${s.rest ? 'Descanse' : e.n}</h2><p>${s.rest ? 'A seguir: ' + e.n + (n.s ? `, série ${n.s} de ${q.sets}` : '') : s.warm ? `Aqueça por ${s.sec / 60} minutos.` : s.cool ? `Feche com ${s.sec / 60} ${s.sec > 60 ? 'minutos' : 'minuto'} de alongamento.` : `Série ${s.s} de ${q.sets}: ${s.sec ? s.sec + ' segundos' : q.reps + ' repetições'}${e.side ? ' de cada lado' : ''}`}</p>${s.sec ? '<div class="clock" id="clk" role="timer"></div>' : `<p class="small">${e.s[1]} ${e.s[2]}</p>`}<div class="row"><button class="btn" id="nx">${s.rest ? 'Pular descanso' : s.warm ? 'Já aqueci' : s.cool ? 'Concluir treino' : 'Concluí a série'}</button>${s.sec ? '<button class="ghost" id="ps">Pausar</button>' : ''}${cam ? '<button class="ghost" id="cm">Contar com a câmera</button>' : ''}${s.s ? '<button class="link" id="tr">Trocar ou pular</button>' : ''}${i ? '<button class="link" id="bk">Voltar</button>' : ''}<button class="link" id="rk" aria-pressed="${rockLig}">${rockLig ? 'Desligar música' : 'Ligar música'}</button></div></div>`;
    let pausado = false;
    retomar = () => {
      if (!pausado) musica();
    };
    $('rk').onclick = () => {
      rockLig = !rockLig;
      try {
        localStorage.setItem('passo-prato-rock', rockLig ? '1' : '0');
      } catch {}
      $('rk').textContent = rockLig ? 'Desligar música' : 'Ligar música';
      $('rk').setAttribute('aria-pressed', rockLig);
      if (!rockLig) parar();
      else if (!pausado) musica();
    };
    setFig($('pf'), n.id);
    $('quit').onclick = close;
    $('nx').onclick = nx;
    $('nx').focus();
    if ($('bk'))
      $('bk').onclick = () => {
        i--;
        show();
      };
    if ($('tr')) $('tr').onclick = escolher;
    window.Voz?.passo($('play'), {
      tipo: s.rest ? 'descanso' : s.warm ? 'aquecer' : s.cool ? 'alongar' : 'serie',
      nome: e.n,
      serie: s.rest ? n.s : s.s,
      series: q.sets,
      reps: q.reps,
      sec: s.falta || s.sec || 0,
      lado: !!e.side,
    });
    if (cam)
      $('cm').onclick = () => {
        window.Voz?.pausarContagem();
        const pausei = s.sec && $('ps').textContent == 'Pausar';
        if (pausei) $('ps').click();
        treinar(
          s.id,
          s.falta || s.sec || q.reps,
          () => {
            if (steps[i] === s) nx();
          },
          () => {
            if (pausei && steps[i] === s && $('ps')?.textContent == 'Continuar') $('ps').click();
          },
        );
      };
    musica();
    if (s.sec) {
      let left = (s.falta || s.sec) * 1000,
        end = Date.now() + left,
        run = true,
        ult = 9;
      const f = () => {
        if (run) left = end - Date.now();
        const q = Math.max(0, Math.ceil(left / 1000));
        $('clk').textContent = Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0');
        if (run && q > 0 && q <= 3 && q != ult) {
          ult = q;
          som('conta');
        }
        if (left <= 0) {
          navigator.vibrate?.(200);
          som('ja');
          nx();
        }
      };
      iv = setInterval(f, 200);
      f();
      $('ps').onclick = () => {
        run = !run;
        pausado = !run;
        if (run) {
          end = Date.now() + left;
          musica();
        } else {
          parar();
          figPausa = Math.max(0, performance.now() - figT0);
        }
        $('ps').textContent = run ? 'Pausar' : 'Continuar';
      };
    }
  }
  /* Aparelho ocupado ou dor: troca só neste treino */
  function escolher() {
    clearInterval(iv);
    parar();
    window.Voz?.parar();
    retomar = null;
    if ($('clk')) {
      const [m, q] = $('clk').textContent.split(':');
      steps[i] = { ...steps[i], falta: +m * 60 + +q };
    }
    const de = steps[i].id,
      usados = steps.map(t => t.id),
      op = [[-1, 'Mais fácil'], ...(lento(pf()) ? [] : [[1, 'Mais difícil']])]
        .map(([k, t]) => [viz(de, k, usados), t])
        .filter(([x]) => x);
    outras(de, usados).forEach(x => op.push([x, 'Outra opção']));
    $('play').innerHTML =
      `<div class="row" style="justify-content:flex-end"><button class="link" id="volta">Voltar ao treino</button></div><div class="in" style="align-content:center;justify-items:stretch"><h2>Trocar ${EX[de].n.toLowerCase()}</h2><p>Se doeu, escolha o mais fácil ou pule.</p>${op.map(([x, t]) => `<button class="ghost" data-x="${x}">${t}: ${EX[x].n}</button>`).join('')}<button class="btn" id="pula">Pular este exercício</button></div>`;
    $('volta').onclick = show;
    $('play')
      .querySelectorAll('[data-x]')
      .forEach(
        b =>
          (b.onclick = () => {
            const x = b.dataset.x,
              q = D(x);
            for (let j = i; j < steps.length; j++)
              if (steps[j].id == de)
                steps[j] = { ...steps[j], id: x, sec: EX[x].time ? q.sec : 0, falta: 0 };
            show();
          }),
      );
    $('pula').onclick = () => {
      const resto = steps
        .slice(i)
        .filter(t => t.id != de)
        .filter((t, j, a) => !t.rest || (j > 0 && !a[j - 1].rest && !a[j + 1]?.cool));
      steps.splice(i, steps.length - i, ...resto);
      if (i > 0 && steps[i].cool && steps[i - 1].rest) {
        steps.splice(i - 1, 1);
        i--;
      }
      show();
    };
  }
  $('dlg').showModal();
  show();
}
$('dlg').addEventListener('close', () => {
  if ($('dlg').open) return;
  clearInterval(iv);
  parar();
  window.Treinador?.fechar();
  if (!$('dlg').open) window.Voz?.parar();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) parar();
  else if ($('dlg').open && $('pf')) retomar?.();
});
$('exList').addEventListener('click', e => {
  const id = e.target.closest('[data-cam]')?.dataset.cam;
  if (id) {
    const q = doseDe(id);
    treinar(id, EX[id].time ? q.sec : q.reps);
  }
});
