# Análisis de 3 reels de Instagram — 28/11/2026

Fuente: 3 URLs entregadas por Fernando. Metadata obtenida con `yt-dlp`; contenido visual extraído con `ffmpeg` (1 frame cada 2 s) + RapidOCR local. No se usó `web_extract` ni se accedió a la cuenta de Instagram.

| # | URL / autor | Fecha | Métricas | Tipo |
|---|---|---|---|---|
| 1 | `Df-5KEyBMEK` — professorglitch.automation | 20/11/2026 | 10 likes, ~12 min, 1080x1920 | Video/tutorial |
| 2 | `Df7dEe-oV6_` — Rémy Martinet | 19/11/2026 | 29.145 likes, 307 comentarios, ~1:54 | Video |
| 3 | `Df0Kt60TzPt` — @tokinprivacy | 16/11/2026 | 16.606 likes, 3.068 comentarios, ~1:48 | Video |

---

## Reel 1 — App de gastos con IA (✅ ALTA utilidad para Cap-Finanzas)

Texto OCR relevante: *"A REAL EXPENSE APP built with AI, every step"*; *"Luis · phone / Priya · manager"*; *"Add receipt / Take photo"*; *"HALVORSEN HVAC SUPPLY"*; *"staff-luis@... / manager-priya@..."*; *"Nobody is ever deleted — Deactivate"*; *".env.local SUPABASE_URL / PUBLISHABLE_KEY / SECRET_KEY"*; *"Claude calls verifiers to prove it wrong"*; *"anyone with a login can feed the receipt reader all day"*; *"a manager adds a 2nd manager to approve their own lunch"*; *"Supabase Pro, $25/month — Free: no backups to restore"*; *"Vercel · New Project · Import Git Repository · Deploy"*.

Aplicación directa al negocio:
- **Flujo**: empleado saca foto del recibo → OCR rellena importe/fecha/impuesto/categoría → manager aprueba → asiento contable. Cap-Finanzas ya tiene Supabase, edge functions, doble partida y nivel Negocios con staff: encaja sin stack nuevo.
- **Roles**: `staff` carga sus propios gastos; `manager` aprueba. Regla crítica del reel: **nadie se elimina, se desactiva** (trazabilidad contable).
- **Seguridad**: el reel insiste en pruebas que casi nadie hace — (a) cualquier usuario con login puede saturar el lector de recibos → limitar tasa; (b) un manager se auto-apruera vía segundo manager → prohibir aprobación propia; (c) el OCR es entrada no confiable (prompt injection en imagen).
- **Costos**: advierte que la API se factura por uso; nuestra ventaja: ya tenemos **RapidOCR local** (`onnxruntime`, verificado en esta PC) para el OCR sin pagar.
- **Bajada a tierra**: Supabase Pro ($25) es solo por backups/restores; Cap-Finanzas ya tiene Resend + Supabase, así que el único ítem nuevo sería el almacenamiento de imágenes.

Veredicto: **adoptar como diseño de módulo "Gastos/Recibos" para el tier Negocios**. No copiar Vercel (usamos Netlify) ni el course del autor.

---

## Reel 2 — Megathread de piratería de Reddit (❌ descartar para el negocio)

Texto OCR: *"r/Piracy Megathread"*; *"Use Firefox + uBlock Origin. DO NOT use Chrome. DO NOT use uBlock Origin LITE"*; *"For direct downloads: BypassAllShortlinks Debloated + ViolentMonkey"*; *"For torrenting: bind the torrent client to the VPN interface"*; *"FMHY — Awesome Piracy"*; *"Champagne Piracy Wiki"*; *"Unsafe Sites"*.

- Utilidad para Cap-Finanzas / Book2Screen / agentes: **ninguna**. Es un índice de sitios de descarga, no una herramienta de desarrollo.
- Único punto útil: la recomendación de **ligar el cliente torrent a la interfaz del VPN** para evitar fuga de IP. Hoy el puerto 6881 del router ZTE F6600 **no está reenviado** y no hay VPN configurada: si se usa torrent, conviene configurarlo bien o no usarlo.
- No integramos nada de este reel. Los juegos crackeados que ya están en la PC son un tema aparte y no dependen de este contenido.

---

## Reel 3 — Privacidad/supervivencia digital (✅ aplicable a la PC)

Texto OCR: *"Programa DESINSTALADO → CARPETAS C:\ProgramData\Programa\ → REGISTROS HKCU\Software\Programa → SERVICIOS ProgramaUpdate.exe"*; *"BCUninstaller — Bulk Crap Uninstaller — FREE"*; *"TU CARPETA Documentos → CIFRADA → VeraCrypt"*; *"Portmaster — Resist Network Surveillance — 14K stars"*; *"CONEXIONES SALIENTES EN DIRECTO: Spotify → spclient..., Chrome → update.googleapis.com, Adobe → cc-api-data..., Office → self.events.data.microsoft.com"*.

Conexión con hallazgos reales de hoy:
1. **Restos de desinstalación**: encontramos los servicios `CpSbaCipolla` y `CpSbaUpdater` (Check Point Sandblast Agent) en **Fallo**, con ejecutable ausente. Es exactamente el caso del reel. Herramienta recomendada: **BCUninstaller** (gratis). **No ejecuté ninguna limpieza**: puede ser agente corporativo; conviene confirmar antes de borrar servicios.
2. **Cifrado**: `Desktop\CAP-FINANZAS\Datos\journal_recuperado.json` contiene **191 transacciones** sin cifrar. **VeraCrypt** (gratis, código abierto, veracrypt.fr) permitiría cifrar esa carpeta y los backups.
3. **Cortafuegos de salida**: **Portmaster** (gratis, open source) muestra conexiones salientes por app y avisa ante la primera conexión de un programa nuevo. Útil para detectar llamadas inesperadas de binaries crackeados o de servicios residuales.

Veredicto: **adoptar 1, 2 y 3**, en ese orden de riesgo/beneficio. El reel es lead-gen ("comenta GUIA"), pero las tres herramientas son reales y gratuitas; descargar solo desde sitios oficiales.

---

## Ejecutado el 28/11/2026 (con verificación y rollback)

| Acción | Estado real | Reversión |
|---|---|---|
| Servicios `CpSbaCipolla` / `CpSbaUpdater` | **Disabled** y Stopped (antes: Auto/Stopped, exe inexistente). Verificado con `Get-CimInstance Win32_Service` | `Desktop\CAP-FINANZAS\Backup\ROLLBACK_CheckPoint.ps1` (correcto, usa `sc.exe` elevado) |
| 4 JSON contables | **Copias cifradas con DPAPI** en `Desktop\CAP-FINANZAS\Datos\Cifrado_DPAPI\`; round-trip SHA256 verificado en los 4; originales intactos (mtime oct-2026) | Borrar la carpeta `Cifrado_DPAPI`. Descifrar con `DESCIFRAR_DPAPI.ps1 -Entrada <archivo.dpapi> -Salida <destino>` (solo funciona en esta cuenta de Windows) |
| Módulo Gastos/Recibos en Cap-Finanzas | **No ejecutado**: el repo tiene 8 archivos modificados y ~12 untracked (trabajo previo). Meter código ahora sí interferiría | Sin cambios que revertir |
| VeraCrypt / Portmaster | **No instalados**: requieren driver/firewall y una contraseña que solo Fernando puede elegir; no cumplen "no interferir" | Sin cambios que revertir |
| Reel 2 | Descartado | — |

Prioridad recomendada (original, para el registro):

| Orden | Acción | Estado |
|---|---|---|
| 1 | Diseñar módulo Gastos/Recibos para Cap-Finanzas con OCR local + aprobación + no-borrado + tests de seguridad | Propuesto, diferido por repo sucio |
| 2 | Cifrar datos contables | **Ejecutado con DPAPI** (alternativa sin instalar a VeraCrypt) |
| 3 | Instalar Portmaster y revisar conexiones salientes | Diferido (podría interferir) |
| 4 | Limpiar restos de Check Point | **Ejecutado: servicios desactivados**, rollback listo |

No se instaló software, no se modificó Cap-Finanzas y no se tocó ningún dato contable original.
