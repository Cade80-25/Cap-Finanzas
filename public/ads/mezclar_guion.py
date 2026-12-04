"""Mezcla voz + musica para un reel generado por generate_reel_guion.py.

Uso: python mezclar_guion.py <prefijo> [musica.mp3]
Ej.:   python mezclar_guion.py v7 musica_cf/Carefree.mp3
"""
import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
FFMPEG = os.environ.get(
    "FFMPEG_BIN", "C:/Users/USUARIO/AppData/Local/hermes/tools/ffmpeg-9.0.1-win32-x64/bin/ffmpeg.exe")
FFPROBE = os.path.join(os.path.dirname(FFMPEG), "ffprobe.exe")
GAP = 0.0


def dur(path):
    r = subprocess.run([FFPROBE, "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", path], capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def main():
    prefijo = sys.argv[1]
    musica = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "musica_cf", "Carefree.mp3")
    mudo = os.path.join(HERE, f"reel_capfinanzas_{prefijo}_mudo.mp4")
    out = os.path.join(HERE, f"reel_capfinanzas_{prefijo}.mp4")
    audios = sorted(f for f in os.listdir(os.path.join(HERE, "audio"))
                    if f.startswith(prefijo + "_s") and f.endswith(".wav"))
    durs = [dur(os.path.join(HERE, "audio", a)) for a in audios]
    if any(d <= 0 for d in durs):
        print("audios invalidos:", durs)
        sys.exit(1)
    total_audio = sum(durs) + GAP * max(len(durs) - 1, 0)
    vdur = dur(mudo)
    print(f"{prefijo}: {len(audios)} frases, audio {total_audio:.3f}s, video {vdur:.3f}s")

    # pista de voz continua: cada wav es una entrada propia
    esc = []
    at = 0.0
    for i, (a, d) in enumerate(zip(audios, durs)):
        esc.append(f"[{i}:a]atrim=duration={d:.4f},adelay={int(at*1000)}|{int(at*1000)}[v{i}]")
        at += d + GAP
    n = len(audios)
    mix = "".join(f"[v{i}]" for i in range(n)) + f"amix=inputs={n}:normalize=0[a]"
    filtro = ";".join(esc) + ";" + mix
    entradas = []
    for a in audios:
        entradas += ["-i", os.path.join(HERE, "audio", a)]
    voz = os.path.join(HERE, "audio", f"{prefijo}_pista.wav")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", *entradas, "-filter_complex", filtro,
                    "-map", "[a]", "-c:a", "pcm_s16le", voz], check=True)

    mid = os.path.join(HERE, "audio", f"{prefijo}_mix1.wav")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", voz, "-i", musica,
                    "-filter_complex",
                    "[1:a]volume=0.22,apad=whole_dur=0[a2];[0:a][a2]amix=inputs=2:duration=first[a]",
                    "-map", "[a]", "-c:a", "pcm_s16le", mid], check=True)

    m1 = subprocess.run([FFMPEG, "-hide_banner", "-i", mid, "-af", "loudnorm=I=-13.5:TP=-1:LRA=11:print_format=json",
                         "-f", "null", "-"], capture_output=True, text=True)
    j = None
    for line in m1.stderr.splitlines():
        if line.strip().startswith("{"):
            j = eval(line.strip().split("\n")[0]) if False else None
    import json
    import re
    m = re.search(r"\{[\s\S]*?\}\s*$", m1.stderr)
    if m:
        try:
            j = json.loads(m.group(0))
        except Exception:
            j = None
    if not j:
        j = {"input_i": "-14.0", "input_tp": "-1.5", "input_lra": "11.0", "input_thresh": "-24.0",
             "target_offset": "0.5"}
    af = ("loudnorm=I=-13.5:TP=-1:LRA=11:"
          f"measured_I={j.get('input_i')}:measured_TP={j.get('input_tp')}:"
          f"measured_LRA={j.get('input_lra')}:measured_thresh={j.get('input_thresh')}:"
          f"offset={j.get('target_offset')}:linear=true,"
          f"alimiter=limit=0.92:level=false,loudnorm=I=-13.5:TP=-1:LRA=11:linear=true")
    subprocess.run([FFMPEG, "-y", "-loglevel", "error", "-i", mudo, "-i", mid,
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                    "-c:a", "aac", "-b:a", "192k", "-af", af, out], check=True)
    final = subprocess.run([FFMPEG, "-hide_banner", "-i", out, "-af",
                            "loudnorm=I=-13.5:TP=-1:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True)
    m2 = re.search(r"\{[\s\S]*?\}\s*$", final.stderr)
    print("normalizacion:", json.loads(m2.group(0)) if m2 else "?")
    print("SALIDA:", out, os.path.getsize(out), "bytes")


if __name__ == "__main__":
    main()
