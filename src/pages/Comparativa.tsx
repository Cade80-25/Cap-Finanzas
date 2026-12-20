import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Check, X, ArrowRight, Calculator, DollarSign, Users, Shield, Monitor, Film } from "lucide-react";

const URL = "https://capfinanzas.com/comparativa";

type CompKey =
  | "cap"
  | "fintonic"
  | "mobills"
  | "monefy"
  | "excel"
  | "quickbooks"
  | "xero";

const COMPETITORS: {
  key: CompKey;
  name: string;
  highlight?: boolean;
  logo?: string;
}[] = [
  { key: "cap", name: "Cap Finanzas", highlight: true },
  { key: "fintonic", name: "Fintonic" },
  { key: "mobills", name: "Mobills" },
  { key: "monefy", name: "Monefy" },
  { key: "excel", name: "Excel / Hojas de cálculo" },
  { key: "quickbooks", name: "QuickBooks Online" },
  { key: "xero", name: "Xero" },
];

const ROWS: {
  label: string;
  valores: Record<CompKey, string | boolean>;
  icono?: typeof Check;
}[] = [
  {
    label: "Modelo de pago",
    valores: {
      cap: "Pago único",
      fintonic: "Suscripción",
      mobills: "Suscripción",
      monefy: "Freemium / Pago",
      excel: "Suscripción Office",
      quickbooks: "Suscripción mensual",
      xero: "Suscripción mensual",
    },
  },
  {
    label: "Precio inicial (USD)",
    valores: {
      cap: "$20 (Simples) / $100 (Empresarial)",
      fintonic: "~$8–$15 / mes",
      mobills: "~$4–$9 / mes",
      monefy: "Gratis con anuncios / Pro ~$6 / mes",
      excel: "~$7–$15 / mes (Office 365)",
      quickbooks: "$38 / mes (Simple Start)",
      xero: "$20 / mes (Early)",
    },
  },
  {
    label: "Costo estimado 2 años",
    valores: {
      cap: "$20 (una sola vez, para siempre)",
      fintonic: "~$192–$360",
      mobills: "~$96–$216",
      monefy: "~$144 (Pro)",
      excel: "~$168–$360",
      quickbooks: "~$912",
      xero: "~$480",
    },
  },
  {
    label: "Funciona 100% offline",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: true,
      excel: true,
      quickbooks: false,
      xero: false,
    },
  },
  {
    label: "Datos en tu dispositivo",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: true,
      excel: true,
      quickbooks: false,
      xero: false,
    },
  },
  {
    label: "Contabilidad de partida doble",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: "Manual",
      quickbooks: true,
      xero: true,
    },
  },
  {
    label: "Libro Diario, Mayor, Balance, EEFF",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: "Manual",
      quickbooks: true,
      xero: true,
    },
  },
  {
    label: "Facturación y recibos",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: "Manual",
      quickbooks: true,
      xero: true,
    },
  },
  {
    label: "Gestión de documentos (PDF/fotos)",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: false,
      quickbooks: true,
      xero: true,
    },
  },
  {
    label: "Sincronización bancaria automática",
    valores: {
      cap: true,
      fintonic: true,
      mobills: true,
      monefy: false,
      excel: false,
      quickbooks: true,
      xero: true,
    },
  },
  {
    label: "Multi-usuario (red cerrada empresa)",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: false,
      quickbooks: true,
      xero: true,
    },
  },
  {
    label: "Tutor financiero con IA",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: false,
      quickbooks: false,
      xero: false,
    },
  },
  {
    label: "App de escritorio (Windows)",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: true,
      quickbooks: false,
      xero: false,
    },
  },
  {
    label: "Sin anuncios, sin telemetría",
    valores: {
      cap: true,
      fintonic: false,
      mobills: false,
      monefy: false,
      excel: true,
      quickbooks: true,
      xero: true,
    },
  },
];

const FAQ = [
  {
    q: "¿Cap Finanzas es realmente más barato que la competencia?",
    a: "Sí. La licencia Simples de Cap Finanzas es un pago único de $20 USD de por vida. La Empresarial cuesta $100 USD (pago único, permanente). Competidores como QuickBooks ($38/mes) o Xero ($20/mes) cobran cada mes: en menos de un año ya pagaste más que Cap Finanzas para siempre.",
  },
  {
    q: "¿Qué pasa con mis datos si la empresa cierra?",
    a: "Con Cap Finanzas no pasa nada: tus datos están en tu dispositivo. Funciona 100% offline. Con Fintonic, Mobills, QuickBooks o Xero, si el servicio cierra o dejas de pagar, pierdes acceso a tu información.",
  },
  {
    q: "¿Cuál es mejor para llevar contabilidad de un emprendimiento o pyme?",
    a: "Cap Finanzas es el único de la comparativa que combina contabilidad de partida doble completa (Libro Diario, Mayor, Balance, Estado de Resultados) con pago único y funcionamiento offline. QuickBooks y Xero tienen contabilidad pero exigen suscripción mensual permanente.",
  },
  {
    q: "¿Cap Finanzas tiene sincronización bancaria?",
    a: "Sí. Cap Finanzas permite conectar cuentas bancarias para importar movimientos automáticamente en una red cerrada de empresa. Hasta 5 usuarios sin costo adicional, y $5 USD por cada usuario extra mensual.",
  },
  {
    q: "¿Puedo facturar y gestionar recibos/facturas en PDF?",
    a: "Sí. Cap Finanzas incluye módulo de facturación (facturas, notas de crédito/débito) y gestión documental para subir recibos, boletas y facturas en PDF o imagen, con extracción de datos simulada (OCR).",
  },
];

function Cell({ value }: { value: string | boolean }) {
  if (value === true) return <Check className="h-5 w-5 text-emerald-600 mx-auto" />;
  if (value === false) return <X className="h-5 w-5 text-muted-foreground/50 mx-auto" />;
  return <span className="text-xs text-foreground">{value}</span>;
}

export default function Comparativa() {
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "Cap Finanzas",
    description:
      "Software de finanzas personales y contabilidad 100% offline. Licencia Simples $20 USD único o Empresarial $100 USD único. Ambas permanentes. Incluye sincronización bancaria, multi-usuario empresa y gestión documental.",
    brand: { "@type": "Brand", name: "Cap Finanzas" },
    offers: {
      "@type": "Offer",
      price: "20",
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url: URL,
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Cap Finanzas vs Competidores — Comparativa de precios y cualidades</title>
        <meta
          name="description"
          content="Comparativa honesta de Cap Finanzas frente a Fintonic, Mobills, Monefy, Excel, QuickBooks y Xero. Precios reales, offline, contabilidad de partida doble, multi-usuario empresa y más."
        />
        <link rel="canonical" href={URL} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={URL} />
        <meta
          property="og:title"
          content="Comparativa: Cap Finanzas vs Fintonic, Mobills, Monefy, Excel, QuickBooks y Xero"
        />
        <meta
          property="og:description"
          content="¿Qué app de finanzas conviene más? Comparativa cara a cara: precios reales, offline, contabilidad y privacidad."
        />
        <script type="application/ld+json">{JSON.stringify(productLd)}</script>
      </Helmet>

      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/landing" className="flex items-center gap-2 font-semibold">
            <Calculator className="h-5 w-5 text-primary" />
            Cap Finanzas
          </Link>
          <Button asChild size="sm">
            <Link to="/landing#precios">
              Ver precios <ArrowRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="py-12 md:py-16">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="text-center mb-10">
            <Badge variant="outline" className="mb-4">
              Comparativa 2025
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold mb-4">
              Cap Finanzas vs la competencia
            </h1>
            <p className="text-muted-foreground max-w-3xl mx-auto text-lg">
              Comparativa honesta con precios reales de 2025. Cap Finanzas es pago
              único y permanente; la competencia cobra suscripciones mensuales que
              se acumulan año tras año.
            </p>
          </div>

          <Card className="overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left p-3 font-semibold">Característica</th>
                    {COMPETITORS.map((c) => (
                      <th
                        key={c.key}
                        className={`p-3 text-center font-semibold ${
                          c.highlight ? "text-primary" : "text-muted-foreground"
                        }`}
                      >
                        {c.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {ROWS.map((row, i) => (
                    <tr key={i} className="border-t">
                      <td className="p-3 font-medium">{row.label}</td>
                      {COMPETITORS.map((c) => (
                        <td
                          key={c.key}
                          className={`p-3 text-center ${
                            c.highlight ? "bg-primary/5" : ""
                          }`}
                        >
                          <Cell value={row.valores[c.key]} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <p className="text-xs text-muted-foreground mt-3 text-center max-w-4xl mx-auto">
            Precios basados en planes públicos publicados por cada proveedor al
            momento de esta comparación. Pueden variar por país y plan. Verificá
            siempre en la web oficial de cada producto.
          </p>

          <div className="text-center mt-12 mb-16">
            <Button size="lg" asChild>
              <Link to="/landing#precios">
                Probar Cap Finanzas gratis 30 días{" "}
                <ArrowRight className="h-5 w-5 ml-1" />
              </Link>
            </Button>
          </div>

          <h2 className="text-2xl md:text-3xl font-bold mb-6 text-center">
            Preguntas frecuentes
          </h2>
          <div className="space-y-3 max-w-3xl mx-auto">
            {FAQ.map((f, i) => (
              <Card key={i}>
                <CardHeader>
                  <CardTitle className="text-base">{f.q}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{f.a}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground">
        <Link to="/landing" className="hover:text-foreground">
          Volver al inicio
        </Link>
        <span className="mx-2">·</span>
        <Link to="/aprender" className="hover:text-foreground">
          Aprender
        </Link>
        <span className="mx-2">·</span>
        <Link to="/privacidad" className="hover:text-foreground">
          Privacidad
        </Link>
      </footer>
    </div>
  );
}
