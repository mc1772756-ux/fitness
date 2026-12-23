# IA própria de comida brasileira (experimento)

Roda no GitHub Actions (`.github/workflows/ia.yml`). Nada daqui é usado pelo app ainda.

- Treino: "Brazilian food images", Marcos Alberto de Carvalho, Mendeley Data V2, doi 10.17632/7n36jtcpv3.2, CC BY 4.0. Alterações: recorte e troca de fundo.
- Teste extra: fotos do Wikimedia Commons; autor e licença de cada uma no link em `resultados/fotos_comuns.json`.
- Modelo: MobileNetV3-Large pré-treinado no ImageNet (torchvision), ajustado para 20 alimentos.
- Para treinar de novo, altere `ia/treinar.txt`. O modelo fica no artefato `modelo` da execução (expira em 90 dias).
- Só substitui a IA atual se acertar mais nos testes.
