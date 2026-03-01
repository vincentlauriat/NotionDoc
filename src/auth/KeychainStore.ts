/**
 * KeychainStore — Stockage sécurisé des tokens via le keychain système.
 * Utilise `keytar` (macOS Keychain, GNOME Keyring, Windows Credential Vault).
 *
 * Si keytar n'est pas disponible (CI, environnements headless), toutes les
 * méthodes retournent null / false — le TokenStore se rabat sur le fichier.
 */

const SERVICE = 'notiondoc';

// Chargement dynamique de keytar pour éviter les erreurs en cas d'absence du module natif
async function getKeytar(): Promise<typeof import('keytar') | null> {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('keytar') as typeof import('keytar');
  } catch {
    return null;
  }
}

export class KeychainStore {
  /**
   * Stocke un token JSON dans le keychain sous la clé `account`.
   * Retourne false si keytar n'est pas disponible.
   */
  async save(account: string, data: unknown): Promise<boolean> {
    const keytar = await getKeytar();
    if (!keytar) return false;
    try {
      await keytar.setPassword(SERVICE, account, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Charge un token depuis le keychain.
   * Retourne null si non trouvé ou si keytar n'est pas disponible.
   */
  async load<T>(account: string): Promise<T | null> {
    const keytar = await getKeytar();
    if (!keytar) return null;
    try {
      const raw = await keytar.getPassword(SERVICE, account);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  /**
   * Supprime un token du keychain.
   * Retourne false si keytar n'est pas disponible.
   */
  async remove(account: string): Promise<boolean> {
    const keytar = await getKeytar();
    if (!keytar) return false;
    try {
      return await keytar.deletePassword(SERVICE, account);
    } catch {
      return false;
    }
  }

  /**
   * Vérifie si keytar est disponible sur la plateforme courante.
   */
  async isAvailable(): Promise<boolean> {
    const keytar = await getKeytar();
    return keytar !== null;
  }
}
