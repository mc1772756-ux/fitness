# Medição da foto do prato

Compara o pedido antigo à IA com o novo, nas mesmas fotos e com o modelo do app no ar.

- `fotos-comuns.json`: 36 fotos do Wikimedia Commons, conferidas. Autor e licença em cada uma.
- `pratos-pesados.json`: 14 pratos do Nutrition5k (Google, CC BY 4.0), pesados em balança.
- `pedido-antigo.mjs`: o pedido usado até 26/12/2026. O novo está em `src/instrucoes.ts`.

## O que prova e o que não prova

- As fotos comuns mostram se a IA **reconhece o alimento**. Não têm peso.
- Os pratos pesados mostram o erro em **gramas, calorias e proteínas**. São de um refeitório nos
  Estados Unidos, vistos de cima: sem feijão com arroz, concha ou escumadeira.
- As calorias de referência deles vêm de outra tabela, não da TACO.
- São poucas fotos e uma leitura de cada: diferença pequena pode ser acaso.
- O aprendizado com as correções não entra: só o uso real mostra.

## Rodar

1. Na Cloudflare, criar uma chave só com a permissão **Workers AI** (modelo "Workers AI").
2. No GitHub, em Settings > Secrets and variables > Actions, guardar `CLOUDFLARE_ACCOUNT_ID` e
   `CLOUDFLARE_API_TOKEN`. Nunca colar a chave em conversa, arquivo ou commit.
3. Enviar um commit com `[medir]` na mensagem. O resumo aparece na aba Actions.

Gasta 100 chamadas, perto de 15% da cota grátis do dia. A cota é a mesma do app.
