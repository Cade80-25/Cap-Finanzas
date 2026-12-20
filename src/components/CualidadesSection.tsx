import {
  Download,
  Shield,
  Calculator,
  BarChart3,
  Users,
  Banknote,
  FileText,
  Monitor,
  TrendingUp,
  Lock,
  Sparkles,
  PiggyBank,
  Calendar,
  BookOpen,
  Wallet,
  Building2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CAP_FINANZAS_CUALIDADES,
  CAP_FINANZAS_PRECIOS_COMPETIDORES,
} from "@/lib/cualidades-cap-finanzas";

const { modoSimple, modoEmpresarial, comparativa, video } = CAP_FINANZAS_CUALIDADES;

const ICONO_MAP: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  DollarSign: Download,
  PiggyBank: PiggyBank,
  Calendar: Calendar,
  TrendingUp: TrendingUp,
  BookOpen: BookOpen,
  Wallet: Wallet,
  BarChart3: BarChart3,
  Shield: Shield,
  Calculator: Calculator,
  FileText: FileText,
  Monitor: Monitor,
  Users: Users,
  Banknote: Banknote,
  Building2: Building2,
  Lock: Lock,
  Sparkles: Sparkles,
};

function Caracteristica({ titulo, descripcion, icono }: {
  titulo: string;
  descripcion: string;
  icono: string;
}) {
  const Icon = ICONO_MAP[icono] || Download;
  return (
    <div className="p-6 rounded-xl border border-shadow bg-white/50 backdrop-blur-sm shadow-sm">
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="font-bold text-lg mb-2">{titulo}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{descripcion}</p>
    </div>
  );
}

export default function CualidadesSection() {
  return (
    <section className="py-24 bg-white border-y" id="cualidades">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4">
            Todo lo que incluye Cap Finanzas
          </Badge>
          <h2 className="text-3xl md:text-5xl font-bold mb-2">
            Cualidades para personas y empresas
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
            Dos modos en una sola aplicación. Elige el que necesites o usa ambos.
          </p>
        </div>

        {/* Modo Simple */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold text-foreground">{modoSimple.nombre}</h3>
              <p className="text-muted-foreground">{modoSimple.subtitulo}</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold text-primary">{modoSimple.precio}</span>
              <p className="text-xs text-muted-foreground">{modoSimple.tipoPrecio}</p>
            </div>
          </div>
          <p className="text-muted-foreground mb-8 max-w-xl">{modoSimple.descripcion}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {modoSimple.caracteristicas.map((f, i) => (
              <Caracteristica key={i} {...f} />
            ))}
          </div>
        </div>

        {/* Modo Empresarial */}
        <div className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-bold text-foreground">{modoEmpresarial.nombre}</h3>
              <p className="text-muted-foreground">{modoEmpresarial.subtitulo}</p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-bold text-primary">{modoEmpresarial.precio}</span>
              <p className="text-xs text-muted-foreground">{modoEmpresarial.tipoPrecio}</p>
            </div>
          </div>
          <p className="text-muted-foreground mb-8 max-w-xl">{modoEmpresarial.descripcion}</p>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {modoEmpresarial.caracteristicas.map((f, i) => (
              <Caracteristica key={i} {...f} />
            ))}
          </div>
        </div>

        {/* Comparativa de precios */}
        <div className="mb-16">
          <div className="text-center mb-8">
            <Badge variant="outline" className="mb-4">
              Comparativa 2025
            </Badge>
            <h3 className="text-2xl font-bold text-foreground">{comparativa.titulo}</h3>
            <p className="text-muted-foreground max-w-xl mx-auto">{comparativa.subtitulo}</p>
          </div>
          <div className="overflow-x-auto border rounded-xl shadow-sm">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-muted/50">
                  <th className="p-3 font-semibold text-left">Característica</th>
                  <th className="p-3 font-semibold text-center text-primary">Cap Finanzas</th>
                  <th className="p-3 font-semibold text-center text-muted-foreground">Competencia típica</th>
                </tr>
              </thead>
              <tbody>
                {comparativa.filas.map((f, i) => (
                  <tr key={i} className="border-t">
                    <td className="p-3 font-medium">{f.label}</td>
                    <td className="p-3 text-center">
                      <span className="font-semibold">{f.cap}</span>
                    </td>
                    <td className="p-3 text-center text-muted-foreground">{f.competidores}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center max-w-xl mx-auto">
            Precios basados en planes públicos publicados por cada proveedor al
            momento de esta comparación. Pueden variar por país y plan.
          </p>
        </div>

        {/* CTA */}
        <div className="text-center">
          <h3 className="text-2xl font-bold text-foreground mb-4">
            ¿Listo para controlar tu dinero?
          </h3>
          <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
            Prueba Cap Finanzas gratis durante 30 días con acceso completo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="px-8" asChild>
              <a href="#precios">
                <Download className="h-5 w-5 mr-2" />
                Descargar Cap Finanzas
              </a>
            </Button>
            <Button size="lg" variant="outline" className="px-8" asChild>
              <a href="/comparativa">
                Ver comparativa completa <Shield className="h-4 w-4 ml-1" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
