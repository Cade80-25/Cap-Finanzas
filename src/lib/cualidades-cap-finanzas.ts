// ─────────────────────────────────────────────────────────────────────────────
// CUALIDADES COMPLETAS DE CAP FINANZAS — Contenido para página web y videos
// Este archivo es la fuente única de verdad para textos de marketing, videos
// promocionales y la tabla comparativa. Modificar aquí = actualizar todo.
// ─────────────────────────────────────────────────────────────────────────────

export const CAP_FINANZAS_CUALIDADES = {
  nombre: "Cap Finanzas",
  eslogan: "Controla tu dinero sin suscripciones mensuales",
  descripcionCorta:
    "Software de finanzas personales y contabilidad 100% offline y privado. Pago único, tus datos quedan en tu computadora, sin servidor externo.",
  descripcionLarga:
    "Cap Finanzas es tu programa de finanzas personales y contabilidad diseñado para personas y empresas que quieren controlar su dinero sin depender de la nube ni pagar suscripciones mensuales. Funciona 100% offline, todos tus datos se guardan en tu dispositivo, y tienes dos modos: Simple para finanzas personales y Empresarial para contabilidad completa de tu negocio.",

  // ── MODO SIMPLE ──
  modoSimple: {
    nombre: "Modo Simple",
    subtitulo: "Para finanzas personales y del hogar",
    descripcion:
      "Controla tus ingresos, gastos, presupuestos y ahorro de forma sencilla. Ideal para personas que quieren ordenar su dinero sin complicaciones contables.",
    caracteristicas: [
      {
        titulo: "Registro de ingresos y gastos",
        descripcion: "Anota cada movimiento con categoría, fecha y monto. Todo queda guardado en tu dispositivo.",
        icono: "DollarSign",
      },
      {
        titulo: "Presupuestos y categorías",
        descripcion: "Define cuánto quieres gastar por categoría y recibe alertas cuando te acercas al límite.",
        icono: "PiggyBank",
      },
      {
        titulo: "Calendario financiero",
        descripcion: "Registra vencimientos de facturas, tarjetas y servicios para no olvidar ningún pago.",
        icono: "Calendar",
      },
      {
        titulo: "Múltiples monedas",
        descripcion: "Opera en pesos, dólares y otras monedas con tasas de cambio actualizadas.",
        icono: "TrendingUp",
      },
      {
        titulo: "Tutor Educativo (IA)",
        descripcion: "Aprende conceptos financieros con el tutor integrado que responde tus dudas en español.",
        icono: "BookOpen",
      },
      {
        titulo: "Hasta 5 cuentas base",
        descripcion: "Separa tu dinero en cuentas distintas (ahorro, gastos, inversiones) con límites por referidos.",
        icono: "Wallet",
      },
      {
        titulo: "Gráficos y reportes",
        descripcion: "Visualiza tu situación financiera con gráficos intuitivos y exporta a Excel o PDF.",
        icono: "BarChart3",
      },
      {
        titulo: "100% offline y privado",
        descripcion: "Tus datos nunca salen de tu computadora. Sin servidores, sin telemetría, sin anuncios.",
        icono: "Shield",
      },
    ],
    precio: "$20 USD",
    tipoPrecio: "Pago único · Permanente",
  },

  // ── MODO EMPRESARIAL ──
  modoEmpresarial: {
    nombre: "Modo Empresarial",
    subtitulo: "Contabilidad completa para tu empresa",
    descripcion:
      "Todo lo del Modo Simple más contabilidad de partida doble, facturación, gestión de documentos, sincronización bancaria y multi-usuario para tu red cerrada de empresa.",
    caracteristicas: [
      {
        titulo: "Contabilidad de partida doble",
        descripcion: "Libro Diario, Libro Mayor, Balance General y Estado de Resultados automáticos. Contabilidad profesional real.",
        icono: "Calculator",
      },
      {
        titulo: "Facturación completa",
        descripcion: "Crea facturas, notas de crédito y notas de débito con numeración automática e integración con Cuentas Corrientes.",
        icono: "FileText",
      },
      {
        titulo: "Gestión de documentos",
        descripcion: "Sube recibos, boletas y facturas en PDF o imagen. Extracción de datos (OCR) para proveedor, fecha, monto e IVA.",
        icono: "Monitor",
      },
      {
        titulo: "Sincronización bancaria",
        descripcion: "Conecta cuentas bancarias e importa movimientos automáticamente. Contabiliza o ignora cada transacción.",
        icono: "Banknote",
      },
      {
        titulo: "Multi-usuario (red cerrada)",
        descripcion: "Hasta 5 usuarios sin costo. $5 USD por cada usuario adicional mensual. Roles: admin, contador, operativo, consulta.",
        icono: "Users",
      },
      {
        titulo: "Inventario, RRHH, Banca, Facturación",
        descripcion: "Módulos especializados para gestión completa de tu negocio: stock, personal, operaciones bancarias y facturación.",
        icono: "Building2",
      },
      {
        titulo: "CRM e Inteligencia de Negocio",
        descripcion: "Gestiona clientes, proveedores y analiza métricas clave de tu empresa con reportes avanzados.",
        icono: "TrendingUp",
      },
      {
        titulo: "Licencia permanente",
        descripcion: "Pago único de $100 USD. Sin renovaciones, sin sorpresas. Tuyo para siempre.",
        icono: "Shield",
      },
    ],
    precio: "$100 USD",
    tipoPrecio: "Pago único · Permanente",
  },

  // ── COMPARATIVA ──
  comparativa: {
    titulo: "Cap Finanzas vs la competencia",
    subtitulo:
      "Precios reales de 2025. Cap Finanzas es pago único y permanente; la competencia cobra suscripciones mensuales que se acumulan año tras año.",
    filas: [
      {
        label: "Modelo de pago",
        cap: "Pago único",
        competidores: "Suscripción mensual",
      },
      {
        label: "Precio inicial (USD)",
        cap: "$20 (Simples) / $100 (Empresarial)",
        competidores: "$8–$38 / mes",
      },
      {
        label: "Costo estimado 2 años",
        cap: "$20 (una sola vez, para siempre)",
        competidores: "$192–$912",
      },
      {
        label: "Funciona 100% offline",
        cap: "Sí",
        competidores: "No (requieren internet)",
      },
      {
        label: "Datos en tu dispositivo",
        cap: "Sí",
        competidores: "No (en la nube)",
      },
      {
        label: "Contabilidad de partida doble",
        cap: "Sí",
        competidores: "Solo QuickBooks/Xero (de pago)",
      },
      {
        label: "Multi-usuario empresa",
        cap: "Sí (5 gratis, $5/extra)",
        competidores: "Solo QuickBooks/Xero (de pago)",
      },
      {
        label: "Sin anuncios ni telemetría",
        cap: "Sí",
        competidores: "Varía",
      },
    ],
  },

  // ── TEXTO PARA VIDEOS ──
  video: {
    guionCorto60s: `¡Hola! Soy Cap Finanzas, tu programa de finanzas y contabilidad sin suscripciones mensuales.

¿Pagás $15, $38 o más cada mes por una app de dinero? Con Cap Finanzas pagás una sola vez y es tuyo para siempre.

Modo Simple: $20 USD pago único. Controla tus gastos, presupuestos y ahorro. Todo offline, tus datos en tu PC.

Modo Empresarial: $100 USD pago único. Contabilidad de partida doble, facturación, sincronización bancaria, multi-usuario para tu empresa.

Hasta 5 usuarios gratis, $5 por cada usuario extra. Sin anuncios, sin telemetría, sin servidor externo.

Prueba gratis 30 días en capfinanzas.com. Cap Finanzas: tu dinero, tu dispositivo, tus reglas.`,

    guionLargo120s: `¿Te cansaste de pagar suscripciones mensuales por controlar tu dinero?

Conocé Cap Finanzas. El programa de finanzas personales y contabilidad que funciona 100% offline y cuesta una sola vez.

Modo Simple, ideal para personas y hogares: registro de ingresos y gastos, presupuestos, calendario financiero, múltiples monedas y tutor educativo con IA. Todo por $20 USD pago único.

Modo Empresarial, para pymes y emprendedores: contabilidad de partida doble completa con Libro Diario, Mayor y Balance, facturación automática, gestión de documentos con OCR, sincronización bancaria y hasta 5 usuarios gratis en tu red cerrada. $100 USD pago único.

Sin anuncios, sin telemetría, sin servidor externo. Tus datos quedan en tu computadora.

Probá gratis por 30 días en capfinanzas.com. Cap Finanzas: pago único, para siempre.`,

    puntosClave: [
      "Pago único, no suscripción",
      "100% offline y privado",
      "Modo Simple $20 USD permanente",
      "Modo Empresarial $100 USD permanente",
      "Contabilidad de partida doble",
      "Sincronización bancaria automática",
      "Multi-usuario empresa (5 gratis)",
      "Gestión de documentos (PDF/fotos)",
      "Prueba gratis 30 días",
    ],
  },
};

export const CAP_FINANZAS_PRECIOS_COMPETIDORES = [
  { nombre: "Cap Finanzas", modelo: "Pago único", precio: "$20 / $100", paraSiempre: true },
  { nombre: "Fintonic", modelo: "Suscripción", precio: "~$8–$15/mes", paraSiempre: false },
  { nombre: "Mobills", modelo: "Suscripción", precio: "~$4–$9/mes", paraSiempre: false },
  { nombre: "Monefy", modelo: "Freemium/Pro", precio: "Gratis/~$6/mes", paraSiempre: false },
  { nombre: "Excel/Office", modelo: "Suscripción", precio: "~$7–$15/mes", paraSiempre: false },
  { nombre: "QuickBooks", modelo: "Suscripción", precio: "$38/mes", paraSiempre: false },
  { nombre: "Xero", modelo: "Suscripción", precio: "$20/mes", paraSiempre: false },
];
