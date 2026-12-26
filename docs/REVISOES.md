# Testes e revisões já feitos (até 26/12/2026)

Leia antes de testar ou revisar. **Não repita o que está aqui**, a não ser que o código daquele
assunto tenha mudado. Horários de Brasília.

## Última versão publicada: `d4dd87f` (26/12, 19:05)

| Conferência | Resultado |
| --- | --- |
| `npm test` (lógica) | 614 de 614 (repetido em 26/12, 19:30) |
| `npm run tipos` | sem erro (repetido em 26/12, 19:30) |
| Bateria de telas no GitHub (run 52015450376) | toda verde |
| Inclui: `tests/navegador/`, `estalos.cjs` e `tests/telas.cjs` | verdes |
| Revisão com Haiku (bebidas, main anterior até `d4dd87f`) | sem bloqueio |
| Build da Cloudflare e site no ar | passou, abre na versão nova |

Voltar atrás: `c8d04d5`, só com ordem do dono.

## Revisões já feitas (tudo publicado)

| Assunto | O que cobriu | Resultado | Repetir quando |
| --- | --- | --- | --- |
| Código antes da main, com Haiku | `lc2zro`, TypeScript, compra, cautelas, bebidas | Achados corrigidos | Só o diff novo |
| Áudios | 303 falas por reconhecimento de voz, volume, estalos | Corrigidos; cerca de 30 com chiado leve suspeito | Fala nova ou regravada |
| Animações | 150 exercícios (boneco 2D e 3D), preparos das 400 receitas | Mais de 30 movimentos e vários preparos corrigidos | Exercício ou receita nova |
| Receitas | 400 modos de preparo, preços, lista de compras | 59 preparos e 6 preços corrigidos | Receita nova |
| Calorias e cálculos | Fórmulas, 11 mil perfis extremos | 7 erros e calorias de 26 pratos corrigidos | Mudou cálculo |
| Segurança e saúde | Regras de doença, remédio, dor; dados e servidor | 5 erros e 2 cautelas; dados e servidor sem falha | Regra nova |
| Variedade do cardápio | 22 perfis, 14 dias | Pratos diferentes: 31 para 48 de 56 | Mudou a escolha de pratos |
| Compra fixa na semana | 22 perfis simulados | 1 alimento novo a cada 3 ou 4 semanas | Mudou a compra |
| Treinos com poucas opções | Simulador, 200 pessoas, 90 dias | Menos de 4 exercícios: de 25 pessoas para 1 | Mudou exercício ou regra |
| Duração do treino | 5 perfis, séries de 30 e 40 s | 40 s por série; previsão 1 a 5 min acima | Mudou o treino guiado |
| Velocidade | Celular lento simulado | Reabrir 1,1 para 0,8 s; 1ª visita 4G 4,4 para 2,0 s | Mudou o carregamento |
| Internet | Downloads e atualização | 1º dia ~28 MB; atualização pequena ~0,2 MB | Mudou `sw.js` ou `baixar*` |
| Dados antigos | Backups de 3 versões; atualização com dados salvos, com e sem internet | Nada se perdeu | Mudou formato de dados |
| Visual e textos | Contraste, letras, botões, telas recolhidas | Aprovado pelo dono | Tela nova |
| Senhas no histórico do git | Busca em todo o histórico (25/12) | Nada achado | Não precisa |

## Ainda NÃO testado ou em aberto

- Celular real (Android e iPhone): voz, sons, alarme com tela bloqueada, câmera, leitor de
  código de barras, e se os registros continuam lá depois da atualização.
- WebKit (`iphone.yml`): só rodou em 24/12, em código antigo, e falhou. Não rodou no atual.
- Foto do copo: só com respostas simuladas da IA.
- Foto do prato: o pedido novo à IA está no ar **sem medição**. Falta o dono criar os segredos
  `CLOUDFLARE_API_TOKEN` e `CLOUDFLARE_ACCOUNT_ID` no GitHub e enviar um commit com `[medir]`.
- Falas com chiado leve: precisam do ouvido do dono.
- Imagens de referência (`tests/imagens.cjs --salvar`): ainda não gravadas.
- Simulador com 600 pessoas e 180 dias: passou de 9 min e foi cancelado.
- Proteína abaixo de 70% da meta em ~0,5% dos dias simulados (metas altas digitadas ou vegano).
- Simulador: 1 perfil (ombro limitado, sem aparelho) fica com menos de 4 exercícios.
- Custo da compra da semana não inclui as bebidas.
- Builds de branch na Cloudflare falham desde 23/12 (causa desconhecida); o da main passa.

## Branches

- Nova branch sai da `main`.
- `claude/project-thread-7cbfkz-sequencia` (`a34c51c`): parcial, 3 testes falhando. Não juntar;
  o "Qual parte?" já foi resolvido na main.
- `claude/project-thread-m6c6d3`: IA própria de comida, pausada (precisa de fotos reais).
- As outras antigas já foram juntadas ou refeitas na main. Não revisar de novo.
- Marcar a versão `v1.0` e apagar branches antigas: só o dono (o GitHub recusou com 403).
