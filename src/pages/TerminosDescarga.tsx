import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Check,
  ShieldAlert,
  Download,
  Lock,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";

export default function TerminosDescarga() {
  const [aceptado, setAceptado] = useState(false);

  const handleCheckboxChange = (checked: boolean) => {
    setAceptado(checked);
    if (checked) {
      localStorage.setItem("cap-finanzas-terminos-aceptados", "1");
    } else {
      localStorage.removeItem("cap-finanzas-terminos-aceptados");
    }
  };

  return (
    <div className="min-h-screen bg-muted/50 flex items-center justify-center p-4 sm:p-8">
      <Card className="w-full max-w-2xl border-border shadow-2xl">
        <CardHeader className="text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-primary mb-4" />
          <CardTitle className="text-2xl font-bold">
            Términos de Descarga y Uso
          </CardTitle>
          <CardDescription>
            Lee cuidadosamente antes de descargar Cap Finanzas
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Aviso importante */}
          <div className="rounded-lg bg-amber-500/10 border border-amber-200 p-4">
            <div className="flex gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-amber-800">
                  Aviso importante antes de descargar
                </h3>
                <p className="text-sm text-amber-700 mt-1">
                  Al descargar este software aceptas nuestros Términos y
                  Condiciones y nuestra Política de Privacidad. Cap Finanzas es
                  un programa 100% offline que guarda tus datos en tu propia
                  computadora. No enviamos tus datos financieros a ningún
                  servidor externo.
                </p>
              </div>
            </div>
          </div>

          {/* Cláusula 1: Naturaleza del software */}
          <div className="space-y-2">
            <h3 className="font-medium text-lg">1. Naturaleza del software</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Cap Finanzas es un software de finanzas personales y contabilidad
              empresarial que funciona localmente en tu computadora. Todos los
              datos se almacenan únicamente en tu dispositivo. No es un servicio
              en la nube y no requiere conexión a internet para operar.
            </p>
          </div>

          {/* Cláusula 2: Licencia */}
          <div className="space-y-2">
            <h3 className="font-medium text-lg">2. Licencia de uso</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Al comprar una licencia (Modo Simple o Modo Empresarial), obtienes
              el derecho de uso del software en los dispositivos que poseas o
              controles. La licencia es permanente y no incluye actualizaciones
              automáticas ilimitadas salvo que se adquiera por separado. El
              código de licencia es único por empresa y es responsabilidad del
              comprador su resguardo y confidencialidad.
            </p>
          </div>

          {/* Cláusula 3: Privacidad de datos */}
          <div className="space-y-2">
            <h3 className="font-medium text-lg">3. Privacidad de tus datos</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Tus datos personales y financieros permanecen en tu computadora.
              Cap Finanzas no accede, no transmite y no almacena tus datos en
              servidores externos. Cualquier sincronización entre dispositivos
              (computadora y celular) se realiza cifrada y bajo tu exclusiva
              responsabilidad mediante tu código de licencia.
            </p>
          </div>

          {/* Cláusula 4: Limitación de responsabilidad */}
          <div className="space-y-2">
            <h3 className="font-medium text-lg">4. Limitación de responsabilidad</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              El software se proporciona "tal cual", sin garantías de ningún
              tipo, expresas o implícitas. El usuario es el único responsable de
              respaldar sus datos, configurar las medidas de seguridad (PIN,
              2FA) y proteger su código de licencia. Cap Finanzas no se hace
              responsable por pérdidas de datos, daños directos o indirectos,
              o interrupciones del servicio.
            </p>
          </div>

          {/* Cláusula 5: Sincronización */}
          <div className="space-y-2">
            <h3 className="font-medium text-lg">5. Sincronización PC ↔ Celular</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Si activas la sincronización entre computadora y celular, los
              datos se transmiten cifrados mediante Supabase utilizando tu código
              de licencia como clave de cifrado. Tú eres el único responsable de
              resguardar ese código. Cap Finanzas no tiene acceso a tus datos
              cifrados y no puede recuperarlos si pierdes tu código.
            </p>
          </div>

          {/* Checkbox de aceptación */}
          <div className="rounded-lg border border-input bg-background p-4">
            <div className="flex items-start gap-3">
              <Checkbox
                id="terminos-aceptados"
                checked={aceptado}
                onCheckedChange={handleCheckboxChange}
              />
              <div className="space-y-1 text-sm text-muted-foreground leading-relaxed">
                <p>
                  He leído y acepto los{" "}
                  <a
                    href="/terminos"
                    className="text-primary underline hover:text-primary-focus"
                    target="_blank"
                  >
                    Términos y Condiciones
                  </a>{" "}
                  y la{" "}
                  <a
                    href="/privacidad"
                    className="text-primary underline hover:text-primary-focus"
                    target="_blank"
                  >
                    Política de Privacidad
                  </a>
                  . Entiendo que Cap Finanzas es un software offline, que mis
                  datos permanecen en mi dispositivo, y que soy responsable del
                  resguardo de mi código de licencia.
                </p>
              </div>
            </div>
          </div>

          {/* Botón descargar */}
          <div className="pt-4">
            <Button
              onClick={() => {
                window.location.href = "https://github.com/Cade80-25/Cap-Finanzas/releases/download/v1.2.0/Cap-Finanzas-Setup-1.2.0.exe";
              }}
              disabled={!aceptado}
              className="w-full py-4 flex items-center justify-center gap-2"
            >
              <Download className="h-5 w-5" />
              {!aceptado
                ? "Marca la casilla para habilitar la descarga"
                : "Descargar Cap Finanzas"}
            </Button>
            {!aceptado && (
              <p className="text-xs text-muted-foreground text-center mt-2">
                Debes aceptar los términos para continuar
              </p>
            )}
          </div>
        </CardContent>

        <div className="border-t p-4">
          <div className="flex justify-between items-center text-xs text-muted-foreground">
            <span>© {new Date().getFullYear()} Cap Finanzas</span>
            <div className="flex gap-4">
              <a
                href="/terminos"
                className="underline"
                target="_blank"
              >
                Términos y Condiciones
              </a>
              <a
                href="/privacidad"
                className="underline"
                target="_blank"
              >
                Política de Privacidad
              </a>
              <a
                href="/ayuda-legal"
                className="underline"
              >
                Ayuda Legal
              </a>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
