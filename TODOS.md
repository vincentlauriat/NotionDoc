# NotionDoc - Suggestions d'évolutions et fonctionnalités (TODOS)

Voici une liste d'idées pour améliorer l'outil et étendre ses fonctionnalités.

## 🎨 Design & Layout
- [ ] **Templates personnalisés** : Permettre de définir des modèles de blocs Notion (JSON) à appliquer lors de la création de nouvelles pages.
- [ ] **Support Multi-colonnes** : Gérer la conversion de structures Markdown spécifiques en colonnes Notion.
- [x] **Gestion des images locales** : Détection automatique et upload via ImgBB.
- [ ] **Table des matières** : Ajouter optionnellement un bloc "Table of Contents" en haut des pages volumineuses.

## 🔄 Synchronisation & Robustesse
- [ ] **Mode Watch** : Ajouter une commande `notiondoc watch` qui surveille les dossiers locaux et synchronise les changements en temps réel.
- [ ] **Gestion des renommages** : Améliorer la détection des fichiers déplacés ou renommés pour éviter de recréer des pages et perdre l'historique Notion.
- [ ] **Synchronisation des suppressions** : Ajouter une option pour archiver sur Notion les pages dont les fichiers locaux ont été supprimés.
- [ ] **GitHub Action** : Créer une action officielle pour synchroniser la documentation automatiquement lors d'un `git push`.

## 📦 Nouveaux Formats & Sources
- [ ] **Notion Databases** : Permettre de synchroniser des fichiers CSV ou des tableaux d'objets JSON vers des bases de données Notion plutôt que des pages simples.
- [ ] **Support Excel/CSV** : Ajouter un convertisseur dédié pour transformer des feuilles de calcul en tables Notion natives.
- [ ] **Extraction PDF** : Pouvoir importer le contenu texte de fichiers PDF vers Notion.

## 🛠️ Expérience Utilisateur (DX)
- [x] **Support des URLs Notion** : Extraction automatique de l'ID de la page depuis une URL lors de la configuration.
- [x] **Fichier `.notiondocignore`** : Support des fichiers d'exclusion type `.gitignore` à la racine de chaque projet.
- [x] **Validation de configuration** : Ajout de la commande `notiondoc config check` pour vérifier les tokens (Notion & ImgBB).
- [x] **Logs de statistiques** : Génération d'un rapport de durée après chaque synchronisation.

## 💬 Collaboration
- [ ] **Synchro des commentaires** : Pouvoir rapatrier les commentaires Notion sous forme de commentaires dans le code source local.
- [ ] **Support des mentions @** : Gérer la conversion des mentions d'utilisateurs ou de pages.
