/* ---------- Playlist do dia: só monta uma busca, sem conta nem histórico ---------- */
const MUS: Record<string, string> = {
    pop: 'pop',
    funk: 'funk',
    sertanejo: 'sertanejo',
    rock: 'rock',
    eletro: 'música eletrônica',
    rap: 'rap e trap',
    pagode: 'pagode',
    gospel: 'gospel',
    mpb: 'MPB',
    forro: 'forró',
  },
  MUSNOME: Record<string, string> = { ...MUS, eletro: 'Eletrônica', rap: 'Rap e trap', mpb: 'MPB' },
  CLIMA: Record<string, string[]> = {
    forca: ['treino pesado', 'academia', 'para malhar', 'motivação treino'],
    caminhada: ['para caminhada', 'animado para caminhar', 'para correr leve'],
    descanso: ['relaxante', 'calmo para alongar', 'acústico tranquilo'],
  };
let gostos = Guardado.lerJson<string[]>('passo-prato-musica', []).filter(k =>
  Object.hasOwn(MUS, k),
);
/* O estilo e o clima saem do número do dia, então a sugestão fica igual o dia todo e muda no seguinte */
function musicaDe(data: string, tipo: string | number, marcados: string[]) {
  const n =
      Date.UTC(
        ...((data.split('-') as unknown as number[]).map((x, i) => (i == 1 ? x - 1 : +x)) as [
          number,
          number,
          number,
        ]),
      ) / 864e5,
    L = marcados.length ? marcados : Object.keys(MUS),
    c = CLIMA[tipo];
  return `${MUS[L[n % L.length]]} ${c[n % c.length]}`;
}
function renderMus(dt: string, tipo: string) {
  const q = musicaDe(dt, tipo, gostos),
    e = encodeURIComponent(q);
  $('musT').textContent = (dt == today() ? 'Para hoje: ' : 'Para este dia: ') + q + '.';
  $('musSp').href = `https://open.spotify.com/search/${e}/playlists`;
  $('musYt').href = `https://music.youtube.com/search?q=${encodeURIComponent(q + ' playlist')}`;
  if (!$('mus').children.length)
    $('mus').innerHTML = Object.keys(MUS)
      .map(
        k =>
          `<label><input type="checkbox" value="${k}"` +
          `${gostos.includes(k) ? ' checked' : ''}><span>` +
          `${MUSNOME[k][0].toUpperCase() + MUSNOME[k].slice(1)}</span></label>`,
      )
      .join('');
}
$('mus').onchange = () => {
  gostos = [...$('mus').querySelectorAll(':checked')].map(x => x.value);
  Guardado.gravarJson('passo-prato-musica', gostos);
  renderEx();
};
function renderEx() {
  const x = diaDoTreino();
  figuraDoDia(x);
  tituloDoDia(x);
  botoesNaTela(x);
  cabeNoTempo(x);
  mudarDeDia(x);
  fraseDeHoje(x);
  humorNaTela(x);
  recuperacaoNaTela(x);
  pintarGostos();
  pausaNaTela(x.p);
  remarcarNaTela(x);
  avisosDoDia(x);
  marcarDia(x);
  renderMus(x.dt, x.d.k);
  renderResumo();
  Pausa.render();
  semanaNaTela(x);
  listaDoDia(x);
  fatosDoPlano(x);
}
