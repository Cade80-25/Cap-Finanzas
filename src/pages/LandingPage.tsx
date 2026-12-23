import { useState } from "react";
import { SeoHead } from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Download,
  Check,
  X,
  Shield,
  Smartphone,
  DollarSign,
  BarChart3,
  BookOpen,
  Calculator,
  Star,
  ArrowRight,
  ChevronDown,
  Mail,
  Lock,
  Zap,
  Users,
  Sparkles,
  TrendingUp,
  LineChart,
  Play,
  Calendar,
  PiggyBank,
  Eye,
  Apple,
  Terminal,
  Building2,
  Loader2,
  CheckCircle,
  AlertCircle,
  Film,
  Monitor,
  Layout,
  Maximize,
  AlertTriangle,
} from "lucide-react";
import { PurchaseDialog } from "@/components/PurchaseDialog";
import { ActivationDialog } from "@/components/ActivationDialog";
import { FAQSection } from "@/components/FAQSection";
import { TestimonialsSection } from "@/components/TestimonialsSection";
import CualidadesSection from "@/components/CualidadesSection";
import { useLicense } from "@/hooks/useLicense";
import { supabase } from "@/integrations/supabase/client";

// Enlaces de descarga directa desde GitHub Releases (estables y funcionan)
const DL_BASE = "https://github.com/Cade80-25/Cap-Finanzas/releases/download/v1.2.0";
const UTM = "?utm_source=landing&utm_medium=web&utm_campaign=launch";

const downloads = {
  windows: `${DL_BASE}/Cap-Finanzas-Setup-1.2.0.exe${UTM}`,
  mac: `${DL_BASE}/Cap-Finanzas-Setup-1.2.0.dmg${UTM}`,
  linux: `${DL_BASE}/Cap-Finanzas-1.2.0.AppImage${UTM}`,
  android: `${DL_BASE}/app-release-unsigned.apk${UTM}`,
};

const testimonios = [
  {
    nombre: "María G.",
    rol: "Estudiante de Contabilidad",
    texto: "Cap Finanzas me ayudó a entender la partida doble de una forma práctica. Lo uso todos los días para mis finanzas y para estudiar.",
    estrellas: 5,
  },
  {
    nombre: "Carlos R.",
    rol: "Emprendedor",
    texto: "Probé varias apps pero todas pedían suscripción mensual. Cap Finanzas es pago único y funciona offline. Exactamente lo que necesitaba.",
    estrellas: 5,
  },
  {
    nombre: "Ana P.",
    rol: "Ama de casa",
    texto: "Muy fácil de usar. El modo simple me permite llevar mis gastos del hogar sin complicaciones. El tutor educativo es genial.",
    estrellas: 5,
  },
];

const faqs = [
  {
    question: "¿Necesito conexión a internet?",
    answer: "No. Cap Finanzas funciona 100% offline. Solo se requiere internet para el Tutor Educativo con IA, Chat Financiero y las Bolsas en Vivo.",
  },
  {
    question: "¿Dónde se guardan mis datos?",
    answer: "Todos tus datos se guardan localmente en tu dispositivo. Nunca se envían a servidores externos.",
  },
  {
    question: "¿Qué incluye la prueba gratuita?",
    answer: "La prueba de 30 días incluye acceso completo a todas las funciones: ambos modos, Tutor Educativo, Chat Financiero y Bolsas en Vivo.",
  },
  {
    question: "¿Necesito una licencia o código para descargar?",
    answer: "Sí. Los 30 días de prueba son gratis, pero necesitas activar tu licencia para descargar el programa. Si ya pagaste, usa el código que recibiste por correo. Si aún no compras, elige un plan abajo.",
  },
  {
    question: "¿Hay pagos mensuales o anuales?",
    answer: "No. La licencia Simples es un pago único permanente ($20 USD). La Empresarial cuesta $100 USD (pago único, permanente). Sin suscripciones.",
  },
  {
    question: "¿Qué incluye la licencia?",
    answer: "Todo: Finanzas Simples, Contabilidad con partida doble, Tutor IA, Chat Financiero, Bolsas en Vivo, hasta 5 cuentas base (+extras por referidos) y hasta 50 perfiles por instalación.",
  },
];

// ============================================================================
// COMPONENTE: Botón de descarga con verificación de licencia
// ============================================================================
function DownloadButton({ label, icon: Icon, href, disabled, disabledReason, onClick }: {
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  href: string;
  disabled?: boolean;
  disabledReason?: string;
  onClick?: () => void;
}) {
  const { status } = useLicense();
  const hasAccess = status === "active" || status === "trial";

  // Verificar si se aceptaron los términos de descarga
  const terminosAceptados = localStorage.getItem("cap-finanzas-terminos-aceptados") === "1";

  const handleClick = (e: React.MouseEvent) => {
    if (!hasAccess) {
      e.preventDefault();
      return;
    }
    if (!terminosAceptados) {
      e.preventDefault();
      window.location.href = "/terminos-descarga";
      return;
    }
    onClick?.();
  };

  return (
    <Button
      size="lg"
      variant={hasAccess ? "default" : "secondary"}
      className="w-full gap-2 h-12 px-4 flex items-center justify-center text-base shadow-lg transition-all"
      disabled={!hasAccess || !terminosAceptados}
      onClick={handleClick}
      asChild
    >
      <a
        href={hasAccess && terminosAceptados ? href : "#"}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
      >
        <Icon className="h-5 w-5" />
        {!terminosAceptados ? "Aceptar términos y descargar" : label}
      </a>
      {!hasAccess && (
        <span className="text-xs text-muted-foreground ml-2">
          {disabledReason || "Requiere licencia activa"}
        </span>
      )}
      {!terminosAceptados && hasAccess && (
        <span className="text-xs text-amber-600 ml-2">
          ⚠️ Requiere aceptar términos antes de descargar
        </span>
      )}
    </Button>
  );
}

// ============================================================================
// COMPONENTE: Imagen con borde y sombra suave
// ============================================================================
function AppScreenshot({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-xl border border-shadow shadow-sm ${className}`}>
      <img src={src} alt={alt} className="block w-full h-auto max-h-[400px] object-cover" loading="lazy" />
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
        <span className="text-xs font-medium text-white">{alt}</span>
      </div>
    </div>
  );
}

// ============================================================================
// SECCIÓN: HERO CON VIDEO CORTO
// ============================================================================
function HeroSection() {
  const { status } = useLicense();
  const hasAccess = status === "active" || status === "trial";

  return (
    <section className="relative overflow-hidden min-h-[85vh] flex items-center">
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-accent/10" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/5 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />
      </div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center max-w-6xl mx-auto">

          {/* Columna izquierda: copy + CTA */}
          <div className="space-y-6">
            <Badge variant="secondary" className="px-4 py-1.5 text-sm animate-fade-in flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" />
              30 días de prueba gratis — Acceso completo
            </Badge>

            <h1 className="text-5xl md:text-7xl font-extrabold mb-6 tracking-tight leading-tight">
              Controla tu dinero sin suscripciones mensuales
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-lg leading-relaxed">
              Cap Finanzas es tu programa de finanzas personales y contabilidad 100% offline.
              Pago único, tus datos quedan en tu computadora, sin servidor externo.
            </p>

            <div className="flex flex-col gap-4">
              <DownloadButton
                label="Descargar para Windows"
                icon={Download}
                href={downloads.windows}
                disabledReason="Activa tu licencia o inicia la prueba gratuita"
              />
              <DownloadButton
                label="Ver video de 60 segundos"
                icon={Play}
                href="#"
                onClick={() => {}}
              />
            </div>

            <p className="text-sm text-muted-foreground mt-4 flex items-center gap-2">
              <Check className="h-4 w-4 text-success" />
              <span>Windows 10/11 · Android 8+ · Datos en tu dispositivo</span>
            </p>

            {!hasAccess && (
              <div className="mt-6 p-4 rounded-lg bg-amber-50 border border-amber-100">
                <AlertTriangle className="h-4 w-4 text-amber-600 mr-2" />
                <span className="text-sm text-amber-800">
                  Para descargar el programa necesitas una licencia activa.{" "}
                  <button className="text-primary hover:underline font-medium ml-1">Compra tu licencia aquí</button>
                </span>
              </div>
            )}
          </div>

          {/* Columna derecha: video corto embebido */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-primary via-accent rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000" />
            <div className="relative rounded-2xl bg-background overflow-hidden shadow-2xl border border-border">
              <video
                src="/ads/reel_capfinanzas_corto.mp4"
                className="w-full h-auto block aspect-video"
                autoPlay
                muted
                loop
                playsInline
                poster="/og-image.jpg"
              >
                Tu navegador no soporta video.
              </video>
              <div className="absolute bottom-4 right-4 bg-background/90 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-medium text-foreground border border-border">
                <Film className="h-3.5 w-3.5 mr-1.5" /> Vista rápida (60s)
              </div>
            </div>
            <p className="text-center text-xs text-muted-foreground mt-2">
              Video demostrativo real de la aplicación en uso
            </p>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <ChevronDown className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
      </div>
    </section>
  );
}

// ============================================================================
// SECCIÓN: STATS
// ============================================================================
function StatsSection() {
  return (
    <section className="py-16 bg-muted/30 border-y">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto text-center">
          <div className="p-6 bg-white rounded-xl border border-border shadow-sm">
            <div className="text-3xl md:text-4xl font-bold text-primary">30</div>
            <p className="text-sm text-muted-foreground mt-2">días de prueba gratis</p>
            <p className="text-xs text-muted-foreground mt-1">Acceso completo, sin tarjeta</p>
          </div>
          <div className="p-6 bg-white rounded-xl border border-border shadow-sm">
            <div className="text-3xl md:text-4xl font-bold text-primary">$20</div>
            <p className="text-sm text-muted-foreground mt-2">USD pago único</p>
            <p className="text-xs text-muted-foreground mt-1">Licencia permanente Simple</p>
          </div>
          <div className="p-6 bg-white rounded-xl border border-border shadow-sm">
            <div className="text-3xl md:text-4xl font-bold text-primary">$100</div>
            <p className="text-sm text-muted-foreground mt-2">USD pago único</p>
            <p className="text-xs text-muted-foreground mt-1">Licencia permanente Negocios</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SECCIÓN: DESCARGAS SEPARADAS (PC vs Celular)
// ============================================================================
function DownloadsSection() {
  const { status } = useLicense();
  const hasAccess = status === "active" || status === "trial";

  return (
    <section className="py-20 bg-white border-y">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4">
            Descargas
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Descarga Cap Finanzas</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Elige tu dispositivo. La descarga solo está disponible si tienes una
            licencia activa o prueba gratuita vigente.
          </p>
        </div>

        {/* SECCIÓN: PC */}
        <div className="mb-16">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Monitor className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">Para tu computadora</h3>
              <p className="text-sm text-muted-foreground">
                Instalador nativo para Windows, Mac o Linux.
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-4 max-w-md mx-auto">
            <DownloadButton
              label="Windows (.exe)"
              icon={Download}
              href={downloads.windows}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
            <DownloadButton
              label="Mac (.dmg)"
              icon={Apple}
              href={downloads.mac}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
            <DownloadButton
              label="Linux (.AppImage)"
              icon={Terminal}
              href={downloads.linux}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
          </div>
        </div>

        {/* SECCIÓN: CELULAR */}
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <Smartphone className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-foreground">Para tu celular</h3>
              <p className="text-sm text-muted-foreground">
                Instalador para Android (APK).
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-4 max-w-md mx-auto">
            <DownloadButton
              label="Android (APK)"
              icon={Smartphone}
              href={downloads.android}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
          </div>
        </div>

        {!hasAccess && (
          <div className="mt-12 p-6 rounded-xl bg-amber-50 border border-amber-100 text-center">
            <AlertTriangle className="h-5 w-5 text-amber-600 mx-auto mb-3" />
            <h4 className="font-bold text-amber-900 mb-2">Se requiere licencia para descargar</h4>
            <p className="text-sm text-amber-800 mb-4">
              Los instaladores solo se descargan una vez activada tu licencia o iniciada la prueba gratuita de 30 días.
            </p>
            <Button
              variant="default"
              className="w-full md:w-auto"
              onClick={() => {}}
            >
              Ver planes y precios
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================================
// SECCIÓN: POR DENTRO DEL PROGRAMA (capturas reales)
// ============================================================================
function InsideProgramSection() {
  const modoSimple = [
    { src: "/ads/capturas_modulos/01_personal_dashboard.png", alt: "Dashboard personal — resumen de finanzas" },
    { src: "/ads/capturas_modulos/sim_presupuesto.png", alt: "Presupuesto mensual claro y sencillo" },
    { src: "/ads/capturas_modulos/sim_calendario.png", alt: "Calendario de vencimientos y recordatorios" },
  ];

  const modoNegocios = [
    { src: "/ads/capturas_modulos/04_empresarial_dashboard.png", alt: "Dashboard empresarial con KPIs" },
    { src: "/ads/capturas_modulos/05_empresarial_libro_diario.png", alt: "Libro Diario por partida doble" },
    { src: "/ads/capturas_modulos/06_empresarial_balance.png", alt: "Balance General automático" },
  ];

  return (
    <section className="py-20 bg-white border-y">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4">
            Por dentro del programa
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ve cómo se ve en uso real</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Capturas reales de la aplicación. Dos modos, una sola aplicación, datos siempre en tu dispositivo.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Modo Simple */}
          <div className="space-y-8">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                <PiggyBank className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">Modo Simple</h3>
                <p className="text-sm text-muted-foreground">Para finanzas personales y del hogar</p>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {modoSimple.map((img, i) => (
                <AppScreenshot key={i} src={img.src} alt={img.alt} />
              ))}
            </div>
          </div>

          {/* Modo Negocios */}
          <div className="space-y-8">
            <div className="flex items-center gap-4 mb-2">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">Modo Negocios</h3>
                <p className="text-sm text-muted-foreground">Contabilidad completa para tu empresa</p>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              {modoNegocios.map((img, i) => (
                <AppScreenshot key={i} src={img.src} alt={img.alt} />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <p className="text-xs text-muted-foreground max-w-2xl mx-auto">
            Todas las capturas son de la versión real de Cap Finanzas. Descarga y pruébalo gratis durante 30 días.
          </p>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SECCIÓN: CARACTERÍSTICAS CON IMAGEN REAL
// ============================================================================
const featuresWithImage = [
  {
    title: "Control Total de Gastos",
    description: "Registra todos tus ingresos y gastos con categorías personalizables. Todo queda en tu dispositivo.",
    image: "/ads/capturas_modulos/02_personal_transacciones.png",
    imageAlt: "Pantalla de transacciones",
    icon: DollarSign,
    gradient: "from-emerald-500/20 to-emerald-600/5",
    iconColor: "text-emerald-600",
  },
  {
    title: "Gráficos y Reportes",
    description: "Visualiza tu situación financiera con gráficos intuitivos y exporta a Excel o PDF cuando lo necesites.",
    image: "/ads/capturas_modulos/neg_bi.png",
    imageAlt: "Panel de inteligencia de negocio",
    icon: BarChart3,
    gradient: "from-blue-500/20 to-blue-600/5",
    iconColor: "text-blue-600",
  },
  {
    title: "Contabilidad Profesional",
    description: "Libro Diario, Libro Mayor, Balance y Estado de Resultados con partida doble real.",
    image: "/ads/capturas_modulos/05_empresarial_libro_diario.png",
    imageAlt: "Libro Diario contable",
    icon: Calculator,
    gradient: "from-amber-500/20 to-amber-600/5",
    iconColor: "text-amber-600",
  },
];

function FeaturesWithImageSection() {
  return (
    <section className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-3 gap-8">
          {featuresWithImage.map((feature, index) => (
            <div
              key={index}
              className={`group relative rounded-2xl overflow-hidden border border-shadow bg-white shadow-sm transition-all hover:shadow-lg`}
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={feature.image}
                  alt={feature.imageAlt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 backdrop-blur text-sm font-medium text-foreground border border-white/50`}>
                    <feature.icon className="h-4 w-4" /> {feature.title}
                  </div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SECCIÓN: COMPARATIVA CON COMPETIDORES
// ============================================================================
const competitors = [
  {
    nombre: "Cap Finanzas",
    tipo: "Pago único",
    precio: "$20 / $100",
    offline: <Check className="h-4 w-4 text-success" />,
    sinSuscripcion: <Check className="h-4 w-4 text-success" />,
    contabilidad: <Check className="h-4 w-4 text-success" />,
    datosLocales: <Check className="h-4 w-4 text-success" />,
    tutorIA: <Check className="h-4 w-4 text-success" />,
    esDestacado: true,
  },
  {
    nombre: "Mint",
    tipo: "Gratis (con ads)",
    precio: "Gratis",
    offline: <X className="h-4 w-4 text-muted-foreground" />,
    sinSuscripcion: <Check className="h-4 w-4 text-success" />,
    contabilidad: <X className="h-4 w-4 text-muted-foreground" />,
    datosLocales: <X className="h-4 w-4 text-muted-foreground" />,
    tutorIA: <X className="h-4 w-4 text-muted-foreground" />,
    esDestacado: false,
  },
  {
    nombre: "YNAB",
    tipo: "Suscripción",
    precio: "$14.99/mes",
    offline: <X className="h-4 w-4 text-muted-foreground" />,
    sinSuscripcion: <X className="h-4 w-4 text-muted-foreground" />,
    contabilidad: <X className="h-4 w-4 text-muted-foreground" />,
    datosLocales: <X className="h-4 w-4 text-muted-foreground" />,
    tutorIA: <X className="h-4 w-4 text-muted-foreground" />,
    esDestacado: false,
  },
  {
    nombre: "Excel",
    tipo: "Manual",
    precio: "Suscripción Office",
    offline: <Check className="h-4 w-4 text-success" />,
    sinSuscripcion: <X className="h-4 w-4 text-muted-foreground" />,
    contabilidad: <X className="h-4 w-4 text-muted-foreground" />,
    datosLocales: <Check className="h-4 w-4 text-success" />,
    tutorIA: <X className="h-4 w-4 text-muted-foreground" />,
    esDestacado: false,
  },
];

function ComparisonSection() {
  return (
    <section className="py-20 bg-white border-y">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <Badge variant="outline" className="mb-4">
            Comparativa
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">¿Por qué Cap Finanzas?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Comparamos lo que importa cuando eliges cómo manejar tu dinero.
          </p>
        </div>

        <div className="overflow-x-auto border rounded-xl shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-background">
                <th className="p-4 text-left font-semibold text-muted-foreground">Característica</th>
                {competitors.map((c) => (
                  <th key={c.nombre} className={`p-4 text-center font-semibold ${c.esDestacado ? "text-primary" : "text-muted-foreground"}`}>
                    {c.nombre}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Modelo de pago", key: "tipo" },
                { label: "Precio", key: "precio" },
                { label: "Funciona 100% offline", key: "offline" },
                { label: "Sin suscripción mensual", key: "sinSuscripcion" },
                { label: "Contabilidad partida doble", key: "contabilidad" },
                { label: "Datos guardados en tu PC", key: "datosLocales" },
                { label: "Tutor con IA integrado", key: "tutorIA" },
              ].map((row) => (
                <tr key={row.label} className="border-t">
                  <td className="p-4 font-medium text-foreground">{row.label}</td>
                  {competitors.map((c) => {
                    const cell = c[row.key];
                    return (
                      <td key={c.nombre} className={`p-4 text-center ${c.esDestacado ? "bg-primary/5" : ""}`}>
                        {cell}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-8 text-xs text-muted-foreground text-center max-w-2xl mx-auto">
          Comparativa basada en información pública de cada producto. Precios en USD, pueden variar por región.
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// SECCIÓN: PRICING
// ============================================================================
function PricingSection() {
  return (
    <section className="py-20 bg-white" id="precios">
      <div className="container mx-auto px-4">
        <div className="text-center mb-14">
          <Badge variant="outline" className="mb-4">
            Precios
          </Badge>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Pago Único, Tuyo Para Siempre</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Prueba de 30 días con acceso completo. Después, eliges tu licencia permanente.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Simple */}
          <Card className="p-8 border border-border hover:shadow-xl transition-shadow">
            <CardHeader className="text-center pb-6">
              <Badge className="mx-auto">Modo Simple</Badge>
              <CardTitle className="text-2xl">Para personas</CardTitle>
              <CardDescription>
                Controla tus gastos personales, presupuesto y ahorro.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-bold text-primary">$20</span>
                <span className="text-sm text-muted-foreground">USD</span>
              </div>
              <p className="text-sm text-muted-foreground">Pago único. Licencia permanente.</p>
              <ul className="space-y-3 text-sm">
                {["Registro de ingresos y gastos", "Presupuestos y categorías", "Calendario de vencimientos", "Gráficos y resúmenes", "Tutor Educativo (IA)"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" /> {f}
                  </li>
                ))}
              </ul>
              <Button
                className="w-full bg-primary text-primary-foreground"
                onClick={() => {}}
              >
                Elegir Simple — $20
              </Button>
            </CardContent>
          </Card>

          {/* Negocios */}
          <Card className="p-8 border-2 border-primary shadow-lg shadow-primary/10 relative">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary px-3 py-1 rounded-full text-xs font-bold text-primary-foreground uppercase">
              Más popular
            </div>
            <CardHeader className="text-center pb-6">
              <Badge className="mx-auto">Modo Negocios</Badge>
              <CardTitle className="text-2xl">Para emprendimientos</CardTitle>
              <CardDescription>
                Contabilidad completa: libro diario, balance, inventario, facturación.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-baseline gap-1">
                <span className="text-5xl font-bold text-primary">$100</span>
                <span className="text-sm text-muted-foreground">USD</span>
              </div>
              <p className="text-sm text-muted-foreground">Pago único. Licencia permanente.</p>
              <ul className="space-y-3 text-sm">
                {["Todo lo de Modo Simple", "Partida doble (Libro Diario/Mayor)", "Balance y Estado de Resultados", "Inventario, RRHH, Banca, Facturación", "CRM e Inteligencia de Negocio"].map((f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" /> {f}
                  </li>
                ))}
              </ul>
              <Button
                className="w-full bg-primary text-primary-foreground"
                onClick={() => {}}
              >
                Elegir Negocios — $100
              </Button>
            </CardContent>
          </Card>
        </div>

        <p className="text-center mt-8 text-sm text-muted-foreground">
          ¿Ya tienes un código de licencia?{" "}
          <button className="text-primary hover:underline font-medium">
            Activar aquí
          </button>
        </p>
      </div>
    </section>
  );
}

// ============================================================================
// SECCIÓN: STICKY CTA BAR
// ============================================================================
function StickyCTABar() {
  const { status } = useLicense();
  const hasAccess = status === "active" || status === "trial";

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur border-t border-shadow px-4 py-3 shadow-2xl">
      <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Download className="h-5 w-5 text-primary" />
          <span className="font-semibold">¿Listo para controlar tu dinero?</span>
        </div>
        <DownloadButton
          label="Descargar para Windows"
          icon={Download}
          href={downloads.windows}
          disabledReason="Activa tu licencia o inicia la prueba gratuita"
        />
      </div>
    </div>
  );
}

export default function LandingPage() {
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [activationOpen, setActivationOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [newsletterMessage, setNewsletterMessage] = useState("");

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || newsletterStatus === "loading") return;

    setNewsletterStatus("loading");
    setNewsletterMessage("");

    try {
      const { data, error } = await supabase.functions.invoke("capture-lead", {
        body: {
          email: newsletterEmail,
          source: "landing_newsletter",
          metadata: { page: window.location.pathname, referrer: document.referrer || "direct" },
        },
      });

      if (error) throw error;

      if (data?.is_new) {
        setNewsletterStatus("success");
        setNewsletterMessage("¡Suscripción confirmada! Revisa tu email para el mensaje de bienvenida 🎉");
        setNewsletterEmail("");
      } else {
        setNewsletterStatus("success");
        setNewsletterMessage("Ya estás suscrito. ¡Gracias por seguir con nosotros!");
      }
    } catch (err) {
      setNewsletterStatus("error");
      setNewsletterMessage("Error al suscribir. Inténtalo de nuevo o escríbenos a pierresshop48@gmail.com");
      console.error("Newsletter error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-background relative">
      <SeoHead
        title="Cap Finanzas — Contabilidad personal offline y privada"
        description="Software de finanzas personales y contabilidad 100% offline y privado. Probá 30 días gratis y seguí con una licencia única (Simple o Completa). Pago único, sin suscripciones."
        path="/"
      />

      <HeroSection />
      <StatsSection />
      <DownloadsSection />
      <InsideProgramSection />
      <FeaturesWithImageSection />
      <ComparisonSection />
      <PricingSection />
      <TestimonialsSection testimonios={testimonios} />
      <FAQSection faqs={faqs} />

      {/* CTA Final */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-accent/5" />
        <div className="container mx-auto px-4 text-center relative">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">¿Listo para organizar tus finanzas?</h2>
          <p className="text-muted-foreground mb-10 max-w-xl mx-auto text-lg">
            Descarga Cap Finanzas gratis y comienza tu prueba de 30 días con acceso completo.
          </p>
          <div className="flex flex-col gap-4 justify-center max-w-md mx-auto">
            <DownloadButton
              label="Descargar para Windows"
              icon={Download}
              href={downloads.windows}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
            <DownloadButton
              label="Descargar para Mac"
              icon={Apple}
              href={downloads.mac}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
            <DownloadButton
              label="Descargar para Linux"
              icon={Terminal}
              href={downloads.linux}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
            <DownloadButton
              label="Descargar Android APK"
              icon={Smartphone}
              href={downloads.android}
              disabledReason="Activa tu licencia o inicia la prueba gratuita"
            />
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-20 bg-muted/30" id="newsletter">
        <div className="container mx-auto px-4">
          <div className="max-w-xl mx-auto text-center">
            <Badge variant="outline" className="mb-4">
              Newsletter
            </Badge>
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Recibe consejos financieros en tu bandeja</h2>
            <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
              Únete a usuarios que reciben trucos de ahorro, actualizaciones de la app y contenido exclusivo cada semana. Sin spam, solo valor.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="w-full max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <Label htmlFor="newsletter-email" className="sr-only">Email</Label>
                  <Input
                    id="newsletter-email"
                    type="email"
                    placeholder="tu@email.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    disabled={newsletterStatus === "loading" || newsletterStatus === "success"}
                    className="h-12 text-base"
                    required
                    autoComplete="email"
                  />
                </div>
                <Button
                  type="submit"
                  size="lg"
                  className="h-12 px-6 gap-2"
                  disabled={newsletterStatus === "loading" || newsletterStatus === "success" || !newsletterEmail}
                >
                  {newsletterStatus === "loading" ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Suscribiendo...
                    </>
                  ) : newsletterStatus === "success" ? (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      Suscrito
                    </>
                  ) : (
                    <>
                      <Mail className="h-5 w-5" />
                      Suscribirme
                    </>
                  )}
                </Button>
              </div>
              {newsletterMessage && (
                <p
                  className={`mt-3 text-sm text-center ${newsletterStatus === "error" ? "text-destructive" : "text-primary"}`}
                  role="status"
                  aria-live="polite"
                >
                  {newsletterStatus === "error" ? (
                    <>
                      <AlertCircle className="h-4 w-4 inline-block mr-1" />
                      {newsletterMessage}
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 inline-block mr-1" />
                      {newsletterMessage}
                    </>
                  )}
                </p>
              )}
              <p className="mt-2 text-xs text-center text-muted-foreground">
                Sin spam. Solo 1 email/semana.{" "}
                <a href="/privacidad" className="underline hover:text-foreground">Política de privacidad</a>
                {" · "}
                <a href="mailto:pierresshop48@gmail.com" className="underline hover:text-foreground">Dar de baja</a>
              </p>
            </form>
          </div>
        </div>
      </section>

      {/* Cualidades completas */}
      <CualidadesSection />

      {/* Contact */}
      <section className="py-16 bg-muted/30" id="soporte">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">¿Necesitas ayuda?</h2>
          <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
            Estamos aquí para ayudarte. Escríbenos y te responderemos lo antes posible.
          </p>
          <Button size="lg" variant="outline" className="gap-2" asChild>
            <a href="mailto:pierresshop48@gmail.com">
              <Mail className="h-5 w-5" />
              pierresshop48@gmail.com
            </a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              <span className="font-semibold">Cap Finanzas</span>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
              <a href="#precios" className="hover:text-foreground transition-colors">Precios</a>
              <a href="#faq" className="hover:text-foreground transition-colors">FAQ</a>
              <a href="/privacidad" className="hover:text-foreground transition-colors">Privacidad</a>
              <a href="/terminos" className="hover:text-foreground transition-colors">Términos</a>
              <a href="mailto:pierresshop48@gmail.com" className="hover:text-foreground transition-colors flex items-center gap-1">
                <Mail className="h-4 w-4" /> Soporte
              </a>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Cap Finanzas. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>

      <StickyCTABar />

      <PurchaseDialog
        open={purchaseOpen}
        onOpenChange={setPurchaseOpen}
        onActivate={() => {
          setPurchaseOpen(false);
          setActivationOpen(true);
        }}
      />
      <ActivationDialog open={activationOpen} onOpenChange={setActivationOpen} />
    </div>
  );
}