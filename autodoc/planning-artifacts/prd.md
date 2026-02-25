- step-09-functional
- step-11-polish

inputDocuments:

- _bmad-output/planning-artifacts/product-brief-NotionDoc-2026-02-18.md
- docs/en/configuration.md
- docs/en/troubleshooting.md
- docs/en/architecture.md
- docs/architecture.md
- docs/macos-app-plan.md

# Product Requirements Document - NotionDoc


**Author:** Vincent
**Date:** 2026-02-18


## Executive Summary


Le differenciateur majeur est l'architecture "single engine, multiple interfaces": un meme coeur de synchronisation est utilise par la CLI et l'application desktop, ce qui elimine les ecarts de comportement entre interfaces.
Le produit ne se limite pas a "pousser du contenu vers Notion"; il structure un systeme de publication gouverne, avec simulation prealable, detection de changements, et persistance d'etat exploitable.
L'insight cle est que la valeur utilisateur vient autant de la fiabilite operationnelle que de la vitesse: reduire l'incertitude sur ce qui a ete synchronise, quand, et pourquoi.
Cette combinaison (controle technique + accessibilite progressive) cree une barriere pratique face aux alternatives ad hoc ou aux outils generiques non specialises.


![ai-generated-image.png](https://prod-files-secure.s3.us-west-2.amazonaws.com/ada318be-ae70-4685-9348-646393522b77/3e8691db-bfae-4eba-936e-d09f566cc1c2/ai-generated-image.png?X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Content-Sha256=UNSIGNED-PAYLOAD&X-Amz-Credential=ASIAZI2LB4666FDC435N%2F20260222%2Fus-west-2%2Fs3%2Faws4_request&X-Amz-Date=20260222T112530Z&X-Amz-Expires=3600&X-Amz-Security-Token=IQoJb3JpZ2luX2VjEPf%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEaCXVzLXdlc3QtMiJIMEYCIQCSqIeR6N3b%2FcSPFCck3iOxD7GCnhC10NwLiKshojYPCwIhAIpzV4Sjlt72b1CC1rpmAXRFhOhFjSNlzKQzLW0eu8LoKogECMD%2F%2F%2F%2F%2F%2F%2F%2F%2F%2FwEQABoMNjM3NDIzMTgzODA1Igx5oRRg53%2FhsburotQq3AOp32lqfsImSUkn3UpphupaOpbwHGqLnhBGhKnXrQGP7fH3FAzyctF42UnPFANhvSzu%2FGJp6%2FFRIN61M7zwOFeO6gzM%2FRunw79MXfXEQI%2BuQVQTazlpPbxCZ7wGHPHr2x29sWfFHHQkLrayARQIrSYWohCcdkTL47h89WJYKyPUE11NUUM00aYWEm8huEb86hQ2uWMpudlTEnI%2BuzngZBsqBhEKbqtJwMZ9uHT6KgslMx6crUUonLyDPyJ4ANJcHK%2B%2B4hZ8jYGC6B4YqqK%2FsEkWHx21GeZJfN85twB26aFJpph7IFsO4XsLo2Iji1rtw4A%2FoxhKyzVAozDEVAQbpWUSHrQocjgzDc8bKnCMoDPOL%2B5rXpJBmdzsQ66%2BtpHzzouwqZfgLhX%2FAjEZZrSVRmbeH2rsh%2BaDFZyU62Y4tG7RiQZo3wmQhbV7FeCus4cUDcZLMX%2FEHt6ARH%2FzK4NFFKTETWFjfPHvmUFWQoQAD37DXBWQSawHD9AQ5diCEgE5tpVSQcnO3BFZqgO4TnAhhygPXHGofbsDRMddeitegSjIB00C0cI7YsNhrO65L3bVsoI3J764TJf3%2FOiE254vNpsXMtgcqMMRPohsMz0fHKYSzbpmmQL%2Blcah5khWYzC%2BxerMBjqkARINAQg9u0yXjYgbGGMJmMNeh0ToHIefNnpl8LW%2F0ITC2xkPMOsShoLyUPEpeZkgm1UPrVEzQTMRsCqeb%2Fwfj6zzOo%2BhrpbrK3%2FdcrfyLyezN1%2FY0qjLwrUoHy5skrQoH%2FGJcIW7ts3qbk3tfp5jt89Bpkrdkz%2BK%2BG%2BBI0QvK%2FdHiMIqgWKptFpiynP30V8Y6ROdfcbU1lltdMc8cWPWySbcVwlT&X-Amz-Signature=78b8d336a309ee7aa080d9dd4a78bfaefb63a13e4c7460aa4efed1bff5ce9a75&X-Amz-SignedHeaders=host&x-amz-checksum-mode=ENABLED&x-id=GetObject)


## Project Classification

- **Project Type:** cli_tool (roadmap desktop_app)
- premier sync reussi en moins de 30 minutes apres onboarding
- execution reguliere hebdomadaire sur les projets actifs
- reduction percue de la friction de publication et de la peur d'ecrasement/erreur

### Business Success


Le produit valide sa traction si des equipes pilotes maintiennent un usage recurrent et constatent un gain operationnel mesurable.
Succes business a 3 mois:

- 10 a 20 projets actifs
- usage hebdomadaire recurrent sur la majorite des projets onboardes
- incidents critiques faibles et resolution rapide

Succes business a 12 mois:

- extension d'adoption via l'app desktop
- stabilite de la base installee
- impact operationnel demontre (temps economise, meilleure gouvernance documentaire)

### Technical Success


Le systeme reussit techniquement quand la synchronisation est deterministe, observable et coherente entre interfaces.
Criteres techniques:

- taux de sync reussi >= 95% (fenetre 30 jours)
- parite comportementale CLI/Desktop sur cas standards
- tracabilite fiable via `sync-state` (quoi/quand/projet/fichier)

### Measurable Outcomes

- `% nouveaux projets avec premier sync < 24h` >= 80%
- `% projets actifs avec >= 1 sync hebdo` >= 70%
- `reduction du temps manuel de publication` >= 60% sur equipes pilotes
- `heures economisees / mois` >= 20h cumulees sur pilotes
- `% utilisateurs actifs desktop (quand disponible)` >= 40% sur cohorte pilote

## Product Scope


### MVP - Minimum Viable Product

- auth Notion operationnelle (`.env` + fallback OAuth)
- configuration projets fiable (patterns/exclusions)
- moteur sync avec hash + creation/mise a jour Notion + etat local
- modes `dry-run` et `--force`
- preuve de parite fonctionnelle de base vers desktop (ou contrat `core` pret)
- UX desktop complete (auth/projects/sync/status) en production
- progression de sync en temps reel en UI
- robustesse avancee (retries centralises, meilleure gestion erreurs transitoires)
- amelioration du pilotage multi-projets et de l'experience operateur

### Vision (Future)

- diff intelligent bloc-a-bloc cote Notion
- gouvernance renforcee (audit enrichi, politiques de sync, rollback guide)
- extension a d'autres integrations/cibles documentaires au-dela de Notion selon traction

## User Journeys


### Journey 1 - Nadia (Engineering Manager) - Success Path


Nadia gere une equipe qui documente dans Git et doit garder Notion aligne pour Produit/Direction.
Elle lance NotionDoc pour arreter les copier-coller hebdomadaires.
Scene d'ouverture: docs repo a jour, Notion en retard, reunions tendues a cause d'ecarts d'info.
Rising action:

1. Configure son projet (`sourcePath`, parent Notion, patterns).
2. Execute `sync --dry-run` pour voir ce qui va etre pousse.
3. Valide le plan, lance `sync`.

Climax: Notion reflete le repo sans retouche manuelle.
Resolution: la documentation devient un flux fiable, les echanges inter-equipes se fluidifient.


### Journey 2 - Lucas (Tech Writer / DevRel) - Edge Case Recovery

1. Lance `sync --dry-run` et detecte un ensemble de changements inattendus.
2. Execute `sync`.

Climax: il corrige le scope avant impact en production documentaire.
Resolution: il garde vitesse + controle, sans regression de qualite documentaire.


### Journey 3 - Sophie (Ops/Enablement) - Admin/Operations


Sophie accompagne plusieurs equipes et doit standardiser la pratique.
Scene d'ouverture: chaque equipe a ses conventions, la qualite de publication varie.
Rising action:

1. Deploie une configuration de reference (patterns/exclusions recommandes).
2. Verifie les statuts auth/config des equipes.
3. Suit les syncs recurrents et les echecs frequents.

Climax: elle obtient un cadre commun et une qualite de sync stable.
Resolution: l'adoption passe d'un usage individuel a un usage organisationnel.


### Journey 4 - Claire (Product Manager) - Support/Troubleshooting


Claire depend d'une doc Notion a jour pour piloter roadmap et decisions.
Scene d'ouverture: une page cle n'est pas a jour avant un point de pilotage.
Rising action:

1. Demande verification rapide de l'etat de sync.
2. L'equipe identifie un probleme de token/partage de page parent.
3. Correction auth/permissions, relance de sync.

Climax: la page est regeneree correctement avant la reunion critique.
Resolution: la confiance dans la chaine documentaire est restauree.


### Journey 5 - Integrator Developer - API/Integration Path


Un developpeur interne veut integrer NotionDoc dans un pipeline automatise.
Scene d'ouverture: besoin d'executer des syncs reproductibles en script plutot qu'a la main.
Rising action:

1. Parametre l'execution CLI dans une routine d'equipe.
2. Utilise `dry-run` comme garde-fou avant sync reel.
3. Exploite logs/etat local pour audit.

Climax: le flux devient industrialise et tracable.
Resolution: NotionDoc passe du "tool perso" a un composant d'infrastructure documentaire.


### Journey Requirements Summary


Les journeys revelent des capacites indispensables:

1. Configuration projet robuste et explicite (patterns/exclusions).
2. Authentification fiable et observable (`.env` + OAuth + statut).
3. Dry-run lisible pour validation avant action.
4. Sync deterministe avec etat local auditable.
5. Gestion d'erreurs actionnable (auth, config, permissions, matching fichiers).
6. Gouvernance multi-equipes (standards, diagnostics, exploitation reguliere).
7. Parite CLI/Desktop pour elargir l'adoption sans changer le comportement metier.

## Domain-Specific Requirements


### Compliance & Regulatory

- Pas de conformite sectorielle forte imposee (type HIPAA/PCI) dans le perimetre MVP.
- Exigence minimale: bonnes pratiques de gestion des secrets (jamais versionner `.env`, `data/config.json`, `data/tokens.json`).
- Tracabilite operationnelle requise pour audit interne (historique de sync et diagnostics exploitables).

### Technical Constraints

- Dependance API Notion: gestion du rate limiting et des erreurs transitoires obligatoire.
- Strategie actuelle de mise a jour par remplacement complet des blocs: attention aux performances sur pages volumineuses.
- Le moteur doit rester deterministe (hash + etat local) pour eviter les comportements divergents CLI/Desktop.
- L'authentification doit supporter deux modes stables: token `.env` et fallback OAuth local.
- Les operations critiques doivent etre securisees par controle explicite (`dry-run`, logs, validation de scope fichiers).

### Integration Requirements

- Integration principale: API Notion (`create/update pages`, append blocs batches).
- Integration locale: lecture/ecriture `data/config.json`, `data/sync-state.json`, `data/tokens.json`.
- Compatibilite multi-projets: gestion isolee par cle `{projectName}::{relativePath}`.
- Integration flux equipe: execution CLI scriptable pour routines operationnelles.

### Risk Mitigations

- **Risque:** divergence repo/Notion apres sync partielle.
    - **Mitigation:** dry-run obligatoire recommande avant sync reel sur changements importants.
- **Risque:** echec auth (token invalide/expire).
    - **Mitigation:** commandes `auth status/login`, diagnostics clairs, fallback token source.
- **Risque:** erreurs de scope fichiers (patterns/exclude mal definis).
    - **Mitigation:** configuration guidee + verification via dry-run.
- **Risque:** limitations API Notion (latence/rate limit).
    - **Mitigation:** batch controle, temporisation, strategie de reprise a renforcer post-MVP.

## Innovation & Novel Patterns


### Detected Innovation Areas

1. **Natural-language command layer on top of deterministic sync**

NotionDoc combine une interface de commande naturelle (prompt mode) avec un moteur de sync strict (hash + etat local), ce qui reduit la friction sans sacrifier la maitrise technique.

1. **Single engine, multiple interfaces**

Le meme coeur metier alimente CLI et desktop, evitant la divergence fonctionnelle frequente dans les produits multi-interface.

1. **Operational trust as a product feature**

Le positionnement ne se limite pas a "automatiser"; il productise la confiance operationnelle via dry-run, tracabilite et controle de perimetre.


### Market Context & Competitive Landscape

- Le marche a des outils generalistes d'edition/sync documentaire et des scripts maison, mais peu d'offres specialisees "repo-first -> Notion" avec gouvernance explicite.
- L'avantage competitif de NotionDoc vient moins d'une fonction unique que de la combinaison: natural language UX + comportement deterministe + observabilite.
- Risque marche: des alternatives peuvent reproduire des fonctionnalites isolees, mais la coherence architecturelle est plus difficile a copier rapidement.

### Validation Approach

1. Tester l'hypothese "prompt mode augmente l'adoption":
- comparer cohorte CLI-only vs cohorte CLI+prompt sur activation et retention.
1. Tester l'hypothese "confiance operationnelle augmente usage recurrent":
- mesurer dry-run usage, taux de succes sync, incidents evites, temps economise.
1. Tester l'hypothese "parite moteur reduit support cost":
- suivre ecarts de comportement CLI/Desktop et tickets lies aux inconsistances.

### Risk Mitigation

- **Risque:** innovation percue comme "UI cosmetic" sans valeur metier.
    - **Mitigation:** ancrer chaque innovation sur un KPI d'usage et de fiabilite.
- **Risque:** ambiguite du langage naturel entrainant erreurs d'action.
    - **Mitigation:** intents bornes, confirmation explicite sur operations sensibles, fallback commande canonique.
- **Risque:** complexite accrue avec double interface.
    - **Mitigation:** maintenir la regle d'or "single engine", tests de parite systematiques.

## CLI Tool Specific Requirements


### Project-Type Overview


NotionDoc est un outil CLI oriente automatisation documentaire avec deux modes d'usage:

1. utilisation interactive (operateurs, equipes produit/tech),
2. utilisation scriptee (routines repetables, integration pipeline equipe).

Le CLI doit rester previsible, explicite, et sur sur les operations de synchronisation.


### Technical Architecture Considerations

- **Command model:** commandes claires par domaine (`auth`, `config`, `sync`, `status`) avec options coherentes (`--dry-run`, `--force`).
- **State model:** persistance locale de l'etat (`sync-state`) pour decisions deterministes (create/update/skip).
- **Auth model:** resolution token prioritaire `.env`, fallback OAuth stocke localement.
- **Output behavior:** sortie lisible humain + exploitable en diagnostic (logs structures, messages d'erreur actionnables).
- **Safety model:** controle prealable systematique sur operations impactantes via dry-run et validations explicites.
- **Scripting posture:** commandes idempotentes autant que possible, codes de retour fiables pour automatisation shell.

### Command Structure

- `notiondoc auth login | status`
- `notiondoc config add | list | remove` (ou equivalent)
- `notiondoc sync <project> [--dry-run] [--force]`
- `notiondoc status <project>` (ou vue agregee)

Exigences:

- verbes stables, options explicites, ergonomie coherente inter-commandes.

### Output Formats

- **Par defaut:** texte clair oriente operateur.
- **Pour automatisation (cible post-MVP proche):** format machine-readable (JSON) pour certaines commandes de statut/resultats.
- **Erreurs:** messages diagnostiques precis (cause probable + action recommandee).

### Config Schema

- Source principale: `data/config.json`
- Champs minimaux projet:
    - `name`
    - `sourcePath`
    - `notionParentPageId`
    - `filePatterns`
    - `exclude`
- Regles:
    - valeurs par defaut sures pour exclusions,
    - validation d'entree avant execution sync,
    - messages de correction guides en cas de configuration invalide.

### Scripting Support

- Codes de sortie non ambigus (`0` succes, non-zero erreur actionable).
- Compatibilite execution non interactive (cron/scripts CI locaux).
- Logs suffisamment stables pour etre parses par des scripts simples.
- Possibilite d'enchainer `dry-run` puis `sync` dans des routines robustes.

### Implementation Considerations

- Conserver la separation `CLI facade` / `core services` pour garantir la parite avec desktop.
- Renforcer la resilience API Notion (retries centralises post-MVP).
- Preparer les contrats d'output versionnes pour eviter les ruptures en scripting.
- Prioriser la stabilite des commandes avant extension fonctionnelle.

## Project Scoping & Phased Development


### MVP Strategy & Philosophy


**MVP Approach:** Problem-solving MVP with operational trust
**Resource Requirements:** 2-4 profils (1 backend/typescript, 1 product-engineering full-stack, 1 QA/automation part-time, 1 PM/tech lead part-time)


### MVP Feature Set (Phase 1)


**Core User Journeys Supported:**

- Nadia success path (setup -> dry-run -> sync)
- Lucas edge-case recovery (dry-run iteratif + correction scope)
- Claire support/troubleshooting critique (auth/permissions/sync recovery)

**Must-Have Capabilities:**

1. Auth Notion fiable (`.env` + fallback OAuth)
2. Configuration projet robuste (`filePatterns`, `exclude`, validation)
3. Sync deterministe (hash, create/update/skip, etat local)
4. Modes securite (`--dry-run`, `--force`)
5. Diagnostics actionnables (logs + status)
6. Base de parite moteur CLI/Desktop (contrat `core` stable)

### Post-MVP Features


**Phase 2 (Post-MVP):**

- App desktop production-ready (auth/projects/sync/status)
- Stream de progression sync en temps reel
- Durcissement fiabilite (retries centralises, meilleure resilience API)
- Meilleure exploitation multi-projets

**Phase 3 (Expansion):**

- Diff bloc-a-bloc intelligent
- Gouvernance avancee (audit enrichi, politiques de sync, rollback guide)
- Extension connecteurs au-dela de Notion selon traction

### Risk Mitigation Strategy


**Technical Risks:**

- Dependance Notion API/rate limits
- Mitigation: batching controle, temporisation, retries post-MVP, tests de charge cibles.

**Market Risks:**

- Perception "outil de plus" sans valeur nette
- Mitigation: mesurer gains reels (temps economise, fiabilite, adoption hebdo) des pilotes.

**Resource Risks:**

- Sous-capacite pour livrer CLI + desktop simultanement
- Mitigation: decoupler strictement moteur/core et interface; livrer d'abord valeur CLI complete, desktop en montee progressive.

## Functional Requirements


### Authentication & Access

- FR1: Utilisateur peut se connecter a Notion via OAuth local.
- FR2: Utilisateur peut utiliser un token Notion defini via variables d'environnement.
- FR3: Systeme peut determiner automatiquement la source de token active.
- FR4: Utilisateur peut consulter l'etat d'authentification courant.
- FR5: Utilisateur peut se deconnecter/supprimer le token OAuth local.
- FR6: Systeme peut signaler clairement les erreurs d'authentification et leurs actions correctives.

### Project Configuration Management

- FR7: Utilisateur peut creer une configuration projet avec nom, source locale et page parent Notion.
- FR8: Utilisateur peut definir les patterns d'inclusion de fichiers par projet.
- FR9: Utilisateur peut definir les patterns d'exclusion par projet.
- FR10: Utilisateur peut lister les projets configures.
- FR11: Utilisateur peut modifier ou supprimer un projet configure.
- FR12: Systeme peut valider la configuration avant execution de sync.
- FR13: Systeme peut appliquer des exclusions par defaut lorsque non specifiees.

### Content Discovery & Selection

- FR14: Systeme peut scanner les fichiers d'un projet selon inclusion/exclusion configurees.
- FR15: Systeme peut supporter plusieurs types de contenus source (Markdown, TXT, JSON).
- FR16: Systeme peut ignorer les fichiers/dossiers exclus meme si presents dans l'arborescence.
- FR17: Systeme peut produire une vue des fichiers candidats avant synchronisation.

### Synchronization Execution

- FR18: Utilisateur peut lancer une synchronisation pour un projet donne.
- FR19: Systeme peut creer une page Notion pour un fichier non encore synchronise.
- FR20: Systeme peut mettre a jour une page Notion pour un fichier deja synchronise.
- FR21: Systeme peut ignorer un fichier inchange.
- FR22: Utilisateur peut forcer la mise a jour des contenus meme sans changement detecte.
- FR23: Utilisateur peut executer une simulation de sync sans ecriture distante ni etat persistant.
- FR24: Systeme peut traiter les blocs Notion en lots compatibles avec les limites API.
- FR25: Systeme peut gerer la synchronisation de plusieurs fichiers dans une meme execution.

### Sync State & Traceability

- FR26: Systeme peut persister un etat de synchronisation par projet et fichier.
- FR27: Systeme peut associer chaque fichier local a un identifiant de page Notion.
- FR28: Systeme peut conserver l'empreinte de contenu du dernier sync.
- FR29: Systeme peut conserver la date/heure du dernier sync par entree.
- FR30: Systeme peut reutiliser l'etat persistant pour decider create/update/skip.

### Error Handling & Recovery

- FR31: Systeme peut detecter les erreurs de configuration et interrompre proprement l'execution.
- FR32: Systeme peut detecter les erreurs d'acces Notion (permissions, unauthorized).
- FR33: Systeme peut signaler les erreurs de timeout/rate-limit avec contexte exploitable.
- FR34: Utilisateur peut relancer une synchronisation apres correction sans reconfigurer entierement le projet.
- FR35: Systeme peut poursuivre le traitement des elements valides lorsque cela est possible sans compromettre la coherence globale.

### Operational Visibility & Control

- FR36: Utilisateur peut consulter un statut d'execution/synthese de sync.
- FR37: Systeme peut afficher des logs orientes diagnostic pour chaque etape cle.
- FR38: Systeme peut presenter un resume de resultats (crees, mis a jour, ignores, erreurs).
- FR39: Utilisateur peut verifier l'etat de disponibilite des prerequis avant sync (auth/config de base).

### Multi-Interface Consistency (CLI + Desktop)

- FR40: Systeme peut exposer les memes capacites metier via CLI et interface desktop.
- FR41: Utilisateur peut obtenir des resultats coherents entre interfaces pour un meme projet et memes options.
- FR42: Systeme peut partager les memes regles de decision de sync quel que soit le point d'entree.
- FR43: Systeme peut supporter un mode prompt pour declencher les intentions principales (sync, status, login, list projects).

### Team & Governance Enablement

- FR44: Utilisateur peut appliquer des conventions de configuration reutilisables entre equipes.
- FR45: Systeme peut permettre l'exploitation reguliere multi-projets par des roles ops/enablement.
- FR46: Utilisateur peut auditer les decisions de sync a partir des etats et logs disponibles.
- FR47: Systeme peut limiter les actions a risque via un flux de validation explicite (ex. dry-run avant sync reel).

## Non-Functional Requirements


### Performance

- NFR1: Le `dry-run` d'un projet standard (jusqu'a 500 fichiers eligibles) doit se terminer en moins de 60 secondes sur environnement de reference.
- NFR2: Le traitement d'un fichier individuel (hors latence API externe) doit rester inferieur a 1 seconde pour les tailles documentaires usuelles.
- NFR3: Le systeme doit conserver une degradation de performance inferieure a 20% entre 100 et 1000 fichiers sur meme profil machine.

### Reliability

- NFR4: Le taux d'execution sync reussie doit etre >= 95% sur fenetre glissante 30 jours (hors indisponibilite Notion globale).
- NFR5: En cas d'echec partiel, l'etat persistant ne doit jamais marquer "synced" un fichier non reellement synchronise.
- NFR6: Les operations de reprise apres incident doivent permettre un rerun sans corruption d'etat local.

### Security

- NFR7: Les secrets d'authentification doivent etre stockes hors depot versionne.
- NFR8: Toutes les communications avec Notion doivent utiliser des canaux chiffres (TLS).
- NFR9: Les logs ne doivent jamais exposer les tokens complets ni secrets sensibles.

### Scalability

- NFR10: Le systeme doit supporter au moins 200 projets configures dans le store local sans perte fonctionnelle.
- NFR11: Le moteur doit supporter la synchronisation de volumes documentaires croissants sans changement de comportement metier (create/update/skip coherents).
- NFR12: Le modele d'etat doit rester exploitable en temps acceptable (<2s pour lookup d'une entree) sur volumes projet cibles.

### Integration

- NFR13: Le systeme doit tolerer les limites API Notion via strategie de batching et temporisation controlee.
- NFR14: Les erreurs d'integration externes doivent etre classifiees (auth, permissions, rate-limit, timeout, validation) avec message actionnable.
- NFR15: Les interfaces CLI et desktop doivent produire des resultats fonctionnels equivalents pour un meme input.

### Operability & Observability

- NFR16: Chaque execution doit produire un resume de run (crees, mis a jour, ignores, erreurs).
- NFR17: Les messages d'erreur doivent inclure au minimum cause probable et prochaine action recommandee.
- NFR18: Les codes de sortie CLI doivent etre stables et predictibles pour usage scripte.

### Compatibility

- NFR19: Le CLI doit etre utilisable en mode non interactif pour automatisations shell.
- NFR20: L'application desktop macOS doit utiliser le meme coeur metier que la CLI pour eviter les ecarts de comportement.
