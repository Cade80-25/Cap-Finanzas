import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Download, MonitorSmartphone, X } from "lucide-react";

export function PWAInstallButton({
  size = "default",
  variant = "secondary",
  label = "Instalar como app",
}: {
  size?: "default" | "sm" | "lg" | "icon";
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  label?: string;
}) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [showManual, setShowManual] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstallable(false);
      setShowManual(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    // Check if already installed (standalone mode)
    const isStandalone = window.matchMedia("(display-mode: standalone)").matches;
    if (isStandalone) {
      setIsInstallable(false);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setDeferredPrompt(null);
      setIsInstallable(false);
    }
  };

  const handleShowManual = () => {
    setShowManual(true);
  };

  if (!isInstallable && !showManual) return null;

  if (showManual && !isInstallable) {
    return (
      <div className="flex items-center gap-2 p-4 bg-muted/50 rounded-lg border">
        <MonitorSmartphone className="h-5 w-5 text-muted-foreground" />
        <div className="flex-1 text-sm text-muted-foreground">
          <p className="font-medium">Instalación manual</p>
          <p>En tu navegador: Menú → Instalar aplicación / Agregar a pantalla de inicio</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setShowManual(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        size={size}
        variant={variant}
        onClick={handleInstall}
        className="gap-2"
        disabled={!deferredPrompt}
      >
        <Download className="h-4 w-4" />
        {label}
      </Button>
      <Button
        variant="ghost"
        size={size === "lg" ? "default" : "sm"}
        onClick={handleShowManual}
        className="h-10"
        title="Ver instrucciones manuales"
      >
        <MonitorSmartphone className="h-4 w-4" />
      </Button>
    </div>
  );
}

// Type for beforeinstallprompt event
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}