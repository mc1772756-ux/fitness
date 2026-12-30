// Rodízio das frases: sai sempre a que está há mais tempo sem aparecer.
// Com 7 frases ou mais e 1 uso por dia, nenhuma se repete em 7 dias.
// O histórico fica só no aparelho e some em "Apagar todos os meus dados".
(() => {
  const CHAVE = 'passo-frases';
  const GUARDAR = 40;
  type Uso = [string | number, string, string]; // [frase, dia, ocasião]
  /* só quando não dá para gravar (aba anônima, sem espaço) */
  let semGravar: Record<string, Uso[]> | null = null;

  const tudo = () => semGravar || Guardado.lerJson<Record<string, Uso[]>>(CHAVE, {});
  const usos = (chave: string, t = tudo()) => (Array.isArray(t[chave]) ? t[chave] : []);

  function anotar(chave: string, frase: string | number, dia: string, ocasiao = dia) {
    const t = tudo();
    t[chave] = [...usos(chave, t), [frase, dia, ocasiao] as Uso].slice(-GUARDAR);
    semGravar = Guardado.gravarJson(CHAVE, t) ? null : t;
  }

  /* o que saiu nos últimos 7 dias, contando hoje */
  const recentes = (chave: string, hoje: string) =>
    usos(chave)
      .filter(u => Math.abs(Date.parse(hoje) - Date.parse(u[1])) < 7 * 864e5)
      .map(u => u[0]);

  /* a mesma ocasião no mesmo dia repete a frase: a tela redesenhada não muda */
  function escolher(chave: string, total: number, hoje: string, ocasiao = hoje) {
    const l = usos(chave);
    const ja = l.find(u => u[1] == hoje && u[2] == ocasiao);
    if (ja && +ja[0] < total) return +ja[0];
    const ultima = Array.from({ length: total }, (_, i) => l.map(u => u[0]).lastIndexOf(i));
    const i = ultima.indexOf(Math.min(...ultima));
    anotar(chave, i, hoje, ocasiao);
    return i;
  }

  const hojeLocal = () => {
    const d = new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  };

  /* {nome} na frase vira dados.nome */
  function dizer(chave: string, dados: DadosFrase = {}, onde: OndeFrase = {}) {
    const l = window.Frases.lista[chave];
    const i = escolher(chave, l.length, onde.hoje || hojeLocal(), onde.ocasiao);
    const t = l[i].replace(/\{(\w+)\}/g, (_, k) => String(dados[k]));
    /* nome de exercício ou comida pode abrir a frase */
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  window.Rodizio = { escolher, recentes, anotar };
  window.Frases = { lista: {}, dizer };
})();
