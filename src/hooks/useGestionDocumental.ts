import { useCallback, useMemo } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { useWalletContext } from "@/contexts/WalletContext";

export type DocCategory = "factura" | "recibo" | "contrato" | "asiento" | "otro";
export type DocStatus = "pendiente" | "clasificado" | "archivado";

export interface Document {
  id: string;
  name: string;
  category: DocCategory;
  status: DocStatus;
  tags: string[];
  relatedTo?: string;
  notes?: string;
  createdAt: string;
  archivoUrl?: string;       // URL local del archivo subido
  archivoTipo?: string;      // MIME type (image/png, application/pdf, etc.)
  archivoTamanio?: number;   // bytes
  ocrExtraido?: boolean;     // Si se intentó extraer texto por OCR
  ocrTexto?: string;         // Texto extraído por OCR (simulado)
  ocrCampos?: {              // Campos estructurados extraídos
    proveedor?: string;
    fecha?: string;
    monto?: number;
    moneda?: string;
    tipoDocumento?: string;
    numeroDocumento?: string;
    iva?: number;
    total?: number;
  };
}

const DOCS_KEY = "cap-finanzas-docs";

function scoped(base: string, profile?: string, wallet?: string) {
  if (!profile || profile === "profile-default")
    return `${base}${wallet && wallet !== "wallet-default" ? `-${wallet}` : ""}`;
  return wallet && wallet !== "wallet-default"
    ? `${base}-${profile}-${wallet}`
    : `${base}-${profile}-default`;
}

export function useGestionDocumental() {
  const { activeProfileId, activeWalletId } = useWalletContext();
  const key = scoped(DOCS_KEY, activeProfileId, activeWalletId);
  const [documents, setDocuments] = useLocalStorage<Document[]>(key, []);

  const addDocument = useCallback(
    (data: Omit<Document, "id" | "createdAt">) => {
      const d = {
        ...data,
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
        ocrExtraido: data.ocrExtraido ?? false,
      };
      setDocuments((v) => [...v, d]);
      return d;
    },
    [setDocuments]
  );

  const addDocumentConArchivo = useCallback(
    (
      file: File,
      category: DocCategory,
      extra: Partial<Document> = {}
    ) => {
      // Simular lectura de archivo (en producción sería subida a servidor)
      const archivoUrl = URL.createObjectURL(file);
      const d: Document = {
        id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        category,
        status: "pendiente",
        tags: [],
        createdAt: new Date().toISOString(),
        archivoUrl,
        archivoTipo: file.type,
        archivoTamanio: file.size,
        ocrExtraido: false,
        ...extra,
      };
      setDocuments((v) => [...v, d]);
      return d;
    },
    [setDocuments]
  );

  const simularOCR = useCallback((docId: string) => {
    setDocuments((prev) =>
      prev.map((d) => {
        if (d.id !== docId) return d;
        // Simular extracción OCR basada en el nombre del archivo
        const nombreLower = d.name.toLowerCase();
        let tipoDoc: Document["ocrCampos"]["tipoDocumento"] = "otro";
        let proveedor = "Proveedor detectado";
        let monto = 0;
        const fecha = new Date().toISOString().split("T")[0];

        if (nombreLower.includes("factura")) tipoDoc = "factura";
        else if (nombreLower.includes("recibo")) tipoDoc = "recibo";
        else if (nombreLower.includes("boleta")) tipoDoc = "boleta";
        else if (nombreLower.includes("contrato")) tipoDoc = "contrato";

        if (
          nombreLower.includes("telecom") ||
          nombreLower.includes("antel")
        )
          proveedor = "Antel";
        else if (nombreLower.includes("ute")) proveedor = "UTE";
        else if (nombreLower.includes("ose")) proveedor = "OSE";

        // Extraer un monto aproximado del nombre si tiene números
        const montoMatch = d.name.match(/(\d+[.,]\d{2})/);
        if (montoMatch) monto = parseFloat(montoMatch[1].replace(",", "."));

        return {
          ...d,
          ocrExtraido: true,
          ocrTexto: `Documento: ${d.name}\nTipo: ${tipoDoc}\nProveedor: ${proveedor}\nFecha: ${fecha}\nMonto: $${monto.toFixed(2)}\nEstado: Pendiente de contabilización`,
          ocrCampos: {
            proveedor,
            fecha,
            monto,
            moneda: "UYU",
            tipoDocumento: tipoDoc,
            numeroDocumento: `DOC-${Date.now()}`,
            total: monto,
          },
        };
      })
    );
  }, []);

  const updateDocument = useCallback((id: string, patch: Partial<Document>) => {
    setDocuments((v) => v.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }, [setDocuments]);

  const deleteDocument = useCallback((id: string) => {
    setDocuments((v) => v.filter((d) => d.id !== id));
  }, [setDocuments]);

  const stats = useMemo(() => {
    return {
      count: documents.length,
      pending: documents.filter((d) => d.status === "pendiente").length,
      classified: documents.filter((d) => d.status === "clasificado").length,
      archived: documents.filter((d) => d.status === "archivado").length,
      withOCR: documents.filter((d) => d.ocrExtraido).length,
      withFile: documents.filter((d) => d.archivoUrl).length,
    };
  }, [documents]);

  const byCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const d of documents) {
      map.set(d.category, (map.get(d.category) || 0) + 1);
    }
    return map;
  }, [documents]);

  const pendingOCR = useMemo(
    () => documents.filter((d) => d.archivoUrl && !d.ocrExtraido),
    [documents]
  );

  return {
    documents,
    addDocument,
    addDocumentConArchivo,
    simularOCR,
    updateDocument,
    deleteDocument,
    stats,
    byCategory,
    pendingOCR,
  };
}
