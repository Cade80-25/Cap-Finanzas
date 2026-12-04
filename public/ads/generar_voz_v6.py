"""Voz del video v6 'Cap-Finanzas por dentro' (7 frases, edge-tts Dalia).

Uso: python generar_voz_v6.py
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "audio")
FFPROBE = os.environ.get(
    "FFPROBE_BIN",
    "C:/Users/USUARIO/AppData/Local/hermes/tools/ffmpeg-9.0.1-win32-x64/bin/ffprobe.exe",
)

FRASES = [
    "¿Cuántas planillas usás para manejar tu plata? Excel, cuadernos, papeles… y nada te cierra.",
    "Cap Finanzas ordena tu dinero en un solo programa. Para personas y para negocios. Sin suscripciones.",
    "El modo Simple: cargás ingresos y gastos en un paso, con presupuesto mensual, calendario de vencimientos, resumen claro y lecciones para aprender.",
    "¿Tenés un negocio? El modo Negocios lleva contabilidad completa por partida doble: libro diario, libro mayor, balance general y estado de resultados.",
    "Además maneja inventario con stock y costos, sueldos y personal, cuentas bancarias, facturación, clientes y paneles de inteligencia de negocio.",
    "Un mismo programa, dos modos. Pagás una vez y es tuyo. Tus datos quedan en tu computadora.",
    "Simple veinte dólares. Negocios cien. Conocelo hoy en capfinanzas.com.",
]

EDGE_PY = (
    "C:/Users/USUARIO/AppData/Local/hermes/profiles/codigo/cache/scratch/"
    "venv_etts/Scripts/python.exe"
)
VOZ = os.environ.get("VOZ_NOMBRE", "es-MX-DaliaNeural")
RATE = os.environ.get("VOZ_RATE", "+4%")


def dur(path):
    try:
        r = subprocess.run(
            [FFPROBE, "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", path],
            capture_output=True, text=True, timeout=60,
        )
        return round(float(r.stdout.strip()), 3)
    except Exception:
        return 0.0


def main():
    os.makedirs(OUT, exist_ok=True)
    rutas = []
    for i, texto in enumerate(FRASES, 1):
        wav = os.path.join(OUT, f"v6_s{i:02d}.wav")
        py = EDGE_PY if os.path.exists(EDGE_PY) else sys.executable
        cmd = [py, "-m", "edge_tts", "--voice", VOZ, "--rate", RATE,
               "--text", texto, "--write-media", wav]
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if p.returncode != 0 or not os.path.exists(wav):
            print(f"  s{i:02d} FALLO rc={p.returncode} {(p.stderr or '')[:200]}")
            continue
        rutas.append(wav)
        print(f"  s{i:02d}  {dur(wav):6.3f}s")
    print("voz:", VOZ, "| frases:", len(rutas), "| total:", round(sum(dur(r) for r in rutas), 3))


if __name__ == "__main__":
    main()
