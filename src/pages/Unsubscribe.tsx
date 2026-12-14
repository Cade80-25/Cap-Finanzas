import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle, Loader2, Mail, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function Unsubscribe() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(!token);

  // Si viene token en URL, intentar dar de baja automáticamente
  useEffect(() => {
    if (token && status === "idle") {
      handleUnsubscribeWithToken(token);
    }
  }, [token, status]);

  const handleUnsubscribeWithToken = async (unsubscribeToken: string) => {
    setStatus("loading");
    setMessage("Procesando...");

    try {
      const { data, error } = await supabase.functions.invoke("unsubscribe-lead", {
        body: { token: unsubscribeToken },
      });

      if (error) throw error;

      if (data?.success) {
        setStatus("success");
        setMessage(data.message || "Te has dado de baja correctamente. Ya no recibirás más emails.");
      } else {
        setStatus("error");
        setMessage(data?.error || "El enlace de baja no es válido o ha expirado.");
      }
    } catch (err) {
      setStatus("error");
      setMessage("Error al procesar la baja. Inténtalo de nuevo o escríbenos a pierresshop48@gmail.com");
      console.error("Unsubscribe error:", err);
    }
  };

  const handleManualUnsubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || status === "loading") return;

    setStatus("loading");
    setMessage("Procesando...");

    try {
      const { data, error } = await supabase.functions.invoke("unsubscribe-lead", {
        body: { email },
      });

      if (error) throw error;

      if (data?.success) {
        setStatus("success");
        setMessage(data.message || "Te has dado de baja correctamente. Ya no recibirás más emails.");
        setShowForm(false);
      } else {
        setStatus("error");
        setMessage(data?.error || "No encontramos ese email en nuestra lista.");
      }
    } catch (err) {
      setStatus("error");
      setMessage("Error al procesar la baja. Inténtalo de nuevo o escríbenos a pierresshop48@gmail.com");
      console.error("Unsubscribe error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Mail className="h-12 w-12 mx-auto text-primary mb-4" />
          <CardTitle className="text-2xl">Gestionar suscripción</CardTitle>
          <CardDescription>
            {token
              ? "Procesando tu solicitud de baja automáticamente..."
              : "Introduce tu email para dejar de recibir nuestra newsletter"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {status === "loading" && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span>Procesando...</span>
            </div>
          )}

          {status === "success" && (
            <div className="text-center text-green-600 dark:text-green-400">
              <CheckCircle className="h-12 w-12 mx-auto mb-3" />
              <p className="text-lg font-medium">{message}</p>
              <p className="text-sm text-muted-foreground mt-2">
                Si cambias de opinión, puedes suscribirte de nuevo en{" "}
                <a href="https://capfinanzas.com/#newsletter" className="underline hover:text-primary">
                  capfinanzas.com
                </a>
              </p>
            </div>
          )}

          {status === "error" && (
            <div className="text-center text-destructive">
              <AlertCircle className="h-12 w-12 mx-auto mb-3" />
              <p className="text-lg font-medium">{message}</p>
              {showForm && (
                <p className="text-sm text-muted-foreground mt-2">
                  Puedes intentarlo introduciendo tu email manualmente abajo.
                </p>
              )}
            </div>
          )}

          {showForm && status !== "loading" && (
            <form onSubmit={handleManualUnsubscribe} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="unsubscribe-email">Tu email</Label>
                <Input
                  id="unsubscribe-email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={status === "loading"}
                  className="h-12 text-base"
                  required
                  autoComplete="email"
                />
              </div>
              <Button type="submit" className="w-full h-12" disabled={status === "loading" || !email}>
                {status === "loading" ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  <>
                    <X className="h-5 w-5" />
                    Darme de baja
                  </>
                )}
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Procesamos tu solicitud inmediatamente. Sin spam, solo confirmación.
              </p>
            </form>
          )}

          {status === "success" && (
            <Button variant="outline" className="w-full" onClick={() => window.location.href = "https://capfinanzas.com"}>
              Volver a Cap Finanzas
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}