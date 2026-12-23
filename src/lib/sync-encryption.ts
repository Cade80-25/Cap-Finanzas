/**
 * Sincronización de datos entre dispositivos (PC ↔ Celular)
 * 
 * Cifrado AES-256-GCM con clave derivada del código de licencia (PBKDF2).
 * Los datos nunca viajan en claro. Cap Finanzas no tiene acceso a los datos
 * del usuario: solo el propietario del código de licencia puede descifrarlos.
 */

const ENC_ALGORITHM = "AES-GCM";
const ENC_KEY_BITS = 256;
const ENC_IV_BITS = 96;
const ENC_TAG_BITS = 128;
const PBKDF2_ITERATIONS = 200_000;
const PBKDF2_HASH = "SHA-256";
const SALT_BITS = 128;

const SYNC_STORAGE_KEY = "cap-finanzas-sync-encrypted";
const SYNC_META_KEY = "cap-finanzas-sync-meta";

/**
 * Deriva una clave criptográfica a partir del código de licencia
 * usando PBKDF2 (Password-Based Key Derivation Function 2).
 */
async function deriveKey(licenseCode: string): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const salt = encoder.encode("cap-finanzas-sync-v1"); // salt fijo derivado de la app

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(licenseCode),
    "PBKDF2",
    false,
    ["deriveKey"]
  );

  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: PBKDF2_HASH,
    },
    keyMaterial,
    { name: ENC_ALGORITHM, length: ENC_KEY_BITS },
    false, // no extractable: la clave nunca sale del dispositivo
    ["encrypt", "decrypt"]
  );
}

/**
 * Cifra un objeto JSON usando AES-256-GCM con una clave derivada del código de licencia.
 * Retorna un string base64 con: iv(12 bytes) + ciphertext + tag(16 bytes)
 */
export async function encryptSyncData(
  data: unknown,
  licenseCode: string
): Promise<string> {
  const key = await deriveKey(licenseCode);
  const encoder = new TextEncoder();
  const plaintext = encoder.encode(JSON.stringify(data));

  // IV aleatorio para cada cifrado
  const iv = crypto.getRandomValues(new Uint8Array(ENC_IV_BITS / 8));

  const ciphertext = await crypto.subtle.encrypt(
    { name: ENC_ALGORITHM, iv },
    key,
    plaintext
  );

  // Combinar iv + ciphertext y codificar en base64
  const combined = new Uint8Array(iv.length + ciphertext.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(ciphertext), iv.length);

  return btoa(String.fromCharCode(...combined));
}

/**
 * Descifra datos previamente cifrados con encryptSyncData.
 * Retorna null si el código de licencia es incorrecto o los datos están corruptos.
 */
export async function decryptSyncData(
  encryptedBase64: string,
  licenseCode: string
): Promise<unknown | null> {
  try {
    const key = await deriveKey(licenseCode);
    const combined = new Uint8Array(
      atob(encryptedBase64).split("").map((c) => c.charCodeAt(0))
    );

    const iv = combined.slice(0, ENC_IV_BITS / 8);
    const ciphertext = combined.slice(ENC_IV_BITS / 8);

    const plaintext = await crypto.subtle.decrypt(
      { name: ENC_ALGORITHM, iv },
      key,
      ciphertext
    );

    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(plaintext));
  } catch {
    return null; // Código incorrecto o datos corruptos
  }
}

/**
 * Almacena localmente los datos cifrados listos para subir a Supabase.
 * No guarda el código de licencia (solo los datos cifrados).
 */
export function storeEncryptedSyncData(encryptedBase64: string): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SYNC_STORAGE_KEY, encryptedBase64);
    localStorage.setItem(
      SYNC_META_KEY,
      JSON.stringify({ updated_at: new Date().toISOString() })
    );
  } catch {
    /* ignore quota errors */
  }
}

/**
 * Recupera los datos cifrados almacenados localmente.
 */
export function getStoredEncryptedSyncData(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return localStorage.getItem(SYNC_STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * Recupera los metadatos de sincronización (fecha, etc.).
 */
export function getStoredSyncMeta(): {
  updated_at: string | null;
} | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    return raw ? (JSON.parse(raw) as { updated_at: string | null }) : null;
  } catch {
    return null;
  }
}

/**
 * Limpia los datos de sincronización locales.
 */
export function clearStoredSyncData(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SYNC_STORAGE_KEY);
    localStorage.removeItem(SYNC_META_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * Genera un código de recuperación basado en el código de licencia.
 * Se muestra una sola vez al activar la licencia y debe guardarse
 * fuera de la app (impreso, gestor de contraseñas, etc.).
 */
export function generateRecoveryCode(licenseCode: string): string {
  const encoder = new TextEncoder();
  const data = encoder.encode(`cap-finanzas-recovery-${licenseCode}`);
  return btoa(String.fromCharCode(...data)).replace(/[^A-Z0-9]/g, "").slice(0, 16);
}

/**
 * Valida si un código de licencia parece tener formato válido.
 */
export function isValidLicenseCodeFormat(code: string): boolean {
  const clean = code.trim().toUpperCase();
  return clean.length >= 8 && /^[A-Z0-9-]+$/.test(clean);
}
