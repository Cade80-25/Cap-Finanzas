import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";

export interface DemoModeState {
  isDemo: boolean;
  demoData: "empty" | "sample-personal" | "sample-business";
}

const DEMO_STORAGE_KEY = "cap-finanzas-demo-mode";

export function useDemoMode() {
  const navigate = useNavigate();
  const location = useLocation();
  const [demoState, setDemoState] = useState<DemoModeState>(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem(DEMO_STORAGE_KEY);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // Ignore parse errors
        }
      }
    }
    return { isDemo: false, demoData: "empty" };
  });

  const enterDemo = useCallback((dataType: DemoModeState["demoData"] = "sample-personal") => {
    const newState: DemoModeState = { isDemo: true, demoData: dataType };
    setDemoState(newState);
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(newState));
    // Navigate to dashboard if not already there
    if (location.pathname === "/" || location.pathname === "/landing") {
      navigate("/dashboard");
    }
  }, [navigate, location.pathname]);

  const exitDemo = useCallback(() => {
    const newState: DemoModeState = { isDemo: false, demoData: "empty" };
    setDemoState(newState);
    localStorage.removeItem(DEMO_STORAGE_KEY);
    navigate("/landing");
  }, [navigate]);

  const switchDemoData = useCallback((dataType: DemoModeState["demoData"]) => {
    const newState: DemoModeState = { ...demoState, demoData: dataType };
    setDemoState(newState);
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(newState));
    // Reload to apply new demo data
    window.location.reload();
  }, [demoState]);

  return {
    isDemo: demoState.isDemo,
    demoData: demoState.demoData,
    enterDemo,
    exitDemo,
    switchDemoData,
  };
}

// Demo data generators
export const DEMO_TRANSACTIONS_PERSONAL = [
  { date: "2024-01-15", description: "Salario enero", amount: 3200, category: "Ingresos", type: "income" },
  { date: "2024-01-16", description: "Alquiler", amount: -950, category: "Vivienda", type: "expense" },
  { date: "2024-01-17", description: "Supermercado", amount: -127.5, category: "Alimentación", type: "expense" },
  { date: "2024-01-18", description: "Transporte público", amount: -45, category: "Transporte", type: "expense" },
  { date: "2024-01-20", description: "Cena fuera", amount: -68, category: "Ocio", type: "expense" },
  { date: "2024-01-22", description: "Suscripciones", amount: -29.99, category: "Servicios", type: "expense" },
  { date: "2024-01-25", description: "Freelance proyecto", amount: 450, category: "Ingresos extra", type: "income" },
  { date: "2024-01-28", description: "Farmacia", amount: -34.2, category: "Salud", type: "expense" },
  { date: "2024-02-01", description: "Salario febrero", amount: 3200, category: "Ingresos", type: "income" },
  { date: "2024-02-02", description: "Alquiler", amount: -950, category: "Vivienda", type: "expense" },
  { date: "2024-02-05", description: "Supermercado", amount: -142.3, category: "Alimentación", type: "expense" },
  { date: "2024-02-08", description: "Ropa", amount: -89, category: "Compras", type: "expense" },
  { date: "2024-02-10", description: "Gimnasio", amount: -49, category: "Salud", type: "expense" },
  { date: "2024-02-14", description: "Regalo cumpleaños", amount: -75, category: "Ocio", type: "expense" },
  { date: "2024-02-15", description: "Internet", amount: -39.9, category: "Servicios", type: "expense" },
];

export const DEMO_TRANSACTIONS_BUSINESS = [
  { date: "2024-01-05", description: "Factura cliente A - Desarrollo web", amount: 2500, category: "Ingresos profesionales", type: "income", account: "Clientes" },
  { date: "2024-01-08", description: "Alquiler oficina", amount: -800, category: "Gastos fijos", type: "expense", account: "Proveedores" },
  { date: "2024-01-10", description: "Compra portátil trabajo", amount: -1200, category: "Inversión", type: "expense", account: "Activos" },
  { date: "2024-01-12", description: "Factura cliente B - Consultoría", amount: 1800, category: "Ingresos profesionales", type: "income", account: "Clientes" },
  { date: "2024-01-15", description: "Seguro responsabilidad civil", amount: -150, category: "Seguros", type: "expense", account: "Proveedores" },
  { date: "2024-01-18", description: "Marketing Google Ads", amount: -300, category: "Marketing", type: "expense", account: "Proveedores" },
  { date: "2024-01-22", description: "Factura cliente C - Mantenimiento", amount: 600, category: "Ingresos recurrentes", type: "income", account: "Clientes" },
  { date: "2024-01-25", description: "Material oficina", amount: -85, category: "Suministros", type: "expense", account: "Proveedores" },
  { date: "2024-01-30", description: "Honorarios gestoría", amount: -200, category: "Servicios profesionales", type: "expense", account: "Proveedores" },
  { date: "2024-02-01", description: "Factura cliente A - Desarrollo web", amount: 2500, category: "Ingresos profesionales", type: "income", account: "Clientes" },
  { date: "2024-02-03", description: "Alquiler oficina", amount: -800, category: "Gastos fijos", type: "expense", account: "Proveedores" },
  { date: "2024-02-05", description: "Suscripción software", amount: -49, category: "Software", type: "expense", account: "Proveedores" },
  { date: "2024-02-08", description: "Factura cliente D - Nueva web", amount: 3200, category: "Ingresos profesionales", type: "income", account: "Clientes" },
];

export const DEMO_ACCOUNTS = [
  { name: "Efectivo", type: "cash", currency: "EUR", balance: 250 },
  { name: "Banco Principal", type: "checking", currency: "EUR", balance: 4500 },
  { name: "Ahorros", type: "savings", currency: "EUR", balance: 12000 },
  { name: "Tarjeta Crédito", type: "credit", currency: "EUR", balance: -450 },
];

export const DEMO_CATEGORIES = {
  income: ["Salario", "Freelance", "Inversiones", "Otros ingresos"],
  expense: ["Vivienda", "Alimentación", "Transporte", "Salud", "Ocio", "Servicios", "Compras", "Educación", "Seguros"],
  businessIncome: ["Servicios profesionales", "Productos", "Ingresos recurrentes", "Otros ingresos"],
  businessExpense: ["Alquiler", "Suministros", "Marketing", "Software", "Seguros", "Servicios profesionales", "Viajes", "Formación"],
};

export function getDemoTransactions(mode: "simple" | "traditional", dataType: DemoModeState["demoData"]) {
  if (dataType === "empty") return [];
  if (dataType === "sample-business") return DEMO_TRANSACTIONS_BUSINESS;
  return DEMO_TRANSACTIONS_PERSONAL;
}

export function getDemoAccounts() {
  return DEMO_ACCOUNTS;
}

export function getDemoCategories(mode: "simple" | "traditional") {
  return mode === "traditional"
    ? { income: DEMO_CATEGORIES.businessIncome, expense: DEMO_CATEGORIES.businessExpense }
    : { income: DEMO_CATEGORIES.income, expense: DEMO_CATEGORIES.expense };
}