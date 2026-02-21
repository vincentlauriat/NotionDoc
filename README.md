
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

1. Creer une integration interne sur [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Copier le token dans `.env`:

```bash
cp .env.example .env
```


Puis definir:


```plain text
NOTION_TOKEN=secret_xxx
```

1. Ajouter un projet a synchroniser:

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


`auth login` utilise OAuth et stocke le token dans `data/tokens.json`.`auth status` verifie le token `.env` et/ou le token OAuth stocke.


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
notiondoc sync --bidirectional
```


### Status


```bash
notiondoc status
notiondoc status <project>
```


## Fichiers de donnees locaux

1. `data/config.json`: liste des projets.
2. `data/sync-state.json`: mapping `{project}::{relativePath}` vers page Notion + hash.
3. `data/tokens.json`: token OAuth local utilise par `notiondoc auth login/logout/status`.

## Comportement de sync


Par défaut, la synchronisation est **unidirectionnelle (code vers Notion)** pour protéger vos fichiers locaux.

1. Nouveau fichier: création d'une page sur Notion.
2. Fichier modifié (hash local différent): mise à jour complète de la page Notion.
3. Page Notion modifiée (pour les fichiers `.md`): **uniquement si la synchronisation bidirectionnelle est activée** (`syncDirection: "bidirectional"` dans la config ou option `--bidirectional` en CLI), le contenu Notion est téléchargé et écrase le fichier `.md` local. Sans cela, les modifications Notion sont ignorées.
4. Fichier et page inchangés: ignoré (skip).
5. `--force`: force la mise à jour vers Notion même si le hash local est identique.
6. `--dry-run`: simulation, sans écriture Notion ni persistance d'état.

Le titre Notion est dérivé du chemin relatif sans extension (`/` devient `/`).


## Types de conversion

1. `.md`: conversion via `@tryfabric/martian`.
2. `.txt`: une ligne par paragraphe Notion (lignes longues decoupees).
3. `.json`:
    - tableau d'objets plats -> table Notion
    - sinon -> bloc(s) code JSON
    - JSON invalide -> callout d'avertissement + code brut

## Architecture


Le projet est structuré de manière modulaire :

- **`src/cli/`** : Définition de l'interface ligne de commande (Commander.js).
- **`src/sync/`** : Logique de synchronisation (Engine, Scanner, Tracker).
- **`src/notion/`** : Client API Notion et manipulateurs de pages (Creator, Reader).
- **`src/converters/`** : Transformation des formats (Markdown, JSON, Text) en blocs Notion.

Pour plus de détails, voir [docs/architecture.md](docs/architecture.md).


## Documentation complémentaire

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
4. Si `exclude` est omis dans `data/config.json`, le scanner applique par defaut:
`node_modules/**`, `_bmad/**`, `dist/**`, `.git/**`.
