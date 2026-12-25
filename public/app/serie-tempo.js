/* ---------- O tempo de cada série ---------- */
/* Margem "Prepare-se" antes da série, troca de lado nos exercícios por tempo e o ritmo real
   de quem treina, usado para acertar a virada e o solo no fim das séries por repetição. */
(() => {
  const PREPARO = 5; // segundos para se posicionar
  const PADRAO = 3; // segundos por repetição, enquanto não há medida
  const GUARDAR = 8; // medidas guardadas por exercício
  const CHAVE = 'passo-prato-tempos';

  function ler() {
    try {
      return JSON.parse(localStorage.getItem(CHAVE)) || {};
    } catch {
      return {};
    }
  }

  /* Fora de 1,2 a 8 s por repetição: toque para pular ou celular esquecido */
  function anotar(id, segundos, reps, lados) {
    const porRep = segundos / (reps * lados);
    if (!(porRep >= 1.2 && porRep <= 8)) return;
    const tudo = ler();
    tudo[id] = [...(tudo[id] || []), Math.round(porRep * 100) / 100].slice(-GUARDAR);
    try {
      localStorage.setItem(CHAVE, JSON.stringify(tudo));
    } catch {}
  }

  /* Mediana das medidas: uma série fora do comum quase não pesa */
  function medido(id) {
    const v = [...(ler()[id] || [])].sort((a, b) => a - b);
    if (!v.length) return null;
    const meio = Math.floor(v.length / 2);
    return v.length % 2 ? v[meio] : (v[meio - 1] + v[meio]) / 2;
  }

  const prever = (id, reps, lados) => (medido(id) ?? PADRAO) * reps * lados;

  /* As partes de um passo. sec = 0: série por repetição, sem relógio depois do preparo */
  function fases({ sec, lados, preparar, falta, lado }) {
    const lista = [];
    const preparo = texto => lista.push({ preparo: texto, seg: PREPARO });
    if (preparar) preparo('Prepare-se');
    if (!sec) return lista;
    const primeiro = lado || 1;
    for (let l = primeiro; l <= lados; l++) {
      if (l > primeiro) preparo('Troque de lado');
      lista.push({ lado: l, seg: l == primeiro && falta ? falta : sec, ultima: l == lados });
    }
    return lista;
  }

  /* Relógio das fases. Quem chama dá o tique; aoEntrar avisa cada fase que começa */
  function relogio(lista, { aoEntrar, aoMostrar, aoFim }) {
    let n = 0;
    let resta = 0;
    let fim = 0;
    let andando = true;
    const entrar = () => {
      resta = lista[n].seg * 1000;
      fim = Date.now() + resta;
      aoEntrar(lista[n]);
    };
    function tique() {
      if (n >= lista.length) return;
      if (andando) resta = fim - Date.now();
      const f = lista[n];
      if (resta > 0) {
        aoMostrar(f, Math.min(f.seg, Math.ceil(resta / 1000)), resta, andando);
        return;
      }
      n++;
      if (n < lista.length) {
        entrar();
        tique();
      } else {
        aoFim(f);
      }
    }
    entrar();
    return {
      tique,
      fase: () => lista[n],
      pausar() {
        if (andando) resta = fim - Date.now();
        andando = false;
      },
      seguir() {
        fim = Date.now() + resta;
        andando = true;
      },
      /* encurta o preparo, deixando só o tempo da contagem da música */
      pular(sobra) {
        if (!lista[n]?.preparo) return;
        resta = Math.min(resta, sobra);
        fim = Date.now() + resta;
        tique();
      },
    };
  }

  window.SerieTempo = { PREPARO, anotar, medido, prever, fases, relogio };
})();
