import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Calendar, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TrialInfo {
  isTrial: boolean;
  daysLeft: number;
  expiresAt: string | null;
  mode: "simple" | "traditional";
}

interface WindowWithTrialToast {
  __trialToastId?: { id: string; dismiss?: () => void };
}

export function useTrialExpiryReminder() {
  const { toast } = useToast();
  const [trialInfo, setTrialInfo] = useState<TrialInfo | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkTrial = () => {
      const stored = localStorage.getItem("cap-finanzas-license");
      if (!stored) return;

      try {
        const license = JSON.parse(stored);
        if (!license.isTrial) return;

        const expiresAt = license.expiresAt;
        if (!expiresAt) return;

        const now = new Date().getTime();
        const expiry = new Date(expiresAt).getTime();
        const diffMs = expiry - now;
        const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        if (daysLeft <= 0) {
          setTrialInfo({ isTrial: true, daysLeft: 0, expiresAt, mode: license.mode });
        } else if (daysLeft <= 7) {
          setTrialInfo({ isTrial: true, daysLeft, expiresAt, mode: license.mode });
        }
      } catch {
        // Ignore parse errors
      }
    };

    checkTrial();
    const interval = setInterval(checkTrial, 1000 * 60 * 60); // Check every hour
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!trialInfo || dismissed) return;

    const { daysLeft, mode } = trialInfo;
    let message = "";
    let variant: "default" | "destructive" = "default";

    if (daysLeft <= 0) {
      message = `Tu prueba de ${mode === "traditional" ? "Contabilidad" : "Finanzas Simples"} ha expirado. Activa tu licencia para seguir usando Cap Finanzas.`;
      variant = "destructive";
    } else if (daysLeft === 1) {
      message = `Tu prueba expira mañana. Te quedan ${daysLeft} día. Activa tu licencia para no perder acceso.`;
      variant = "destructive";
    } else if (daysLeft <= 3) {
      message = `Tu prueba expira en ${daysLeft} días. Activa tu licencia para seguir usando Cap Finanzas sin interrupciones.`;
    } else if (daysLeft <= 7) {
      message = `Tu prueba expira en ${daysLeft} días. Considera activar tu licencia para continuar sin límites.`;
    }

    if (message) {
      const toastId = toast({
        title: daysLeft <= 0 ? "Prueba expirada" : "Prueba por vencer",
        description: message,
        variant,
        duration: daysLeft <= 0 ? 0 : 10000,
        action: daysLeft > 0 ? {
          label: "Activar ahora",
          onClick: () => window.location.href = "/ajustes?tab=configuracion",
        } : undefined,
      });

      // Store toast ID to allow dismissal
      ((window as unknown as WindowWithTrialToast).__trialToastId = toastId);
    }
  }, [trialInfo, dismissed, toast]);

  const dismiss = () => {
    setDismissed(true);
    const toastId = (window as unknown as WindowWithTrialToast).__trialToastId;
    if (toastId) {
      // The toast library doesn't expose dismiss, but we can track locally
    }
  };

  return { trialInfo, dismiss, dismissed };
}

// Component for inline banner reminder
export function TrialExpiryBanner() {
  const { trialInfo, dismiss, dismissed } = useTrialExpiryReminder();

  if (!trialInfo || dismissed || trialInfo.daysLeft > 7) return null;

  const { daysLeft, mode } = trialInfo;
  const isExpired = daysLeft <= 0;
  const isUrgent = daysLeft <= 3;

  return (
    <div
      className={`fixed bottom-4 right-4 z-50 max-w-sm animate-slide-in ${
        isExpired ? "border-destructive bg-destructive/10" : isUrgent ? "border-amber-500 bg-amber-50" : "border-primary bg-primary/10"
      } border shadow-lg rounded-lg p-4`}
      role="alert"
    >
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 h-5 w-5 mt-0.5 ${isExpired ? "text-destructive" : isUrgent ? "text-amber-500" : "text-primary"}`}>
          {isExpired ? <AlertCircle className="h-5 w-5" /> : <Calendar className="h-5 w-5" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">
            {isExpired
              ? `Prueba de ${mode === "traditional" ? "Contabilidad" : "Finanzas Simples"} expirada`
              : `Prueba expira en ${daysLeft} día${daysLeft !== 1 ? "s" : ""}`}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            {isExpired
              ? "Activa tu licencia para seguir usando Cap Finanzas."
              : "Activa tu licencia para no perder acceso."}
          </p>
        </div>
        <Button
          variant={isExpired ? "destructive" : isUrgent ? "default" : "outline"}
          size="sm"
          className="flex-shrink-0"
          onClick={() => window.location.href = "/ajustes?tab=configuracion"}
        >
          {isExpired ? "Activar ahora" : "Ver opciones"}
        </Button>
        <Button variant="ghost" size="icon" className="flex-shrink-0" onClick={dismiss}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}