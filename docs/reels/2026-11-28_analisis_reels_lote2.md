# Análisis de reels — lote 2, revisión empresarial (29/11/2026)

**Esta versión reemplaza a la del 28/11.** La primera evaluación estaba enfocada solo en Cap-Finanzas; Fernando corrigió el marco: se evalúa para **toda la empresa** (Hermes, Sophia, Akademia Universalis y los 16 roles). Lo que sigue es la fuente válida.

## Marco real de la empresa (leído de archivos propios)

- `company-hq/company.md`: *"Ingresos actuales: $0. El cuello es comercial, no técnico."*
- `north-star.md`: objetivo **$50K MRR**, *"aterrizar los primeros clientes pagantes"*, *"No construir ahead of the revenue loop"*, *"Local-first, $0 primero. Nunca Ollama."*
- `empresa_org.md`: 16 operativos — **Vox** (voz), **Shield** (ciberseguridad), **Venta/Mercurio** (ventas/marketing), **Libra** (contabilidad), **Opera** (operaciones), **Talento** (RRHH), **Lex** (legal), entre otros.
- `company-hq/company.md` deja **"PENDIENTE"** los *"Números de negocio que Hermes puede leer"*.

Conclusión del marco: cualquier herramienta que **genere leads, dé voz, audite o unifique operaciones** es infraestructura de la empresa, no un adorno de una app.

---

## 1. OpenOutreach — Ataca el cuello comercial (prioridad 1)

Verificado en GitHub API y README oficial:
- `eracle/OpenOutreach` — **3.872 ★** (el video decía 3.585), Apache-2.0, actualizado 28/11/2026.
- Self-hosted CLI: describe el producto y el mercado → encuentra prospects en una **fuente licenciada** → justifica por qué cada uno encaja → escribe y envía el correo **desde tu buzón**.
- Requisitos (README, líneas 183-186): 1) clave LLM (OpenAI, Anthropic **o cualquier endpoint compatible con OpenAI**), 2) clave de BetterContact (cuenta gratis: **40 créditos, sin tarjeta**), 3) descripción del producto, 4) buzón con **app password** (no la contraseña de login).
- `openoutreach find 10` → CSV de 10 leads calificados, **"free, cannot spend"**: la búsqueda no gasta; el pago es solo por enriquecimiento con acierto verificado.

**Conexión con la empresa:** es el primer candidato real para convertir $0 en pipeline. Dueño: **Venta + Mercurio**; Hermes verifica; Fernando decide el buzón. La salida CSV alimenta `public.leads` de Supabase (ya existe la tabla y la función `capture-lead`) y el concepto CRM de Odoo (ver §4).

**Ruta $0 verificada:** el LLM puede ser el endpoint de NVIDIA NIM que ya tenemos (`integrate.api.nvidia.com/v1`, keys en `.env`) porque el README acepta "any OpenAI-compatible endpoint". No hace falta OpenAI de pago. El buscador es gratis; BetterContact solo se usa en modo free.

**Pendiente de decisión de Fernando (no lo hice):** crear un **buzón dedicado** con app password. No conecto la herramienta a tu Gmail personal sin tu autorización explícita. Reversión: `uv tool uninstall openoutreach`; no toca Supabase ni correos enviados.

## 2. Shannon — Seguridad ofensiva para Shield (prioridad 2)

Verificado:
- `KeygraphHQ/shannon` — **52.423 ★** (video: 51.6K), abierto, activo. Pentester autónomo: lee el código, encuentra vectores y **ejecuta exploits reales**; *"No exploit, no report"*.
- Arranque: `npx @keygraph/shannon@latest setup` / `start`.
- Requisitos confirmados en README y `docs/ai-providers.md`: **Docker** para el worker, **Node.js 22+** (acá hay **v24.14.0** ✓), credenciales de proveedor.
- **Proveedor propio**: `SHANNON_AI_API_KEY` + `SHANNON_AI_BASE_URL` + un `models.json` con `baseUrl` → se puede apuntar a NVIDIA NIM (OpenAI-compatible) con nuestras keys. El documento lo dice explícitamente: *"Ollama, LM Studio, vLLM, and any other OpenAI-compatible server are reached through the same mechanism"*.
- Estado local real: Docker CLI 29.6.2 instalado, pero **el daemon no está corriendo** (`docker info` → pipe no encontrado). Requisito previo, no bloqueo técnico.

**Conexión:** dueño **Shield**; complementa `security-agent-loop`, `security-audit` y `strix-pentest`. Objetos propios a auditar: Cap-Finanzas, academy-nova, book2screen, plugins de Hermes. **Regla dura:** solo objetivo propio o con autorización; nunca el sitio en producción. Piloto sugerido: contenedor local de OWASP Juice Shop.

Reversión: sin instalación global hasta tu visto bueno; `npx` descarga en caché y el workspace de resultados es local.

## 3. tiny-voca + alpa-es — Voz para Vox, Akademia, Hermes y Sophia (prioridad 3)

**Corrijo mi veredicto anterior:** dije "descartar por inglés". Estaba mal: la familia tiene variantes en español y una rioplatense.

Verificado en fuentes oficiales:
- `n4ze3m/tiny-voca` — **940 ★**, Apache-2.0, 4.537.291 parámetros, **18,2 MB** (.pt) / **21,4 MB** (ONNX opset 17), 24 kHz mono, dos voces (F2/M2), ~70x tiempo real en 4 hilos CPU, **código, pesos, receta de entrenamiento y dataset abiertos**. SHA256 publicado del ONNX: `fe6d9…1ae46`. Descargué y verifiqué una muestra oficial: WAV PCM 24 kHz mono, 5,75 s.
- `FranciscoCarlosErra/alpa-es` en HuggingFace — **rioplatense**, Apache-2.0, finetune de tiny-voca sobre OpenSLR 61 (argentino, voz femenina y masculina), **18 MB**, WER **2,3%** en 24 frases de prueba (vs 2,7% de grabaciones reales). Muestra descargada y verificada: 24 kHz mono, 5,25 s. Trae `export.py` para sacar ONNX. Es proof of concept (3000 pasos), con dos limitaciones honestas: no expande dígitos y solo dos voces fijas.
- Otras variantes: `ElMariones/mini-voz` (castellano, Apache-2.0), `stdevMac/tiny-voca` (España, 5 ★), `tiny-voca-de-en` (alemán/inglés, 32 voces), portugués, japonés, chino, turco.

**Dónde encaja (código leído, no supuesto):**
- **Akademia Universalis** (`academy-nova` y `akademia-web2`) ya tiene `src/hooks/use-voice.ts`: intenta ElevenLabs via edge function `elevenlabs-tts`, y si falla (401/402/429) cae a Web Speech API (líneas 194-196, 220-230). El hook ya limpia el texto en español para que la voz del idioma objetivo no lo lea (líneas 99-114) y soporta decenas de locales. **tiny-voca sería el tercer nivel, 100% local y $0**: ONNX en navegador para inglés; `alpa-es` exportado a ONNX para español rioplatense. Hoy el fallback depende de las voces del sistema operativo.
- **Hermes**: `config.yaml` línea 163 tiene `voice.auto_tts: true` (verificado). La voz actual es ElevenLabs; un adapter local permitiría avisos sin red y sin key.
- **Sophia**: hoy **no hay runtime propio** — `sophia-worktree` ya no existe en `Projects/` y `sophia-v2` tampoco. Su voz se implementará cuando se reconstruya; conviene que sea este modelo local para no depender de otro proveedor de pago.

Reversión: modelos en carpeta aislada; no se modifica `use-voice.ts` sin un piloto acordado, y el cambio sería en rama nueva.

## 4. Odoo — El ERP como arquitectura operativa de la empresa (prioridad 4, conceptual)

Verificado: `odoo/odoo` — **56.191 ★**, activo 29/11/2026, "Odoo. Open Source Apps To Grow Your Business." README oficial lista: **CRM, Website Builder, eCommerce, Inventory, Project Management, Billing & Accounting, Point of Sale, Human Resources, Marketing, Manufacturing** — apps independientes que se integran en un ERP completo.

**Qué aporta aunque no se instale:** el patrón *"una base de datos, muchas apps"*. Mapeo directo a nuestro roster y a los pendientes reales:

| App Odoo | Rol dueño | Qué resuelve acá |
|---|---|---|
| CRM / Marketing | Venta, Mercurio | Leads de OpenOutreach → pipeline → cliente |
| Accounting / Invoicing | Libra | Libros, impuestos, cashflow de Cap-Finanzas y del holding |
| Project / Timesheet | Opera, Codi, Tejedor | Tareas por producto, verificación con evidencia |
| HR / Employees | Talento | 16 operativos, escalafón, board |
| Website / eCommerce | Pixel, Mercurio | Landings de Cap-Finanzas y Akademia |
| Helpdesk / Legal | Lex, Amanuense | Contratos, actas, compliance |

Esto responde al campo **"PENDIENTE"** de `empresa_org.md`: *"Números de negocio que Hermes puede leer"*. Un ERP (o su concepto) convierte archivos sueltos en **fuente única de verdad** para el Board y para Hermes.

**No lo despliego ahora:** el VM de Podman está caída tras el reinicio (verificado: `podman ps` → cannot connect). Odoo necesita PostgreSQL y memoria; la VM es de 4 GiB/4 CPU y ya tiene otros contenedores. Primero concepto y esquema de datos; despliegue cuando el piloto comercial lo justifique y la VM esté arriba.

## 5. Locally Uncensored — Estación local de agentes (diferido con condiciones)

Verificado: `PurpleDoubleD/locally-uncensored` — **4.773 ★** (video: 3.682), AGPL-3.0, activo 29/11/2026, sitio `locallyuncensored.com`. App de escritorio con **Chat, Create (imágenes/video vía ComfyUI), Code (agente con diff y tests) y Agent (tareas programadas)**. Sin Docker/terminal/nube en modo local.

Datos duros del README: chat con 8 GB RAM; imágenes con GPU de **6-8 GB VRAM**; video grande **12 GB+**. La GTX 1660 tiene 6 GB → chat sí, imágenes justo, video **no**. Voz beta: **solo inglés**, 15 voces, en el dispositivo. "Modelos sin rechazos" es útil para pentest, pero riesgo para **Lex** (compliance). Engine: usa Ollama/LM Studio u otros (Ollama prohibido; LM Studio no funciona en esta PC). El instalador NSIS no está firmado → SmartScreen/antivirus lo marcan. LU Cloud es de pago (€15 pack / €19 mes) → **fuera por regla $0**.

**Veredicto:** no instalar ahora. Referencia arquitectónica para el futuro "lugar donde trabajan los agentes" (tareas programadas + agente de código con revisión de diff), pero hoy no supera a KoboldCpp y competiría por la GPU que usa tu hijo. Diferido, no descartado.

---

## Prioridad final para la empresa

| # | Herramienta | Dueño | Acción | Bloqueo para ejecutar |
|---|---|---|---|---|
| 1 | OpenOutreach | Venta + Mercurio | Piloto de 10 leads con NVIDIA NIM | Buzón dedicado con app password (decisión tuya) |
| 2 | Shannon | Shield | Escaneo en Juice Shop local | Levantar daemon de Docker; elegir modelo NIM en `models.json` |
| 3 | tiny-voca / alpa-es | Vox + Akademia | 3er fallback TTS local | Exportar alpa-es a ONNX y acordar rama de piloto |
| 4 | Odoo | Opera + Libra | Esquema CRM/contabilidad como fuente única | VM Podman arriba y justificación comercial |
| 5 | Locally Uncensored | Hermes (infra) | Solo seguimiento | GPU 6 GB, motores prohibidos, sin guardrails |

**No hice** instalaciones, envíos de correo, escaneos ni cambios de código en este lote. Verifiqué con GitHub API, READMEs oficiales, archivos propios de la empresa, ejecución de `node/docker/podman/ffprobe` y descarga de muestras de audio reales.
