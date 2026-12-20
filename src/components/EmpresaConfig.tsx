"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Building2,
  Mail,
  Phone,
  MapPin,
  Globe,
  Image,
  Palette,
  Save,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { loadEmpresa, saveEmpresa } from "@/lib/empresa-storage";
import { CompanyData } from "@/types/empresa";

export default function EmpresaConfig() {
  const [empresa, setEmpresa] = useState<CompanyData>(loadEmpresa);
  const [dirty, setDirty] = useState(false);

  const handleSave = () => {
    saveEmpresa(empresa);
    setDirty(false);
    toast.success("Datos de empresa guardados", {
      description: "Se usarán en facturas, recibos y documentación",
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-primary" />
          <CardTitle>Datos de la Empresa</CardTitle>
        </div>
        <CardDescription>
          Estos datos aparecerán en facturas, recibos y toda la documentación
          emitida por Cap Finanzas.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Nombre legal */}
          <div className="space-y-2">
            <Label>Nombre legal / Razón social</Label>
            <Input
              value={empresa.nombre}
              onChange={(e) => {
                setEmpresa({ ...empresa, nombre: e.target.value });
                setDirty(true);
              }}
              placeholder="Ej: Comercial del Norte S.R.L."
            />
            <p className="text-xs text-muted-foreground">
              Nombre que aparece en facturas y documentos oficiales
            </p>
          </div>

          {/* Nombre comercial */}
          <div className="space-y-2">
            <Label>Nombre comercial (fantasía)</Label>
            <Input
              value={empresa.nombreComercial}
              onChange={(e) => {
                setEmpresa({ ...empresa, nombreComercial: e.target.value });
                setDirty(true);
              }}
              placeholder="Ej: Cap Finanzas Norte"
            />
            <p className="text-xs text-muted-foreground">
              Nombre que ven los clientes en recibos
            </p>
          </div>

          {/* CUIT / RUT */}
          <div className="space-y-2">
            <Label>CUIT / RUT / ID fiscal</Label>
            <Input
              value={empresa.cuitRut}
              onChange={(e) => {
                setEmpresa({ ...empresa, cuitRut: e.target.value });
                setDirty(true);
              }}
              placeholder="Ej: 21-12345678-9"
            />
            <p className="text-xs text-muted-foreground">
              Identificación fiscal para facturación
            </p>
          </div>

          {/* Teléfono */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="telefono">Teléfono</Label>
            </div>
            <Input
              id="telefono"
              value={empresa.telefono}
              onChange={(e) => {
                setEmpresa({ ...empresa, telefono: e.target.value });
                setDirty(true);
              }}
              placeholder="+598 xxx xxx xxx"
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="email">Email</Label>
            </div>
            <Input
              id="email"
              type="email"
              value={empresa.email}
              onChange={(e) => {
                setEmpresa({ ...empresa, email: e.target.value });
                setDirty(true);
              }}
              placeholder="facturacion@tuempresa.com"
            />
          </div>

          {/* Dirección */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="direccion">Dirección</Label>
            </div>
            <Input
              id="direccion"
              value={empresa.direccion}
              onChange={(e) => {
                setEmpresa({ ...empresa, direccion: e.target.value });
                setDirty(true);
              }}
              placeholder="Calle y número"
            />
          </div>

          {/* Ciudad */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="ciudad">Ciudad</Label>
            </div>
            <Input
              id="ciudad"
              value={empresa.ciudad}
              onChange={(e) => {
                setEmpresa({ ...empresa, ciudad: e.target.value });
                setDirty(true);
              }}
              placeholder="Montevideo"
            />
          </div>

          {/* Sitio web */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="sitioWeb">Sitio web</Label>
            </div>
            <Input
              id="sitioWeb"
              type="url"
              value={empresa.sitioWeb}
              onChange={(e) => {
                setEmpresa({ ...empresa, sitioWeb: e.target.value });
                setDirty(true);
              }}
              placeholder="https://tuempresa.com"
            />
          </div>
        </div>

        {/* Logo y apariencia */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Image className="h-4 w-4 text-muted-foreground" />
              <Label htmlFor="logo">URL del logo</Label>
            </div>
            <Input
              id="logo"
              type="url"
              value={empresa.logo}
              onChange={(e) => {
                setEmpresa({ ...empresa, logo: e.target.value });
                setDirty(true);
              }}
              placeholder="https://tuempresa.com/logo.png"
            />
            <p className="text-xs text-muted-foreground">
              Se mostrará en el encabezado de facturas
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 text-muted-foreground" />
              <Label>Color primario</Label>
            </div>
            <Input
              type="color"
              value={empresa.colorPrimario}
              onChange={(e) => {
                setEmpresa({ ...empresa, colorPrimario: e.target.value });
                setDirty(true);
              }}
              className="h-10 w-full rounded-lg border border-input bg-transparent cursor-pointer"
            />
          </div>
        </div>

        {/* Opciones de visualización */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Mostrar logo en documentos</Label>
              <p className="text-xs text-muted-foreground">
                Incluir el logo en el encabezado de facturas
              </p>
            </div>
            <Switch
              checked={empresa.mostrarLogo}
              onCheckedChange={(v) =>
                setEmpresa({ ...empresa, mostrarLogo: v })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Mostrar datos fiscales</Label>
              <p className="text-xs text-muted-foreground">
                Incluir CUIT/RUT y dirección en facturas
              </p>
            </div>
            <Switch
              checked={empresa.mostrarDatosFiscales}
              onCheckedChange={(v) =>
                setEmpresa({ ...empresa, mostrarDatosFiscales: v })
              }
            />
          </div>
        </div>

        {/* Pie de página y términos */}
        <div className="space-y-2">
          <Label>Pie de página (documentos)</Label>
          <Input
            value={empresa.piePagina}
            onChange={(e) => {
              setEmpresa({ ...empresa, piePagina: e.target.value });
              setDirty(true);
            }}
            placeholder="Gracias por su compra"
          />
        </div>
        <div className="space-y-2">
          <Label>Términos de venta</Label>
          <textarea
            value={empresa.terminosVenta}
            onChange={(e) => {
              setEmpresa({ ...empresa, terminosVenta: e.target.value });
              setDirty(true);
            }}
            rows={3}
            className="w-full px-3 py-2 border border-input rounded-md text-sm bg-background"
            placeholder="Los precios incluyen IVA. Condiciones de pago: a convenir."
          />
        </div>

        {/* Botón guardar */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={!dirty}
            className="flex items-center gap-2"
          >
            <Save className="h-4 w-4" /> Guardar datos de empresa
          </Button>
        </div>

        {dirty && (
          <div className="rounded-lg bg-amber-500/10 border border-amber-500/20 p-3">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span className="text-sm text-amber-700">
              Tienes cambios sin guardar. Haz clic en "Guardar datos de empresa"
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
