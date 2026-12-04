# -*- coding: utf-8 -*-
"""Pipeline Gastos/Recibos de Cap-Finanzas.

Flujo: recibo (PDF/foto) -> OCR/texto -> transacción propuesta (JSON) -> revisión humana -> asiento en journal.

Subcomandos:
    procesar <recibo> [--out propuesta.json]   Extrae datos y propone transacción (NO toca el journal).
    aplicar <propuesta.json> --journal <ruta>   Agrega la transacción al journal con backup previo.

El asiento NUNCA ocurre sin `aplicar` explícito (aprobación humana por diseño).
"""
import argparse
import datetime
import json
import os
import re
import shutil
import sys

# ---------- extracción de texto ----------

def texto_de_pdf(path):
    import fitz  # pymupdf
    doc = fitz.open(path)
    pages = []
    for page in doc:
        t = page.get_text("text").strip()
        if t:
            pages.append(t)
        else:
            # página escaneada: render -> RapidOCR
            pix = page.get_pixmap(dpi=200)
            png = path + f"_pg{page.number}.png"
            pix.save(png)
            pages.append(ocr_imagen(png))
            os.remove(png)
    doc.close()
    return "\n".join(p for p in pages if p)


def texto_de_imagen(path):
    return ocr_imagen(path)


def ocr_imagen(path):
    from rapidocr_onnxruntime import RapidOCR
    engine = RapidOCR()
    result, _ = engine(path)
    return "\n".join(line[1] for line in result if line and line[1])


def normalizar(texto):
    """Quita zero-width chars, NBSP y líneas vacías que rompen el parseo de PDFs generados."""
    texto = texto.replace("\u200b", "").replace("\u200c", "").replace("\ufeff", "").replace("\xa0", " ")
    return "\n".join(l for l in texto.splitlines() if l.strip())


def texto_de_recibo(path):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".pdf":
        return normalizar(texto_de_pdf(path))
    if ext in (".png", ".jpg", ".jpeg", ".webp", ".bmp"):
        return normalizar(texto_de_imagen(path))
    raise SystemExit(f"Extensión no soportada: {ext} (uso PDF, PNG, JPG)")

# ---------- parsing ----------

MESES = {
    "enero": 1, "febrero": 2, "marzo": 3, "abril": 4, "mayo": 5, "junio": 6,
    "julio": 7, "agosto": 8, "septiembre": 9, "setiembre": 9, "octubre": 10,
    "noviembre": 11, "diciembre": 12,
}

def parse_fecha(texto):
    # 2026-04-01 / 01/04/2026 / 01-04-26 / 01 abr 2026
    m = re.search(r"\b(20\d{2})[-/.](\d{1,2})[-/.](\d{1,2})\b", texto)
    if m:
        return f"{int(m.group(1)):04d}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"
    m = re.search(r"\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b", texto)
    if m:
        d, mo, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if y < 100:
            y += 2000
        if 1 <= d <= 31 and 1 <= mo <= 12:
            return f"{y:04d}-{mo:02d}-{d:02d}"
    m = re.search(r"\b(\d{1,2})\s*(?:de\s*)?(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic)\w*\s*(?:de\s*)?(20\d{2})\b", texto, re.I)
    if m:
        mes = {"ene": 1, "feb": 2, "mar": 3, "abr": 4, "may": 5, "jun": 6,
               "jul": 7, "ago": 8, "sep": 9, "set": 9, "oct": 10, "nov": 11, "dic": 12}[m.group(2).lower()]
        return f"{int(m.group(3)):04d}-{mes:02d}-{int(m.group(1)):02d}"
    return datetime.date.today().isoformat()


MONEY = r"[$]?\s*(?:USD|US\$|UYU|UY\$)?\s*([0-9]{1,9}(?:[.,][0-9]{3})*(?:[.,][0-9]{2})?)"
CONTEXTOS_NO_MONTO = re.compile(
    r"(id|n[úu]mero|no[.:]?)\s*(de\s+)?(pedido|orden|order)|phone|tel[ée]fono|email|mail|@" +
    r"|d[íi]gito|c[óo]digo|factura n|s[ée]rie|lote|vendedor|identificador" +
    r"|street|city|province|road|avenida|direcci|postal|zip|c\.p\.|piso|suite", re.I)


def parse_montos(texto):
    """Prioridad: (1) label total + monto en misma línea, (2) label total + monto en línea
    siguiente (patrón TEMU), (3) monto mayor excluyendo líneas que parecen IDs/télefonos."""
    lines = texto.splitlines()
    # Etiquetas por especificidad: "total del pedido/pagado/general" > "total" (nunca "total de artículos")
    etiqueta_especifica = re.compile(r"total\s+(del|de\s+la)\s+(pedido|compra|venta)|total\s+(pagado|general)|importe\s+total", re.I)
    etiqueta_generica = re.compile(r"total|importe", re.I)
    excluye_articulos = re.compile(r"total\s+(de\s+)?(art[íi]culos|items|articles)|^sub\s*total", re.I)

    def linea_etiquetada(line):
        if CONTEXTOS_NO_MONTO.search(line) or excluye_articulos.search(line):
            return None
        m = etiqueta_especifica.search(line) or etiqueta_generica.search(line)
        return m

    def ultimo_monto(s):
        ms = list(re.finditer(MONEY, s))
        return _num(ms[-1].group(1)) if ms else None

    # (1) misma línea: "Total del pedido: $ 2.130" (OCR fusiona columnas: el pagado va ÚLTIMO)
    for line in lines:
        m_et = linea_etiquetada(line)
        if m_et:
            v = ultimo_monto(line.split(m_et.group(0))[-1])
            if v is not None:
                return v, line.strip()
    # (2) monto en hasta 2 líneas siguientes al label: "Total del pedido:" \n "$ 2.130"
    for i, line in enumerate(lines[:-1]):
        if linea_etiquetada(line):
            for j in (1, 2):
                if i + j >= len(lines):
                    break
                v = ultimo_monto(lines[i + j])
                if v is not None:
                    return v, line.strip() + " | " + lines[i + j].strip()
            break  # solo la primera etiqueta total explorada (la última = la del pedido)
    # (3) fallback: mayor monto plausible, priorizando montos con símbolo monetario
    candidatos = []
    for line in lines:
        if CONTEXTOS_NO_MONTO.search(line):
            continue
        for m in re.finditer(MONEY, line):
            v = _num(m.group(1))
            # excluye números largos sin decimales (IDs, teléfonos, códigos postales)
            if v >= 1_000_000 and "." not in m.group(1) and "," not in m.group(1):
                continue
            con_simbolo = bool(re.match(r"\s*[$]|USD|US\$|UYU", line.strip()))
            candidatos.append((con_simbolo, v, line.strip()))
    if candidatos:
        mejor = max(candidatos, key=lambda t: (t[0], t[1]))
        return mejor[1], mejor[2]
    return None, None


def _num(s):
    """Convierte montos ambiguos: 1.234,50 -> 1234.5 (es-UY), 45.99 -> 45.99 (2 decimales US),
    1.326 -> 1326 (grupos de 3 = miles), 2.130 -> 2130 (patrón TEMU sin decimales)."""
    s = s.strip()
    if "," in s and "." in s:  # 1.234,50 -> es-UY inequívoco
        s = s.replace(".", "").replace(",", ".")
    elif "," in s:
        s = s.replace(",", ".")
    elif "." in s:
        partes = s.split(".")
        if len(partes) > 2 or (len(partes) == 2 and len(partes[1]) == 3):  # 1.326 / 1.234.567 = miles
            s = s.replace(".", "")
    return round(float(s), 2)


CATEGORIAS = [
    # compras_online primero: los nombres de tienda son señales más fuertes que
    # productos cuyo nombre puede contener keywords de otras categorías ("supermarket pro max")
    ("compras_online", ["temu", "aliexpress", "amazon", "mercadolibre", "shein", "ebay"]),
    ("ferreteria", ["ferreter", "herramient", "sanitario", "sodimac"]),
    ("supermercado", ["super", "autoserv", "disco", "ta-ta", "devoto", "solis", "manzanares"]),
    ("farmacia", ["farmac", "san roque", "simon"]),
    ("combustible", [" Ancap", "petrobras", "nafta", "gasoil", "estacion de servicio"]),
    ("gastronomia", ["restaur", "cafe", "pizzer", "burger", "sushi"]),
    ("transporte", ["taxi", "uber", "remis", "cutha"]),
    ("ropa", ["zapat", "indument", "ropa", "tigo", "shoe"]),
    ("tecnologia", ["electro", "comput", "tecnolog", "hardwa"]),
    ("envios", ["correo", "dhl", "aeroflash", "dac", "fedex"]),
]

COMERCIOS_CONOCIDOS = ["Temu", "AliExpress", "Amazon", "Mercado Libre", "Ancap", "Disco", "Devoto",
                       "Ta-Ta", "Solís", "Manzanares", "Sodimac", "Farmacia San Roque", "Uber",
                       "Correo Uruguayo", "DHL", "FedEx", "Walmart", "Tata"]


def parse_comercio(texto):
    blob = texto.lower()
    for nombre in COMERCIOS_CONOCIDOS:
        if nombre.lower() in blob:
            return nombre
    for line in texto.splitlines()[:12]:
        l = line.strip()
        if 3 <= len(l) <= 60 and not re.match(r"^[\d\s.,$-]+$", l) and not l.isupper() and len(l) > 3:
            if not re.search(r"resumen|pedido|comprobante|factura|direcci|m[ée]todo|detalles|incluimos|papel", l, re.I):
                return l
    return "Comercio sin nombre"


def sugerir_categoria(texto, comercio):
    blob = (texto + " " + comercio).lower()
    for cat, keys in CATEGORIAS:
        if any(k in blob for k in keys):
            return cat
    return "gastos_varios"


def proponer(path, journal_path):
    texto = texto_de_recibo(path)
    fecha = parse_fecha(texto)
    total, linea_total = parse_montos(texto)
    comercio = parse_comercio(texto)
    categoria = sugerir_categoria(texto, comercio)
    if total is None:
        raise SystemExit("No pude extraer un monto del recibo; revisar OCR manualmente.")
    # id como en el journal existente: ms epoch
    new_id = int(datetime.datetime.now().timestamp() * 1000)
    propuesta = {
        "id": new_id,
        "date": fecha,
        "account": categoria,
        "description": comercio,
        "debit": round(total, 2),
        "credit": 0,
        "creditor": "",
        "notes": f"Recibo: {os.path.basename(path)}",
        "_confianza": "alta" if linea_total and "total" in linea_total.lower() else "media",
        "_linea_total": linea_total,
        "_texto_ocr": texto[:2000],
        "_recibo": os.path.abspath(path),
    }
    out = os.path.splitext(path)[0] + "_propuesta.json"
    with open(out, "w", encoding="utf-8") as f:
        json.dump(propuesta, f, ensure_ascii=False, indent=2)
    print(f"PROPUESTA -> {out}")
    print(f"  fecha={fecha} comercio='{comercio}' categoria={categoria} monto={total} confianza={propuesta['_confianza']}")
    return out


def aplicar(propuesta_path, journal_path):
    with open(propuesta_path, encoding="utf-8") as f:
        p = json.load(f)
    with open(journal_path, encoding="utf-8") as f:
        journal = json.load(f)
    if any(t.get("id") == p["id"] for t in journal):
        raise SystemExit("La transacción ya existe en el journal (id duplicado). Nada aplicado.")
    backup = journal_path + ".bak_" + datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
    shutil.copy2(journal_path, backup)
    tx = {k: p[k] for k in ("id", "date", "account", "description", "debit", "credit", "creditor", "notes")}
    journal.append(tx)
    with open(journal_path, "w", encoding="utf-8") as f:
        json.dump(journal, f, ensure_ascii=False, indent=2)
    print(f"ASIENTO aplicado -> {journal_path}")
    print(f"  backup previo: {backup}")
    print(f"  tx: {json.dumps(tx, ensure_ascii=False)}")


def main():
    ap = argparse.ArgumentParser(description="Pipeline Gastos/Recibos Cap-Finanzas")
    sub = ap.add_subparsers(dest="cmd", required=True)
    pp = sub.add_parser("procesar", help="Recibo -> transacción propuesta (JSON)")
    pp.add_argument("recibo", help="Ruta del PDF/foto del recibo")
    pa = sub.add_parser("aplicar", help="Propuesta aprobada -> journal (con backup)")
    pa.add_argument("propuesta", help="Ruta del JSON de propuesta")
    pa.add_argument("--journal", required=True, help="Ruta del journal JSON")
    args = ap.parse_args()
    if args.cmd == "procesar":
        proponer(args.recibo, None)
    else:
        aplicar(args.propuesta, args.journal)


if __name__ == "__main__":
    main()
