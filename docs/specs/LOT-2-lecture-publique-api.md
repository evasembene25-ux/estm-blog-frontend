# Spec technique — Lot 2 : lecture publique via l’API

**Statut : validée explicitement par l’utilisateur le 23 décembre 2026.**
Périmètre autorisé : lectures publiques, pagination, états visibles et séparation des
données de démonstration. Aucune mutation n’est autorisée par cette spec.

## 1. Exigences produit

Références : PRD **R01–R03**, **R05** et **R10**.

Un visiteur consulte les catégories, parcourt les sujets publics page par page, ouvre un
sujet avec son identifiant numérique canonique et lit ses commentaires. Les états de
chargement, vide, introuvable et erreur restent distincts. Aucune réponse vide ou erreur
de l’API ne doit être remplacée par une donnée fictive.

Contrat public consulté : OpenAPI **0.5.1**, révision
`41b2ce9bd631444ccc8a9cc19fe1d1113265e9ad`, à
`https://api-blog-estm.artist-dev.com/openapi.json`.

## 2. Périmètre

### Inclus

- `GET /api/v1/categories`.
- `GET /api/v1/topics?offset=…&limit=…`.
- `GET /api/v1/topics/{topic_id}`, où `topic_id` est un entier.
- `GET /api/v1/topics/{topic_id}/comments`.
- Chargement côté serveur, états de chargement, erreur, vide et introuvable.
- Pagination de la liste des sujets, sans total inventé.
- Espace de démonstration distinct pour les fixtures locales, avec mention visible de
  leur caractère fictif.

### Exclus

- Connexion, session, déconnexion et routes protégées.
- Création de sujets ou commentaires, et toute autre mutation.
- Recherche et filtrage : aucune opération publique documentée ne les supporte.
- Modération, médias, envoi d’images, déploiement et recette avec contenu privé.

Surfaces candidates : pages d’accueil et de détail sous `src/app`, repository et types
sous `src/features/topics`, `src/domain` et `src/data`, composants d’index/détail, états
de chargement App Router et tests Vitest/Playwright concernés.

## 3. Décisions techniques

- Les pages réelles appellent l’API depuis le serveur Next.js uniquement, via
  `ESTM_BLOG_API_URL`, avec les réponses non mises en cache. Aucun jeton ni secret n’est
  requis ou ajouté pour les GET publics.
- Si la configuration API est absente, la page publique présente un état d’indisponibilité
  et un lien distinct vers la démo. Si l’API répond vide ou en erreur, aucun contenu de
  démonstration n’est utilisé en remplacement.
- Les sujets réels utilisent `/topics/{id numérique}` comme URL canonique. Le DTO ne
  fournit ni slug, ni extrait, ni nombre de commentaires : ne pas inventer ces champs ni
  dériver un mapping durable d’un titre.
- Les anciens slugs de démonstration sont déplacés vers `/demo/topics/{slug}` ; les anciens
  liens connus peuvent y rediriger. La démo porte une mention persistante
  « Démonstration — données fictives » et n’est jamais une solution de repli d’une route API.
- La liste API accepte une taille d’affichage de 20. Un élément supplémentaire peut être
  demandé pour déterminer l’existence d’une page suivante ; ne jamais afficher un total
  absent du contrat. `limit` ne dépasse jamais 100. Les commentaires n’ont pas de
  pagination documentée.
- Les DTO sont adaptés aux types de rendu à la frontière du repository. Les données
  auteur affichées restent limitées aux champs publics du contrat.
- La liste des catégories et celle des sujets gardent des états distincts : l’échec d’une
  ressource ne transforme pas l’autre en données fictives ni en succès.

## 4. Critères d’acceptation

1. **Liste API** — l’index affiche les catégories et sujets reçus des GET publics ; les
   paramètres de liste correspondent à l’offset et à la taille de page. Les tests vérifient
   les requêtes et le rendu avec des réponses de test contrôlées.
2. **Pagination** — précédent et suivant utilisent l’offset attendu ; la taille transmise
   reste au plus à 100 ; aucun total non fourni n’est annoncé. Une page vide reste un état
   vide et non une démo.
3. **Détail canonique** — une route numérique charge le sujet par ID et ses commentaires.
   Un ID inconnu retourne l’état introuvable ; une panne demeure un état d’erreur.
4. **Commentaires** — la réponse publique est affichée ; `[]` est distingué d’un échec de
   chargement. Les champs privés ne sont pas ajoutés à l’affichage.
5. **États** — liste, détail et commentaires distinguent attente, vide, introuvable et
   erreur pertinente. Une indisponibilité n’affiche jamais les fixtures de démo comme
   réponse réelle.
6. **Démo séparée** — `/demo` et `/demo/topics/{slug}` sont explicitement accessibles et
   identifiés comme données fictives. Les liens historiques connus mènent uniquement à la
   démo ; aucun ID réel ne bascule vers une fixture.
7. **Contrat et sécurité** — seules les réponses OpenAPI documentées sont utilisées ; les
   requêtes API restent côté serveur, sans clé technique, donnée privée, fallback silencieux
   ni mutation.
8. **Navigation et responsive** — les liens de pagination, de liste et de détail sont
   utilisables au clavier ; les états et pages restent lisibles sur mobile sans
   débordement horizontal à 375 px.

## 5. Tests et preuves

- Vitest : validation des paramètres, adaptation des DTO, erreurs HTTP/réseau, réponses
  vides, pagination et absence de fallback.
- Playwright : navigation liste → détail numérique → retour, pagination, état de démo
  clairement identifié, erreurs/vides observables et largeur mobile.
- Contrôles de lot : configuration agents, architecture, lint, typecheck, suite Vitest,
  build et E2E concernés.
- Les fixtures de tests ne prouvent pas la disponibilité de l’API. Une vérification
  éventuelle en recette se limite aux GET publics et ne consigne pas de contenu personnel.
  Aucun GET ni POST de compte ou de contenu privé n’est nécessaire à cette étape.

## 6. Limites

- L’API ne fournit pas de slug, d’extrait, de compteur public de commentaires ou de total
  pour la liste de sujets.
- Les commentaires n’ont pas de paramètres de pagination documentés.
- L’API média annonce `not_implemented`; aucun transfert n’appartient à ce lot.
- Cette spec n’autorise ni authentification, ni contribution, ni modération.

## 7. Validation

L’utilisateur a approuvé le périmètre et les décisions principales le 23 décembre 2026,
notamment l’ID numérique canonique, les routes de démonstration séparées et la page de
20 éléments. Toute extension à la recherche, aux mutations ou aux permissions nécessite
une spec de lot distincte et validée.

## 8. Vérification indépendante

À compléter après implémentation par Bineta, critère par critère, avec preuves observées
et limites. La suite de l’implémentation ne vaut pas vérification indépendante.
