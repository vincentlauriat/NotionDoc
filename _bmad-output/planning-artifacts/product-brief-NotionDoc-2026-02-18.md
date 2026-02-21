- Installation du CLI.
1. **Validation du PMF technique**
- Objectif 3 mois: 10-20 projets actifs, usage hebdomadaire recurrent.
- Objectif 12 mois: base installee stable avec expansion via app desktop.
1. **Expansion de l'adoption non-CLI**
- Objectif 3 mois: prototype desktop utilisable (auth/config/sync/status).
- Objectif 12 mois: part significative des sync executes depuis l'app macOS.
1. **Fiabilite operationnelle**
- Objectif 3 mois: incidents critiques rares et temps de resolution court.
- Objectif 12 mois: stabilite "production-like" pour usage d'equipe.

### Key Performance Indicators

1. **Activation KPI**
- `% nouveaux projets ayant un premier sync reussi < 24h`
- Cible: >= 80%.
1. **Reliability KPI**
- `% de sync reussis`
- Cible: >= 95%.
1. **Value KPI**
- `heures manuelles economisees / mois`
- Cible initiale: >= 20h cumulees sur les equipes pilotes.
1. **Engagement KPI**
- `% projets actifs avec >= 1 sync hebdo`
- Cible: >= 70%.
1. **Desktop Transition KPI**
- `% utilisateurs actifs utilisant l'app desktop au moins 1 fois/semaine` (quand dispo)
- Cible initiale: >= 40% des pilotes.

## MVP Scope


### Core Features

1. **Configuration projet simple et robuste**
- Gestion des projets (`add/list/remove`) avec `sourcePath`, `notionParentPageId`, `filePatterns`, `exclude`.
- Validation de base des entrees pour eviter les erreurs de setup.
1. **Authentification Notion operationnelle**
- Support token `.env` prioritaire.
- Fallback OAuth local (`auth login`, `auth status`) pour usage equipe.
1. **Moteur de sync fiable**
- Scan des fichiers selon patterns.
- Detection de changements via hash.
- Creation/mise a jour des pages Notion.
- Persistance d'etat local (`sync-state`) pour tracabilite.
1. **Modes d'execution securite/controle**
- `--dry-run` pour simulation.
- `--force` pour forcer une mise a jour.
- Logs actionnables pour diagnostic rapide.
1. **Parite fonctionnelle minimale desktop (si incluse dans MVP elargi)**
- Ecrans Auth, Projects, Sync, Status connectes au meme moteur `core`.
- Prompt mode v1 sur intents cles (`sync`, `status`, `login`, `list projects`).

### Out of Scope for MVP

1. Diff bloc-a-bloc Notion avance (patch fin de contenu).
2. Gestion complete des suppressions/orphelins cote Notion.
3. Automations enterprise avancees (workflows multi-tenant, RBAC fin, analytics avancees).
4. Marketplace/plugins/extensions.
5. Experience mobile native.

### MVP Success Criteria

1. Un utilisateur peut configurer un projet et lancer un sync reussi sans assistance.
2. Le flux `dry-run` -> `sync` reduit les erreurs de publication.
3. Les equipes pilotes observent une baisse mesurable du temps manuel de publication.
4. Le taux de sync reussi atteint la cible de fiabilite definie.
5. La valeur est validee par usage recurrent hebdomadaire.

### Future Vision

1. **Version 2**
- Diff intelligent bloc-a-bloc, meilleure performance sur gros volumes, retries/resilience avances.
1. **Version 3**
- Gouvernance d'equipe renforcee: audits enrichis, strategies de rollback, politiques de sync par environnement.
1. **Expansion produit**
- UX desktop plus riche (batch operations, workflows guides, observabilite visuelle).
- Connecteurs additionnels au-dela de Notion selon traction marche.
