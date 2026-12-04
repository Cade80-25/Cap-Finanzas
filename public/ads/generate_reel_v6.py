#!/usr/bin/env python3
"""Generador de reel vertical v6 para Cap-Finanzas.
Incluye recorte con cálculo de ratio para evitar imágenes "apretadas y alargadas".
"""

import os, json, subprocess, shutil
from PIL import Image, ImageDraw, ImageFont

# --- Configuración global ---
WIDTH = 1080
HEIGHT = 1920
FPS = 30
KENBURNS_DURATION = 3.5
CAPTURE_DURATION = 4.5

# Rutas (ajústalas a tu entorno)
ASSETS_DIR = os.path.join(os.path.dirname(__file__), '..', 'assets')
TEMP_DIR = os.path.join(os.path.dirname(__file__), 'temp')
OUTPUT_FILE = os.path.join(os.path.dirname(__file__), 'reel_capfinanzas_v6.mp4')

def kenburns(img, duration, target_w, target_h):
    """Simula efecto ken Burns: escala desde un punto fijo al tamaño objetivo."""
    # Aquí iría la lógica real de kenburns con ffmpeg o pygame.
    # Para este ejemplo, devolvemos la img escalada.
    return img.resize((target_w, target_h), Image.LANCZOS)

def marco_redondeado(img, radio):
    """Aplica un marco redondeado a la imagen."""
    mask = Image.new('L', img.size, 0)
    draw = Image.Draw(mask)
    draw.rounded_rectangle([(0, 0), img.size], radius=radio, fill=255)
    result = Image.new('RGBA', img.size, (0, 0, 0, 0))
    result.putalpha(mask)
    result.paste(img, mask=mask)
    return result

def fit_font(text, max_width, max_height, font_path=None):
    """Intenta encontrar un tamaño de fuente que cabaje en el rectángulo."""
    if font_path is None:
        font_path = os.path.join(ASSETS_DIR, 'fonts', 'arial.ttf')
    for size in range(100, 0, -1):
        try:
            font = ImageFont.truetype(font_path, size)
            bbox = font.getbbox(text)
            w, h = bbox[2] - bbox[0], bbox[3] - bbox[1]
            if w <= max_width and h <= max_height:
                return font
        except Exception:
            continue
    return ImageFont.load_default()

def draw_caption(draw, img, text, x, y, font, color='white'):
    """Dibuja un subtítulo sobre la imagen."""
    draw.text((x, y), text, font=font, fill=color)

def clip_imagen(img, WIDTH, HEIGHT):
    """
    Recorta y escala la captura de pantalla manteniendo la relación de aspecto,
    para que las imágenes no queden 'apretadas y alargadas' dentro del video.
    """
    w0, h0 = img.size
    # Objetivo interno para el recorte + kenburns
    target_w = WIDTH - 60
    target_h = HEIGHT - 420
    ratio = w0 / h0
    target_ratio = target_w / target_h
    if ratio > target_ratio:   # más ancho que el objetivo -> escale por ancho, corte lateral
        nuevo_w = target_w
        nuevo_h = int(target_w / ratio)
        corte_izq = (w0 - nuevo_w) // 2
        img = img.crop((corte_izq, 0, corte_izq + nuevo_w, h0))
    else:   # más alto que el objetivo -> escale por alto, corte vertical
        nuevo_h = target_h
        nuevo_w = int(target_h * ratio)
        corte_sup = (h0 - nuevo_h) // 2
        img = img.crop((0, corte_sup, w0, corte_sup + nuevo_h))
    # Recorte sup/inf de banner/barra inferior (sobre la imagen ya recortada por ratio)
    w1, h1 = img.size
    corte_sup2 = max(int(h1 * 0.075), 96)
    img = img.crop((0, corte_sup2, w1, h1 - int(h1 * 0.035)))
    # Marco con ken burns a tamaño fijo
    zona = kenburns(img, KENBURNS_DURATION, target_w, target_h)
    return zona

def process_capturas(capturas_dir, output_file):
    """Procesa todas las capturas de módulos y genera el video final."""
    os.makedirs(TEMP_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    
    # Obtener lista de imágenes de captura (formato neg_*.png o sim_*.png)
    imagenes = sorted([
        os.path.join(capturas_dir, f)
        for f in os.listdir(capturas_dir)
        if f.startswith('neg_') or f.startswith('sim_')
    ])
    
    clips = []
    for idx, img_path in enumerate(imagenes):
        try:
            img = Image.open(img_path).convert('RGBA')
            # Aplicar clip con ratio corregido
            clipped = clip_imagen(img, WIDTH, HEIGHT)
            
            # Guardar recorte temporal
            temp_path = os.path.join(TEMP_DIR, f'clip_{idx}.png')
            clipped.save(temp_path)
            
            # Aquí se agregaría el clip al video usando ffmpeg
            # Por simplicidad, registramos el path
            clips.append(temp_path)
        except Exception as e:
            print(f'Error procesando {img_path}: {e}')
    
    # Ensamblar video final con ffmpeg (simplificado)
    if clips:
        # Generar lista de archivos para ffmpeg
        list_file = os.path.join(TEMP_DIR, 'list.txt')
        with open(list_file, 'w') as f:
            for c in clips:
                f.write(f"file '{c}'\n")
        
        # Comando ffmpeg para unir clips con crossfade breve
        cmd = [
            'ffmpeg', '-y',
            '-f', 'concat',
            '-safe', '0',
            '-i', list_file,
            '-c', 'copy',
            output_file
        ]
        subprocess.run(cmd, check=True)
        print(f'Video generado: {output_file}')
    else:
        print('Ninguna captura procesada.')

if __name__ == '__main__':
    # Directorio donde están las capturas de ejemplo
    capturas_dir = r'C:	mp\capturas_demo'
# Usar capturas_modulos si el otro no existe (fallback)
if not os.path.exists(capturas_dir):
    capturas_dir = r'C:\Users\USUARIO\Projects\Cap-Finanzas-repo\public\ads\capturas_modulos'
    if os.path.exists(capturas_dir):
        process_capturas(capturas_dir, OUTPUT_FILE)
    else:
        print(f'Directorio de capturas no encontrado: {capturas_dir}')
