# Feuille de route documentaire — lots 0 à 8

**Statut : brouillon / à valider.** Document de préparation uniquement. Cette feuille de
route ne valide aucune spec d’implémentation et n’autorise aucun lot de développement.
Chaque fiche devra être resserrée, arbitrée si nécessaire, puis validée séparément selon
le [modèle de spec](MODELE.md).

Pour chacun des lots, avant toute implémentation, une spec détaillée issue de MODELE doit
renseigner et faire valider le responsable, la date et le périmètre. Après implémentation,
la vérification indépendante de Bineta doit examiner les critères de cette spec ; aucune
preuve de cette vérification n’est annoncée par la présente feuille de route.

## Contexte et règles communes

- Références produit : [PRD R01–R10](../PRD.md), [socle existant](SOCLE.md),
  [contrat API](../api-integration.md), [Atomic Design](../atomic-design.md) et
  [options visuelles](../design-style-options.md).
- La spec acceptée [R01–R03](LOT-R01-R03-consultation-publications.md) couvre uniquement
  la consultation locale de démonstration ; elle n’autorise pas une intégration API.
- Le contrat consulté est OpenAPI 0.5.1. Les opérations GET publiques, les routes
  d’inscription et de contribution, les routes de modération commentaire et la politique
  média sont décrites dans le contrat d’intégration. La présence d’une route ne prouve
  pas que la mutation, un courriel ou un transfert média a été testé.
- Les données réelles runtime viennent exclusivement de l’API centrale. Les données
  d’exemple restent isolées dans les modules démo et tests ; aucun fallback silencieux
  de l’API vers ces données. Le frontend n’introduit aucune base de données.
- Toute opération protégée utilise une session de membre conservée côté serveur.
  `EstmApiKey` est une identité technique, jamais une identité membre ni un substitut à
  son `Bearer`. Aucun secret dans le code, le client, le dépôt, les logs ou une variable
  `NEXT_PUBLIC_*`.
- Cible d’architecture à évaluer lot par lot : API client exclusivement serveur,
  DTO conformes à OpenAPI, adaptateurs vers les types du domaine, erreurs explicites,
  repositories/frontières de données, composants serveur par défaut et client seulement
  pour une interaction navigateur réelle. Une erreur de service ne doit ni produire un
  succès fictif ni remplacer les données par des exemples.
- Pour chaque changement d’interface, conserver HTML sémantique, clavier, focus visible,
  messages d’erreur compréhensibles, états vide/chargement/erreur/succès utiles et
  redistribution mobile. Les tests de navigateur ne remplacent pas la vérification
  d’accessibilité.
- Les surfaces et fichiers ci-dessous sont **candidats**, pas des fichiers à créer
  d’avance. Chaque lot doit éviter les wrappers, couches, dépendances et tokens nouveaux
  qui ne répondent pas à un besoin démontré.

## LOT 0 — Contrat et décisions documentaires

**Exigences :** R01–R10, sans nouvel identifiant.

**Résultat visé :** disposer d’un contrat d’intégration aligné sur OpenAPI 0.5.1 et d’un
ordre de lots explicite, sans confondre ce contrat avec une validation de code ou de
mutations. Les documents révisés dans ce lot restent à relire/valider par leur
propriétaire.

**Périmètre :** documents seulement : PRD, contrat API et présente feuille de route.
La spec acceptée R01–R03, SOCLE, application, tests, dépendances, configuration,
comptes ou services externes restent inchangés.

**Surfaces candidates :** `docs/PRD.md`, `docs/api-integration.md` et
`docs/specs/ROADMAP-LOTS-1-8.md`.

**Décisions / dépendances :** prendre OpenAPI 0.5.1 comme contrat public consulté ;
distinguer les réponses observées des mutations non exercées. La modération reste
administrative uniquement. La correspondance `administrateur` ↔ `super_admin`, les URLs,
l’emplacement des images et le choix de style ne sont pas décidés ici.

**Critères observables :**

1. Les opérations, méthodes, identités, statuts et champs résumés correspondent aux
   documents sources ; aucune ancienne mention 0.4.0 / « prochaine version » ne présente
   l’inscription comme indisponible.
2. Les points ouverts et les limites de vérification sont identifiés, sans attribuer de
   droit ni déclarer une mutation testée.
3. Les lots 1–8 ont chacun les rubriques du modèle et leurs dépendances / blocages.

**Tests / preuve :** revue documentaire ligne à ligne contre OpenAPI 0.5.1, PRD, SOCLE et
spec R01–R03 ; liens relatifs valides par lecture. Pas de test de code requis.

**Limites :** la documentation ne valide pas les futures décisions, implémentations,
courriels, POST, sessions réelles, uploads ou déploiement.

## LOT 1 — Direction visuelle et responsive

**Exigences :** R05–R06, avec les contraintes d’accès de R01–R03.

**Résultat visé :** une interface cohérente, lisible, utilisable au clavier et redistribuée
sur téléphone, avec une option graphique choisie explicitement par une personne.

**Périmètre :** décision visuelle et mise en œuvre du style choisi sur les vues de lecture
existantes ; responsive, focus, contrastes, états visibles et tokens réellement partagés.
Ne pas ajouter d’interaction de filtrage ou de parcours hors lot.

**Surfaces candidates :** pages/templates et composants de `src/app` et
`src/components`, modules CSS concernés et `src/styles/tokens.css`; tests ciblés
`tests/` et `tests/e2e/`.

**Décisions techniques :** comparer les options de
[`design-style-options.md`](../design-style-options.md) avec le contenu, sa densité et les
médias effectivement disponibles. La personne choisit et consigne une option, ses risques
et l’option écartée. Ne pas appliquer de style automatiquement. Réutiliser les tokens
existants ; ne créer un token que pour une décision partagée et durable.

**Dépendances :** choix humain documenté avant le travail visuel ; contenus et périmètre
des écrans connus. Le lot ne débloque pas de mutation API.

**Critères observables :**

1. Navigation clavier, focus et actions restent identifiables sans la couleur seule.
2. Contenu essentiel et contrôles restent disponibles à 320 et 375 pixels CSS sans perte
   ni défilement bidimensionnel injustifié.
3. Les pages, états vide/erreur pertinents et éléments partagés suivent la décision
   consignée, sans changement de tokens hors besoin.

**Tests :** tests Testing Library pour les noms/rôles et comportements sémantiques
concernés ; Playwright bureau/mobile, navigation clavier et cas étroit ; revue de contraste
et de mouvement réduit si le parti pris utilise le mouvement.

**Limites :** aucun choix graphique n’est déjà accordé par cette feuille ; médias,
polices et licences éventuels devront être confirmés.

## LOT 2 — Lecture publique via l’API

**Exigences :** R01–R03, R05 et R10.

**Résultat visé :** lire catégories, liste paginée de sujets, détail et commentaires depuis
l’API centrale, en distinguant données, chargement, vide, introuvable et indisponibilité.

**Périmètre :** opérations GET publiques seulement ; pagination des sujets `offset` /
`limit`, catégories, détail par entier `topic_id`, commentaires, auteur public et
catégorie dynamique. Aucune inscription ou mutation.

**Surfaces candidates :** frontière serveur par exemple `src/lib/api/`,
DTO/adaptateurs dans `src/data/` ou `src/features/topics/` et `src/features/categories/`,
types métier sous `src/domain/`, assemblage dans `src/app/`, templates/composants et tests
unitaires/intégration/navigateur. La structure exacte doit suivre le dépôt au moment du
lot plutôt que créer une architecture parallèle.

**Décisions techniques :**

- **Solution directe :** un client API serveur et des adaptateurs explicites de DTO vers
  les contrats utilisés par l’UI ; pages App Router serveur qui chargent et transmettent
  les données. Ne pas faire d’appels API depuis les composants visuels.
- **Patron :** pas de patron additionnel à ce stade. Le repository existant et la
  composition directe constituent une frontière suffisante ; un adaptateur est justifié
  uniquement par la différence de format API/domaine.
- **URL — recommandation à arbitrer :** préférer une route canonique par ID numérique,
  car l’API détail attend un entier et le DTO liste ne contient pas de slug. Pour les
  anciens slugs, inventorier les liens réellement à préserver. Une redirection exige un
  mapping fiable ; sans slug dans le DTO, ne pas fabriquer ce mapping à partir d’un titre.
  Décider si les anciens slugs sont conservés par une table d’alias maîtrisée, limités aux
  données locales historiques, ou non maintenus. Ce document ne choisit pas la stratégie.
- Le DTO public n’a ni `excerpt` ni `commentCount`. L’extrait peut être un dérivé
  d’affichage explicite du corps si accepté ; un nombre de commentaires ne peut être
  affiché que s’il existe une source fiable et un coût d’accès acceptable. Ne pas inventer
  ces propriétés ni lancer implicitement une requête par sujet.
- Les huit catégories/couleurs sont celles retournées par l’API ; pas de fallback vers
  catégories fictives en cas de panne. Les exemples restent accessibles uniquement dans
  le mode démo explicitement prévu et séparé.

**Dépendances :** décision URL et ancien-slug ; validation du mapping DTO/domaine et du
comportement en panne ; aucun besoin de compte pour les GET publics.

**Critères observables :**

1. Liste paginée et détail correspondent au contenu de l’API ; accès direct et lien
   introuvable ont un résultat explicite.
2. Commentaires, état vide, auteur public et données de catégorie sont corrects ; aucun
   champ privé n’est affiché.
3. Erreur API, réponse vide et chargement sont distincts et ne deviennent jamais une
   liste de démonstration silencieuse.
4. Les décisions `slug` / ID, extrait et nombre de commentaires sont consignées avant
   finalisation.

**Tests :** Vitest/Testing Library pour adaptateurs, pagination, erreurs et rendu ;
Playwright pour liste, page directe, pagination, vide/erreur et mobile ; API staging en
lecture avec fixtures synthétiques lorsque l’environnement existe.

**Limites :** les requêtes de lecture publiques sont décrites, mais ne pas supposer la
disponibilité permanente du service. Pas de test sur données/personnes réelles.

## LOT 3 — Inscription, connexion et session membre

**Exigences :** R03–R05, R08.

**Résultat visé :** parcours complet sur le site : demande d’inscription, confirmation,
connexion, affichage du membre courant et déconnexion, sans fuite de jeton.

**Périmètre :** `signup` (`202`), `signup/confirm` (`201`), login, `me`, logout, erreurs
et retour après connexion. Aucune gestion administrative de comptes.

**Surfaces candidates :** routes/pages et formulaires sous `src/app/`, domaine
`src/domain/auth/`, API/repository côté serveur, actions ou handlers Next.js si appropriés,
composants client limités aux interactions, tests `tests/` et `tests/e2e/`.

**Décisions techniques :** garder le client API et le jeton exclusivement serveur ;
session via cookie `HttpOnly`, `Secure` en HTTPS, `SameSite` adapté, expiration, logout,
protection CSRF des mutations et cache privé isolé. Ne jamais intégrer de clé technique
dans les parcours membres. Une réponse `202` ne confirme pas de création ; seul `201`
après confirmation permet de l’annoncer. Politique de mot de passe produit à confirmer
avec le propriétaire API, le schéma OpenAPI déclarant actuellement une longueur minimale
de 1.

**Dépendances :** staging capable d’envoyer des codes de test et comptes synthétiques ;
clarification des politiques de mot de passe, délais/expirations et reprise d’envoi.

**Critères observables :**

1. Inscription et confirmation montrent les états attente, succès et erreurs ciblées ;
   aucune création fictive après `202`, erreur email ou indisponibilité.
2. Le membre peut se connecter, retrouver la page demandée, voir son compte puis se
   déconnecter ; une session expirée/refusée ne permet pas d’écrire.
3. Aucune réponse, erreur, log ou bundle client ne révèle mot de passe, jeton ou clé.
4. Une adresse déjà utilisée ne devient pas un second compte ; aucune validation ne
   contourne celle de l’API.

**Tests :** tests unitaires des réponses/erreurs et de la session côté serveur ; Testing
Library pour les erreurs liées aux champs et focus ; Playwright avec comptes et codes
synthétiques en staging ; vérifier absence de jeton dans le navigateur. Les courriels
et mutations ne sont pas réputés testés avant ces preuves.

**Limites :** aucun compte réel, courriel ou rôle administratif ne doit être utilisé.
La présence unique dans l’administration centrale requiert une vérification par une
personne habilitée.

## LOT 4 — Publication d’un sujet

**Exigences :** R02–R05, R07, R10.

**Résultat visé :** un membre connecté crée un sujet dans une catégorie API existante,
retrouve une confirmation réelle et ne perd pas le texte en cas d’erreur.

**Périmètre :** formulaire de sujet, catégories disponibles, validation, session membre,
POST topic et états/reprise. Aucun média, administration ou clé technique.

**Surfaces candidates :** formulaire sous `src/app/`, composants dans
`src/components/`, schéma/domaine sujet, client/repository serveur, erreurs et tests de
composant/navigateur. Pas de nouvelle couche avant preuve qu’elle est nécessaire.

**Décisions techniques :** `title`, `body`, `category_id` selon DTO OpenAPI ; afficher
succès seulement après réponse confirmée de l’API. Les listes fictives ne remplacent pas
les catégories API. Conserver le brouillon en cas de refus. OpenAPI déclare les schémas
de requête et réponses mais ne démontre pas l’idempotence après une réponse perdue.

**Dépendances :** lots 2 et 3 ; décisions sur les catégories et les erreurs ;
propriétaire API doit confirmer un comportement compatible avec l’exigence R07 de ne pas
créer de doublon après tentative refusée/perte de réponse. Si aucune garantie ne peut
être établie, bloquer la reprise ambiguë plutôt que prétendre qu’elle est sûre.

**Critères observables :**

1. Sans session valide, aucune contribution n’est envoyée ; le retour login conserve
   l’intention du membre sans exposer de données.
2. Une catégorie existante est requise et la validation serveur demeure autoritaire.
3. `201` affiche le contenu confirmé ; `401`, `403`, `422`, `429` et indisponibilité
   affichent un état utile avec texte préservé quand la reprise est sûre.
4. Double clic et nouvelle tentative ne produisent pas de doublon observable.

**Tests :** tests Vitest du mapping et erreurs ; Testing Library pour validation,
désactivation ciblée pendant envoi et conservation du texte ; Playwright avec session et
réponses contrôlées ; test API staging avec sujets/catégories synthétiques.

**Limites :** aucun POST n’est testé par la documentation de contrat ; pas de publication
en production pour la recette.

## LOT 5 — Commentaires et réponses

**Exigences :** R01, R03–R05, R07, R10.

**Résultat visé :** lecture et création de commentaires par un membre authentifié,
attribution correcte à l’auteur courant, et conservation du brouillon en cas de refus.

**Périmètre :** formulaire de commentaire sur le détail, lecture des commentaires et
champ `parent_id` si le parcours de réponse est validé. Pas d’édition/suppression admin
ni de média.

**Surfaces candidates :** page de détail App Router, organisme de discussion et
formulaire dans `src/components/`, types/domaine commentaire, API serveur, tests de
composant et E2E.

**Décisions techniques :** lecture des commentaires publique ; POST utilise la session
Bearer du membre. L’API accepte `body` et `parent_id` facultatif. Ne pas utiliser
`EstmApiKey`. N’afficher l’auteur ou le contenu publié qu’après réponse API confirmée ;
ne pas simuler de persistance optimiste sans stratégie de rollback/conciliation.

**Dépendances :** lots 2 et 3 ; si réponses imbriquées sont souhaitées, valider leur
présentation, les limites et la compatibilité des données avec le propriétaire API ;
résoudre la reprise/idempotence avec les mêmes précautions que LOT 4.

**Critères observables :**

1. Visiteur non connecté peut lire, mais ne peut pas envoyer un commentaire.
2. Le commentaire confirmé apparaît avec l’auteur public du service ; un refus conserve
   le texte corrigeable et nomme l’erreur pertinente.
3. Un état sans commentaire et un état d’erreur de lecture restent distincts.
4. Une réponse répétée ou une perte réseau ne conduit pas à annoncer une création fictive
   ou à masquer un doublon.

**Tests :** Vitest/Testing Library pour états et mapping `parent_id`; Playwright clavier,
authentification, succès/erreur et mobile ; API staging avec données synthétiques.

**Limites :** aucune mutation de commentaire ou livraison email n’est prouvée avant
exécution contrôlée en staging.

## LOT 6 — Modération administrative des commentaires

**Exigences :** R10 et limite produit de modération administrative.

**Résultat visé :** si et seulement si l’équivalence d’autorisation est confirmée,
permettre à une personne habilitée dans le contexte administratif de masquer ou republier
un commentaire ; masquer un commentaire le retire des lectures publiques.

**Périmètre :** commentaires uniquement, routes `hide` et `publish`, droits, erreurs,
confirmation si le service l’exige. Ne pas ajouter la modération des sujets ni des
comptes au blog public.

**Surfaces candidates :** espace administratif explicitement autorisé s’il existe,
API/server boundary, domaine des permissions, contrôles d’accès côté serveur et tests.
Ne pas placer un contrôle seulement visuel dans une page publique.

**Décisions techniques / blocage :** l’API OpenAPI 0.5.1 exige un `Bearer` et le rôle
`super_admin`. La demande produit est « modération uniquement en admin », sans
attribution de ce rôle. Le propriétaire de l’API doit confirmer si ce rôle correspond
bien à l’autorité métier prévue. **Si la correspondance reste incertaine, bloquer
uniquement cette fonction** ; les lots non liés peuvent continuer. Aucun droit ne peut
être déduit de l’interface ou d’une clé technique.

**Dépendances :** confirmation écrite du propriétaire API et autorité métier compétente,
environnement de staging, identité synthétique habilitée et parcours admin distinct.

**Critères observables :**

1. Utilisateur non autorisé reçoit un refus `403` ; le contrôle est garanti côté
   serveur, pas seulement caché.
2. Personne habilitée peut masquer puis republier un commentaire ; le rendu public suit
   l’état réel du service après rechargement.
3. Erreurs `401`, `403`, `404`, `409` et `422` ne sont pas transformées en succès.
4. Aucun contrôle de modération n’est ajouté aux vues de membre ou de visiteur.

**Tests :** tests de frontière des rôles et erreurs, composants pour états/confirmation,
Playwright sur staging avec identités synthétiques autorisées et refusées. Aucune mutation
réelle de production.

**Limites :** bloqué sur l’arbitrage de rôle. L’existence des routes OpenAPI n’accorde
aucune permission au site ni à l’utilisateur.

## LOT 7 — Images et médias

**Exigences :** R09, et R07 si un média dans une publication y est confirmé.

**Résultat visé :** spécifier puis, uniquement si un véritable service est livré,
permettre les médias approuvés sans empêcher la lecture du texte.

**Périmètre :** à préciser après décision du lieu d’usage : publication, commentaire,
profil, ou combinaison. La politique GET seule n’inclut aucun upload ni traitement.

**Surfaces candidates :** après contrat d’ingestion réel, adaptateur serveur média,
domaines/DTO, contrôles d’upload, composants d’état média, stockage non local à définir
par le service, tests de contrat/intégration et navigateur. Ne pas introduire de stockage
ou base de données frontend.

**Décisions techniques / blocage :** l’observation publique de
`GET /api/v1/media/policy` donne `status=not_implemented`. Les limites image/vidéo
documentées ne prouvent pas qu’un transfert existe. **LOT 7 bloqué** jusqu’à la
disponibilité d’un endpoint réel et documenté couvrant autorisation, format, limites,
réponse, traitement, erreurs et suppression éventuelle. Emplacement des images et
traitement vidéo restent des décisions humaines/produit, non résolues par cette feuille.

**Dépendances :** décision de placement ; endpoint activé dans OpenAPI ; confirmation du
propriétaire API ; jeux synthétiques et environnement de staging.

**Critères observables (à détailler après déblocage) :**

1. Le fichier est validé avant transfert et les limites sont cohérentes avec le service.
2. États sélection, envoi, traitement, succès, refus et reprise sont accessibles et
   compréhensibles ; le texte reste lisible quand le média échoue.
3. Source vidéo ≤ 60 s et extrait final ≤ 30 s si ces règles sont conservées et garanties
   par le service ; les règles serveur restent autoritaires.
4. Aucun succès média n’est affiché avant confirmation réelle.

**Tests :** tests de validation et d’états, Testing Library clavier/focus, Playwright
avec fichiers synthétiques sur staging, tests du contrat des erreurs et des limites ;
aucun test avec média personnel ou service de production.

**Limites :** aucune capacité d’envoi, d’édition, de stockage ou de lecture de média n’est
considérée active à ce jour.

## LOT 8 — Sécurité, recette transverse et livraison conditionnelle

**Exigences :** R01–R10 selon les lots effectivement validés.

**Résultat visé :** établir la preuve de bout en bout pour les seules fonctions livrées,
les frontières de données, droits, sessions, erreurs et parcours responsive ; ne publier
que sur demande explicite et après les revues requises.

**Périmètre :** vérification transverse des lots achevés ; aucun ajout implicite de
fonctionnalité ni déploiement autorisé par cette feuille.

**Surfaces candidates :** client API serveur, cookies/session, cache, DTO/adaptateurs,
contrôle d’accès, formulaires, journaux/configuration, tests unitaires et E2E, guide
README de mise en ligne si une livraison est explicitement acceptée.

**Décisions techniques :** vérifier secrets et variables publiques, CSRF, expiration et
logout, séparation compte/service central, permissions API, données réelles vs exemples,
erreurs/reprises, idempotence de contribution, cache, journaux et réponse aux incidents.
Pas de base de données frontend, pas de fallback silencieux, pas de clé d’API pour les
actions d’un membre. Déploiement conditionnel à la demande, cible/version de retour
identifiées, tests verts et revue indépendante de Bineta ; transmettre l’URL publiée
pour contrôle.

**Dépendances :** lots livrés et specs validées ; staging de l’API avec données
synthétiques ; propriétaires des rôles et de l’API disponibles ; cible de déploiement
explicitement choisie si mise en ligne autorisée.

**Critères observables :**

1. Chaque critère validé a une preuve reproductible et une limite signalée ; aucune
   mutation, email, upload ou droit n’est présenté comme testé sans l’avoir exercé.
2. Tests Vitest/Testing Library couvrent unités, adaptateurs, formulaires et erreurs
   pertinentes ; Playwright couvre les parcours navigateur critiques desktop/mobile.
3. Les tests de mutations et d’identité utilisent uniquement staging et données
   synthétiques ; pas de POST de recette en production.
4. Configuration et build ne divulguent pas de secret ; les données fictives restent
   isolées ; les indisponibilités n’affichent pas des publications de remplacement.
5. Si un déploiement a été demandé, la version publiée est celle qui a été testée, le
   retour arrière est connu et Bineta reçoit l’URL pour contrôle.

**Tests :** suite proportionnée au risque ; contrôles projet existants (configuration
agents, architecture, lint, typage, tests, build et E2E) lorsqu’un lot de code le justifie ;
smoke tests de staging avec fixtures synthétiques. Pas de test de code pour le présent
lot documentaire.

**Limites :** un contrôle de build ou une recette staging ne certifie pas la disponibilité
permanente de l’API ni l’autorité métier. Bineta vérifie indépendamment les critères et
la version publiée ; cette feuille ne constitue pas cette revue.
