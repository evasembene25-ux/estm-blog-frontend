# Spec technique — Lot : bannière d’accueil et inscription

**Statut : approuvé explicitement par l’utilisateur le 2026-12-23 ; implémentation autorisée pour ce périmètre uniquement.** Cette spec consigne l’accord déjà donné et ne demande pas une validation supplémentaire.

## 1. Exigences produit

Références : PRD **R05** (clavier, mobile, états), **R06** (identité cohérente) et **R08** (inscription sans compte fictif), contrat de `docs/api-integration.md` et OpenAPI public **0.5.1**.

Résultat utilisateur : la page d’accueil présente une bannière accessible avec des liens réels. La personne peut demander un code puis confirmer son inscription depuis `/inscription`. Une réponse `202` ne confirme que l’acceptation de la demande ; seule une confirmation HTTP `201` autorise à annoncer la création du compte.

## 2. Périmètre

### Inclus

- Bannière de la page d’accueil avec les textes et destinations exacts du brief :
  - titre « Échangez, apprenez et partagez avec la communauté ESTM » ;
  - description « Un espace de discussion, de partage de connaissances et d’actualités pour les étudiants, enseignants et alumni. » ;
  - « Découvrir les sujets » vers `/#contenu` ;
  - « Rejoindre la communauté » vers `/inscription`.
- Page française `/inscription`, formulaire en deux étapes et intégration serveur aux opérations `POST /api/v1/auth/signup` et `POST /api/v1/auth/signup/confirm`.
- Tests Vitest/Testing Library des validations, corps et statuts ; tests Playwright avec réponses simulées contrôlées pour accueil, CTA, formulaire, mobile et clavier.
- Préparation minimale à l’évolution de l’authentification : appels externes isolés côté serveur derrière une route Next.js ; aucun login, cookie, session ou connexion automatique.

### Exclus et interdits

- Aucune autre fonctionnalité produit, ni modification de la spec historique LOT1, ni changement du header/logo, ni traitement d’asset.
- Aucun rôle dans les corps d’inscription ; aucune clé technique ou secret dans le navigateur, les réponses, les tests ou les journaux.
- Aucun login, session membre, création de sujet/commentaire, modération, upload média, déploiement, POST de recette réel ou envoi de courriel déclenché dans ce lot.
- Ne jamais annoncer l’envoi effectif d’un courriel sur la seule base de `202`, ni une création de compte sans `201`.

## 3. Décisions techniques

| Sujet | Décision |
|---|---|
| Bannière | Organisme de présentation serveur ; illustration générée PNG existante utilisée uniquement comme fond CSS, sans texte incrusté, nouveau dégradé ou courbe ajoutée. Textes et liens restent du HTML réel ; l’image n’est pas présentée comme une photo documentaire. |
| Composition | `BlogIndexTemplate` compose la bannière et la région principale ; les pages restent Server Components. Aucun nouvel atome/wrapper. |
| Inscription | Organisme client uniquement pour les événements et l’état du formulaire ; template/page App Router serveur. Les champs sont validés par HTML et par le handler. Les secrets ne sont pas conservés en stockage navigateur. |
| Frontière API | Le client poste en JSON depuis la même origine à une route Next interne ; celle-ci valide un corps discriminé et appelle le service central côté serveur avec `ESTM_BLOG_API_URL`. L’URL n’est pas acceptée du client. Absence/configuration invalide du endpoint produit un état indisponible, pas un succès. |
| Contrat | `202` pour demande acceptée ; `201` seul succès de confirmation. Confirmation envoie `email`, `code`, `display_name`, `password`, sans `role`. Réponses d’erreur sont assainies et traduites en messages utiles. Pas de retry automatique ni double soumission concurrente. |
| Perte de réponse | Le contrat ne documente pas l’idempotence. Une réponse réseau perdue ne prouve pas l’absence de mutation ; le formulaire indique l’incertitude et ne prétend pas résoudre ce cas. |
| Style | Réutiliser les tokens et la direction déjà présents. Le fond livré contient déjà ses courbes et son dégradé ; ne pas en superposer. La bannière doit rester lisible sur petits écrans et avec clavier/focus. |
| Patrons | Solution directe : une frontière server route/service suffit pour protéger la configuration API ; aucun Adaptateur/Stratégie/Context supplémentaire, car aucun autre comportement n’existe. |

### Inventaire Atomic Design

| Niveau | Composant | Entrées | Responsabilité | Réutilisation |
|---|---|---|---|---|
| Organisme | `HomeHero` | aucune donnée distante | Bannière, contenu HTML et destinations réelles | Accueil |
| Template | `BlogIndexTemplate` | catégories, sujets | Ordre de composition des régions d’accueil | Accueil |
| Organisme client | `SignupForm` | aucune | Deux étapes, validation de formulaire, états d’envoi/réponse | Page d’inscription |
| Template | `SignupTemplate` | aucune | Structure principale et présentation de l’inscription | Page d’inscription |
| Page serveur | `app/inscription/page.tsx` | aucune | Métadonnées et assemblage du template | `/inscription` |
| Service serveur | `signup-service.ts` | action validée, configuration, fetch | Appels API externes et normalisation des réponses | Route Next seulement |

## 4. Critères d’acceptation

1. **R08-HERO-01 — Bannière et destinations.** `/` montre les textes exacts, un vrai fond campus et les deux liens vers `/#contenu` et `/inscription`. Le campus demeure un décor CSS ; le titre/description/liens sont accessibles dans le DOM.
2. **R08-HERO-02 — Accessibilité et reflow.** Le texte est lisible sur le fond fourni ; CTA clavier/focus et ordre de navigation fonctionnent ; largeur mobile sans perte ni débordement horizontal. Aucun dégradé/courbe visuelle dupliqué.
3. **R08-SIGNUP-01 — Demande.** Courriel requis/valide et borné par le contrat ; un `202` passe à l’étape code avec un texte qui n’affirme pas que le courriel a été envoyé ni que le compte existe. Les champs restent corrigibles sur erreur.
4. **R08-SIGNUP-02 — Confirmation.** Code, nom affiché, mot de passe et courriel sont envoyés au endpoint de confirmation, sans rôle. Seul `201` affiche la création. Succès ne connecte pas automatiquement.
5. **R08-SIGNUP-03 — Erreurs et doublons.** Les réponses `400`, `409`, `422`, `429`, `5xx` et une panne réseau sont explicites, sans détail interne. La soumission concurrente est bloquée, aucune reprise automatique, saisie conservée lorsque la correction est possible ; incertitude de mutation exposée.
6. **R08-ARCH-01 — Frontière serveur.** Aucun appel direct navigateur vers le service central, aucun secret/jeton/rôle en client, aucune session/login et aucune autre fonction roadmap. Route/service vérifiés par tests unitaires avec fetch mocké seulement.
7. **R08-VERIFY-01 — Preuves.** Tests ciblés, check architecture/tokens, lint, typecheck, build et Playwright dans une instance isolée et un port distinct. Les mocks ne sont pas décrits comme une mutation runtime ou une preuve backend.

## 5. Limites et inconnues

- Vérification en lecture seule de l’OpenAPI public : version 0.5.1 ; inscription exige `email` (format email, max 320) ; confirmation exige `email`, `code` (1–128), `display_name` (1–120) et `password` (1–1024). Les réponses documentées pour les opérations et les valeurs `202`/`201` sont celles de la référence locale.
- Vérification binaire des assets sans modification : bannière `estm-campus-hero.png`, signature PNG valide, 2172×724 ; le GET depuis le navigateur renvoie `image/png`. Un échantillon de 17 516 pixels dans la zone de texte gauche (x=200–800, y=120–580 de l’image source) donne un contraste blanc minimal de 4,79:1 ; ce n’est pas une mesure exhaustive du rendu à toutes les tailles. Le logo intégré `estm-logo.png` est 1080×1080 JPEG malgré son extension `.png` ; il reste intact et hors périmètre, aucune conversion n’est autorisée.
- Aucun POST backend, courriel, création de compte ou donnée réelle n’est exercé ici. L’idempotence/reprise d’une réponse réseau perdue n’est pas garantie par la documentation.
- Retour arrière : retirer uniquement les nouveaux fichiers et changements ciblés de cette spec ; ne pas annuler les modifications préexistantes du dépôt ni toucher à la spec LOT1.

## 6. Validation et vérification indépendante

Périmètre accepté explicitement par le dernier message utilisateur le 2026-12-23. Haby implémente ; Bineta vérifiera indépendamment après restitution. Cette spec n’affirme aucun résultat de test ou de recette backend.
