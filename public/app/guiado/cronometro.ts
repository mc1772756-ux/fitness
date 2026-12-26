/* ---------- Treino guiado: o relógio de cada passo ---------- */
/* preparo, relógio e troca de lado do passo na tela */
function relogioDoPasso(g: Guiado, { s, e }: Visto, pausa: { ligada: boolean }) {
  const lista = SerieTempo.fases({
    sec: s.sec,
    lados: e.side && (s.s || s.leve) ? 2 : 1,
    preparar: !!(s.s || s.leve),
    falta: s.falta,
    lado: s.lado,
  });
  if (!lista.length) return;
  /* tempo que a contagem da música leva */
  const contagem = () => (s.s && rockLig && window.Extra ? 1800 : 0);
  const relogioNaTela = (seg: any) => {
    const min = Math.floor(seg / 60);
    if ($('clk')) $('clk').textContent = min + ':' + String(seg % 60).padStart(2, '0');
  };
  let ult = 9,
    tocando = !(s.s || s.leve);
  const valer = () => {
    if (g.inicioSerie == Infinity) g.inicioSerie = Date.now();
    if (!tocando) {
      tocando = true;
      musicaDoPasso(g);
    }
    if ($('pre')) $('pre').hidden = true;
  };
  g.relogio = SerieTempo.relogio(lista, {
    aoEntrar: (f: any) => {
      ult = 9;
      if (f.preparo) return;
      s.lado = f.lado;
      valer();
    },
    aoMostrar: (f: any, seg: number, resta: number, andando: any) => {
      if (f.preparo) {
        $('pre').hidden = false;
        $('pre').textContent = `${f.preparo}: ${seg} · tocar para começar`;
        if (s.sec) relogioNaTela(s.falta || s.sec);
        if (!tocando && resta <= contagem()) {
          tocando = true;
          musicaDoPasso(g);
        }
      } else {
        relogioNaTela(seg);
      }
      /* com a música, a contagem dela já avisa o começo */
      const calado = f.preparo && contagem();
      if (andando && !calado && seg <= 3 && seg != ult) {
        ult = seg;
        som('conta');
      }
    },
    aoFim: (f: any) => {
      if (f.preparo) {
        valer();
        clearInterval(iv);
        return;
      }
      navigator.vibrate?.(200);
      som('ja');
      proximoPasso(g);
    },
  });
  const meu = g.relogio;
  if ($('pre')) $('pre').onclick = () => meu.pular(contagem());
  iv = setInterval(meu.tique, 200);
  meu.tique();
  if ($('ps'))
    $('ps').onclick = () => {
      const parado = !pausa.ligada;
      pausa.ligada = parado;
      if (parado) {
        meu.pausar();
        parar();
        figPausa = Math.max(0, performance.now() - figT0);
      } else {
        meu.seguir();
        if (tocando) musicaDoPasso(g);
      }
      $('ps').textContent = parado ? 'Continuar' : 'Pausar';
    };
}
