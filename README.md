# Passo e Prato

App de exercício e dieta em português, sem login. Os registros ficam no aparelho de cada pessoa.

- `public/`: o app (um único `index.html`), ícones e arquivos de instalação.
- `src/worker.ts`: analisa a foto do prato com a Workers AI.

## Dados de saúde

- Doenças, remédios e medidas ficam só no aparelho e não vão para a IA.
- As regras de treino e alimentação estão em `care()`, no `index.html`, com as fontes em `SRC`. O app nunca sugere mudar remédio.

## Treinador pela câmera

Em `public/camera/`. `contagem.js` conta repetições e gera os avisos de postura; `treinador.js` liga a câmera e usa o MediaPipe Pose (na pasta `vendor-*`, sem custo). A imagem não sai do aparelho e nada é gravado. Só funciona no site (https), não no claude.ai.

## Evolução e cores

- `evoluir()` lê os treinos registrados e a resposta de cada um (fácil, na medida, difícil, dor) e define repetições e séries.
- `momento()` e `pintar()` escolhem a cor pela hora: vibrante perto do treino, fria perto do sono.

## Bonecos 3D

`draw()` monta cada boneco em SVG a partir das poses em `EX`, sem biblioteca. `ABRE` define quanto braços e pernas se afastam para o lado.

## Exercícios extras

Em `public/app/novos/`. Cada um registra em `INFO` o nível, os músculos, o aparelho (`eq`) e as limitações (`evitar`). `FAMILIAS` diz por qual exercício do plano cada um pode ser trocado.

## Treinador por voz

`public/voz.js` fala o exercício, conta o ritmo e aceita comandos no treino guiado. Começa desligado. Os comandos usam o reconhecimento de fala do navegador, que pode enviar o áudio ao Google ou à Apple.

## Aba Sono

Uma pergunta por dia (como dormiu e, se quiser, quantas horas). Noite ruim (resposta "mal" ou menos de 6 horas) deixa o treino do dia mais leve: uma série a menos e caminhada mais curta, e a pessoa pode pedir o treino normal. Os registros ficam com os outros dados, em `docs['sono-AAAA-MM-DD']`. Código em `public/sono.js`.

A aba também guarda os horários de cada noite e o que houve na véspera, mostra regularidade, padrão das noites ruins e sono x treino, e tem plano de 2 semanas, cochilo de 20 minutos e sons de fundo (`sono-analise.js` e `sono-sons.js`). O horário de acordar fica no perfil (`hacorda`).

## Modo jogo

Opcional, ligado no Perfil. `public/jogo.js` calcula nível, missões e capítulos só a partir dos treinos registrados. `public/historia.js` é a campanha (8 capítulos com desafios) e toca a banda do app quando ela existe.

## Testes

`npm test` confere a evolução, as cores, os bonecos 3D e a análise de fotos, sem internet.

Os testes de tela ficam em `tests/navegador/` e precisam do Playwright instalado (`npm install -g playwright`). Rode um por vez, por exemplo `NODE_PATH=$(npm root -g) node tests/navegador/treino.cjs`.

`tests/navegador/instalar.cjs` confere a barra "Instale o app no celular" em Android, iPhone e iPad.

## Backup e fotos de progresso

- `public/backup.js`: salva perfil, registros e preferências (`localStorage` com prefixo `passo-prato-`) num arquivo JSON e restaura sem apagar nada. Fotos entram só se a pessoa marcar. Ao mudar o formato, aumente `VERSAO`.
- `public/fotos.js`: fotos de progresso no IndexedDB do aparelho.

## Fotos doadas

Quem marcar a permissão envia a foto e a lista corrigida para o KV `FOTOS`, sem nome, IP ou dados de saúde. Cada foto expira em 1 ano, e a pessoa pode apagá-la no perfil. Servem para treinar uma IA própria no futuro.

## Publicar na Cloudflare (plano gratuito)

1. Entre em https://dash.cloudflare.com e abra **Workers & Pages**.
2. Escolha **Create application**, depois **GitHub**, e selecione este repositório.
3. Use o nome `passo-e-prato` e toque em **Save and Deploy**.

No plano gratuito, ao acabar a cota diária de IA, a análise de fotos para até o dia seguinte e nada é cobrado.

## Letras grandes e modo simples

Opções em Perfil > Ver melhor, guardadas no aparelho. O modo simples só esconde extras, nunca avisos de saúde.

## Design novo

Anéis, treino em tela cheia, capas, mapa do corpo, comemorações, temas, boneco, enfeites e deslize ficam em `public/design/`.

## Créditos do som
Guitarra e baixo: tonejs-instruments (CC BY 3.0). Bateria: The Black Pearl 1.0, de Glen MacArthur (GPL). Gerado por tools/banda.py.

## Aviso falado
`public/aviso.js` diz o próximo exercício no começo do descanso.
A voz do app é a OmniVoice, em `public/vozes/`. `public/avisos.mp3` (voz Kokoro pm_alex,
Apache 2.0) é só a reserva do aviso de descanso, gerada por `tools/gerar-avisos.py`.
Dá para desligar na tela do treino, e ele fica quieto com o treinador por voz ligado.
Ao criar ou renomear um exercício, regravar com `tools/gerar-avisos.py`.
Ao republicar no claude.ai, incluir `aviso.js` e `avisos.mp3`.
