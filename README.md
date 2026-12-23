# Passo e Prato

App de exercício e dieta em português, sem login. Os registros ficam no aparelho de cada pessoa.

- `public/`: o app (um único `index.html`), ícones e arquivos de instalação.
- `src/worker.js`: analisa a foto do prato com a Workers AI.

## Dados de saúde

- Doenças, remédios e medidas ficam só no aparelho e não vão para a IA.
- As regras de treino e alimentação estão em `care()`, no `index.html`, com as fontes em `SRC`. O app nunca sugere mudar remédio.

## Treinador pela câmera

Em `public/camera/`. `contagem.js` conta repetições e gera os avisos de postura; `treinador.js` liga a câmera e usa o MediaPipe Pose (na pasta `vendor-*`, sem custo). A imagem não sai do aparelho e nada é gravado. Só funciona no site (https), não no claude.ai.

## Evolução e cores

- `evoluir()` lê os treinos registrados e a resposta de cada um (fácil, na medida, difícil, dor) e define repetições e séries.
- `momento()` e `pintar()` escolhem a cor pela hora: vibrante perto do treino, fria perto do sono.

## Testes

`npm test` confere a evolução, as cores e a análise de fotos, sem internet.

Os testes de tela ficam em `tests/navegador/` e precisam do Playwright instalado (`npm install -g playwright`). Rode um por vez, por exemplo `NODE_PATH=$(npm root -g) node tests/navegador/treino.cjs`.

## Fotos doadas

Quem marcar a permissão envia a foto e a lista corrigida para o KV `FOTOS`, sem nome, IP ou dados de saúde. Cada foto expira em 1 ano, e a pessoa pode apagá-la no perfil. Servem para treinar uma IA própria no futuro.

## Publicar na Cloudflare (plano gratuito)

1. Entre em https://dash.cloudflare.com e abra **Workers & Pages**.
2. Escolha **Create application**, depois **GitHub**, e selecione este repositório.
3. Use o nome `passo-e-prato` e toque em **Save and Deploy**.

No plano gratuito, ao acabar a cota diária de IA, a análise de fotos para até o dia seguinte e nada é cobrado.
