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
- [ ] **Notion Databases** : Synchroniser des fichiers CSV/JSON directement vers des bases de données Notion (propriétés typées : texte, nombre, date, sélection) plutôt que des pages simples.
- [ ] **Support YAML** : Convertir des fichiers `.yaml`/`.yml` en pages Notion structurées (clé/valeur → tableau à deux colonnes ou blocs `toggle` imbriqués).
- [ ] **Support HTML** : Ajouter un convertisseur HTML → blocs Notion pour les fichiers `.html` ou fragments extraits de sites web.
- [ ] **Capture de pages web** : Commande `notiondoc import --url <url>` pour récupérer le contenu d'une URL, convertir le HTML en Markdown et l'insérer dans Notion (comme le Web Clipper Notion).
- [ ] **Export format original** : En mode bidirectionnel, réexporter vers le format source original (CSV → CSV, non Markdown) quand c'est possible.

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

## 📦 Distribution & Packaging

- [x] **Package Homebrew** : Créer un tap Homebrew (`brew tap vincentlauriat/notiondoc && brew install notiondoc`).
- [ ] **Publication npm** : Configurer `package.json` pour `npm publish` (champ `files`, `publishConfig`, `keywords`) afin que `npm install -g notiondoc` fonctionne depuis le registre sans cloner le repo.
- [ ] **Script de release automatisé** : Script qui bumpe la version dans `package.json`, crée le tag git, génère la GitHub Release, calcule le SHA256 et met à jour la formula Homebrew en une seule commande.
- [ ] **Binaires pré-compilés** : Utiliser `pkg` ou Node.js SEA pour distribuer un binaire standalone sans dépendance Node.js requise (facilite le packaging Homebrew et réduit la taille).

---

## 🧪 Qualité & Tests

- [ ] **Tests unitaires** : Mettre en place Jest ou Vitest avec des tests pour les convertisseurs (MarkdownConverter, ExcelConverter, CsvConverter), le SyncEngine et le RenameDetector — zéro test actuellement, risque de régressions.
- [ ] **Tests d'intégration** : Tester le cycle complet push/pull avec un workspace Notion de test (token dédié).
- [ ] **ESLint + Prettier** : Ajouter un linter et un formateur de code, avec scripts `npm run lint` et `npm run format`.
- [ ] **Husky / pre-commit hooks** : Bloquer les commits si le build TypeScript échoue ou si les tests sont en erreur.
- [ ] **GitHub Action de CI** : Ajouter un workflow `ci.yml` qui build et lance les tests à chaque PR.

---

## ⚡ Performance & Architecture

- [ ] **Uploads d'images en parallèle** : Paralléliser les uploads ImgBB (actuellement séquentiels) avec une concurrence configurable (ex. 3 uploads simultanés) pour réduire la durée de sync sur les docs riches en images.
- [ ] **Cache ImgBB par hash d'image** : Éviter de ré-uploader une image déjà publiée en conservant un mapping `hash → url` persisté localement (`~/.config/notiondoc/imgbb-cache.json`).
- [ ] **Sync incrémentale multi-projet** : Détecter quels projets ont des fichiers modifiés avant de lancer la sync complète et ne traiter que ceux-là (utile en mode watch multi-projet).
- [ ] **Worker threads pour les conversions lourdes** : Déplacer les conversions PDF/Excel dans un worker Node.js séparé pour ne pas bloquer la boucle d'événements lors de fichiers volumineux.
- [ ] **Parallélisation de la sync** : Traiter plusieurs fichiers en parallèle (pool de N workers) au lieu d'un traitement séquentiel, avec respect du rate-limit Notion.
- [ ] **Respect du header `Retry-After`** : L'API Notion retourne un header `Retry-After` sur les 429 — l'utiliser au lieu du délai fixe de 350ms pour un backoff plus précis.

---

## 🔐 Sécurité & Configuration

- [ ] **Chiffrement du token Notion** : Stocker le token d'intégration chiffré dans le keychain système (via `keytar`) plutôt qu'en clair dans `~/.config/notiondoc/config.json`.
- [ ] **Validation schema JSON des templates** : Valider les fichiers de templates contre un JSON Schema lors du chargement pour afficher des erreurs explicites en cas de structure invalide.
- [ ] **Support OAuth Notion** : Permettre l'authentification via le flux OAuth de Notion (pour les intégrations publiques) en plus de l'Integration Token existant.
- [ ] **Validation du format de l'ID Notion** : Vérifier que `notionParentPageId` est un UUID valide dès la configuration, avant le premier appel API.
- [ ] **Sauvegarde automatique du sync-state** : Créer un backup de `sync-state.json` avant chaque sync pour permettre un rollback en cas de corruption.

---

## 🔔 Intégrations & Notifications

- [ ] **Webhook Notion → local** : Serveur local optionnel (`notiondoc serve`) qui écoute les webhooks Notion (modifications de pages) pour déclencher automatiquement un pull lors de changements côté Notion.
- [ ] **Notification desktop** : Afficher une notification système (`node-notifier`) à la fin d'une sync en mode watch pour indiquer succès ou erreurs sans garder le terminal visible.
- [ ] **Intégration Slack/Discord** : Option pour poster un résumé de sync dans un canal Slack ou Discord via webhook (utile pour les équipes utilisant NotionDoc en CI/CD).

---

## 🔌 Extensibilité

- [ ] **Système de plugins** : Permettre d'enregistrer des convertisseurs custom via un fichier de configuration (ex. `plugins: ["./my-converter.js"]`) pour supporter des formats propriétaires sans modifier le core.
- [ ] **Extension VSCode** : Plugin VSCode avec un bouton "Sync to Notion" dans la barre d'état et un raccourci clavier pour synchroniser le fichier courant.
- [ ] **Support multi-workspace** : Gérer plusieurs workspaces Notion (tokens différents) dans la même installation pour les utilisateurs travaillant sur plusieurs organisations.
