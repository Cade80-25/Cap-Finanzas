"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Phone,
  Shield,
  Cloud,
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  Key,
} from "lucide-react";
import { useSync } from "@/hooks/useSync";
import { useLicense } from "@/hooks/useLicense";

export default function SyncConfig() {
  const {
    enableSync,
    uploadToSupabase,
    downloadFromSupabase,
    fullSync,
    disableSync,
    getStatus,
    hasLocalData,
  } = useSync();

  const { status, licenseCode, activateLicense } = useLicense();

  const [statusInfo, setStatusInfo] = useState<ReturnType<typeof getStatus> | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" | "info" } | null>(null);

  const showMessage = (text: string, type: "success" | "error" | "info" = "info") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const handleEnable = async () => {
    const code = licenseCode || "";
    if (!code) {
      showMessage("Necesitas activar tu licencia primero para usar la sincronización.", "error");
      return;
    }
    setLoading(true);
    const result = await enableSync(code);
    setLoading(false);
    if (result.success) {
      showMessage(result.message, "success");
      setStatusInfo(getStatus());
    } else {
      showMessage(result.message, "error");
    }
  };

  const handleUpload = async () => {
    setLoading(true);
    const result = await uploadToSupabase();
    setLoading(false);
    if (result.success) {
      showMessage(result.message, "success");
      setStatusInfo(getStatus());
    } else {
      showMessage(result.message, "error");
    }
  };

  const handleDownload = async () => {
    setLoading(true);
    const result = await downloadFromSupabase();
    setLoading(false);
    if (result.success) {
      showMessage(result.message, "success");
      setStatusInfo(getStatus());
    } else {
      showMessage(result.message, "error");
    }
  };

  const handleFullSync = async () => {
    setLoading(true);
    const result = await fullSync();
    setLoading(false);
    if (result.success) {
      showMessage(result.message, "success");
      setStatusInfo(getStatus());
    } else {
      showMessage(result.message, "error");
    }
  };

  const handleDisable = () => {
    disableSync();
    setStatusInfo(getStatus());
    showMessage("Sincronización deshabilitada. Tus datos locales se mantienen intactos.", "info");
  };

  const handleRefresh = () => {
    setStatusInfo(getStatus());
  };

  const isActive = status === "active";
  const hasCode = !!licenseCode;

  return (
    <Card>
      <CardHeader className="flex items-center gap-2">
        <Cloud className="h-5 w-5 text-primary" />
        <CardTitle>Sincronización PC ↔ Celular</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">

        {/* Estado */}
        <Card>
          <CardHeader>
            <CardTitle>Estado de sincronización</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {statusInfo ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {statusInfo.isEnabled ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                  ) : (
                    <Phone className="h-4 w-4 text-muted-foreground" />
                  )}
                  <span className="font-medium">
                    {statusInfo.isEnabled ? "Habilitada" : "Deshabilitada"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Key className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Código de licencia:{statusInfo.licenseCode ? ` ${statusInfo.licenseCode}` : " No configurado"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Download className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Última sincronización:{statusInfo.lastSync ? ` ${new Date(statusInfo.lastSync).toLocaleString()}` : " Nunca"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <Upload className="h-4 w-4 text-muted-foreground" />
                  <span>
                    Datos locales:{statusInfo.hasLocalData ? " Sí" : " No"}
                  </span>
                </div>
              </div>
            ) : (
              <div className="text-sm text-muted-foreground">
                Cargando estado...
              </div>
            )}
            <Button
              onClick={handleRefresh}
              size="sm"
              variant="outline"
              className="w-auto"
            >
              <Cloud className="h-3 w-3 mr-1" /> Actualizar
            </Button>
          </CardContent>
        </Card>

        {/* Activación de licencia */}
        {!isActive && (
          <Card>
            <CardHeader>
              <CardTitle>Activar licencia requerida</CardTitle>
              <CardDescription>
                Necesitas activar tu licencia de Cap Finanzas antes de poder
                sincronizar tus datos entre dispositivos.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                La sincronización requiere una licencia activa para cifrar
                tus datos con tu código único.
              </p>
              <Button
                onClick={() => {}}
                className="w-full"
                disabled
              >
                Ir a Activación de Licencia
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Configuración de sincronización */}
        {isActive && hasCode && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-primary" />
                  <CardTitle>Subir a la nube</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Cifra tus datos con tu código de licencia y súbelos a
                    Supabase. Solo tú puedes descifrarlos.
                  </p>
                  <div className="space-y-2">
                    {!statusInfo?.isEnabled && (
                      <Button
                        onClick={handleEnable}
                        className="w-full"
                        disabled={loading}
                      >
                        {loading ? "Configurando..." : "Habilitar sincronización"}
                      </Button>
                    )}
                    {statusInfo?.isEnabled && (
                      <Button
                        onClick={handleUpload}
                        className="w-full"
                        disabled={loading}
                      >
                        {loading ? "Subiendo..." : "Subir datos ahora"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex items-center gap-2">
                  <Download className="h-5 w-5 text-primary" />
                  <CardTitle>Descargar desde la nube</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Descarga los datos cifrados desde Supabase y descifrarlos
                    con tu código de licencia en este dispositivo.
                  </p>
                  <Button
                    onClick={handleDownload}
                    className="w-full"
                    disabled={loading}
                  >
                    {loading ? "Descargando..." : "Descargar y sincronizar"}
                  </Button>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  <CardTitle>Sincronización completa</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Sube tus datos locales y luego descarga para asegurar
                    que ambos dispositivos (computadora y celular) tengan
                    exactamente la misma información.
                  </p>
                  <div className="flex gap-2">
                    <Button
                      onClick={handleFullSync}
                      className="flex-1"
                      disabled={loading || !statusInfo?.isEnabled}
                    >
                      {loading ? "Sincronizando..." : "Sincronizar todo ahora"}
                    </Button>
                    <Button
                      onClick={handleDisable}
                      variant="destructive"
                      size="sm"
                      disabled={loading}
                    >
                      Deshabilitar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Código de recuperación */}
            {statusInfo?.recoveryCode && (
              <Card>
                <CardHeader className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-600" />
                  <CardTitle>Código de recuperación (guárdalo)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-amber-50 border border-amber-200 p-4">
                    <p className="text-sm text-amber-800 mb-3">
                      <strong>Este código es tu única forma de recuperar tus datos
                      si pierdes tu código de licencia.</strong>
                    </p>
                    <div className="flex items-center gap-2">
                      <Input
                        value={statusInfo.recoveryCode}
                        readOnly
                        className="font-mono text-sm bg-amber-100"
                      />
                      <Button
                        onClick={() => {
                          navigator.clipboard.writeText(statusInfo.recoveryCode);
                          showMessage("Código copiado al portapapeles", "success");
                        }}
                        size="sm"
                      >
                        Copiar
                      </Button>
                    </div>
                    <p className="text-xs text-amber-700 mt-3">
                      Guárdalo en un lugar seguro (impreso, gestor de contraseñas,
                      etc.). Sin este código y sin tu código de licencia, no
                      podrás recuperar tus datos sincronizados.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Descarga APK para Android */}
            <Card>
              <CardHeader className="flex items-center gap-2">
                <Download className="h-5 w-5 text-primary" />
                <CardTitle>Descargar Cap Finanzas para Android</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Descarga la app en tu celular para sincronizar con esta computadora.
                  Requiere Android 8+ y licencia activa.
                </p>
                <a
                  href="https://github.com/Cade80-25/Cap-Finanzas/releases/download/v1.2.0/app-release-unsigned.apk"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    Descargar APK para Android
                  </Button>
                </a>
                <p className="text-xs text-muted-foreground">
                  El APK se descarga directamente desde GitHub Releases.
                  Asegúrate de tener activada la opción
                  <code className="px-1 bg-muted rounded">Instalar apps desconocidas</code>
                  en tu Android.
                </p>
              </CardContent>
            </Card>

            {/* Mensaje de estado */}
            {message && (
              <div
                className={`rounded-lg p-4 flex items-start gap-3 ${
                  message.type === "success"
                    ? "bg-green-50 border border-green-200 text-green-800"
                    : message.type === "error"
                    ? "bg-red-50 border border-red-200 text-red-800"
                    : "bg-blue-50 border border-blue-200 text-blue-800"
                }`}
              >
                {message.type === "success" ? (
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                ) : (
                  <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                )}
                <span className="text-sm">{message.text}</span>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
