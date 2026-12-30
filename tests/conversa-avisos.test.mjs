// Ideias A a F: continuar o assunto, imprevistos, avisar antes, perguntar, lembrar e carta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { carregar } from './simulador/app.mjs';

const HOJE = '2026-01-05'; // segunda
const abrir = (perfil = {}, docs = {}) => {
  const app = carregar(fileURLToPath(new URL('../gerado/index.html', import.meta.url)));
  const base = { ...app.DEF, sexo: 'f', idade: '35', peso: '70', altura: '170', ok: 'sim' };
  const p = { ...base, nivel: 'int', dias: [1, 3, 5], hora: '07:00', ...perfil };
  app.estado(p, docs);
  return app;
};
const soma = (d, n) => new Date(Date.parse(d + 'T12:00Z') + n * 864e5).toISOString().slice(0, 10);
const treino = (d, o = {}) => ({
  ['treino-' + d]: { type: 'treino', kind: 'forca', date: d, ids: ['remada'], fb: 'bom', ...o },
});
const pulo = (d, m) => ({
  ['pulo-' + d]: { type: 'pulo', date: d, id: 'remada', ...(m ? { m } : {}) },
});
const limpo = (app, t) => app.M.Perguntas.limpo(t);
const conversa = (app, t) => app.M.Respostas.conversa(app.M.Perguntas.entender(t), t);

test('datas: dias da semana, "dia N" na virada do mês e do ano', () => {
  const { Datas } = abrir().M;
  const de = (t, hoje = HOJE) => Datas.achar(t, hoje)?.de;
  assert.equal(de('hoje'), HOJE);
  assert.equal(de('amanha'), '2026-01-06');
  assert.equal(de('depois de amanha'), '2026-01-07');
  assert.equal(de('segunda'), HOJE);
  assert.equal(de('sabado'), '2026-01-10');
  assert.equal(de('domingo', '2026-12-31'), '2027-01-03');
  assert.equal(de('dia 3', '2026-01-30'), '2026-02-03');
  assert.equal(de('dia 2', '2026-12-30'), '2027-01-02');
  assert.equal(de('dia 31', '2026-02-01'), '2026-03-31');
  assert.equal(de('dia 12 de marco'), '2026-03-12');
  assert.deepEqual(
    { ...Datas.achar('fim de semana', HOJE) },
    { de: '2026-01-10', ate: '2026-01-11' },
  );
  assert.deepEqual({ ...Datas.achar('viajo 4 dias', HOJE) }, { de: HOJE, ate: '2026-01-08' });
  assert.equal(Datas.achar('ate domingo', HOJE).ate, '2026-01-11');
  assert.equal(Datas.achar('oi', HOJE), null);
});

const TIPOS = {
  festa: ['sabado tem churrasco', 'sexta tenho aniversario', 'vou num rodizio dia 10'],
  semtempo: ['nao vou poder quarta', 'quarta tenho reuniao', 'sexta tenho prova'],
  viagem: ['sabado vou viajar', 'tenho viagem sexta', 'vou pra praia dia 9'],
  doente: ['estou com gripe', 'to resfriado', 'peguei uma virose'],
  chuva: ['hoje esta chovendo', 'vai ter temporal amanha', 'hoje tem chuva'],
  semacademia: ['sexta a academia fecha', 'amanha estou sem academia'],
};
test('imprevisto: cada tipo, e frase fora do assunto não casa', () => {
  const { Imprevistos } = abrir().M;
  for (const [tipo, l] of Object.entries(TIPOS))
    for (const t of l) assert.equal(Imprevistos.achar(t, HOJE)?.tipo, tipo, t);
  for (const t of ['festa no ceu', 'viajei na maionese', 'chuveiro', 'agua da chuva'])
    assert.equal(Imprevistos.achar(t, HOJE), null, t);
});

test('imprevisto: o destino nunca forma 3 dias de força nem cai no passado', () => {
  const { Imprevistos, Datas } = abrir().M;
  for (let s = 0; s < 200; s++) {
    let semente = s + 1;
    const sorte = () => (semente = (semente * 48271) % 2147483647) % 100;
    const forca = new Set();
    for (let i = -7; i < 14; i++) if (sorte() < 45) forca.add(Datas.soma(HOJE, i));
    const de = Datas.soma(HOJE, sorte() % 6);
    forca.add(de);
    const l = Imprevistos.destinos({
      de,
      hoje: HOJE,
      fora: () => false,
      forca: d => forca.has(d),
      livre: () => true,
    });
    for (const para of l) {
      assert.ok(para >= HOJE && para != de && !forca.has(para), para);
      const f = d => (d == para ? true : d == de ? false : forca.has(d));
      for (let i = -2; i <= 0; i++)
        assert.ok(![0, 1, 2].every(j => f(Datas.soma(para, i + j))), `${s} ${de} ${para}`);
    }
  }
});

test('imprevisto na lupa: propõe trocar o dia e não mexe na comida', () => {
  const app = abrir();
  const [r] = conversa(app, 'sexta tem churrasco');
  assert.match(r.t, /churrasco/);
  assert.match(r.linhas.join(' '), /passa para/);
  assert.doesNotMatch(r.linhas.join(' '), /leve|compens/i);
});

test('continuar o assunto: e amanhã, por quê e sem assunto', () => {
  const app = abrir();
  assert.match(conversa(app, 'e amanhã?')[0].t, /Sobre o quê/);
  conversa(app, 'qual é o próximo treino');
  assert.match(conversa(app, 'e amanhã?')[0].t, /amanhã|sem treino/i);
  assert.equal(conversa(app, 'por quê?')[0].t, 'Por quê?');
  app.M.Assunto.fechar();
  assert.match(conversa(app, 'troca')[0].t, /Sobre o quê/);
  assert.equal(app.M.Assunto.continuar(limpo(app, 'e no jantar?'), HOJE).refeicao, 3);
  assert.equal(app.M.Assunto.continuar(limpo(app, 'e de peito?'), HOJE).texto, 'peito');
  assert.equal(conversa(app, 'quero morrer').length, 0);
});

test('perguntar de volta: 3 pulos em 6 treinos, só com treino salvo', () => {
  const { VoltaPergunta } = abrir().M;
  const docs = {};
  for (const n of [2, 4, 6]) Object.assign(docs, treino(soma(HOJE, -n)), pulo(soma(HOJE, -n)));
  assert.equal(VoltaPergunta.pulados(docs, HOJE).n, 3);
  assert.equal(VoltaPergunta.pulados(docs, HOJE).motivo, '');
  delete docs['treino-' + soma(HOJE, -2)];
  assert.equal(VoltaPergunta.pulados(docs, HOJE), null);
});

test('treinos que ficaram: 3 em 14 dias, sem doença', () => {
  const { VoltaPergunta } = abrir().M;
  const docs = treino(soma(HOJE, -30));
  assert.ok(VoltaPergunta.faltas(docs, HOJE, [1, 3, 5]) >= 3);
  docs.evento = { type: 'evento', tipo: 'doente', date: soma(HOJE, -3), ate: soma(HOJE, -3) };
  assert.equal(VoltaPergunta.faltas(docs, HOJE, [1, 3, 5]), 0);
  assert.equal(VoltaPergunta.faltas({}, HOJE, [1, 3, 5]), 0);
});

test('perguntas: 1 por dia, 3 por semana, some se ignorada', () => {
  const com = memoria => abrir({}, { memoria }).M.Avisos ?? null;
  const pode = (m, id = 'a') => abrir({}, { memoria: m }).M.Avisos.pode(id, HOJE);
  assert.ok(com({}));
  assert.equal(pode({ pdias: [HOJE + '|b'] }), false);
  assert.equal(pode({ pdias: [HOJE + '|a'] }), true);
  assert.equal(pode({ pdias: [1, 2, 3].map(n => soma(HOJE, -n) + '|b') }), false);
  assert.equal(pode({ perg: { a: soma(HOJE, -1) } }), true);
  assert.equal(pode({ perg: { a: soma(HOJE, -2) } }), false);
  assert.equal(pode({ perg: { a: soma(HOJE, -16) } }), true);
  assert.equal(pode({ nunca: ['a'] }), false);
});

test('lembrar: o que guarda e o que não guarda', () => {
  const app = abrir();
  const achar = t => app.M.Contos.achar(limpo(app, t), t, HOJE);
  assert.equal(achar('meu joelho incomoda na escada').parte, 'joelho');
  assert.equal(achar('meu casamento é dia 12 de março').quando, '2026-03-12');
  assert.equal(achar('quero subir a escada sem cansar').a, 'meta');
  for (const t of [
    'minha diabetes piorou',
    'estou grávida',
    'quero vencer a depressão',
    'quero correr com o Pedro',
  ])
    assert.equal(achar(t).a, 'privado', t);
  assert.equal(achar('arroz e feijão'), null);
  assert.equal(app.M.Contos.lista().length, 0);
});

test('carta: 3 dias com registro, só descreve e respeita quem não quer números', () => {
  const app = abrir();
  const seg = soma(HOJE, -7);
  assert.equal(app.M.Carta.janela(HOJE, 12), seg);
  assert.equal(app.M.Carta.janela(soma(HOJE, -1), 16), '');
  assert.equal(app.M.Carta.janela(soma(HOJE, -1), 17), seg);
  const docs = {};
  for (const n of [0, 2, 4])
    Object.assign(docs, treino(soma(seg, n)), {
      ['sono-' + soma(seg, n)]: { type: 'sono', date: soma(seg, n), h: 7 + n / 4 },
      ['r' + n]: { type: 'meal', date: soma(seg, n), name: 'Almoço', items: [{ p: 90, kcal: 1 }] },
    });
  const pedido = meta => ({ docs, meta, nome: () => 'remada' });
  const l = app.M.Carta.montar(pedido(80), seg);
  assert.ok(l.length >= 2 && l.length <= 4);
  assert.match(l.join(' '), /3 vezes.*8 horas.*proteína/s);
  assert.doesNotMatch(app.M.Carta.montar(pedido(0), seg).join(' '), /proteína|kcal|peso/i);
  assert.doesNotMatch(l.join(' '), /melhor |pior|porque|falhou/i);
  assert.equal(app.M.Carta.montar({ docs: {}, meta: 0, nome: () => '' }, seg), null);
});

test('doente: negação e doença de outra pessoa não viram descanso', () => {
  const { Imprevistos } = abrir().M;
  for (const t of ['nao estou doente', 'vou cuidar da minha filha que esta doente'])
    assert.equal(Imprevistos.achar(t, HOJE), null, t);
});

test('sem liberação médica: só anota, sem convite a treinar', () => {
  const app = abrir({ doe: ['cardio'], lib: '' });
  for (const t of ['sabado vou viajar', 'estou cansado']) {
    const texto = JSON.stringify(conversa(app, t));
    assert.doesNotMatch(texto, /10 minutos|1 série/, t);
  }
});

test('lembrar: peso não vira meta', () => {
  const app = abrir();
  const t = 'quero perder peso';
  assert.equal(app.M.Contos.achar(limpo(app, t), t, HOJE).a, 'privado');
});
