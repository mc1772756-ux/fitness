# IA própria de comida brasileira (experimento)

Roda no GitHub Actions (`.github/workflows/ia.yml`). Nada daqui é usado pelo app ainda.

- Treino: "Brazilian food images", Marcos Alberto de Carvalho, Mendeley Data V2, doi 10.17632/7n36jtcpv3.2, CC BY 4.0. Alterações: recorte e troca de fundo.
- Teste extra: fotos do Wikimedia Commons; autor e licença de cada uma no link em `resultados/fotos_comuns.json`.
- Modelo: MobileNetV3-Large pré-treinado no ImageNet (torchvision), ajustado para 20 alimentos.
- Para treinar de novo, altere `ia/treinar.txt`. O modelo fica no artefato `modelo` da execução (expira em 90 dias).
- Só substitui a IA atual se acertar mais nos testes.

## Segunda rodada (2026-12-24)

- Fontes extras: FoodSeg103 (Apache-2.0, `EduardoPacheco/FoodSeg103`) e Wikimedia Commons filtrado com CLIP. Créditos em `resultados/fontes_commons.json`.
- Teste com 36 fotos comuns conferidas (`teste_real.json`) e 844 recortes do FoodSeg103 (11 dos 20 alimentos), nenhum usado no treino.
- Resultados em `resultados/rodada2.json`. O modelo escolhido pela validação (MobileNetV3) acertou 52,8% nas fotos comuns, contra 66,7% do modelo aberto: não substitui a IA atual.
- Código: `fontes.py` (fotos), `treino2.py` (treino), `resumo.py` (comparação). `ia-treino.yml` reaproveita as fotos da execução 51517360646, que expiram em 90 dias.
