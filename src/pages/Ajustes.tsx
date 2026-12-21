import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { User, Settings as SettingsIcon, Cog, FileText, Shield, Building2 } from "lucide-react";
import Cuenta from "./Cuenta";
import Configuracion from "./Configuracion";
import EmpresaConfig from "@/components/EmpresaConfig";
import SyncConfig from "@/components/SyncConfig";

export default function Ajustes() {
  const [params, setParams] = useSearchParams();
  const initial = params.get("tab") || "cuenta";
  const [tab, setTab] = useState(initial);

  const handleChange = (v: string) => {
    setTab(v);
    setParams({ tab: v }, { replace: true });
  };

  return (
    <div className="p-3 sm:p-6 lg:p-8 space-y-4 sm:space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-soft">
          <Cog className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-primary bg-clip-text text-transparent">
            Ajustes
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            Tu cuenta, preferencias, seguridad, licencia y datos de empresa
          </p>
        </div>
      </div>

      <Tabs value={tab} onValueChange={handleChange} className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-[420px]">
          <TabsTrigger value="cuenta" className="gap-2">
            <User className="h-4 w-4" />
            Cuenta
          </TabsTrigger>
          <TabsTrigger value="configuracion" className="gap-2">
            <SettingsIcon className="h-4 w-4" />
            Configuración
          </TabsTrigger>
          <TabsTrigger value="legal" className="gap-2">
            <FileText className="h-4 w-4" />
            Legal
          </TabsTrigger>
        </TabsList>

        <TabsContent value="cuenta" className="mt-4 -mx-3 sm:-mx-6 lg:-mx-8">
          <Cuenta />
        </TabsContent>
        <TabsContent value="configuracion" className="mt-4 -mx-3 sm:-mx-6 lg:-mx-8">
          <Configuracion />
        </TabsContent>
        <TabsContent value="legal" className="mt-4 -mx-3 sm:-mx-6 lg:-mx-8 space-y-6">
          <EmpresaConfig />
          <CardLegal />
          <SyncConfig />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function CardLegal() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card>
        <CardHeader className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <CardTitle>Términos y Privacidad</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Cap Finanzas es un software 100% offline. Tus datos permanecen en tu
            computadora. Revisa los términos completos antes de usar el programa.
          </p>
          <div className="space-y-3">
            <a
              href="/terminos"
              className="text-sm text-primary underline hover:text-primary-focus block"
              target="_blank"
            >
              📄 Términos y Condiciones completos
            </a>
            <a
              href="/privacidad"
              className="text-sm text-primary underline hover:text-primary-focus block"
              target="_blank"
            >
              🔒 Política de Privacidad completa
            </a>
            <a
              href="/ayuda-legal"
              className="text-sm text-primary underline hover:text-primary-focus block"
            >
              ❓ Ayuda Legal y Privacidad (dentro del programa)
            </a>
          </div>
          <div className="rounded-lg bg-amber-500/10 border border-amber-200 p-4">
            <p className="text-xs text-amber-800">
              <strong>Responsabilidad del usuario:</strong> eres responsable de
              respaldar tus datos, resguardar tu código de licencia y configurar
              las medidas de seguridad (PIN, 2FA).
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          <CardTitle>Datos de empresa para documentos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground leading-relaxed">
            Configura el nombre, dirección, CUIT/RUT, logo y otros datos de tu
            empresa para que aparezcan en facturas, recibos y documentación.
          </p>
          <div className="rounded-lg bg-blue-50 p-4">
            <p className="text-xs text-blue-800">
              Estos datos se guardan localmente en tu computadora y solo se
              usan para personalizar los documentos que generes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
