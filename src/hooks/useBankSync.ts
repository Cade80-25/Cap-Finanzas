import { useCallback, useMemo, useState, useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { useLicense } from "./useLicense";

export type BankAccountStatus = "conectada" | "desconectada" | "error" | "sincronizando";
export type SyncStatus = "idle" | "sincronizando" | "exito" | "error";

export interface BankAccount {
  id: string;
  banco: string;
  tipo: "cuenta-corriente" | "caja-ahorro" | "tarjeta-credito";
  nombre: string;
  ultimo4: string;
  moneda: string;
  saldoActual: number;
  saldoDisponible: number;
  status: BankAccountStatus;
  ultimaSincronizacion?: string;
  cuentaInternaId?: string; // ID de la cuenta/billetera interna de Cap-Finanzas
  creadoEn: string;
}

export interface BankTransaction {
  id: string;
  bancoId: string;
  referenciaExterna: string;
  fecha: string;
  descripcion: string;
  monto: number;
  moneda: string;
  tipo: "debito" | "credito";
  categoria?: string;
  estado: "pendiente" | "contabilizado" | "ignorar";
  creadoEn: string;
}

const BANK_ACCOUNTS_KEY = "cap-finanzas-bank-accounts";
const BANK_TRANSACTIONS_KEY = "cap-finanzas-bank-transactions";

const DEFAULT_BANKS = [
  { id: "banco-nacion", nombre: "Banco de la Nación", pais: "UY" },
  { id: "banco-republica", nombre: "Banco República (BROU)", pais: "UY" },
  { id: "santander", nombre: "Santander", pais: "UY" },
  { id: "itau", nombre: "Itaú", pais: "UY" },
  { id: "scotiabank", nombre: "Scotiabank", pais: "UY" },
  { id: "bbva", nombre: "BBVA", pais: "UY" },
  { id: "hipotecario", nombre: "Banco Hipotecario", pais: "UY" },
  { id: "otro", nombre: "Otro banco", pais: "UY" },
];

export function useBankSync() {
  const { status } = useLicense();
  const [accounts, setAccounts] = useLocalStorage<BankAccount[]>(
    BANK_ACCOUNTS_KEY,
    []
  );
  const [transactions, setTransactions] = useLocalStorage<BankTransaction[]>(
    BANK_TRANSACTIONS_KEY,
    []
  );
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [syncError, setSyncError] = useState<string | null>(null);

  const isBankSyncAvailable = status === "active";

  const connectedAccounts = useMemo(
    () => accounts.filter((a) => a.status === "conectada"),
    [accounts]
  );

  const pendingTransactions = useMemo(
    () => transactions.filter((t) => t.estado === "pendiente"),
    [transactions]
  );

  const contabilizedTransactions = useMemo(
    () => transactions.filter((t) => t.estado === "contabilizado"),
    [transactions]
  );

  const totalSaldoConectado = useMemo(
    () => connectedAccounts.reduce((sum, a) => sum + a.saldoActual, 0),
    [connectedAccounts]
  );

  const addBankAccount = useCallback(
    (data: Omit<BankAccount, "id" | "creadoEn">) => {
      if (!isBankSyncAvailable) {
        return {
          success: false,
          message: "Se requiere licencia activa para sincronización bancaria.",
        };
      }

      const newAccount: BankAccount = {
        ...data,
        id: `bank-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        status: "conectada",
        ultimaSincronizacion: new Date().toISOString(),
        creadoEn: new Date().toISOString(),
      };

      setAccounts((prev) => [...prev, newAccount]);
      return { success: true, account: newAccount };
    },
    [isBankSyncAvailable, setAccounts]
  );

  const updateBankAccount = useCallback(
    (id: string, patch: Partial<BankAccount>) => {
      setAccounts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...patch } : a))
      );
    },
    [setAccounts]
  );

  const removeBankAccount = useCallback((id: string) => {
    setAccounts((prev) => prev.filter((a) => a.id !== id));
    setTransactions((prev) => prev.filter((t) => t.bancoId !== id));
  }, [setAccounts, setTransactions]);

  const simulateSync = useCallback(async () => {
    if (!isBankSyncAvailable) {
      setSyncError("Se requiere licencia activa.");
      return { success: false };
    }

    setSyncStatus("sincronizando");
    setSyncError(null);

    try {
      // Simular demora de red
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const now = new Date().toISOString();

      // Actualizar cuentas con saldos simulados
      setAccounts((prev) =>
        prev.map((a) => ({
          ...a,
          status: "conectada" as const,
          ultimaSincronizacion: now,
          // Simular ligera variación de saldo
          saldoActual: Number((a.saldoActual * (0.995 + Math.random() * 0.01)).toFixed(2)),
        }))
      );

      // Generar algunas transacciones simuladas nuevas
      const descripciones = [
        "Pago servicios públicos",
        "Transferencia recibida",
        "Compra supermercado",
        "Pago tarjeta de crédito",
        "Depósito cliente",
        "Pago nómina",
        "Compra combustible",
        "Servicio internet",
      ];

      const newTransactions: BankTransaction[] = [];
      for (const account of connectedAccounts) {
        const nTx = Math.floor(Math.random() * 3) + 1; // 1-3 tx por cuenta
        for (let i = 0; i < nTx; i++) {
          const tipo = Math.random() > 0.4 ? "credito" : "debito";
          const monto = Number((Math.random() * 5000 + 100).toFixed(2));
          newTransactions.push({
            id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            bancoId: account.id,
            referenciaExterna: `EXT-${Date.now()}-${i}`,
            fecha: now,
            descripcion: descripciones[Math.floor(Math.random() * descripciones.length)],
            monto: tipo === "credito" ? monto : -Math.abs(monto),
            moneda: account.moneda,
            tipo: tipo as "debito" | "credito",
            estado: "pendiente",
            creadoEn: now,
          });
        }
      }

      setTransactions((prev) => [...prev, ...newTransactions]);
      setSyncStatus("exito");

      return { success: true, newTransactions: newTransactions.length };
    } catch (err) {
      setSyncStatus("error");
      setSyncError(err instanceof Error ? err.message : "Error de sincronización");
      return { success: false, error: syncError };
    }
  }, [isBankSyncAvailable, connectedAccounts, setAccounts, setTransactions]);

  const contabilizeTransaction = useCallback(
    (transactionId: string, cuentaInternaId?: string) => {
      setTransactions((prev) =>
        prev.map((t) =>
          t.id === transactionId
            ? { ...t, estado: "contabilizado" as const }
            : t
        )
      );
    },
    [setTransactions]
  );

  const ignoreTransaction = useCallback((transactionId: string) => {
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === transactionId ? { ...t, estado: "ignorar" as const } : t
      )
    );
  }, [setTransactions]);

  const availableBanks = useMemo(() => DEFAULT_BANKS, []);

  return {
    // Datos
    accounts,
    connectedAccounts,
    transactions,
    pendingTransactions,
    contabilizedTransactions,
    totalSaldoConectado,
    syncStatus,
    syncError,
    // Disponibilidad
    isBankSyncAvailable,
    availableBanks,
    // Acciones
    addBankAccount,
    updateBankAccount,
    removeBankAccount,
    simulateSync,
    contabilizeTransaction,
    ignoreTransaction,
  };
}
