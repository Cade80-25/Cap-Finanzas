#!/usr/bin/env python3
"""
Generador de reel PROFESIONAL para Cap-Finanzas.
Pipeline completo: capturas HQ → zoompan (Ken Burns) → xfade transiciones → TTS voz → mezcla música → loudnorm -14 LUFS.
"""

import os
import subprocess
import json
import shutil
from pathlib import Path

# ── Configuración ──────────────────────────────────────────────
WIDTH = 1080
HEIGHT = 1920
FPS = 30

# Duraciones por clip (segundos)
CLIP_DURATION = 4.5          # cada imagen en pantalla
ZOOM_DURATION = CLIP_DURATION
XFADE_DURATION = 0.8         # crossfade entre clips
TOTAL_TARGET = 60            # objetivo ~60s

# Rutas
CAPTURAS_DIR = r"C:\Users\USUARIO\Desktop\CAP-FINANZAS\Promo y Marketing\capturas_estudio"
MUSICA = r"C:\Users\USUARIO\Projects\Cap-Finanzas-repo\public\ads\musica_cf\Carefree.mp3"
OUTPUT_DIR = r"C:\Users\USUARIO\Projects\Cap-Finanzas-repo\public\ads"
OUTPUT_FILE = os.path.join(OUTPUT_DIR, "reel_capfinanzas_PRO.mp4")

# FFmpeg binario
FFMPEG = r"C:\Users\USUARIO\AppData\Local\hermes\tools\ffmpeg-9.0.1-win32-x64\bin\ffmpeg.exe"
FFPROBE = r"C:\Users\USUARIO\AppData\Local\hermes\tools\ffmpeg-9.0.1-win32-x64\bin\ffprobe.exe"

# TTS (edge-tts) - voz DaliaNeural español México
EDGE_TTS_PY = r"C:\Users\USUARIO\AppData\Local\hermes\profiles\codigo\cache\scratch\venv_etts\Scripts\python.exe"
VOZ_NOMBRE = "es-MX-DaliaNeural"
VOZ_RATE = "+20%"

# Guion: frases sincronizadas con imágenes (8 imágenes = 8 segmentos)
GUIÓN = [
    "¿Cuadrar tus cuentas te quita horas cada mes?",
    "Cap-Finanzas ordena tu dinero en un solo programa. Sin internet y sin suscripciones.",
    "Modo Simple: 20 dólares, pago único. Ingresos, gastos y presupuestos en un paso.",
    "Modo Negocios: 100 dólares, pago único. Partida doble, inventarios, personal y cuentas bancarias.",
    "Dashboard personal: ve tu balance, ingresos y gastos de un vistazo.",
    "Tus movimientos categorizados automáticamente. Control total sin esfuerzo.",
    "Modo Empresarial: Libro Diario con asientos Debe y Haber profesionales.",
    "Balance General y Estado de Resultados listos para tu contador. Descárgalo en capfinanzas.com.",
]

# Imágenes en orden (8 capturas HQ)
IMÁGENES = [
    "01_personal_dashboard.png",
    "02_personal_transacciones.png",
    "03_personal_categorias.png",
    "04_empresarial_dashboard.png",
    "05_empresarial_libro_diario.png",
    "06_empresarial_balance.png",
    "07_empresarial_libro_mayor.png",
    "08_empresarial_resultados.png",
]

# Subtítulos para quemar (más cortos, sincronizados)
SUBTÍTULOS = [
    ("¿Cuadrar tus cuentas\nte quita horas?", 0, 4.5),
    ("Cap-Finanzas: un solo programa\nsin internet ni suscripciones", 4.5, 9.0),
    ("Modo Simple: $20 USD pago único\nIngresos, gastos, presupuestos", 9.0, 13.5),
    ("Modo Negocios: $100 USD pago único\nPartida doble, inventarios, personal", 13.5, 18.0),
    ("Dashboard personal: balance\ningresos y gastos al instante", 18.0, 22.5),
    ("Movimientos categorizados\nautomáticamente", 22.5, 27.0),
    ("Libro Diario profesional\nasientos Debe y Haber", 27.0, 31.5),
    ("Balance y Resultados listos\npara tu contador\nVisita capfinanzas.com", 31.5, 36.0),
]


def run_cmd(cmd, desc="", check=True):
    """Ejecuta comando y muestra resultado."""
    print(f"  → {desc}")
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
    if check and result.returncode != 0:
        print(f"  ✗ ERROR ({result.returncode}): {result.stderr[-500:]}")
        raise RuntimeError(f"Falló: {desc}")
    return result


def get_duration(path):
    """Obtiene duración de archivo de audio/video."""
    try:
        r = subprocess.run([FFPROBE, "-v", "error", "-show_entries",
                            "format=duration", "-of", "default=nw=1:nk=1", path],
                           capture_output=True, text=True, timeout=30)
        return float(r.stdout.strip())
    except Exception:
        return 0.0


def generar_voz(output_dir):
    """Genera archivos de voz TTS para cada frase del guion."""
    os.makedirs(output_dir, exist_ok=True)
    voice_files = []
    for i, texto in enumerate(GUIÓN):
        wav = os.path.join(output_dir, f"voz_{i:02d}.wav")
        py = EDGE_TTS_PY if os.path.exists(EDGE_TTS_PY) else "python"
        cmd = [py, "-m", "edge_tts", "--voice", VOZ_NOMBRE, "--rate", VOZ_RATE,
               "--text", texto, "--write-media", wav]
        r = subprocess.run(cmd, capture_output=True, text=True, timeout=300)
        if r.returncode == 0 and os.path.exists(wav):
            voice_files.append(wav)
            print(f"  ✓ voz_{i:02d}.wav ({get_duration(wav):.2f}s)")
        else:
            print(f"  ✗ voz_{i:02d} falló: {r.stderr[:200]}")
            # Crear silencio como fallback
            run_cmd([FFMPEG, "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=stereo",
                     "-t", "4", "-c:a", "pcm_s16le", wav], f"silencio {i}")
            voice_files.append(wav)
    return voice_files


def crear_video_zoompan(img_path, out_path, duration, zoom_factor=1.12):
    """
    Crea clip con zoompan (Ken Burns) suave usando CROP VERTICAL INTELIGENTE.
    Recorta la zona superior de la imagen (donde está el dashboard/contenido clave),
    la escala para LLENAR 1080x1920, y aplica zoompan suave.
    """
    # Para capturas 1808x982 (dashboard horizontal), el contenido útil está en la zona superior.
    # Recortamos ~70% superior (0:0 a 1808:687) → aspect ratio ~2.63:1
    # Luego escalamos para cubrir 1080x1920 (cover) → fill vertical
    # 1808*1920/687 ≈ 5050px ancho necesario → recortamos centro horizontal si sobra
    
    cmd = [
        FFMPEG, "-y",
        "-loop", "1", "-i", img_path,
        "-vf", (
            # Crop zona superior (70% alto) donde está el dashboard
            f"crop=iw:ih*0.7:0:0,"
            # Escalar para CUBRIR 1080x1920 (cover) - llena el frame vertical
            f"scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=increase,"
            # Centrar y recortar exceso horizontal
            f"crop={WIDTH}:{HEIGHT}:(ow-{WIDTH})/2:(oh-{HEIGHT})/2,"
            # Zoompan suave 1.0 -> zoom_factor
            f"zoompan=z='min(zoom+{((zoom_factor-1.0)/(duration*FPS)):.6f},{zoom_factor})':"
            f"d={int(duration*FPS)}:s={WIDTH}x{HEIGHT}:fps={FPS},"
            f"format=yuv420p"
        ),
        "-t", str(duration),
        "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-r", str(FPS),
        out_path
    ]
    run_cmd(cmd, f"zoompan+smart_crop {os.path.basename(img_path)}", check=True)
    return out_path


def main():
    print("=" * 60)
    print("GENERADOR REEL PROFESIONAL CAP-FINANZAS")
    print("=" * 60)

    temp_dir = os.path.join(OUTPUT_DIR, "temp_pro")
    os.makedirs(temp_dir, exist_ok=True)

    # 1. Verificar capturas
    print("\n[1/6] Verificando capturas HQ...")
    img_paths = []
    for img in IMÁGENES:
        p = os.path.join(CAPTURAS_DIR, img)
        if os.path.exists(p):
            img_paths.append(p)
            print(f"  ✓ {img} ({os.path.getsize(p)/1024:.0f} KB)")
        else:
            print(f"  ✗ FALTA: {img}")
            return

    # 2. Generar voz TTS
    print("\n[2/6] Generando voz TTS (DaliaNeural)...")
    voz_files = generar_voz(temp_dir)

    # 3. Crear clips con zoompan
    print("\n[3/6] Creando clips con zoompan (Ken Burns)...")
    clip_files = []
    for i, img_path in enumerate(img_paths):
        clip_out = os.path.join(temp_dir, f"clip_{i:02d}.mp4")
        crear_video_zoompan(img_path, clip_out, CLIP_DURATION)
        clip_files.append(clip_out)

    # 4. Unir clips con xfade (transiciones suaves)
    print("\n[4/6] Uniéndo clips con xfade crossfade...")
    # Construir filter_complex con xfade chain
    filter_parts = []
    for i, clip in enumerate(clip_files):
        filter_parts.append(f"[{i}:v]setpts=PTS-STARTPTS[v{i}]")

    # xfade chain: [v0][v1]xfade=...[x01]; [x01][v2]xfade=...[x02]...
    xfade_chain = f"[v0][v1]xfade=transition=fade:duration={XFADE_DURATION}:offset={CLIP_DURATION-XFADE_DURATION}[x01]"
    for i in range(2, len(clip_files)):
        prev = f"x0{i-1}"
        offset = (CLIP_DURATION - XFADE_DURATION) * i
        xfade_chain += f";[{prev}][v{i}]xfade=transition=fade:duration={XFADE_DURATION}:offset={offset}[x0{i}]"
    final_label = f"x0{len(clip_files)-1}"

    filter_complex = ";".join(filter_parts) + ";" + xfade_chain

    # Inputs para ffmpeg
    inputs = []
    for clip in clip_files:
        inputs.extend(["-i", clip])

    video_only = os.path.join(temp_dir, "video_sin_audio.mp4")
    cmd = [FFMPEG, "-y"] + inputs + [
        "-filter_complex", filter_complex,
        "-map", f"[{final_label}]",
        "-c:v", "libx264", "-preset", "medium", "-crf", "18",
        "-r", str(FPS),
        "-t", str(TOTAL_TARGET),
        video_only
    ]
    run_cmd(cmd, "xfade chain", check=True)
    print(f"  ✓ Video base: {get_duration(video_only):.1f}s")

    # 5. Mezclar voz + música
    print("\n[5/6] Mezclando voz + música (Carefree.mp3)...")
    # Concatenar audios de voz
    voz_list = os.path.join(temp_dir, "voz_list.txt")
    with open(voz_list, "w") as f:
        for v in voz_files:
            f.write(f"file '{v}'\n")
    voz_concat = os.path.join(temp_dir, "voz_concat.wav")
    run_cmd([FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", voz_list,
             "-c:a", "pcm_s16le", voz_concat], "concat voz")

    # Mezclar: voz al frente, música de fondo atenuada
    mixed_audio = os.path.join(temp_dir, "audio_mixed.wav")
    # two-pass loudnorm: 1) measure, 2) normalize
    # Primero mezclamos sin normalizar
    run_cmd([FFMPEG, "-y",
             "-i", voz_concat,
             "-i", MUSICA,
             "-filter_complex",
             f"[1:a]volume=0.15,aloop=loop=-1:size=2e6[music];"
             f"[0:a][music]amix=inputs=2:duration=first:dropout_transition=3[aout]",
             "-map", "[aout]",
             "-c:a", "pcm_s16le",
             mixed_audio], "mezcla voz+música")

    # Two-pass loudnorm a -14 LUFS
    print("  → Midición loudnorm (pass 1)...")
    measure_cmd = [FFMPEG, "-y", "-i", mixed_audio,
                   "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                   "-f", "null", "-"]
    r = subprocess.run(measure_cmd, capture_output=True, text=True, timeout=300)
    # Extraer measured_* del output JSON
    import re
    json_match = re.search(r'\{.*\}', r.stderr, re.DOTALL)
    measured = {}
    if json_match:
        try:
            measured = json.loads(json_match.group())
            print(f"  Medido: I={measured.get('input_i')}, TP={measured.get('input_tp')}, LRA={measured.get('input_lra')}, Thresh={measured.get('input_thresh')}")
        except Exception:
            pass

    # Pass 2: normalizar con valores medidos
    audio_final = os.path.join(temp_dir, "audio_final.wav")
    if measured:
        af = (f"loudnorm=I=-14:TP=-1.5:LRA=11:"
              f"measured_I={measured.get('input_i', -14)}:"
              f"measured_TP={measured.get('input_tp', -1.5)}:"
              f"measured_LRA={measured.get('input_lra', 11)}:"
              f"measured_thresh={measured.get('input_thresh', -20)}:"
              f"offset={measured.get('target_offset', 0)}:linear=true:print_format=summary")
    else:
        af = "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true"

    run_cmd([FFMPEG, "-y", "-i", mixed_audio, "-af", af, "-c:a", "pcm_s16le", audio_final],
            "loudnorm pass 2")
    print(f"  ✓ Audio final: {get_duration(audio_final):.1f}s")

    # 6. Unir video + audio + subtítulos quemados
    print("\n[6/6] Uniendo video + audio + subtítulos + CTA...")

    # Preparar subtítulos SRT para drawtext
    srt_path = os.path.join(temp_dir, "subs.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for i, (text, start, end) in enumerate(SUBTÍTULOS, 1):
            def fmt(t):
                h = int(t // 3600)
                m = int((t % 3600) // 60)
                s = int(t % 60)
                ms = int((t - int(t)) * 1000)
                return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
            f.write(f"{i}\n{fmt(start)} --> {fmt(end)}\n{text}\n\n")

    # drawtext para subtítulos + CTA final
    # Usamos font por defecto (DejaVu) que suele estar en el sistema
    font_path = "C:/Windows/Fonts/arial.ttf"
    if not os.path.exists(font_path):
        font_path = "C:/Windows/Fonts/segoeui.ttf"

    # Filter: subtítulos + logo texto "Cap-Finanzas" + CTA
    vf = (
        f"subtitles='{srt_path.replace(chr(92), '/')}':"
        f"force_style='FontName=Arial,FontSize=48,PrimaryColour=&HFFFFFF,"
        f"OutlineColour=&H000000,Outline=2,Shadow=1,MarginV=180,Alignment=2',"
        f"drawtext=text='Cap-Finanzas':fontfile='{font_path.replace(chr(92), '/')}':"
        f"fontsize=60:fontcolor=white:borderw=2:bordercolor=black:"
        f"x=(w-text_w)/2:y=100,"
        f"drawtext=text='Visita capfinanzas.com':fontfile='{font_path.replace(chr(92), '/')}':"
        f"fontsize=44:fontcolor=yellow:borderw=2:bordercolor=black:"
        f"x=(w-text_w)/2:y=1750:enable='between(t,34,36)'"
    )

    cmd = [FFMPEG, "-y",
           "-i", video_only,
           "-i", audio_final,
           "-vf", vf,
           "-map", "0:v", "-map", "1:a",
           "-c:v", "libx264", "-preset", "medium", "-crf", "18",
           "-c:a", "aac", "-b:a", "192k",
           "-r", str(FPS),
           "-shortest",
           OUTPUT_FILE]
    run_cmd(cmd, "merge final", check=True)

    # Verificación final
    dur = get_duration(OUTPUT_FILE)
    size = os.path.getsize(OUTPUT_FILE) / (1024*1024)
    print("\n" + "=" * 60)
    print(f"✅ REEL PROFESIONAL GENERADO")
    print(f"   Archivo: {OUTPUT_FILE}")
    print(f"   Duración: {dur:.1f}s")
    print(f"   Tamaño: {size:.1f} MB")
    print("=" * 60)

    # Limpiar temp (opcional)
    # shutil.rmtree(temp_dir, ignore_errors=True)


if __name__ == "__main__":
    main()