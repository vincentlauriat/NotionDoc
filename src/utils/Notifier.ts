import notifier from 'node-notifier';
import * as path from 'path';

/**
 * Affiche une notification système native (macOS, Linux, Windows).
 * Ne plante jamais — les erreurs de notification sont silencieuses.
 */
export function notify(title: string, message: string, success: boolean): void {
  try {
    notifier.notify({
      title,
      message,
      // Icône relative au répertoire du module (chemin absolu requis par certains backends)
      icon: path.join(__dirname, '..', '..', 'assets', success ? 'icon-ok.png' : 'icon-error.png'),
      sound: false,
      wait: false,
    });
  } catch {
    // Notification non-critique : on ignore silencieusement les erreurs
  }
}
