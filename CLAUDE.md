# Passo e Prato

App de exercício e dieta em português. Sem login, sem custo, dados só no aparelho.
Site instalável (Android e iPhone), publicado na Cloudflare.

## Repositório público

Tudo o que é enviado fica visível para qualquer pessoa, inclusive o histórico.
**Nunca enviar dados pessoais, chaves, senhas ou tokens** (nem em teste, imagem ou commit).

## Regras

- **Não publicar na `main` sem o dono mandar** (push na main publica sozinho).
  Cada ordem vale só para o que foi pedido. Antes: revisão com Haiku em outra conversa.
- Tudo grátis. Nada de opção paga.
- Voz: só OmniVoice (grátis). Nada no ElevenLabs.
- Designs retráteis e compactos; arte simples, poucos elementos. Mostrar telas antes de publicar.
- Explicar em português, curto e direto.
- Linhas curtas (até 100; o teste aceita 120), uma instrução por linha, um assunto por arquivo.
- Função nova: testes 3 vezes seguidas sem erro.
- Saúde: nunca sugerir dose ou mudança de remédio. Doenças, remédios e medidas não saem do
  aparelho nem vão para a IA. Regra nova precisa de fonte científica (mostrada só no Perfil).
- Modelos: `/model opus plan` para planejar; Haiku para testes e correções.

## Como o código funciona

- Sem framework: scripts clássicos com escopo global.
  **A ordem das tags `<script>` em `public/index.html` importa.**
- Telas e HTML: `public/index.html`. Estilo: `public/estilo.css`,
  `public/estilo/*.css` e `public/design/*.css`.
- Dados: só por `nucleo/guardado.ts` (`Guardado.ler`, `gravar`, `lerJson`…), nunca
  `localStorage` direto. Erro que o app contorna: `Erros.anotar('arquivo.função', e)`, sem
  `catch {}` vazio (fica em `passo-erros`, só no aparelho).
- Principal: `passo-prato-v1` (`app/dados.ts`); preferências `passo-prato-*`.
  Fotos de progresso em IndexedDB (`aparelho/fotos.ts`).
- Servidor: `src/worker.ts` (foto do prato com Workers AI, versão no ar, fotos doadas) e
  `src/instrucoes.ts` (o pedido feito à IA). Mudou o pedido: medir antes (`medicao/README.md`).

## Onde fica cada assunto (dentro de `public/`)

| Assunto | Arquivos |
| --- | --- |
| Início e navegação | `inicio/` (painel e destaque), `app/inicio.ts`, `app/acordar.ts` (horário de acordar), `design/telas.ts`, `design/abas.ts`, `design/uso*.ts` (botões que sobem ou recolhem), `chegada/` |
| Entrada com seis perfis | `entrada/`; bonecos: `boneco3d/dados/perfil-*.json` (`tools/corpos_perfis.py`) |
| Perfil no dia a dia (meta, ordem do Início, frases, treino) | `perfis/`, `frases/perfil.ts` |
| Plano da semana | `app/plano/`, `app/editar.ts`, `plano/` (inteligente, viagem, rotina, duração) |
| Aba Exercício | `app/playlist.ts` (`renderEx`), `app/exercicio/` (dia, botões, semana, lista) |
| Compartilhar treino (QR e link) | `compartilhar/` |
| Gosto, cansaço e pausa | `app/gosto.ts`, `app/humor.ts`, `app/pausa-ativa.ts` |
| Treino guiado | `app/treino.ts` (`play`), `app/guiado/`, `app/serie*.ts`, `app/carga.ts`, `app/anilhas.ts`, `app/caminhada.ts` |
| Resposta ao treino | `app/resposta.ts`, `app/ajuste.ts`, `app/motivo.ts`, `app/pausa.ts` |
| Exercícios | `app/figuras/`, `app/novos/`, `app/mais/` |
| Bonecos | 2D em `app/boneco/`; 3D em `boneco3d/` |
| Câmera que conta | `camera/` |
| Medir pela foto (medidas, faltas, fita) | `corpo-foto/` (rede própria, roda no aparelho) |
| Objetivos de 12 semanas | `objetivos/`, `plano/foco.ts` |
| Dieta | `app/dieta/`, `cardapio/` (receitas em `receitas*.ts`, regiões, despensa, proteína, compra da semana…), `tabela/` |
| Passo da semana (progressão da dieta) | `cardapio/passo.ts` (regras), `cardapio/passo-tela.ts` |
| Semana temática | `cardapio/tematicas*.ts` |
| Bebidas | `cardapio/bebida*.ts`, `cardapio/desconto.ts`, `cardapio/agua.ts` |
| Foto do prato | `app/foto.ts`, `app/foto-tela.ts`, `foto/` (valores da TACO e costume da pessoa) |
| Outros registros de comida | `fala/`, `fora/` (e "Comi fora" em `fora/comi.ts`), `codigo/`, `cardapio/repetir.ts`, `cardapio/prato.ts` |
| Meu prato e correção da foto | `meuprato/`, `foto/nomes.ts`, `foto/trocar.ts`, `cardapio/alergia.ts` |
| Desenhos de preparo e modo cozinha | `pratos/` |
| Saúde e remédios | `app/saude.ts`, `remedios/`, `app/energia.ts`, `plano/energia.ts`, `plano/corpo.ts` |
| Ajustes (engrenagem) | `app/preferencias.ts`, `design/engrenagem.ts`, `design/em-dia.ts` |
| Perfil e relatório | `app/perfil/`, `relatorio/`, `evolucao/` |
| Dados no aparelho | `aparelho/` (backup, fotos, lembretes, versão) |
| "Exagerei hoje" e retrospectiva | `retro/` |
| Frases e rodízio sem repetição | `frases/` (um arquivo por assunto; 7 ou mais por situação) |
| Sono | `sono/` |
| Meu dia, replanejar e o que funciona com a pessoa | `cerebro/` (lê quem decide; não refaz conta) |
| IA opcional da lupa (só sugere; roda no aparelho) | `entende/` (modelo BERTimbau de 6 camadas, licença MIT) |
| Frases livres na lupa | `frase-livre/` (lista em `tests/frases-livres.json`) |
| "E se...?" na lupa e futuro em 3 meses | `futuro/` |
| Meta por refeição e troca de prato | `cardapio/metas.ts`, `cardapio/trocar-prato.ts` |
| Meus padrões (Início) | `padroes/` |
| Recado do dia, perguntas na lupa e o que o app aprendeu | `memoria/` |
| Sons dos botões | `app/sons.ts` (quando tocar), `app/bateria.ts`, `app/baixo.ts`, `app/guitarra.ts`, `app/teclados.ts` |
| Relógio de horário (no lugar do nativo, em todo `type="time"`) | `design/relogio.ts` |
| Voz | `voz/` (voz, falas, avisos, conversa, microfone); gravações em `vozes/` |
| Audiolivros na caminhada | `livros/`; `src/livro.ts`; lista: `tools/livros.py` |
| Músicas | `banda/`, `app/musicas.ts`, `app/rock.ts`; sons em `musicas/`, `faixas/`, `passos/` |
| Modo jogo (opcional) | `jogo/` |
| Base comum | `nucleo/guardado.ts`, `nucleo/erros.ts` |
| Notificações (app fechado) | `avisos/`, `frases/avisos.ts`, `sw.js`; servidor: `src/avisos.ts` |
| Offline e versão | `sw.js`, `app/baixar*.ts`, `app/baixados.ts`, `aparelho/versao.ts` |
| Segurança (CSP) | `_headers` |

Scripts de apoio (músicas, vozes, tabela de alimentos, versão do cache): `tools/`.

Tipos em `public/tipos/`: `dominio.d.ts` (Perfil, Registro, Exercício, Prato), `formas.d.ts`
(outras formas que passam entre arquivos), `modulos.d.ts` (o que cada `window.X` oferece), `globais.d.ts`
(o que um arquivo cria com `window.X` e os outros usam) e `tela.d.ts`. Arquivo que cria nome
global novo: declarar em `globais.d.ts`.

## Cuidados ao mudar

- Arquivo novo em `public/`: pôr a tag no `index.html` e o nome em `FILES` no `sw.js`.
- O código do app é TypeScript, no modo rigoroso. Ficam em `.js` só `sw.js`, `tabela/dados.js`,
  `tabela/ibge.js`,
  `faixas/lista.js` (gerados ou soltos) e bibliotecas. No `index.html` e no `sw.js` o nome é
  sempre `.js`, o do arquivo gerado.
- Só tipos que podem ser apagados (sem `enum` nem `namespace`). Troque `any` por um tipo de
  verdade quando mexer no trecho.
- `node tools/gerar.mjs` cria `gerado/` (fora do git): copia `public/`, tira os tipos e dá a
  versão do cache. A Cloudflare publica essa pasta, com os scripts juntos (`--junto`).
  Os testes também leem `gerado/`: gere de novo antes de rodar um teste sozinho.
- CSP (`_headers`) só deixa carregar do próprio site. Recurso novo precisa ser local.
- `tests/fonte.mjs` lista quais scripts os testes juntam; script novo fora de `app/` pode
  precisar entrar ali.
- Exercício novo ou renomeado: regravar a voz e conferir a pose 3D em vários quadros.
- `public/tabela/dados.js` é gerado (`tools/tabela.py`); não editar à mão.
- `public/tabela/ibge.js` também (`tools/ibge.py`). Alimento novo leva as alergias junto
  (`tools/ibge_alergia.py`; na dúvida, marcar).
- `npm run formatar` mexe também no zxing (`public/codigo/vendor-*`) e em arquivos que você
  não tocou: formate só os seus (`npx prettier --write <arquivo>`).

## Testar

```sh
npm ci          # versões travadas no package-lock.json
npm test        # gera o app e testa a lógica, sem internet (perto de 1 minuto)
npm run tipos   # confere os tipos do worker e dos .ts do app
```

`npm test` e `npm run tipos` rodam sozinhos no GitHub a cada envio (`.github/workflows/testes.yml`).

Telas (precisam do Playwright):

```sh
NODE_PATH=$(npm root -g) node tests/telas.cjs
NODE_PATH=$(npm root -g) node tests/navegador/treino.cjs   # um assunto
```

- `tests/imagens.cjs` avisa quando o visual muda: `--salvar` grava as referências
  (`tests/imagens-ref/`, depois de conferir as telas); sem nada, compara.
- A bateria de `tests/navegador/` leva uns 9 minutos com 4 em paralelo.
- `estalos.cjs` (som) roda sozinho.
- Robô que usa o app inteiro (demora, uns 20 minutos; gere antes com `tools/gerar.mjs`):
  `NODE_PATH=$(npm root -g) node tests/robo/robo.cjs` (`olhar`, `tocar` ou `treino` rodam
  uma parte). Resultado em `tests/robo/saida/`.
- No GitHub: commit com `[telas]` na mensagem roda tudo em partes paralelas
  (`.github/workflows/telas.yml`; `estalos.cjs` e `tests/telas.cjs` em máquinas separadas).
  Com `[estalos]`, roda só a medição de som.
- iPhone: workflow `iphone.yml`, à mão, grátis (a câmera não roda lá).

## Publicar

Só com ordem do dono: push na `main`, depois conferir o build na Cloudflare.
Depois de publicar, marcar a versão (`v1.1`, `v1.2`…) no commit publicado.
Voltar atrás: publicar de novo o commit anterior, também com ordem.
