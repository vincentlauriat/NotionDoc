# NotionDoc

CLI TypeScript pour synchroniser des fichiers locaux (`.md`, `.txt`, `.json`) vers des pages Notion.

## Ce que fait le projet

1. Scanne un ou plusieurs dossiers locaux avec des patterns glob.
2. Convertit les fichiers en blocs Notion.
3. Crée ou met a jour les pages sous une page parent Notion.
4. Garde un etat local (`data/sync-state.json`) avec hash SHA256 + page ID Notion.

## Prerequis

1. Node.js 18+ (Node 20 recommande).
2. Un token Notion d'integration interne (`NOTION_TOKEN`).
3. Une page Notion parent partagee avec l'integration.

## Installation

```bash
npm install
npm run build
```

Optionnel pour une commande globale locale:

```bash
npm link
```

## Configuration rapide

1. Creer une integration interne sur https://www.notion.so/my-integrations
2. Copier le token dans `.env`:

```bash
cp .env.example .env
```

Puis definir:

```env
NOTION_TOKEN=secret_xxx
```

3. Ajouter un projet a synchroniser:

```bash
notiondoc config add
```

## Commandes CLI

### Auth

```bash
notiondoc auth login
notiondoc auth logout
notiondoc auth status
```

`auth login` utilise OAuth et stocke le token dans `data/tokens.json`.  
`auth status` verifie le token `.env` et/ou le token OAuth stocke.

### Config

```bash
notiondoc config list
notiondoc config add
notiondoc config remove <name>
```

### Sync

```bash
notiondoc sync
notiondoc sync <project>
notiondoc sync --dry-run
notiondoc sync --force
```

### Status

```bash
notiondoc status
notiondoc status <project>
```

## Fichiers de donnees locaux

1. `data/config.json`: liste des projets.
2. `data/sync-state.json`: mapping `{project}::{relativePath}` vers page Notion + hash.
3. `data/tokens.json`: reserve au flux OAuth (classes presentes, non exposees en commande CLI actuelle).

## Comportement de sync

1. Nouveau fichier: creation d'une page.
2. Fichier modifie (hash different): update complet de la page.
3. Fichier inchange: skip.
4. `--force`: update meme si hash identique.
5. `--dry-run`: simulation, sans ecriture Notion ni persistance d'etat.

Le titre Notion est derive du chemin relatif sans extension (`/` devient ` / `).

## Types de conversion

1. `.md`: conversion via `@tryfabric/martian`.
2. `.txt`: une ligne par paragraphe Notion (lignes longues decoupees).
3. `.json`:
   - tableau d'objets plats -> table Notion
   - sinon -> bloc(s) code JSON
   - JSON invalide -> callout d'avertissement + code brut

## Documentation complementaire

1. `docs/architecture.md`
2. `docs/configuration.md`
3. `docs/troubleshooting.md`
4. `README.en.md` (English)
5. `docs/macos-app-plan.md`
6. `apps/desktop/README.md`

## Depannage rapide

1. `NOTION_TOKEN not found`:
   - definir `NOTION_TOKEN` dans `.env`, ou lancer `notiondoc auth login`.
2. `Project "<name>" not found`:
   - verifier avec `notiondoc config list`.
3. OAuth timeout:
   - verifier `NOTION_REDIRECT_URI` et le port `OAUTH_PORT` (par defaut `3333`).
4. Echec Notion `unauthorized`:
   - regenerer le token integration, ou reconnecter OAuth.
5. Aucune page creee:
   - verifier `filePatterns`, `exclude` et le partage de la page parent avec l'integration.

## Limites connues

1. Priorite token pour `sync`: `.env` (`NOTION_TOKEN`) puis fallback `data/tokens.json`.
2. Lors d'un update, le contenu de la page est supprime puis reinsere (pas de patch bloc-a-bloc).
3. Pas de suppression automatique des pages Notion quand un fichier local est supprime.
