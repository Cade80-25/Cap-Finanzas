import { useEffect, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { useWalletContext } from "@/contexts/WalletContext";
import { repairMojibake } from "@/lib/repairMojibake";

export type JournalTransaction = {
  id: number;
  date: string;
  account: string;
  description: string;
  debit: number;
  credit: number;
  // New fields
  price?: number;
  quantity?: number;
  creditor?: string;
  notes?: string;
  subcategory?: string;
  /** Human-readable calculator expression that produced the amount (e.g. "1050 ÷ 3 = 350"). */
  calcExpression?: string;
};

// KEY ÚNICA Y DEFINITIVA para todas las transacciones
const JOURNAL_KEY = "cap-finanzas-journal";
const MIGRATION_DONE_KEY = "cap-finanzas-journal-migrated";

// Keys legacy para migración automática
const LEGACY_KEYS = [
  "cap-finanzas-libro-diario-transactions",
  "cap-finanzas-transacciones",
  "cap-finanzas-transactions",
  "transactions",
  "finanzas-transacciones",
  "libro-diario-transactions",
  "journal-transactions",
  "diario-transacciones",
];

function asNumber(v: unknown): number {
  const n = typeof v === "number" ? v : parseFloat(String(v ?? "0"));
  return Number.isFinite(n) ? n : 0;
}

function normalizeTransaction(raw: Record<string, unknown>, index: number): JournalTransaction | null {
  if (!raw || typeof raw !== "object") return null;

  const date = String(raw.date ?? raw.fecha ?? "").slice(0, 10);
  const description = String(raw.description ?? raw.descripcion ?? raw.memo ?? raw.concepto ?? "");
  const account = String(raw.account ?? raw.cuenta ?? raw.category ?? raw.categoria ?? "");

  const debitRaw = raw.debit ?? raw.debe;
  const creditRaw = raw.credit ?? raw.haber;
  const amountRaw = raw.amount ?? raw.monto;

  let debit = asNumber(debitRaw);
  let credit = asNumber(creditRaw);

  if (debit === 0 && credit === 0 && amountRaw != null) {
    const amount = asNumber(amountRaw);
    debit = amount > 0 ? amount : 0;
    credit = amount < 0 ? Math.abs(amount) : 0;
  }

  if (!date) return null;

  const id = asNumber(raw.id) || Date.now() + index;

  const priceRaw = raw.price ?? raw.precio ?? raw.precioUnitario ?? raw.unitPrice;
  const quantityRaw = raw.quantity ?? raw.cantidad ?? raw.qty;
  const price = priceRaw != null ? asNumber(priceRaw) : undefined;
  const quantity = quantityRaw != null ? asNumber(quantityRaw) : undefined;

  return {
    id,
    date,
    account: account || "gastos-operativos",
    description: repairMojibake(description || "(sin descripción)"),
    debit,
    credit,
    price: price && price > 0 ? price : undefined,
    quantity: quantity && quantity > 0 ? quantity : undefined,
    creditor: (raw.creditor ?? raw.acreedor) as string | undefined,
    notes: (raw.notes ?? raw.notas) as string | undefined,
    subcategory: (raw.subcategory ?? raw.subcategoria) as string | undefined,
    calcExpression: (raw.calcExpression ?? raw.expresion) as string | undefined,
  };
}

// Función para obtener transacciones directamente de localStorage
function getStoredTransactions(): JournalTransaction[] {
  // Primero intentar la key principal
  const mainData = localStorage.getItem(JOURNAL_KEY);
  if (mainData) {
    try {
      const parsed = JSON.parse(mainData);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
      } catch { /* ignore parse errors */ }
  }
  
  // Si no hay datos en la key principal, buscar en legacy
  for (const legacyKey of LEGACY_KEYS) {
    const raw = localStorage.getItem(legacyKey);
    if (!raw) continue;
    
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed) || parsed.length === 0) continue;
      
      const normalized = parsed
        .map((item, idx) => normalizeTransaction(item, idx))
        .filter(Boolean) as JournalTransaction[];
      
      if (normalized.length > 0) {
        // Migrar datos a la nueva key
        const sorted = normalized.sort((a, b) => a.date.localeCompare(b.date));
        localStorage.setItem(JOURNAL_KEY, JSON.stringify(sorted));
        return sorted;
      }
    } catch { /* ignore parse errors */ }
  }
  
  return [];
}

export function useJournalTransactionsForWallet(walletId?: string, profileId?: string) {
  // Build storage key: profile + wallet scoped
  const isDefaultProfile = !profileId || profileId === "profile-default";
  const isDefaultWallet = !walletId || walletId === "wallet-default";
  
  let storageKey: string;
  if (isDefaultProfile && isDefaultWallet) {
    storageKey = JOURNAL_KEY; // backward compatible
  } else if (isDefaultProfile) {
    storageKey = `cap-finanzas-journal-${walletId}`;
  } else if (isDefaultWallet) {
    storageKey = `cap-finanzas-journal-${profileId}-default`;
  } else {
    storageKey = `cap-finanzas-journal-${profileId}-${walletId}`;
  }

  const [transactions, setTransactionsInternal] = useLocalStorage<JournalTransaction[]>(
    storageKey,
    []
  );

  // Migración automática al montar (solo una vez, solo para la key principal)
  useEffect(() => {
    if (storageKey !== JOURNAL_KEY) return;
    const alreadyMigrated = localStorage.getItem(MIGRATION_DONE_KEY);
    if (alreadyMigrated) return;

    if (transactions.length === 0) {
      const migrated = getStoredTransactions();
      if (migrated.length > 0) {
        setTransactionsInternal(migrated);
      }
    }
    // Marcar migración como hecha y limpiar keys legacy
    localStorage.setItem(MIGRATION_DONE_KEY, "true");
    LEGACY_KEYS.forEach((key) => localStorage.removeItem(key));
  }, []);

  // Wrapper directo: useLocalStorage ya maneja persistencia y sincronización
  const setTransactions = useCallback(
    (value: JournalTransaction[] | ((prev: JournalTransaction[]) => JournalTransaction[])) => {
      setTransactionsInternal(value);
    },
    [setTransactionsInternal]
  );

  return { transactions, setTransactions };
}

export function useJournalTransactions() {
  const { activeProfileId, activeWalletId } = useWalletContext();
  return useJournalTransactionsForWallet(activeWalletId, activeProfileId);
}
