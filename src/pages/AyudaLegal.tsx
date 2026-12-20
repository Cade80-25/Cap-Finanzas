import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  Download,
  Key,
  Mail,
  FileText,
  Shield,
  Lock,
  AlertTriangle,
  Info,
  Building2,
  Check,
} from "lucide-react";

export default function AyudaLegal() {
  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <FileText className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Ayuda Legal y Privacidad
          </h1>
          <p className="text-muted-foreground text-sm">
            Todo lo que necesitas saber sobre términos, privacidad y seguridad
            de Cap Finanzas
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Sección 1: Privacidad de datos */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <CardTitle>Tus datos son privados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">
              Cap Finanzas funciona 100% offline. Todos tus datos financieros,
              transacciones, facturas y registros se almacenan únicamente en
              tu computadora. No se envían a ningún servidor externo.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-lg bg-blue-50 p-4">
                <Info className="h-4 w-4 text-blue-600 mb-2" />
                <h4 className="font-semibold text-blue-900 text-sm">
                  Sin envío a la nube
                </h4>
                <p className="text-xs text-blue-700 mt-1">
                  Tus datos nunca salen de tu dispositivo
                </p>
              </div>
              <div className="rounded-lg bg-green-50 p-4">
                <Lock className="h-4 w-4 text-green-600 mb-2" />
                <h4 className="font-semibold text-green-900 text-sm">
                  Sin acceso externo
                </h4>
                <p className="text-xs text-green-700 mt-1">
                  Nadie, ni siquiera nosotros, puede ver tus datos
                </p>
              </div>
              <div className="rounded-lg bg-yellow-50 p-4">
                <AlertTriangle className="h-4 w-4 text-yellow-600 mb-2" />
                <h4 className="font-semibold text-yellow-900 text-sm">
                  Tú eres responsable
                </h4>
                <p className="text-xs text-yellow-700 mt-1">
                  Haz copias de seguridad regularmente
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Sección 2: Código de licencia */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Key className="h-5 w-5 text-primary" />
            <CardTitle>Código de licencia único</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">
              Al comprar Cap Finanzas recibes un código de licencia único por
              empresa. Este código es tu responsabilidad. Te recomendamos:
            </p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-2">
              <li>
                Guardarlo en un lugar seguro (impreso, gestor de contraseñas,
                etc.)
              </li>
              <li>No compartirlo con personas no autorizadas</li>
              <li>
                Si lo pierdes, usa el código de recuperación que se te
                proporcionó al comprar
              </li>
              <li>
                Si sospechas que se filtró, contáctanos inmediatamente para
                revocarlo y generar uno nuevo
              </li>
            </ul>
            <div className="rounded-lg bg-amber-500/10 border border-amber-200 p-4">
              <AlertTriangle className="h-4 w-4 text-amber-600 mb-2" />
              <p className="text-sm text-amber-800">
                <strong>Importante:</strong> Si pierdes tu código de licencia
                y no tienes el código de recuperación, no podremos recuperar
                tus datos ni darte acceso al software.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Sección 3: Sincronización PC ↔ Celular */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Download className="h-5 w-5 text-primary" />
            <CardTitle>Sincronización entre dispositivos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">
              Si usas Cap Finanzas tanto en la computadora como en el celular,
              puedes sincronizar los datos entre ambos. La sincronización:
            </p>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-2">
              <li>
                Usa tu código de licencia como clave de cifrado AES-256
              </li>
              <li>
                Transfiere datos solo entre tus dispositivos autorizados
              </li>
              <li>No deja acceso a Cap Finanzas ni a terceros</li>
              <li>Requiere que ambos dispositivos estén en línea</li>
            </ul>
            <p className="text-sm text-muted-foreground">
              Configura la sincronización en Ajustes → Sincronización.
            </p>
          </CardContent>
        </Card>

        {/* Sección 4: Términos y descarga */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle>Términos de descarga y uso</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-600 mt-0.5" />
                <span className="text-sm">
                  El software se proporciona "tal cual", sin garantías implícitas
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-600 mt-0.5" />
                <span className="text-sm">
                  Tú eres responsable de respaldar tus datos regularmente
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-600 mt-0.5" />
                <span className="text-sm">
                  El código de licencia es único por empresa y de tu
                  responsabilidad resguardarlo
                </span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="h-4 w-4 text-green-600 mt-0.5" />
                <span className="text-sm">
                  Cap Finanzas no se hace responsable por pérdidas de datos por
                  falta de respaldo
                </span>
              </div>
            </div>
            <Separator />
            <div className="flex gap-2">
              <a
                href="/terminos"
                className="text-sm text-primary underline hover:text-primary-focus"
                target="_blank"
              >
                Ver Términos y Condiciones completos
              </a>
              <a
                href="/privacidad"
                className="text-sm text-primary underline hover:text-primary-focus"
                target="_blank"
              >
                Ver Política de Privacidad completa
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Sección 5: Datos de empresa en documentos */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            <CardTitle>Personaliza recibos y facturas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">
              Puedes agregar los datos de tu empresa (nombre, dirección,
              CUIT/RUT, logo, email) para que aparezcan en todas las facturas,
              recibos y documentos que emits desde Cap Finanzas.
            </p>
            <p className="text-sm text-muted-foreground">
              Configúralo en: Ajustes → Legal → Datos de la Empresa
            </p>
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-4">
              <h4 className="font-semibold text-blue-900 text-sm mb-2">
                ¿Por qué personalizar?
              </h4>
              <ul className="list-disc list-inside text-sm text-blue-700 space-y-1">
                <li>Tus facturas se ven profesionales y oficiales</li>
                <li>Incluyen tu identificación fiscal (CUIT/RUT)</li>
                <li>Tus clientes ven tu marca y datos de contacto</li>
                <li>Cumples con requisitos de facturación local</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Sección 6: Contacto y soporte */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" />
            <CardTitle>Contacto y soporte legal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm leading-relaxed">
              Para consultas legales, privacidad o soporte, contáctanos:
            </p>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">legal@capfinanzas.com</span>
              </div>
              <div className="flex items-center gap-3">
                <Download className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  Descargas: <a href="/descarga" className="underline">capfinanzas.com/descarga</a>
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
