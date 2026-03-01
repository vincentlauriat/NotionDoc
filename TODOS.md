# NotionDoc - Suggestions d'évolutions et fonctionnalités (TODOS)

Voici une liste d'idées pour améliorer l'outil et étendre ses fonctionnalités.

---

## 🎨 Design & Rendu

- [x] **Templates personnalisés** : Permettre de définir des modèles de blocs Notion (JSON) à appliquer lors de la création de nouvelles pages.
- [x] **Support Multi-colonnes** : Gérer la conversion de structures Markdown spécifiques en colonnes Notion.
- [x] **Gestion des images locales** : Détection automatique et upload via ImgBB.
- [x] **Table des matières** : Ajouter optionnellement un bloc "Table of Contents" en haut des pages volumineuses.
- [x] **Thèmes de couleurs par projet** : Permettre de définir une couleur d'accentuation globale (fond de callout, couleur des dividers) par projet dans `.notiondoc.json`.
- [x] **Blocs Notion avancés** : Support de la syntaxe Markdown étendue pour générer des blocs `toggle`, `callout`, `bookmark` et `equation` (LaTeX via `$$..$$`).
- [x] **Breadcrumb automatique** : Insérer un bloc `breadcrumb` Notion en haut de chaque page pour faciliter la navigation dans les sous-pages profondes.
- [x] **Support Mermaid → image** : Détecter les blocs de code ` ```mermaid ` `, générer l'image via l'API Mermaid.ink et l'uploader comme image Notion.
- [x] **Strikethrough, exposant, indice** : Gérer `~~texte~~`, `^exposant^` et `~indice~` dans le MarkdownConverter.
- [x] **Notes de bas de page** : Convertir les footnotes Markdown `[^1]` en callouts ou toggles Notion.

---

## 🔄 Synchronisation & Robustesse

- [x] **Mode Watch** : Surveillance en temps réel via `notiondoc sync --watch`.
- [x] **Gestion des renommages** : Améliorer la détection des fichiers déplacés ou renommés pour éviter de recréer des pages et perdre l'historique Notion.
- [x] **Synchronisation des suppressions** : Ajouter une option pour archiver sur Notion les pages dont les fichiers locaux ont été supprimés.
- [x] **Sync bidirectionnelle Notion → local** : Permettre de tirer le contenu d'une page Notion (blocs → Markdown) et de le réécrire localement, même sans fichier source préexistant.
- [x] **GitLab CI/CD** : Fournir un template `.gitlab-ci.yml` en plus de la GitHub Action existante.
- [x] **GitHub Action** : Automatisation de la synchronisation lors d'un `git push`.
- [x] **Diff bloc-à-bloc** : Au lieu de supprimer et recréer tous les blocs lors d'une mise à jour, calculer un diff (LCS) entre les anciens blocs Notion et les nouveaux pour ne patcher que les changements — préserve les commentaires inline Notion.
- [x] **Restauration des pages archivées** : Commande `notiondoc restore <pageId>` pour désarchiver une page Notion et recréer le fichier local correspondant.
- [x] **Frontmatter YAML par fichier** : Lire les métadonnées YAML en tête de fichier Markdown (`title`, `template`, `toc`, `cover`) pour surcharger la config projet fichier par fichier.
- [x] **`notiondoc diff`** : Afficher un aperçu des changements qui seraient envoyés à Notion avant de lancer la sync (sans écrire), similaire à `git diff`.
- [x] **`notiondoc sync <fichier>`** : Synchroniser un fichier individuel au lieu d'un projet entier.
- [x] **`notiondoc pull <pageId>`** : Tirer une page Notion spécifique par ID vers un fichier local, indépendamment de la config projet.
- [x] **Résolution de conflits améliorée** : En mode bidirectionnel, détecter les modifications simultanées local + Notion et proposer une résolution (marqueurs de conflit style git, ou interactif).
- [x] **Watch mode étendu** : Surveiller aussi les fichiers CSV, Excel et PDF (actuellement seuls `.md`, `.txt`, `.json` sont surveillés en mode watch).
- [x] **Checkpoint de sync** : En cas d'échec partiel, reprendre la sync depuis le dernier fichier traité sans tout recommencer.

---

## 📦 Formats de fichiers

- [x] **Support Excel/CSV** : Ajouter un convertisseur dédié pour transformer des feuilles de calcul en tables Notion natives.
- [x] **Extraction PDF** : Pouvoir importer le contenu texte de fichiers PDF vers Notion.

---

## 🛠️ Expérience Utilisateur (CLI & DX)

- [x] **Support des URLs Notion** : Extraction automatique de l'ID de la page depuis une URL lors de la configuration.
- [x] **Fichier `.notiondocignore`** : Support des fichiers d'exclusion type `.gitignore` à la racine de chaque projet.
- [x] **Validation de configuration** : Ajout de la commande `notiondoc config check` pour vérifier les tokens (Notion & ImgBB).
- [x] **Logs de statistiques** : Génération d'un rapport de durée après chaque synchronisation.
- [x] **Rapport de sync en Markdown** : Générer un fichier `sync-report.md` après chaque sync avec la liste des pages créées/mises à jour/archivées et les erreurs rencontrées.
- [x] **Barre de progression interactive** : Afficher une barre de progression en temps réel (`[=====>    ] 5/12 fichiers`) pendant les syncs longues.
- [x] **Commande `notiondoc export`** : Raccourci pour `notiondoc sync --bidirectional` qui tire tout le contenu Notion d'un projet vers le dossier local sans push.
- [x] **Logs structurés JSON** : Option `--json` pour produire la sortie du CLI au format JSON (utile pour l'intégration dans des pipelines CI/CD et l'analyse automatisée).
- [x] **Cache des utilisateurs Notion** : Persister la liste des membres du workspace dans un fichier cache (`~/.config/notiondoc/users-cache.json`) avec TTL de 24h pour éviter l'appel `users.retrieve()` à chaque sync.
- [x] **Commande `notiondoc open <fichier>`** : Ouvrir directement la page Notion correspondante à un fichier local dans le navigateur par défaut.
- [x] **Mode `--verbose` / debug** : Afficher les détails des appels API Notion, les décisions push/pull/skip et les erreurs complètes pour faciliter le diagnostic.
- [x] **Assistant d'initialisation interactif** : Transformer `notiondoc config init` en wizard interactif (questions/réponses pour configurer token, page parent, patterns, etc.) au lieu de devoir enchaîner les commandes manuellement.
- [x] **Variables dans les templates** : Permettre d'utiliser `{{filename}}`, `{{date}}`, `{{author}}`, `{{projectName}}`, `{{extension}}`, `{{datetime}}` dans les fichiers de templates JSON pour des pages dynamiques.
- [x] **Historique des rapports de sync** : Conserver un historique des `sync-report.md` dans un dossier dédié avec horodatage via `--report-history [dir]`, plutôt d'écraser le rapport précédent.

---

## 💬 Collaboration

- [x] **Synchro des commentaires** : Pouvoir rapatrier les commentaires Notion sous forme de commentaires dans le code source local.
- [x] **Support des mentions @** : Gérer la conversion des mentions d'utilisateurs ou de pages.

---

## 🔐 Sécurité & Configuration

- [x] **Chiffrement du token Notion** : Stocker le token d'intégration chiffré dans le keychain système (via `keytar`) plutôt qu'en clair dans `~/.config/notiondoc/config.json`.
- [x] **Validation schema JSON des templates** : Valider les fichiers de templates contre un JSON Schema lors du chargement pour afficher des erreurs explicites en cas de structure invalide.
- [ ] **Support OAuth Notion** : Permettre l'authentification via le flux OAuth de Notion (pour les intégrations publiques) en plus de l'Integration Token existant.
- [x] **Validation du format de l'ID Notion** : Vérifier que `notionParentPageId` est un UUID valide dès la configuration, avant le premier appel API.
- [x] **Sauvegarde automatique du sync-state** : Créer un backup de `sync-state.json` avant chaque sync pour permettre un rollback en cas de corruption.

---

## 🔔 Intégrations & Notifications

- [ ] **Webhook Notion → local** : Serveur local optionnel (`notiondoc serve`) qui écoute les webhooks Notion (modifications de pages) pour déclencher automatiquement un pull lors de changements côté Notion.
- [x] **Notification desktop** : Afficher une notification système (`node-notifier`) à la fin d'une sync en mode watch pour indiquer succès ou erreurs sans garder le terminal visible.
- [ ] **Intégration Slack/Discord** : Option pour poster un résumé de sync dans un canal Slack ou Discord via webhook (utile pour les équipes utilisant NotionDoc en CI/CD).

---

## 🔌 Extensibilité

- [ ] **Système de plugins** : Permettre d'enregistrer des convertisseurs custom via un fichier de configuration (ex. `plugins: ["./my-converter.js"]`) pour supporter des formats propriétaires sans modifier le core.
- [ ] **Extension VSCode** : Plugin VSCode avec un bouton "Sync to Notion" dans la barre d'état et un raccourci clavier pour synchroniser le fichier courant.
- [x] **Support multi-workspace** : Gérer plusieurs workspaces Notion (tokens différents) dans la même installation pour les utilisateurs travaillant sur plusieurs organisations.

---

## 🩺 Diagnostic & Maintenabilité

- [ ] **`notiondoc doctor`** : Commande de diagnostic qui vérifie l'ensemble de la chaîne — validité du token, accessibilité des pages parentes, version de Node, présence du keychain, quota ImgBB — et affiche un rapport coloré avec suggestions de correction pour chaque problème détecté.
- [ ] **`notiondoc template validate <fichier>`** : Commande standalone pour valider un fichier de template JSON sans lancer une sync — utile lors de l'écriture de templates complexes.
- [ ] **Audit log des appels API** : Écrire optionnellement un fichier `~/.config/notiondoc/api-audit.log` avec timestamp, endpoint, durée et code de réponse pour chaque appel Notion — facilite le diagnostic des lenteurs et des 429.
- [ ] **`notiondoc config migrate`** : Commande pour migrer automatiquement la config entre versions majeures (ex. v1 → v2) avec sauvegarde de l'ancien fichier.
- [ ] **Détection d'expiration du token** : Détecter les erreurs `401 unauthorized` et proposer proactivement `notiondoc auth login` plutôt qu'afficher une erreur cryptique.
- [ ] **`notiondoc sync --dry-run --json`** : Combiner les deux flags pour produire un diff machine-readable — utile pour les scripts qui veulent vérifier s'il y a des changements à pousser avant de décider de lancer une sync.

---

## 🏗️ Notion Avancé

- [ ] **Sync vers Notion Databases** : Permettre de synchroniser des fichiers CSV/JSON directement vers une base de données Notion (propriétés typées : texte, nombre, date, sélect) plutôt que des pages simples. Nécessite une option `databaseId` dans la config projet.
- [ ] **Covers et icônes depuis le frontmatter** : Lire `cover: https://...` et `icon: 🚀` dans le YAML frontmatter et les appliquer à la page Notion correspondante via l'API.
- [ ] **Préservation des commentaires inline Notion** : Lors d'une mise à jour de page, conserver les commentaires inline existants (actuellement effacés car les blocs sont recréés).
- [ ] **Rotation de token / détection d'expiration OAuth** : Implémenter le refresh token OAuth pour renouveler automatiquement l'accès sans `notiondoc auth login` manuel.
- [ ] **Wikilinks Obsidian `[[page]]`** : Convertir la syntaxe `[[NomDePage]]` en lien Notion vers la page correspondante (si elle est trackée dans le sync-state).
- [ ] **Sync des propriétés de base de données** : En mode bidirectionnel vers une Database Notion, lire/écrire les propriétés (Status, Tags, Date) depuis/vers le frontmatter YAML du fichier local.

---

## 🖥️ CLI & Ergonomie

- [ ] **Autocomplétion shell** : Générer des scripts de complétion pour bash, zsh et fish (`notiondoc completion bash >> ~/.bashrc`) pour autocompléter les commandes, options et noms de projets.
- [ ] **`notiondoc sync --since <date>`** : Ne synchroniser que les fichiers modifiés après une date donnée (ex. `--since 2024-01-01` ou `--since 7d`) — utile pour les repos avec beaucoup de fichiers stables.
- [ ] **`notiondoc sync --pattern <glob>`** : Filtrer les fichiers à synchroniser par pattern ad hoc au niveau CLI, sans modifier la config projet (ex. `notiondoc sync --pattern "docs/api/**"`).
- [ ] **Auto-détection de `.notiondoc.json` dans les dossiers parents** : Si le répertoire courant ne contient pas de config locale, remonter dans l'arborescence (comme `git` remonte pour trouver `.git`) plutôt que de tomber sur la config globale.
- [ ] **`notiondoc status --json`** : Sortie JSON pour la commande `status` — nombre de fichiers trackés, dernière sync, pages en conflit — exploitable par des scripts ou dashboards.
- [ ] **Man page** : Générer une man page (`man notiondoc`) depuis la définition Commander.js pour une intégration complète dans les environnements Unix.
- [ ] **`notiondoc init`** : Alias de haut niveau pour `notiondoc config init` — plus naturel comme première commande après installation.
- [ ] **Fichier `.notiondocrc`** : Support d'un fichier de configuration globale des options CLI (verbosité par défaut, mode conflit, format de rapport) dans `~/.notiondocrc` ou `~/.config/notiondoc/rc.json`.

---

## 📦 Formats de fichiers (suite)

- [ ] **Support YAML** : Convertir des fichiers `.yaml`/`.yml` en pages Notion structurées (clé/valeur → tableau à deux colonnes ou blocs `toggle` imbriqués).
- [ ] **Support HTML** : Ajouter un convertisseur HTML → blocs Notion pour les fichiers `.html` ou fragments extraits de sites web.
- [ ] **Capture de pages web** : Commande `notiondoc import --url <url>` pour récupérer le contenu d'une URL, convertir le HTML en Markdown et l'insérer dans Notion (comme le Web Clipper Notion).
- [ ] **Import Word (.docx)** : Convertir des fichiers `.docx` en pages Notion via `mammoth.js` (HTML intermédiaire → blocs Notion) — format très courant en entreprise.
- [ ] **Export format original** : En mode bidirectionnel, réexporter vers le format source original (CSV → CSV, non Markdown) quand c'est possible.

---

## ⚡ Performance (suite)

- [ ] **Uploads d'images en parallèle** : Paralléliser les uploads ImgBB (actuellement séquentiels) avec une concurrence configurable (ex. 3 simultanés) pour réduire la durée de sync sur les docs riches en images.
- [ ] **Cache ImgBB par hash d'image** : Éviter de ré-uploader une image déjà publiée en conservant un mapping `hash → url` persisté dans `~/.config/notiondoc/imgbb-cache.json`.
- [ ] **Worker threads pour les conversions lourdes** : Déplacer les conversions PDF/Excel dans un worker Node.js séparé pour ne pas bloquer la boucle d'événements lors de fichiers volumineux.
- [ ] **Parallélisation de la sync** : Traiter plusieurs fichiers en parallèle (pool de N workers) avec respect du rate-limit Notion (3 req/s).
- [ ] **Respect du header `Retry-After`** : Utiliser le header `Retry-After` des réponses 429 pour un backoff précis au lieu du délai fixe de 350ms.
- [ ] **Sync incrémentale multi-projet** : En mode watch, détecter quels projets ont des fichiers modifiés avant de lancer un scan complet et ne traiter que ceux-là.

---

## 🧪 Qualité & Tests

- [ ] **Tests unitaires** : Mettre en place Vitest avec tests pour les convertisseurs (MarkdownConverter, ExcelConverter, CsvConverter), SyncEngine, SyncTracker et RenameDetector — zéro test actuellement.
- [ ] **Tests d'intégration** : Tester le cycle complet push/pull avec un workspace Notion de test dédié (token d'intégration isolé).
- [ ] **ESLint + Prettier** : Ajouter un linter et formateur, scripts `npm run lint` et `npm run format`.
- [ ] **Husky / pre-commit hooks** : Bloquer les commits si le build TypeScript échoue.
- [ ] **GitHub Action de CI** : Workflow `ci.yml` qui build et lance les tests à chaque PR.

---

## 📦 Distribution & Packaging

- [x] **Package Homebrew** : Créer un tap Homebrew (`brew tap vincentlauriat/notiondoc && brew install notiondoc`).
- [ ] **Publication npm** : Configurer `package.json` pour `npm publish` (champ `files`, `publishConfig`, `keywords`) afin que `npm install -g notiondoc` fonctionne depuis le registre sans cloner le repo.
- [ ] **Script de release automatisé** : Script qui bumpe la version dans `package.json`, crée le tag git, génère la GitHub Release, calcule le SHA256 et met à jour la formula Homebrew en une seule commande.
- [ ] **Binaires pré-compilés** : Utiliser `pkg` ou Node.js SEA pour distribuer un binaire standalone sans dépendance Node.js (facilite le packaging Homebrew et réduit la friction d'installation).
