# Dépannage

## 1) `NOTION_TOKEN not found`

Cause :

- Aucun token disponible dans `.env`.
- Aucun token OAuth stocké en local.

Résolution :

1. Définir `NOTION_TOKEN` dans `.env`, ou
2. Lancer `notiondoc auth login` (OAuth), puis
3. Vérifier avec `notiondoc auth status`.
4. Vérifier la présence du token OAuth dans `~/.config/notiondoc/tokens.json`.

## 2) `Project "<name>" not found`

Cause : le nom passé à `notiondoc sync <project>` ne correspond à aucun projet configuré.

Résolution :

1. Lister les projets : `notiondoc config list`
2. Ajouter ou corriger : `notiondoc config add`
3. Si vous utilisez un setup local, vérifier le fichier `.notiondoc.json` dans le dossier courant.

## 3) OAuth timeout (5 minutes)

Cause : callback OAuth non reçu par le serveur local.

Vérifications :

1. `NOTION_REDIRECT_URI` doit correspondre exactement à celui configuré dans Notion.
2. Le port `OAUTH_PORT` doit être libre (3333 par défaut).
3. Le navigateur doit pouvoir ouvrir `http://localhost:3333/oauth/callback`.

## 4) Erreur Notion `unauthorized` / token invalide

Cause :

- Token interne révoqué ou intégration supprimée.
- Token OAuth expiré ou invalide.

Résolution :

1. Régénérer le token interne ou relancer `notiondoc auth login`.
2. Ré-exécuter `notiondoc auth status`.

## 5) Aucune page créée alors que `sync` passe

Cause :

- Aucun fichier ne matche les patterns.
- Les patterns d'exclusion filtrent tout.
- La page parent Notion n'est pas partagée avec l'intégration.

Résolution :

1. Vérifier `filePatterns` et `exclude` dans `.notiondoc.json` (local) ou `~/.config/notiondoc/config.json` (global).
2. Tester avec `notiondoc sync --dry-run`.
3. Partager la page parent avec l'intégration Notion.

## 6) `Can't edit page on block with an archived ancestor`

Cause : le dossier parent (ou un ancêtre) a été archivé ou supprimé dans Notion, mais l'ID est toujours présent dans le cache local.

Résolution :

1. NotionDoc gère désormais cela automatiquement en détectant l'archivage et en recréant l'arborescence.
2. Si le problème persiste, supprimer manuellement `~/.config/notiondoc/sync-state.json` pour forcer un re-scan complet.

## 7) Le mode bidirectionnel n'applique pas les changements Notion vers le local

Cause : le mode bidirectionnel n'est pas activé ou le projet est en mode `push`.

Résolution :

1. Lancer `notiondoc sync --bidirectional`.
2. Ou définir `syncDirection: "bidirectional"` dans la configuration du projet.
3. Vérifier les droits de la page Notion parent et relancer `notiondoc sync --dry-run`.

## 8) `notiondoc open` ne trouve pas de page Notion pour un fichier

Cause : le fichier n'a pas encore été synchronisé, ou il se trouve dans un projet dont le `sourcePath` ne correspond pas au dossier courant.

Résolution :

1. Lancer `notiondoc sync` pour synchroniser le fichier d'abord.
2. Vérifier que le fichier est inclus dans les `filePatterns` du projet.
3. S'assurer d'exécuter la commande depuis un dossier couvert par un projet configuré.

## 9) Les commentaires Notion n'apparaissent pas dans le fichier Markdown local

Cause :

- L'option `--with-comments` n'est pas passée à la commande `sync`.
- Le token d'intégration n'a pas l'autorisation de lire les commentaires.

Résolution :

1. Lancer `notiondoc sync --with-comments`.
2. Vérifier que l'intégration Notion dispose des permissions de lecture des commentaires dans les paramètres de la page Notion.
3. Les commentaires inline nécessitent que la page soit partagée avec l'intégration avec accès complet.

## 10) Le rapport `--report` n'est pas généré

Cause : chemin cible non accessible en écriture, ou option non passée correctement.

Résolution :

1. Utiliser `notiondoc sync --report` (génère `sync-report.md` dans le dossier courant).
2. Ou préciser un chemin : `notiondoc sync --report ./reports/sync.md`.
3. Vérifier que le dossier de destination existe ou que NotionDoc a les droits d'écriture.
