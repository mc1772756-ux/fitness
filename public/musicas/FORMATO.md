# Como cadastrar a música de um exercício

Cada exercício tem duas ou três músicas (chame `Banda.cadastrar` uma vez para cada, com nomes diferentes), originais (não copie riffs nem melodias existentes), só instrumental.
As segundas músicas de eletrônica e pop (com `arranjo: 2`) ficam em `mais.ts`.
Edite apenas o seu arquivo em `public/musicas/`. Ouça com `node tools/ouvir.cjs <id> saida.mp3 [calmo]`
e valide com `node tests/navegador/acervo.cjs`.

```js
Banda.cadastrar('agachamento', {
  nome: 'Chão Firme',                 // nome da música (aparece na tela)
  frase: 'Força se constrói de baixo.', // frase curta na tela, até 60 caracteres
  tom: 40,                            // nota MIDI da tônica, 38 a 45
  a: [ [[0,0,.4],[.5,0,.2,1],[1,3,.4],[1.5,5,.9],[2.5,0,.2,1],[3,7,.4],[3.5,6,.45]] ],  // riff A
  b: [ [[0,0,1.4],[1.5,3,.45],[2,5,1.4],[3.5,3,.45]] ],                                   // riff B
  refrao: [0, -4, 3, -2],             // acorde de cada compasso do refrão, em semitons sobre o tom
  solo: [ [[0,7,1.5],[1.5,10,.5],[2,12,2]], [[0,10,1],[1,7,1],[2,5,2]] ],                 // melodia do refrão
  bateria: { a: { bu:[0,2,2.5], cx:[1,3], chimbal:42 }, refrao: { bu:[0,1.5,2], cx:[1,3], chimbal:51 } },
  timbre: 'limpa',                    // opcional: guitarra limpa (surf, baladas)
  calma: [0, -4, -7, -2],             // opcional: acordes do descanso
});
```

- Um compasso tem 4 tempos (0 a 3,99). `a`, `b` e `solo` são listas de compassos (1 a 4); se menos de 4, repetem.
- Nota de riff: `[tempo, semitons sobre o tom (-5 a 12), duração em tempos, 1 se abafada]`.
- Nota de solo: `[tempo, semitons (0 a 17, pentatônica menor: 0 3 5 7 10 12 15 17), duração]`, soa 2 oitavas acima.
- `chimbal`: 42 fechado, 46 aberto, 51 prato de condução. `bu` bumbo, `cx` caixa.
- A banda monta sozinha a forma de 16 compassos (A, refrão, B, refrão), as viradas, o prato e o descanso.

## Velocidade (o app define, não a música)
- Exercícios de repetição e de sustentação: 160 bpm. Um compasso = 1,5 s = meia repetição (descer ou subir).
- `marcha`: 125 bpm (um tempo = um passo, 480 ms). `caminhada`: 158 bpm (um tempo = um passo, 380 ms).
- `alongar` e descanso: tocam na parte calma, na metade da velocidade.

## Playlists (uma por série de exercícios; nomes aprovados)
Ignição (aquecimento), Raiz (força A), Contra a Maré (força B), Última Série (treino curto),
Fôlego (caminhada), Calmaria (alongamento e descanso). A música pertence ao exercício; a playlist é o conjunto do dia.

## Rock anos 80
Estilo próprio (`genero: 'anos80'`): músicas em `anos80.ts`, estilos em `banda/anos80-*.ts`,
efeitos em `banda/estudio.ts`. Usa os instrumentos do rock, sem arquivo novo.
