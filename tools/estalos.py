"""Confere um áudio sem precisar ouvir: cortes secos (som que some de repente, soa como estalo) e estouro de volume.
Uso: python3 tools/estalos.py arquivo.mp3 [...]   (precisa de ffmpeg e numpy). Sai com erro se algum reprovar."""
import sys, subprocess, numpy as np
LIMITE = 2.2  # cortes por segundo (queda de 9 dB em 30 ms). Versão aprovada: 0,8. Versão com estalos: 4,0
ruim = False
for f in sys.argv[1:]:
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '44100', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, dtype='<f4').astype(float)
    pico = np.abs(x).max(); x = x / max(pico, 1e-9)
    soma = np.concatenate([[0], np.cumsum(x * x)]); i = np.arange(0, len(x) - 1100, 220)  # janela de 25 ms, passo de 5 ms
    db = 10 * np.log10((soma[i + 1100] - soma[i]) / 1100 + 1e-12)
    cortes = ((db[:-6] - db[6:] > 9) & (db[:-6] > -30)).sum() / (len(x) / 44100)
    ok = cortes <= LIMITE; ruim |= not ok
    aviso = '' if pico <= 1 else f'  AVISO: estoura o volume (pico {pico:.2f})'
    print(f"{'ok     ' if ok else 'REPROVA'} {f}: {cortes:.2f} cortes/s{aviso}")
sys.exit(1 if ruim else 0)
