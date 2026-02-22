---
stepsCompleted: [1, 2, 3, 4, 5, 6]
inputDocuments:
  - /Users/vincent/Documents/GitHub/NotionDoc/_bmad-output/planning-artifacts/architecture.md
  - /Users/vincent/Documents/GitHub/NotionDoc/_bmad-output/planning-artifacts/prd-validation-report-2026-02-18.md
  - /Users/vincent/Documents/GitHub/NotionDoc/_bmad-output/planning-artifacts/prd.md
  - /Users/vincent/Documents/GitHub/NotionDoc/_bmad-output/planning-artifacts/product-brief-NotionDoc-2026-02-18.md
  - /Users/vincent/Documents/GitHub/NotionDoc/docs/architecture.md
  - /Users/vincent/Documents/GitHub/NotionDoc/docs/configuration.md
  - /Users/vincent/Documents/GitHub/NotionDoc/docs/en/architecture.md
  - /Users/vincent/Documents/GitHub/NotionDoc/docs/en/configuration.md
  - /Users/vincent/Documents/GitHub/NotionDoc/docs/en/troubleshooting.md
  - /Users/vincent/Documents/GitHub/NotionDoc/docs/macos-app-plan.md
  - /Users/vincent/Documents/GitHub/NotionDoc/docs/troubleshooting.md
date: 2026-02-21
author: Vincent
---


# Product Brief: NotionDoc


## Executive Summary


NotionDoc n'est pas seulement un synchroniseur de fichiers vers Notion : c'est le chaînon manquant pour les équipes adoptant le **Spec Driven Development (SDD)**. Alors que des outils comme **Bmad** ou **SpecKit** génèrent une documentation technique dense au plus près du code (dans Git), celle-ci reste souvent "invisible" ou intimidante pour les profils non-IT. NotionDoc résout ce problème en synchronisant ces documents vers Notion, offrant un espace de consultation intuitif pour tous, tout en permettant une mise à jour bidirectionnelle fluide entre Notion et le dépôt Git.


## Core Vision


### Problem Statement


Les équipes techniques et produit opèrent avec deux réalités documentaires qui divergent rapidement : la source locale dans Git (souvent générée automatiquement via des outils de **Spec Driven Development** comme Bmad ou SpecKit) et la représentation collaborative attendue par les métiers. Pour un profil non-IT, naviguer dans un repo Git pour lire des spécifications n'est pas intuitif. Cette barrière à l'entrée détruit la confiance, ralentit l'exécution, et crée un risque décisionnel concret.


### Problem Impact

- Temps perdu en publication manuelle et en verification croisee.
- Alignement affaibli entre engineering, produit, operations et management.
- Risque de decisions prises sur des informations obsoletes ou contradictoires.
- Charge cognitive accrue pour maintenir la coherence entre canaux.

### Why Existing Solutions Fall Short

- Les solutions generiques couvrent la publication, mais pas la gouvernance de coherence.
- Les scripts internes resolvent localement, sans robustesse ni evolutivite.
- Les approches multi-interface reposent souvent sur des logiques differentes, creant des ecarts de resultat.
- Peu d'outils combinent etat de sync explicite, controle d'execution (`dry-run`, `force`) et modele operationnel lisible.

### Proposed Solution


NotionDoc fournit un pont bidirectionnel entre le monde "repo-first" et l'interface collaborative de Notion. Il permet aux développeurs de continuer à produire de la documentation au cœur du code (via SDD), tout en garantissant que les parties prenantes non-techniques disposent d'un espace de lecture familier et accessible. L'utilisateur bénéficie d'un flux de confiance : la documentation peut être consultée de manière intuitive sur Notion, et les retours métiers effectués directement dans l'interface Notion peuvent être synchronisés vers le code.


### Key Differentiators

- Positionnement "documentation de confiance" plutot que simple "sync tool".
- Architecture single-engine, multi-interfaces garantissant la parite fonctionnelle.
- Controles operationnels explicites (`dry-run`, `force`, sync-state) pour reduire le risque.
- Trajectoire produit claire vers une adoption transversale via experience desktop industrialisable.

## Target Users


### Primary Users

1. **Nadia, Engineering Manager (PME SaaS, 10-40 devs)**
- Contexte: pilote une equipe qui produit la documentation en Markdown dans Git, mais doit partager des etats fiables dans Notion.
- Motivations: reduire la dette documentaire, securiser l'alignement inter-equipes, gagner du temps.
- Douleurs:
    - synchronisation manuelle repetitive
    - divergence entre source repo et pages Notion
    - manque de visibilite sur ce qui a change, quand, et pourquoi
- Succes attendu:
    - un flux simple `dry-run -> sync`
    - une confiance forte dans l'etat publie
    - une adoption d'equipe sans dependre d'un expert unique
1. **Lucas, Developer Advocate / Tech Writer**
- Contexte: maintient des contenus techniques frequents, destines a des audiences internes/externes variees.
- Motivations: publier vite sans casser la structure, eviter le copier-coller, garder Git comme source de verite.
- Douleurs:
    - perte de mise en forme ou coherence lors des migrations manuelles
    - double maintenance chronophage
    - difficulte a prouver la tracabilite des mises a jour
- Succes attendu:
    - publication quasi instantanee depuis les fichiers source
    - resultat previsible entre CLI, prompt et desktop
    - confiance dans la non-regression documentaire

### Secondary Users

1. **Claire, Product Manager**
- Benefice: acces a une documentation toujours a jour pour arbitrage produit, roadmap et communication.
- Role: influence l'adoption en exigeant une vision fiable et partagee.
1. **Thomas, Founder / Head of Ops**
- Benefice: baisse du risque operationnel lie a une documentation incoherente.
- Role: sponsor de l'outil, valide ROI et passage a l'echelle.
1. **Sophie, Ops/Enablement**
- Benefice: standardisation des pratiques documentaires et fluidite de diffusion.
- Role: facilite l'onboarding et les conventions d'equipe.

### User Journey

1. **Discovery**
- Le besoin emerge quand l'equipe constate un ecart chronique entre documentation technique locale et Notion.
- NotionDoc est identifie comme solution "repo-first" orientee fiabilite documentaire.
1. **Onboarding**
- Installation et configuration projet.
- Connexion Notion (token `.env` ou OAuth).
- Premier `dry-run` pour valider perimetre et securite d'execution.
1. **Core Usage**
- Sync reguliere par projet avec options de controle (`dry-run`, `force`).
- Lecture du statut et de l'etat local pour audit rapide.
1. **Success Moment**
- "Aha moment": Notion reflete fidelement le depot sans effort manuel.
- Les echanges produit/engineering s'appuient enfin sur la meme information.
1. **Long-term**
- Le workflow devient standard d'equipe.
- Les profils non-CLI basculent vers desktop sans rupture fonctionnelle.
- L'organisation gagne en vitesse de decision et en confiance documentaire.

## Success Metrics


### User Success Metrics

1. **Time-to-first-successful-sync**
- Mesure: temps entre l'installation et le premier sync reussi d'un projet reel.
- Cible MVP: <= 30 minutes.
1. **Publication effort reduction**
- Mesure: baisse du temps hebdomadaire consacre a la publication manuelle vers Notion.
- Cible MVP: -60% sur les equipes pilotes.
1. **Sync reliability (user-perceived)**
- Mesure: pourcentage d'executions sans erreur bloquante sur 30 jours.
- Cible MVP: >= 95%.
1. **Safe execution behavior adoption**
- Mesure: part des executions precedees d'un `dry-run` pour changements sensibles.
- Cible MVP: >= 40% durant l'onboarding.
1. **Weekly active project retention**
- Mesure: pourcentage de projets actifs avec au moins un sync/semaine.
- Cible MVP: >= 70% a 8 semaines.

### Business Objectives

1. **Objectif 3 mois: validation traction**
- Atteindre 10-20 projets actifs avec usage hebdomadaire recurrent.
1. **Objectif 12 mois: consolidation produit**
- Installer NotionDoc comme standard documentaire pour des equipes repo-first en croissance.
1. **Objectif d'adoption non-CLI**
- Faire progresser l'usage desktop macOS pour elargir l'adoption aux profils moins techniques.
1. **Objectif de robustesse operationnelle**
- Reduire les incidents critiques de sync et ameliorer la vitesse de resolution.

### Key Performance Indicators

1. **Activation KPI**
- `% de nouveaux projets avec premier sync reussi < 24h`
- Cible: >= 80%.
1. **Reliability KPI**
- `% de sync reussis sur 30 jours`
- Cible: >= 95%.
1. **Value KPI**
- `heures manuelles economisees / mois`
- Cible initiale: >= 20h cumulees.
1. **Engagement KPI**
- `% de projets actifs avec >= 1 sync hebdo`
- Cible: >= 70%.
1. **Desktop Transition KPI**
- `% d'utilisateurs actifs utilisant le desktop >= 1 fois/semaine` (quand disponible)
- Cible initiale: >= 40% des pilotes.
1. **Decision Confidence KPI**
- `% de parties prenantes declarant "documentation fiable pour decider"` (sondage mensuel court)
- Cible initiale: >= 75%.

## MVP Scope

### Core Features

1. **Configuration projet robuste**
- CRUD de projets avec `sourcePath`, `notionParentPageId`, `filePatterns`, `exclude`.
- Validation de configuration pour eviter les erreurs de demarrage.
1. **Authentification Notion operationnelle**
- Support `NOTION_TOKEN` via `.env`.
- Fallback OAuth local avec verification de statut auth.
1. **Moteur de synchronisation deterministe**
- Scan des fichiers configures.
- Detection de changements par hash.
- Creation/mise a jour de pages Notion.
- Persistance d'etat local de synchronisation.
1. **Controle d'execution et securite operationnelle**
- `--dry-run` pour simuler.
- `--force` pour forcer les mises a jour.
- Logs actionnables pour diagnostic.
1. **Parite fonctionnelle de base entre interfaces**
- Meme logique metier entre CLI et couche desktop/prompt.
- Aucun contournement metier directement dans l'UI.

### Out of Scope for MVP

1. Diff bloc-a-bloc avance dans Notion (patch fin).
2. Gestion complete des orphelins/suppressions cote Notion.
3. Analytics avancees, gouvernance enterprise, RBAC fin.
4. Marketplace/plugins/integrations tierces etendues.
5. Experience mobile native.

### MVP Success Criteria

1. Un utilisateur configure un projet et realise un premier sync reussi sans assistance.
2. Le flux `dry-run -> sync` reduit les erreurs de publication.
3. Le taux de sync reussi atteint ou depasse 95% sur 30 jours pilotes.
4. Les equipes pilotes constatent une reduction mesurable du temps manuel.
5. La parite de comportement CLI/desktop est verifiee sur scenarios cles.

### Future Vision

1. **V2**
- Diff intelligent bloc-a-bloc, meilleure gestion des gros volumes, resilience retry avancee.
1. **V3**
- Gouvernance d'equipe renforcee: audit enrichi, politiques de sync, rollback guide.
1. **Expansion produit**
- UX desktop enrichie (batch ops, observabilite visuelle).
- Ouverture potentielle vers d'autres cibles de publication au-dela de Notion selon traction.
