
stepsCompleted: [1, 2, 3, 4]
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

## date: 2026-02-21
author: Vincent


# Product Brief: NotionDoc


## Executive Summary


NotionDoc n'est pas seulement un synchroniseur de fichiers vers Notion: c'est une couche de fiabilite documentaire pour les equipes repo-first.Le produit transforme une pratique fragile (double maintenance locale + Notion) en systeme de publication tracable, controle et coherent.Sa force strategique repose sur un moteur unique partage entre CLI, prompt et desktop macOS, garantissant des comportements identiques et une confiance durable dans l'information publiee.


## Core Vision


### Problem Statement


Les equipes techniques et produit operent avec deux realites documentaires qui divergent rapidement: la source locale dans Git et la representation collaborative dans Notion.Cette divergence detruit la confiance, ralentit l'execution, et cree un risque decisionnel concret.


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


NotionDoc fournit un moteur de synchronisation deterministe, pilote par hash et etat local, puis expose via plusieurs interfaces sans divergence comportementale.L'utilisateur beneficie d'un flux de confiance: simulation, execution, tracabilite, statut.Le systeme couvre a la fois la productivite experte (CLI/prompt) et l'adoption elargie (desktop macOS), sans compromis sur la coherence.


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
