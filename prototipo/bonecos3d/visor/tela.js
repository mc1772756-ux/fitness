/* Botões, arrastar para girar e o relógio da animação. */
const PELES = ['#f1c7a8', '#d99e74', '#b47850', '#8d5536', '#5a3425'];
const OPCOES = {
  estilo: [[0, 'A · Atleta'], [1, 'B · Anatomia'], [2, 'C · Neon']],
  sexo: [['m', 'Homem'], ['f', 'Mulher']],
  exercicio: Object.entries(EXERCICIOS).map(([k, e]) => [k, e.nome]),
  vista: [[0, 'Frente'], [90, 'Lado'], [35, 'Três quartos'], [180, 'Costas']],
  pele: PELES.map((p) => [p, '']),
};
const NOTAS = [
  'Pele com os músculos marcados. O músculo trabalhado fica em vermelho.',
  'Estilo atlas de anatomia: fibras e tendões à mostra. Ignora o tom de pele.',
  'Corpo escuro com o músculo trabalhado aceso. Ignora o tom de pele.',
];
const estado = { estilo: 0, sexo: 'm', exercicio: 'parado', vista: 35, giro: 35,
  pele: PELES[1], cabelo: [.09, .065, .05], parar: null };
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const palco = document.getElementById('palco');
const visor = new Visor(palco);

function marcar() {
  for (const b of document.querySelectorAll('.fila button'))
    b.setAttribute('aria-pressed', String(estado[b.parentNode.dataset.chave]) === b.value);
  document.getElementById('nota').textContent =
    `${NOTAS[estado.estilo]} Arraste o boneco para girar.`;
}

for (const fila of document.querySelectorAll('.fila')) {
  const chave = fila.dataset.chave;
  for (const [valor, rotulo] of OPCOES[chave]) {
    const b = document.createElement('button');
    b.value = valor;
    b.textContent = rotulo;
    if (chave === 'pele') {
      b.className = 'cor';
      b.style.background = valor;
      b.setAttribute('aria-label', `Tom ${PELES.indexOf(valor) + 1}`);
    }
    b.onclick = () => {
      estado[chave] = valor;
      if (chave === 'vista') estado.giro = valor;
      marcar();
    };
    fila.append(b);
  }
}
let arrasto = null;
palco.onpointerdown = (e) => {
  arrasto = [e.clientX, estado.giro];
  palco.setPointerCapture(e.pointerId);
};
palco.onpointermove = (e) => {
  if (arrasto) estado.giro = arrasto[1] + (e.clientX - arrasto[0]) * .7;
};
palco.onpointerup = palco.onpointercancel = () => { arrasto = null; };

function quadro(t) {
  visor.desenhar({ ...estado, t: estado.parar ?? t, pele: rgb(estado.pele) });
}
(async () => {
  for (const s of ['m', 'f']) await visor.carregar(s, DADOS[s]);
  marcar();
  window.pronto = true;
  const volta = (t) => {
    if (!window.semRelogio) quadro(t);
    requestAnimationFrame(volta);
  };
  requestAnimationFrame(volta);
})().catch((e) => { document.getElementById('nota').textContent = `Erro: ${e.message}`; });
