/**
 * Sincronización de datos entre dispositivos (PC ↔ Celular)
 * 
 * Este hook gestiona la exportación e importación de todos los datos
 * de Cap Finanzas cifrados con AES-256 usando el código de licencia
 * como clave. Los datos se almacenan en Supabase asociados al
 * installation_id del usuario.
 * 
 * IMPORTANTE: Se requiere una tabla `sync_data` en Supabase con:
 *   id (uuid, primary key, default gen_random_uuid())
 *   installation_id (text, unique)
 *   data_encrypted (text)
 *   updated_at (timestamp with time zone, default now())
 * 
 * Y RLS habilitado para que solo el propietario del installation_id
 * pueda leer/escribir sus propios datos.
 */

import { supabase } from "@/integrations/supabase/client";
import {
  encryptSyncData,
  decryptSyncData,
  storeEncryptedSyncData,
  getStoredEncryptedSyncData,
  getStoredSyncMeta,
  clearStoredSyncData,
  generateRecoveryCode,
  isValidLicenseCodeFormat,
} from "@/lib/sync-encryption";

/**
 * Tipo extendido para Supabase que permite consultar tablas
 * no incluidas en los tipos generados (como sync_data).
 */
type SupabaseDynamic = typeof supabase & {
  from(tableName: string): {
    upsert(
      data: Record<string, unknown>,
      opts?: { onConflict?: string }
    ): Promise<{ error: unknown }>;
    select(columns: string): {
      eq(column: string, value: string): {
        single(): Promise<{ data: unknown; error: unknown }>;
      };
    };
  };
};

export interface SyncStatus {
  isEnabled: boolean;
  licenseCode: string | null;
  lastSync: string | null;
  hasLocalData: boolean;
  recoveryCode: string | null;
}

export interface SyncResult {
  success: boolean;
  message: string;
  error?: string;
}

/**
 * Descubre todas las claves de localStorage de Cap Finanzas
 * que contienen datos del usuario.
 */
function discoverCapFinanzasKeys(): string[] {
  if (typeof window === "undefined") return [];
  const keys: string[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith("cap-finanzas-")) {
        // Excluir claves internas de sincronización y licencia
        if (
          key === "cap-finanzas-sync-encrypted" ||
          key === "cap-finanzas-sync-meta" ||
          key === "cap-finanzas-license" ||
          key === "cap-finanzas-license-token" ||
          key === "cap-finanzas-installation-id"
        ) {
          continue;
        }
        keys.push(key);
      }
    }
  } catch {
    /* ignore */
  }
  return keys;
}

/**
 * Exporta todos los datos del usuario desde localStorage a un objeto JSON.
 */
function exportAllData(): Record<string, unknown> {
  if (typeof window === "undefined") return {};
  const data: Record<string, unknown> = {};
  const keys = discoverCapFinanzasKeys();
  for (const key of keys) {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== null) {
        data[key] = JSON.parse(raw);
      }
    } catch {
      // Si no se puede parsear como JSON, guardar como string
      data[key] = localStorage.getItem(key) ?? null;
    }
  }
  return data;
}

/**
 * Importa datos a localStorage desde un objeto JSON exportado.
 * Sobrescribe las claves existentes.
 */
function importAllData(data: Record<string, unknown>): void {
  if (typeof window === "undefined") return;
  for (const [key, value] of Object.entries(data)) {
    if (value === null) {
      localStorage.removeItem(key);
    } else if (typeof value === "string") {
      localStorage.setItem(key, value);
    } else {
      localStorage.setItem(key, JSON.stringify(value));
    }
  }
}

let syncEnabled = false;
let syncLicenseCode: string | null = null;

export function useSync() {
  /**
   * Habilita la sincronización con un código de licencia.
   * Cifra todos los datos locales y los prepara para subir.
   */
  const enableSync = async (
    licenseCode: string
  ): Promise<SyncResult> => {
    if (!isValidLicenseCodeFormat(licenseCode)) {
      return {
        success: false,
        message: "Código de licencia con formato inválido.",
        error: "invalid_format",
      };
    }

    try {
      const data = exportAllData();
      const encrypted = await encryptSyncData(data, licenseCode);

      storeEncryptedSyncData(encrypted);

      syncEnabled = true;
      syncLicenseCode = licenseCode;

      return {
        success: true,
        message: "Sincronización habilitada. Tus datos están cifrados y listos para subir.",
      };
    } catch (err) {
      return {
        success: false,
        message: "Error al cifrar los datos.",
        error: err instanceof Error ? err.message : String(err),
      };
    }
  };

  /**
   * Sube los datos cifrados a Supabase.
   * Requiere que la tabla sync_data exista y tenga RLS configurado.
   */
  const uploadToSupabase = async (): Promise<SyncResult> => {
    if (!syncLicenseCode) {
      return {
        success: false,
        message: "Sincronización no habilitada. Actívala primero con tu código de licencia.",
        error: "not_enabled",
      };
    }

    const encrypted = getStoredEncryptedSyncData();
    if (!encrypted) {
      return {
        success: false,
        message: "No hay datos cifrados para subir.",
        error: "no_data",
      };
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      const installationId = localStorage.getItem("cap-finanzas-installation-id");

      if (!installationId) {
        return {
          success: false,
          message: "No se pudo identificar la instalación.",
          error: "no_installation_id",
        };
      }

      // Intentar insertar o actualizar usando upsert
      const sb = supabase as SupabaseDynamic;
      const { error } = await sb
        .from("sync_data")
        .upsert(
          {
            installation_id: installationId,
            data_encrypted: encrypted,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "installation_id" }
        );

      if (error) {
        const err = error as { message?: string; code?: string };
        return {
          success: false,
          message: `Error al subir a Supabase: ${err.message ?? "desconocido"}`,
          error: err.code,
        };
      }

      return {
        success: true,
        message: "Datos subidos a la nube cifrados. Solo tú puedes descifrarlos con tu código de licencia.",
      };
    } catch (err) {
      return {
        success: false,
        message: "Error de conexión con Supabase.",
        error: err instanceof Error ? err.message : String(err),
      };
    }
  };

  /**
   * Descarga los datos cifrados desde Supabase y los descifra localmente.
   * Reemplaza los datos locales con los descifrados.
   */
  const downloadFromSupabase = async (): Promise<SyncResult> => {
    if (!syncLicenseCode) {
      return {
        success: false,
        message: "Sincronización no habilitada.",
        error: "not_enabled",
      };
    }

    try {
      const installationId = localStorage.getItem("cap-finanzas-installation-id");
      if (!installationId) {
        return {
          success: false,
          message: "No se pudo identificar la instalación.",
          error: "no_installation_id",
        };
      }

      const sb = supabase as SupabaseDynamic;
      const { data, error } = await sb
        .from("sync_data")
        .select("data_encrypted, updated_at")
        .eq("installation_id", installationId)
        .single();

      if (error || !data) {
        const err = error as { code?: string } | undefined;
        return {
          success: false,
          message: "No hay datos sincronizados en la nube para esta instalación.",
          error: err?.code || "no_data",
        };
      }

      const row = data as { data_encrypted?: string; updated_at?: string };
      const decrypted = await decryptSyncData(
        row.data_encrypted ?? "",
        syncLicenseCode
      );

      if (!decrypted) {
        return {
          success: false,
          message:
            "No se pudo descifrar los datos. Verifica que tu código de licencia sea correcto.",
          error: "decrypt_failed",
        };
      }

      // Importar los datos a localStorage
      importAllData(decrypted as Record<string, unknown>);

      // Guardar los datos cifrados localmente también
      storeEncryptedSyncData(row.data_encrypted ?? "");

      return {
        success: true,
        message: "Datos sincronizados desde la nube. Todos tus dispositivos ahora tienen la misma información.",
      };
    } catch (err) {
      return {
        success: false,
        message: "Error al descargar desde Supabase.",
        error: err instanceof Error ? err.message : String(err),
      };
    }
  };

  /**
   * Sincronización completa: sube los datos locales y luego descarga
   * para asegurarse de que ambos dispositivos tengan lo mismo.
   */
  const fullSync = async (): Promise<SyncResult> => {
    const uploadResult = await uploadToSupabase();
    if (!uploadResult.success) {
      return uploadResult;
    }
    return downloadFromSupabase();
  };

  /**
   * Deshabilita la sincronización y limpia los datos cifrados locales.
   * No afecta los datos en Supabase (solo los marca como deshabilitados localmente).
   */
  const disableSync = (): void => {
    syncEnabled = false;
    syncLicenseCode = null;
    clearStoredSyncData();
  };

  /**
   * Obtiene el estado actual de la sincronización.
   */
  const getStatus = (): SyncStatus => {
    const encrypted = getStoredEncryptedSyncData();
    const meta = getStoredSyncMeta();
    const recoveryCode = syncLicenseCode
      ? generateRecoveryCode(syncLicenseCode)
      : null;

    return {
      isEnabled: syncEnabled && !!syncLicenseCode,
      licenseCode: syncLicenseCode,
      lastSync: meta?.updated_at ?? null,
      hasLocalData: !!encrypted,
      recoveryCode,
    };
  };

  /**
   * Verifica si hay datos locales que podrían sincronizarse.
   */
  const hasLocalData = (): boolean => {
    return discoverCapFinanzasKeys().length > 0;
  };

  return {
    enableSync,
    uploadToSupabase,
    downloadFromSupabase,
    fullSync,
    disableSync,
    getStatus,
    hasLocalData,
  };
}
