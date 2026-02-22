import * as fs from 'fs/promises';
import * as path from 'path';
import { FileSyncState } from './SyncTracker';
import { ScannedFile } from './FileScanner';
import { computeHash, computeHashBuffer } from '../utils/hash';

export interface RenameCandidate {
  orphanPath: string;   // Ancien chemin relatif (tracké mais absent localement)
  newPath: string;      // Nouveau chemin relatif (présent localement mais non tracké)
  confidence: number;   // Score 0.0 → 1.0
  titleChanged: boolean;
}

const RENAME_CONFIDENCE_THRESHOLD = 0.65;
const BINARY_EXTENSIONS = new Set(['xlsx', 'xls', 'ods', 'pdf']);

/**
 * Calcule la distance de Levenshtein entre deux chaînes.
 */
function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

/**
 * Retourne un score de similarité entre 0 et 1 pour deux noms de fichier.
 */
function nameSimilarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a.toLowerCase(), b.toLowerCase()) / maxLen;
}

export class RenameDetector {
  /**
   * Détecte les fichiers renommés ou déplacés en comparant les orphelins trackés
   * avec les nouveaux fichiers (présents localement mais non trackés).
   *
   * Algorithme de scoring pour chaque paire (orphelin, nouveau) :
   * - Hash identique → 1.0 (contenu inchangé : déplacement pur)
   * - Sinon : score = 0.6 × similitude_nom + 0.4 × similitude_répertoire
   *
   * Seuls les candidats avec score ≥ RENAME_CONFIDENCE_THRESHOLD sont retenus.
   */
  async detectRenames(
    orphans: FileSyncState[],
    newFiles: ScannedFile[],
    sourcePath: string
  ): Promise<RenameCandidate[]> {
    if (orphans.length === 0 || newFiles.length === 0) return [];

    const results: RenameCandidate[] = [];
    const usedNewPaths = new Set<string>();

    // Trier les orphelins pour un matching déterministe
    for (const orphan of orphans) {
      let bestCandidate: RenameCandidate | null = null;

      const orphanBasename = path.basename(orphan.relativePath, path.extname(orphan.relativePath));
      const orphanDir = path.dirname(orphan.relativePath);

      for (const newFile of newFiles) {
        if (usedNewPaths.has(newFile.relativePath)) continue;

        const newBasename = newFile.filename;
        const newDir = path.dirname(newFile.relativePath);

        // Vérifier si le hash correspond (déplacement pur)
        let hashMatch = false;
        try {
          const newHash = BINARY_EXTENSIONS.has(newFile.extension)
            ? computeHashBuffer(await fs.readFile(newFile.absolutePath))
            : computeHash(await fs.readFile(newFile.absolutePath, 'utf-8'));
          hashMatch = newHash === orphan.contentHash;
        } catch {
          // Fichier illisible, on ignore
        }

        let confidence: number;
        if (hashMatch) {
          confidence = 1.0;
        } else {
          const nameScore = nameSimilarity(orphanBasename, newBasename);
          const dirScore = orphanDir === newDir ? 1.0 : nameSimilarity(orphanDir, newDir);
          confidence = 0.6 * nameScore + 0.4 * dirScore;
        }

        if (confidence >= RENAME_CONFIDENCE_THRESHOLD) {
          if (!bestCandidate || confidence > bestCandidate.confidence) {
            bestCandidate = {
              orphanPath: orphan.relativePath,
              newPath: newFile.relativePath,
              confidence,
              titleChanged: orphanBasename !== newBasename,
            };
          }
        }
      }

      if (bestCandidate) {
        results.push(bestCandidate);
        usedNewPaths.add(bestCandidate.newPath);
      }
    }

    return results;
  }
}
