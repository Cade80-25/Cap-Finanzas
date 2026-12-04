"""Voz para los reels a partir de un archivo de frases (una por linea).

Uso: python generar_voz_guion.py <prefijo> <frases.txt> [voz] [rate]
Ej.:   python generar_voz_guion.py v7 frases_v7.txt
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "audio")
FFPROBE = os.environ.get(
    "FFPROBE_BIN",
    "C:/Users/USUARIO/AppData/Local/hermes/tools/ffmpeg-9.0.1-win32-x64/bin/ffprobe.exe")
EDGE_PY = ("C:/Users/USUARIO/AppData/Local/hermes/profiles/codigo/cache/scratch/"
           "venv_etts/Scripts/python.exe")


def dur(path):
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", path], capture_output=True, text=True)
    try:
        return round(float(r.stdout.strip()), 3)
    except ValueError:
        return 0.0


def main():
    if len(sys.argv) < 3:
        print("uso: python generar_voz_guion.py <prefijo> <frases.txt> [voz] [rate]")
        sys.exit(2)
    prefijo, archivo = sys.argv[1], sys.argv[2]
    voz = sys.argv[3] if len(sys.argv) > 3 else "es-MX-DaliaNeural"
    rate = sys.argv[4] if len(sys.argv) > 4 else "+4%"
    os.makedirs(OUT, exist_ok=True)

    frases = [l.strip() for l in open(archivo, encoding="utf-8") if l.strip()]
    total = 0.0
    for i, txt in enumerate(frases, 1):
        wav = os.path.join(OUT, f"{prefijo}_s{i:02d}.wav")
        py = EDGE_PY if os.path.exists(EDGE_PY) else sys.executable
        p = subprocess.run([py, "-m", "edge_tts", "--voice", voz, "--rate", rate,
                            "--text", txt, "--write-media", wav],
                           capture_output=True, text=True, timeout=300)
        if p.returncode != 0 or not os.path.exists(wav):
            print(f"  s{i:02d} FALLO: {(p.stderr or '')[:160]}")
            continue
        d = dur(wav)
        total += d
        print(f"  {prefijo}_s{i:02d} {d:6.3f}s")
    print(f"{prefijo}: {len(frases)} frases | {round(total,3)}s | voz={voz}")


if __name__ == "__main__":
    main()
