/* ---------- Treino guiado: o relógio de cada passo ---------- */
/* preparo, relógio e troca de lado do passo na tela */
function relogioDoPasso(g: Guiado, { s, e, q }: Visto, pausa: { ligada: boolean }) {
  const conta = ritmada(s) ? contadorFlow(s, q) : null;
  const lista = SerieTempo.fases({
    sec: conta ? segDaSerie(s, q) : s.sec,
    lados: e.side && (s.s || s.leve || s.cool) ? 2 : 1,
    preparar: !!(s.s || s.leve || s.cool),
    falta: conta ? 0 : s.falta,
    lado: s.lado,
  });
  if (!lista.length) return;
  /* tempo que a contagem da música leva */
  const contagem = () => (s.s && rockLig && window.Extra ? 1800 : 0);
  const relogioNaTela = (seg: number) => {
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
    aoEntrar: f => {
      ult = 9;
      if (f.preparo) return;
      s.lado = f.lado;
      valer();
    },
    aoMostrar: (f, seg, resta, andando) => {
      if (f.preparo) {
        $('pre').hidden = false;
        $('pre').textContent = `${f.preparo}: ${seg} · tocar para começar`;
        if (s.sec) relogioNaTela(s.falta || s.sec);
        if (!tocando && resta <= contagem()) {
          tocando = true;
          musicaDoPasso(g);
        }
      } else if (conta) {
        conta(f.lado, resta, andando);
      } else {
        relogioNaTela(seg);
      }
      /* com a música, a contagem dela já avisa o começo */
      const calado = f.preparo && contagem();
      if ((f.preparo || !conta) && andando && !calado && seg <= 3 && seg != ult) {
        ult = seg;
        som('conta' + seg);
      }
    },
    aoFim: f => {
      if (f.preparo) {
        if (!contagem()) som('ja');
        valer();
        clearInterval(iv);
        return;
      }
      vibrar(200);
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
