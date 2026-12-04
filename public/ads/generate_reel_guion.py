#!/usr/bin/env python3
"""Reel generico por guion (videos 7/8/9): una escena real por frase.

Uso: python generate_reel_guion.py <prefijo> <guion.json> [salida.mp4]

El JSON define grupos: cada grupo es una lista de clips, y cada clip es
[rotulo, captura|null]. La duracion de cada clip se deriva de la duracion real
del audio <prefijo>_sNN.wav de ese grupo.
"""
import json
import os
import subprocess
import sys

import generate_reel_v5 as V5
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
WIDTH, HEIGHT, FPS = V5.WIDTH, V5.HEIGHT, V5.FPS
BG, ACCENT, WHITE = V5.BG, V5.ACCENT, V5.WHITE
font, text, rrect, base_layer, paste_buho, put_alpha = (
    V5.font, V5.text, V5.rrect, V5.base_layer, V5.paste_buho, V5.put_alpha)
anim, ease_in_out, fit_font, kenburns, marco_redondeado, text = (
    V5.anim, V5.ease_in_out, V5.fit_font, V5.kenburns, V5.marco_redondeado, V5.text)
CAPS_DIR = os.path.join(HERE, "capturas_modulos")


def dura_wav(ffprobe, path):
    p = subprocess.run([ffprobe, "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", path], capture_output=True, text=True)
    try:
        return float(p.stdout.strip())
    except ValueError:
        return 0.0


_cache = {}
def cargar(nombre):
    if nombre not in _cache:
        fp = os.path.join(CAPS_DIR, nombre)
        _cache[nombre] = Image.open(fp).convert("RGB") if os.path.exists(fp) else None
        if _cache[nombre] is None:
            print("  FALTA:", fp)
    return _cache[nombre]


def clip_imagen(t, t0, t1, img, rotulo):
    p = min(max((t - t0) / max(t1 - t0, 0.01), 0.0), 1.0)
    v = anim(t, t0, t0 + 0.25) * (1.0 - anim(t, t1 - 0.25, t1, ease_in_out))
    if v <= 0.001:
        return None
    layer = base_layer()
    ld = ImageDraw.Draw(layer)
    cx = WIDTH // 2
    ld.global_alpha = int(255 * v)
    f = fit_font(ld, rotulo, WIDTH - 140, 58, min_size=34)
    bb = ld.textbbox((cx, 210), rotulo, font=f, anchor="mm")
    rrect(ld, (bb[0] - 22, bb[1] - 10, bb[2] + 22, bb[3] + 10), radius=18,
          fill=(0, 0, 0, 170))
    ld.text((cx, 210), rotulo, font=f, fill=WHITE, anchor="mm")
    w0, h0 = img.size
    corte_sup = max(int(h0 * 0.075), 96)
    img = img.crop((0, corte_sup, w0, h0 - int(h0 * 0.035)))
    zona = marco_redondeado(kenburns(img, p, WIDTH - 60, HEIGHT - 420), 22)
    layer.alpha_composite(zona.convert("RGBA"), (30, 260))
    paste_buho(layer, 84, HEIGHT - 150, 74)
    ld = ImageDraw.Draw(layer)
    text(ld, (170, HEIGHT - 112), "Cap-Finanzas", 40, WHITE, anchor="lm", bold=True)
    return put_alpha(layer, v)


def clip_texto(t, t0, t1, linea, acento=ACCENT):
    v = anim(t, t0, t0 + 0.35) * (1.0 - anim(t, t1 - 0.35, t1, ease_in_out))
    if v <= 0.001:
        return None
    s_in = anim(t, t0 + 0.05, t0 + 0.7)
    layer = base_layer()
    ld = ImageDraw.Draw(layer)
    ld.global_alpha = int(255 * v * s_in)
    cx = WIDTH // 2
    y = HEIGHT // 2 - 160
    text(ld, (cx, y), linea, 92, WHITE, anchor="mm", bold=True, max_w=WIDTH - 170)
    paste_buho(layer, cx, y + 260, 200)
    ld = ImageDraw.Draw(layer)
    text(ld, (cx, y + 470), "Cap-Finanzas", 92, WHITE, anchor="mm", bold=True)
    return put_alpha(layer, v)


def subtitulo(layer, t, t0, t1, txt):
    fin = 0.25
    a = anim(t, t0, t0 + fin) * (1 - anim(t, t1 - fin, t1))
    if a <= 0.01:
        return
    d = ImageDraw.Draw(layer)
    f = fit_font(d, txt, WIDTH - 150, 44, min_size=26)
    cx, cy = WIDTH // 2, HEIGHT - 70
    bb = d.textbbox((cx, cy), txt, font=f, anchor="mm")
    d.global_alpha = int(190 * a)
    rrect(d, (bb[0] - 18, bb[1] - 6, bb[2] + 18, bb[3] + 6), radius=14, fill=(0, 0, 0))
    d.global_alpha = int(255 * a)
    d.text((cx, cy), txt, font=f, fill=WHITE, anchor="mm")


def main():
    prefijo = sys.argv[1]
    guion = json.load(open(sys.argv[2], encoding="utf-8"))
    out = sys.argv[3] if len(sys.argv) > 3 else os.path.join(HERE, f"reel_capfinanzas_{prefijo}.mp4")
    ffmpeg = os.environ.get(
        "FFMPEG_BIN", "C:/Users/USUARIO/AppData/Local/hermes/tools/ffmpeg-9.0.1-win32-x64/bin/ffmpeg.exe")
    ffprobe = os.path.join(os.path.dirname(ffmpeg), "ffprobe.exe")
    audio_dir = os.path.join(HERE, "audio")

    grupos = guion["grupos"]
    durs = [dura_wav(ffprobe, os.path.join(audio_dir, f"{prefijo}_s{i:02d}.wav"))
            for i in range(1, len(grupos) + 1)]
    if min(durs) <= 0:
        print("FALTAN audios:", durs)
        sys.exit(1)

    clips = []
    for gi, grupo in enumerate(grupos):
        paso = durs[gi] / len(grupo)
        for ci, (rotulo, cap) in enumerate(grupo):
            t0 = sum(durs[:gi]) + ci * paso
            clips.append({"rotulo": rotulo, "cap": cap, "t0": t0, "t1": t0 + paso})
    total = sum(durs)
    print(f"{prefijo}: {len(clips)} clips | {round(total,2)} s")

    total_frames = int(round(total * FPS))
    cmd = [ffmpeg, "-y", "-loglevel", "error",
           "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{WIDTH}x{HEIGHT}",
           "-r", str(FPS), "-i", "-",
           "-c:v", "libx264", "-preset", "medium", "-crf", "20",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart", out]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(total_frames):
        ft = i / FPS
        base = base_layer()
        for cl in clips:
            if ft < cl["t0"] or ft > cl["t1"]:
                continue
            img = cargar(cl["cap"]) if cl["cap"] else None
            lay = clip_imagen(ft, cl["t0"], cl["t1"], img, cl["rotulo"]) if img \
                else clip_texto(ft, cl["t0"], cl["t1"], cl["rotulo"])
            if lay is not None:
                base.alpha_composite(lay)
            subtitulo(base, ft, cl["t0"], cl["t1"], cl["rotulo"])
        frame = Image.alpha_composite(Image.new("RGBA", (WIDTH, HEIGHT)), base).convert("RGB")
        d = ImageDraw.Draw(frame)
        prog = max(int(WIDTH * min(ft / total, 1.0)), 1)
        d.rectangle((0, HEIGHT - 10, prog, HEIGHT), fill=ACCENT)
        proc.stdin.write(frame.tobytes())
        if i % 180 == 0:
            print(f"  frame {i}/{total_frames} t={ft:.2f}", flush=True)
    proc.stdin.close()
    rc = proc.wait()
    print("ffmpeg rc:", rc, "|", out,
          os.path.getsize(out) if os.path.exists(out) else 0, "bytes")


if __name__ == "__main__":
    main()
