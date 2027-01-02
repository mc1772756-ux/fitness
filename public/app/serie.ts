/* ---------- Registro durante a série ---------- */
/* O que foi feito no treino em andamento: séries, cargas e esforço por exercício */
let sessao: SessaoSeries = { series: {}, rir: {}, peso: {}, prox: {} };
const iniciarSeries = () => (sessao = { series: {}, rir: {}, peso: {}, prox: {} });
const CARDIO = ['marcha', 'marchasentada', 'caminhada', 'bicicleta', 'alongar'];
const modoSimples = () => document.documentElement.hasAttribute('data-simples');
/* Iniciante e modo simples veem a carga recolhida */
const enxuto = () => modoSimples() || pf().nivel == 'ini';
const RIR = [
  ['0', 'Nenhuma'],
  ['1', '1'],
  ['2', '2'],
  ['3', '3 ou mais'],
];
const ultimaCarga = (id: string): SerieFeita | undefined => sessao!.peso[id] || cargas(id).at(-1);
const semHistorico = (id: string) => !cargas(id).some(c => c.date != today());
/* O peso do começo da série, já preenchido, e a linha que diz por quê */
function dicaDeCarga(id: string): DicaCarga | null {
  const CI = window.CargaInicial;
  if (!CI) return null;
  const feita = sessao!.peso[id];
  if (semHistorico(id)) {
    const prox = sessao!.prox[id];
    if (prox) return { kg: prox.kg, linha: `Agora: ${CI.texto(id, prox.kg)}. ${prox.txt}` };
    if (feita || cargas(id).length) return null;
    const kg = CI.inicial(id);
    if (!kg) return null;
    const como = CI.improvisado(id) ? ' Use garrafas ou mochila: 1 litro pesa 1 kg.' : '';
    return { kg, linha: `Comece com ${CI.texto(id, kg)}.${como}`, estimada: true };
  }
  if (feita) return null;
  const g = sugestaoDe(id, evo()),
    u = cargas(id).at(-1)!;
  if (!g) return null;
  const mudou = Math.round((g.kg - u.kg) * 100) / 100;
  const porque = g.acao == 'subir' && mudou > 0 ? `, subiu ${virgula(mudou)} kg.` : `. ${g.txt}`;
  return { kg: g.kg, linha: `Hoje: ${CI.texto(id, g.kg)}${porque}` };
}
/* quantas sobravam: perguntado no descanso, para a série não ficar cheia de campos */
function htmlDoEsforco() {
  const cuidado = pf().care.d.has || pf().care.d.cardio || pf().care.d.gest;
  return (
    `<fieldset id="sRir"><legend>Quantas repetições ainda dava para fazer?</legend>` +
    `<div class="chips">${RIR.map(
      ([v, t]) => `<label><input type="radio" name="rir" value="${v}"><span>${t}</span></label>`,
    ).join('')}</div>` +
    (cuidado ? '<p class="small">Deixe pelo menos 2 sobrando e não prenda o ar.</p>' : '') +
    '</fieldset>'
  );
}
/* o peso da série feita, perguntado no descanso: o número da gaveta passa despercebido */
function campoDoPeso(g: Guiado, ant: Passo, depoisDe: Element) {
  const id = ant.id!;
  if (!comPeso(id)) return depoisDe;
  const feita = ant.pendente || (ant.pos === undefined ? undefined : sessao!.peso[id]);
  const kg = feita?.kg ?? sessao!.prox[id]?.kg ?? window.CargaInicial?.inicial(id);
  const mao = window.CargaInicial?.texto(id, 0).includes('mão') ? ', em cada mão' : '';
  depoisDe.insertAdjacentHTML(
    'afterend',
    `<label id="sUsadoL">Peso que você usou (kg${mao})<input id="sUsado" inputmode="decimal" ` +
      `autocomplete="off" value="${kg ? virgula(kg) : ''}"></label>`,
  );
  const campo = $('play').querySelector<HTMLInputElement>('#sUsado')!;
  let visto = campo.value;
  campo.addEventListener('change', () => {
    const novo = +campo.value.replace(',', '.');
    if (campo.value == visto || !(novo > 0 && novo <= 500)) return;
    visto = campo.value;
    /* o próximo passo sugerido valia para o peso antigo */
    delete sessao!.prox[id];
    delete ant.pendente;
    registrarSerie(ant, novo, feita?.reps ?? g.dose(id).reps, sessao!.rir[id]);
  });
  return $('sUsadoL');
}
/* o tempo do descanso pode acabar com o peso ainda sendo digitado */
const guardarPesoDigitado = () => $('sUsado')?.dispatchEvent(new Event('change'));
/* no descanso, depois de uma série: o peso e o esforço dela. No alongamento, nada */
function painelEsforco(g: Guiado, depoisDe: Element | null) {
  const s = g.steps[g.i],
    ant = g.steps[g.i - 1];
  if (!s.rest || !ant?.s || ant.par || CARDIO.includes(ant.id!) || !depoisDe) return;
  /* antes da série 1 de outro exercício, a pergunta parece ser sobre o que ainda não começou */
  if (g.steps[g.i + 1]?.s == 1) return;
  campoDoPeso(g, ant, depoisDe).insertAdjacentHTML('afterend', htmlDoEsforco());
  const caixa = $('play').querySelector('#sRir')!;
  const antes = sessao!.rir[ant.id!];
  if (antes !== undefined)
    caixa.querySelector<HTMLInputElement>(`input[value="${antes}"]`)!.checked = true;
  caixa.addEventListener('change', e => {
    const rir = +(e.target as HTMLInputElement).value;
    sessao!.rir[ant.id!] = rir;
    const peso = ant.pendente || (ant.pos === undefined ? null : sessao!.peso[ant.id!]);
    if (peso) registrarSerie(ant, peso.kg, peso.reps, rir);
    delete ant.pendente;
  });
}
function painelSerie(s: Passo, q: Dose, depoisDe: Element | null, ultimo = false) {
  if (!s.s || !depoisDe || CARDIO.includes(s.id!)) return;
  const id = s.id!,
    u = comPeso(id) ? ultimaCarga(id) : null,
    dica = comPeso(id) ? dicaDeCarga(id) : null,
    kg = dica?.kg ?? u?.kg;
  const reps = u && u.kg == kg ? u.reps : q.reps;
  const campos = comPeso(id)
    ? `<div class="two"><label>Peso (kg)<input id="sKg" inputmode="decimal" autocomplete="off" ` +
      `value="${kg ? virgula(kg) : ''}"${dica?.estimada ? ' data-estimada' : ''}></label>` +
      `<label>Repetições<input id="sRp" inputmode="numeric" autocomplete="off" ` +
      `value="${u ? reps : q.reps}"></label></div>`
    : '';
  const hoje = dica ? `<p class="carga-hoje"><b>${dica.linha}</b></p>` : '';
  const passada = u
    ? `<p class="small">Última vez: ${virgula(u.kg)} kg, ${u.reps} repetições.</p>`
    : '';
  /* sem descanso depois, a pergunta fica na própria série.
     Todos respondem: acerta a carga e, sem peso, a dificuldade */
  const esforco = ultimo ? htmlDoEsforco() : '';
  if (!campos && !esforco) return;
  const caixa = document.createElement('div');
  caixa.id = 'serieBox';
  caixa.style.cssText = 'display:grid;gap:8px';
  caixa.innerHTML =
    hoje +
    passada +
    (enxuto() && campos
      ? `<details id="sAbre"><summary>Mudar peso ou repetições</summary>${campos}</details>` +
        esforco
      : campos + esforco);
  /* antes das instruções, para ficar à vista acima do botão */
  depoisDe.before(caixa);
  window.Anilhas?.caixa(s.id!, caixa);
}
/* Guarda o que está na tela quando a série é concluída */
function anotarSerie(s: Passo) {
  if (!s.s) return;
  /* quem usa Voltar e conclui de novo não conta a mesma série duas vezes */
  if (!s.feita) sessao!.series[s.id!] = (sessao!.series[s.id!] || 0) + 1;
  s.feita = true;
  const marcado = document.querySelector('#serieBox input[name=rir]:checked');
  const rir = marcado ? +marcado.value : undefined;
  if (rir !== undefined) sessao!.rir[s.id!] = rir;
  const abre = $('sAbre'),
    campo = $('sKg') as HTMLInputElement | null;
  if (!campo) return;
  /* peso só estimado não vira histórico sem a pessoa responder ou mexer */
  const intocado = campo.value == campo.defaultValue;
  const kg = +$('sKg').value.replace(',', '.');
  const reps = +$('sRp').value;
  /* sem resposta ainda: peso só estimado, ou recolhido sem ninguém abrir.
     O mesmo peso já confirmado numa série anterior vale */
  const confirmado = sessao!.peso[s.id!]?.kg == kg;
  const semResposta =
    rir === undefined &&
    !confirmado &&
    ((campo.hasAttribute('data-estimada') && intocado) || (!!abre && !abre.open));
  if (!(kg > 0 && kg <= 500 && Number.isInteger(reps) && reps > 0 && reps <= 100)) return;
  /* fica à espera da resposta no descanso */
  if (semResposta) s.pendente = { kg, reps };
  else registrarSerie(s, kg, reps, rir);
}
function registrarSerie(s: Passo, kg: number, reps: number, rir: number | undefined) {
  s.pos = gravarCarga(s.id!, kg, reps, rir, s.pos);
  if (rir !== undefined && semHistorico(s.id!) && window.CargaInicial) {
    const alvo = doseDe(s.id!, evo()).reps;
    sessao!.prox[s.id!] = window.CargaInicial.ajustar(s.id!, kg, reps, rir, alvo);
  }
}
/* Um registro por dia: fica a série mais pesada, com o esforço da última */
function gravarCarga(id: string, kg: number, reps: number, rir: number | undefined, pos?: number) {
  sessao!.peso[id] = { kg, reps };
  if (!ready()) return pos;
  const chave = 'carga-' + id + '-' + today();
  const hoje = docs[chave];
  const anterior = cargas(id)
    .filter(c => c.date != today())
    .at(-1);
  const series = [...(hoje?.series || [])];
  const i = Math.min(pos ?? series.length, series.length);
  series[i] = { kg, reps, ...(rir === undefined ? {} : { rir }) };
  const topo = [...series].sort((a, b) => b.kg - a.kg || b.reps - a.reps)[0];
  const at = Date.now();
  if (anterior && kg > anterior.kg && !hoje) {
    save('perfil', { ...(prof || {}), zera: { ...base().zera, [id]: at - 1 } });
  }
  const doc: Registro = {
    type: 'carga',
    id,
    date: today(),
    at,
    kg: topo.kg,
    reps: topo.reps,
    series,
  };
  if (rir !== undefined) doc.rir = rir;
  save(chave, doc);
  return i;
}
