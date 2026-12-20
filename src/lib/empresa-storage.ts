import { CompanyData } from "@/types/empresa";

const STORAGE_KEY = "cap-finanzas-empresa";

export const defaultEmpresa: CompanyData = {
  nombre: "Mi Empresa",
  nombreComercial: "",
  cuitRut: "",
  direccion: "",
  ciudad: "",
  telefono: "",
  email: "",
  sitioWeb: "",
  logo: "",
  colorPrimario: "#3b82f6",
  mostrarLogo: true,
  mostrarDatosFiscales: true,
  piePagina: "Gracias por su compra",
  terminosVenta: "Los precios incluyen IVA. Condiciones de pago: a convenir.",
};

// Cargar datos de empresa desde localStorage
export function loadEmpresa(): CompanyData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...defaultEmpresa, ...JSON.parse(saved) } : defaultEmpresa;
  } catch {
    return defaultEmpresa;
  }
}

// Guardar datos de empresa en localStorage
export function saveEmpresa(data: CompanyData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error("Error guardando datos de empresa:", e);
  }
}

// Limpiar datos de empresa
export function clearEmpresa(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
