# NotionDoc - Suggestions d'évolutions et fonctionnalités (TODOS)

Voici une liste d'idées pour améliorer l'outil et étendre ses fonctionnalités.

## 🎨 Design & Layout
- [x] **Templates personnalisés** : Permettre de définir des modèles de blocs Notion (JSON) à appliquer lors de la création de nouvelles pages.
- [x] **Support Multi-colonnes** : Gérer la conversion de structures Markdown spécifiques en colonnes Notion.
- [x] **Gestion des images locales** : Détection automatique et upload via ImgBB.
- [x] **Table des matières** : Ajouter optionnellement un bloc "Table of Contents" en haut des pages volumineuses.

## 🔄 Synchronisation & Robustesse
- [x] **Mode Watch** : Surveillance en temps réel via `notiondoc sync --watch`.
- [x] **Gestion des renommages** : Améliorer la détection des fichiers déplacés ou renommés pour éviter de recréer des pages et perdre l'historique Notion.
- [x] **Synchronisation des suppressions** : Ajouter une option pour archiver sur Notion les pages dont les fichiers locaux ont été supprimés.
- [x] **GitHub Action** : Automatisation de la synchronisation lors d'un `git push`.

## 📦 Nouveaux Formats & Sources
- [ ] **Notion Databases** : Permettre de synchroniser des fichiers CSV ou des tableaux d'objets JSON vers des bases de données Notion plutôt que des pages simples.
- [x] **Support Excel/CSV** : Ajouter un convertisseur dédié pour transformer des feuilles de calcul en tables Notion natives.
- [x] **Extraction PDF** : Pouvoir importer le contenu texte de fichiers PDF vers Notion.

## 🛠️ Expérience Utilisateur (DX)
- [x] **Support des URLs Notion** : Extraction automatique de l'ID de la page depuis une URL lors de la configuration.
- [x] **Fichier `.notiondocignore`** : Support des fichiers d'exclusion type `.gitignore` à la racine de chaque projet.
- [x] **Validation de configuration** : Ajout de la commande `notiondoc config check` pour vérifier les tokens (Notion & ImgBB).
- [x] **Logs de statistiques** : Génération d'un rapport de durée après chaque synchronisation.

## 💬 Collaboration
- [x] **Synchro des commentaires** : Pouvoir rapatrier les commentaires Notion sous forme de commentaires dans le code source local.
- [x] **Support des mentions @** : Gérer la conversion des mentions d'utilisateurs ou de pages.

---

## 🆕 Nouvelles idées & améliorations

### 🎨 Rendu & mise en page avancés

- [ ] **Thèmes de couleurs par projet** : Permettre de définir une couleur d'accentuation globale (fond de callout, couleur des dividers) par projet dans `.notiondoc.json`.
- [ ] **Blocs Notion avancés** : Support de la syntaxe Markdown étendue pour générer des blocs `toggle`, `callout`, `bookmark` et `equation` (LaTeX via `$$..$$`).
- [ ] **Breadcrumb automatique** : Insérer un bloc `breadcrumb` Notion en haut de chaque page pour faciliter la navigation dans les sous-pages profondes.
- [ ] **Support Mermaid → image** : Détecter les blocs de code ` ```mermaid ` `, générer l'image via l'API Mermaid.ink et l'uploader comme image Notion.

### 🔄 Sync avancée & robustesse

- [ ] **Diff bloc-à-bloc** : Au lieu de supprimer et recréer tous les blocs lors d'une mise à jour, calculer un diff (LCS) entre les anciens blocs Notion et les nouveaux pour ne patcher que les changements — préserve les commentaires inline Notion.
- [x] **Sync bidirectionnelle Notion → local** : Permettre de tirer le contenu d'une page Notion (blocs → Markdown) et de le réécrire localement, même sans fichier source préexistant.
- [ ] **Restauration des pages archivées** : Commande `notiondoc restore <pageId>` pour désarchiver une page Notion et recréer le fichier local correspondant.
- [ ] **Frontmatter YAML par fichier** : Lire les métadonnées YAML en tête de fichier Markdown (`title`, `template`, `toc`, `cover`) pour surcharger la config projet fichier par fichier.
- [x] **GitLab CI/CD** : Fournir un template `.gitlab-ci.yml` en plus de la GitHub Action existante.

### 📦 Nouveaux formats de fichiers

- [ ] **Notion Databases** : Synchroniser des fichiers CSV/JSON directement vers des bases de données Notion (propriétés typées : texte, nombre, date, sélection) plutôt que des pages simples.
- [ ] **Support YAML** : Convertir des fichiers `.yaml`/`.yml` en pages Notion structurées (clé/valeur → tableau à deux colonnes ou blocs `toggle` imbriqués).
- [ ] **Support HTML** : Ajouter un convertisseur HTML → blocs Notion pour les fichiers `.html` ou fragments extraits de sites web.
- [ ] **Capture de pages web** : Commande `notiondoc import --url <url>` pour récupérer le contenu d'une URL, convertir le HTML en Markdown et l'insérer dans Notion (comme le Web Clipper Notion).

### 🛠️ Ergonomie CLI améliorée

- [ ] **Rapport de sync en Markdown** : Générer un fichier `sync-report.md` après chaque sync avec la liste des pages créées/mises à jour/archivées et les erreurs rencontrées.
- [ ] **Barre de progression interactive** : Afficher une barre de progression en temps réel (`[=====>    ] 5/12 fichiers`) pendant les syncs longues via `cli-progress`.
- [ ] **Commande `notiondoc export`** : Raccourci pour `notiondoc sync --bidirectional` qui tire tout le contenu Notion d'un projet vers le dossier local sans push.
- [ ] **Logs structurés JSON** : Option `--json` pour produire la sortie du CLI au format JSON (utile pour l'intégration dans des pipelines CI/CD et l'analyse automatisée).
- [ ] **Cache des utilisateurs Notion** : Persister la liste des membres du workspace dans un fichier cache (`~/.config/notiondoc/users-cache.json`) avec TTL de 24h pour éviter l'appel `users.list()` à chaque sync.
- [ ] **Commande `notiondoc open <fichier>`** : Ouvrir directement la page Notion correspondante à un fichier local dans le navigateur par défaut.

### ⚡ Performance & Architecture

- [ ] **Uploads d'images en parallèle** : Paralléliser les uploads ImgBB (actuellement séquentiels) avec une concurrence configurable (ex. 3 uploads simultanés) pour réduire la durée de sync sur les docs riches en images.
- [ ] **Cache ImgBB par hash d'image** : Éviter de ré-uploader une image déjà publiée en conservant un mapping `hash → url` persisté localement (`~/.config/notiondoc/imgbb-cache.json`).
- [ ] **Sync incrémentale multi-projet** : Détecter quels projets ont des fichiers modifiés avant de lancer la sync complète et ne traiter que ceux-là (utile en mode watch multi-projet).
- [ ] **Worker threads pour les conversions lourdes** : Déplacer les conversions PDF/Excel dans un worker Node.js séparé pour ne pas bloquer la boucle d'événements lors de fichiers volumineux.

### 🔐 Sécurité & Configuration

- [ ] **Chiffrement du token Notion** : Stocker le token d'intégration chiffré dans le keychain système (via `keytar`) plutôt qu'en clair dans `~/.config/notiondoc/config.json`.
- [ ] **Validation schema JSON des templates** : Valider les fichiers de templates contre un JSON Schema lors du chargement pour afficher des erreurs explicites en cas de structure invalide.
- [ ] **Support OAuth Notion** : Permettre l'authentification via le flux OAuth de Notion (pour les intégrations publiques) en plus de l'Integration Token existant.

### 🔔 Intégrations & Notifications

- [ ] **Webhook Notion → local** : Serveur local optionnel (`notiondoc serve`) qui écoute les webhooks Notion (modifications de pages) pour déclencher automatiquement un pull lors de changements côté Notion.
- [ ] **Notification desktop** : Afficher une notification système (`node-notifier`) à la fin d'une sync en mode watch pour indiquer succès ou erreurs sans garder le terminal visible.
- [ ] **Intégration Slack/Discord** : Option pour poster un résumé de sync dans un canal Slack ou Discord via webhook (utile pour les équipes utilisant NotionDoc en CI/CD).
