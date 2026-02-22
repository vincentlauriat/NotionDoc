# Depannage

## 1) `NOTION_TOKEN not found`

Cause:
1. Aucun token disponible dans `.env`.
2. Aucun token OAuth stocke en local.

Resolution:
1. Definir `NOTION_TOKEN` dans `.env`, ou
2. Lancer `notiondoc auth login` (OAuth), puis
3. Verifier avec `notiondoc auth status`.
4. Verifier la presence du token OAuth dans `~/.config/notiondoc/tokens.json`.

## 2) `Project "<name>" not found`

Cause:
1. Le nom passe a `notiondoc sync <project>` ne correspond a aucun projet configure.

Resolution:
1. Lister les projets: `notiondoc config list`
2. Ajouter ou corriger: `notiondoc config add`
3. Si vous utilisez un setup local, verifier le fichier `.notiondoc.json` dans le dossier courant.

## 3) OAuth timeout (5 minutes)

Cause:
1. Callback OAuth non recu par le serveur local.

Checks:
1. `NOTION_REDIRECT_URI` doit correspondre exactement a celui configure dans Notion.
2. Le port `OAUTH_PORT` doit etre libre (3333 par defaut).
3. Le navigateur doit pouvoir ouvrir `http://localhost:3333/oauth/callback`.

## 4) Erreur Notion `unauthorized` / token invalide

Cause:
1. Token interne revoque ou integration supprimee.
2. Token OAuth expire ou invalide.

Resolution:
1. Regenerer le token interne ou relancer `notiondoc auth login`.
2. Re-executer `notiondoc auth status`.

## 5) Aucune page creee alors que `sync` passe

Cause:
1. Aucun fichier ne matche les patterns.
2. Les patterns d'exclusion filtrent tout.
3. La page parent Notion n'est pas partagee avec l'integration.

Resolution:
1. Verifier `filePatterns` et `exclude` dans `data/config.json`.
2. Tester avec `notiondoc sync --dry-run`.
3. Partager la page parent avec l'integration Notion.
4. Si vous utilisez la config locale, verifier `.notiondoc.json`; sinon verifier `~/.config/notiondoc/config.json`.

## 6) `Can't edit page on block with an archived ancestor`

Cause:
1. Le dossier parent (ou un dossier encore plus haut) a été archivé ou supprimé dans Notion, mais l'ID est toujours présent dans le cache local.

Resolution:
1. NotionDoc gère désormais cela automatiquement en détectant l'archivage et en recréant l'arborescence.
2. Si le problème persiste, vous pouvez forcer le rafraîchissement en supprimant manuellement `~/.config/notiondoc/sync-state.json`.

## 7) Le mode bidirectionnel n'applique pas les changements Notion vers le local

Cause:
1. Le mode bidirectionnel n'est pas active.
2. Le projet est configure en mode `push`.

Resolution:
1. Lancer `notiondoc sync --bidirectional`.
2. Ou definir `syncDirection: "bidirectional"` dans la configuration du projet.
3. Verifier les droits de la page Notion parent et relancer un `notiondoc sync --dry-run`.
