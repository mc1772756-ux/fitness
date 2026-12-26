#!/usr/bin/env bash
# Roda uma parte da bateria de telas.
# Uso: bash tools/telas-parte.sh <0..N-1|estalos|layout> [N]
set -u
parte=$1
partes=${2:-6}
falhou=0

node tools/gerar.mjs || exit 1

rodar() {
  echo "== $1"
  local saida
  if saida=$(timeout "${LIMITE:-600}" node "$1" 2>&1); then
    echo "$saida" | tail -3
  else
    echo "$saida" | tail -40
    echo "FALHOU $1"
    falhou=1
  fi
}

case $parte in
  estalos) LIMITE=1500 rodar tests/navegador/estalos.cjs ;;
  layout) LIMITE=1500 rodar tests/telas.cjs ;; # 96 telas, a parte lenta
  *)
    i=0
    for f in tests/navegador/*.cjs; do
      case $f in */lib.cjs | */estalos.cjs) continue ;; esac
      [ $((i % partes)) -eq "$parte" ] && rodar "$f"
      i=$((i + 1))
    done
    ;;
esac
exit $falhou
