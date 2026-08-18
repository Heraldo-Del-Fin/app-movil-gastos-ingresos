import * as Crypto from 'expo-crypto';

/**
 * Genera un identificador único seguro (UUID v4)
 * con fallback seguro en caso de cualquier inconsistencia de entorno.
 */
export function generateId(): string {
  try {
    if (Crypto && typeof Crypto.randomUUID === 'function') {
      return Crypto.randomUUID();
    }
  } catch {
    // fallback
  }

  // Fallback RFC4122 versión 4
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
