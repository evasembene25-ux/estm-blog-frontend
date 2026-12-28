# Intégration et identité

## Responsabilités et source de vérité

- **Site web** — affiche l’inscription, la connexion, le compte courant et la déconnexion
  sur son propre domaine. Les opérations privées passent par le serveur Next.js.
- **Service central ESTM** — conserve les comptes, les publications et les droits. Le
  site ne possède pas de base de données applicative et ne crée pas de copie locale des
  données comme mécanisme de repli.
- **Configuration du déploiement** — une clé technique, si une opération explicitement
  prévue en a besoin, identifie l’application qui l’utilise. Elle ne représente jamais
  le membre connecté et n’est pas remise au navigateur.

Le contrat public consulté est **OpenAPI 0.5.1** à
`https://api-blog-estm.artist-dev.com/openapi.json`. La documentation locale précédente
indiquait 0.4.0 et décrivait l’inscription comme une fonction « prochaine version » :
ces indications sont remplacées par le contrat publié 0.5.1. La présence d’une opération
dans OpenAPI décrit le contrat, pas une mutation ou un envoi réellement testé par le site.

## Opérations documentées

| Fonction | Requête | Identité / observation |
| --- | --- | --- |
| Inscription — demande de code | `POST /api/v1/auth/signup` | JSON avec l’adresse ; `202` signifie demande acceptée, pas compte créé. |
| Confirmation d’inscription | `POST /api/v1/auth/signup/confirm` | JSON avec adresse, code, nom affiché et mot de passe ; le statut HTTP `201` confirme la création selon le contrat. Le champ `role` du corps, s’il est présent, vaut `member`, mais n’est pas obligatoire. |
| Connexion | `POST /api/v1/auth/login` | Identifiants du membre ; réponse documentée avec jeton d’accès et durée d’expiration. |
| Membre courant | `GET /api/v1/auth/me` | Session `Bearer` du membre ; `401` si absente ou invalide. |
| Déconnexion | `POST /api/v1/auth/logout` | Session `Bearer` du membre ; réponse `204` documentée. |
| Catégories | `GET /api/v1/categories` | Lecture publique ; le contrat public a renvoyé huit catégories lors de la vérification rapportée. |
| Liste de sujets | `GET /api/v1/topics?offset=…&limit=…` | Lecture publique paginée ; réponse `items`, `offset`, `limit`. |
| Détail d’un sujet | `GET /api/v1/topics/{topic_id}` | Lecture publique ; `topic_id` est un entier. |
| Commentaires | `GET /api/v1/topics/{topic_id}/comments` | Lecture publique ; la route documentée ne déclare pas de paramètres de pagination. |
| Créer un sujet | `POST /api/v1/topics` | `title`, `body`, `category_id` requis. Le site doit utiliser le `Bearer` du membre. |
| Créer un commentaire | `POST /api/v1/topics/{topic_id}/comments` | `body` requis, `parent_id` facultatif. Le site doit utiliser le `Bearer` du membre. |
| Masquer / republier un commentaire | `POST /api/v1/admin/comments/{comment_id}/hide` et `/publish` | `Bearer` requis ; le contrat exige le rôle `super_admin`. Ce sont des opérations d’administration, pas des actions du parcours public. |
| Politique média | `GET /api/v1/media/policy` | Lecture publique de la politique ; la réponse observée porte `status=not_implemented`. Ce n’est pas un endpoint d’envoi. |

Les catégories exposent notamment `id`, `code`, `name`, `color_hex` et `sort_order`.
Le DTO public d’un sujet expose `id`, `title`, `body`, `category`, `author` et les dates,
mais pas `slug`, `excerpt` ni `commentCount`. L’auteur public expose `id`, `username` et
`display_name`. Ne pas déduire qu’un champ absent peut être inventé, ni exposer des
coordonnées privées. La forme exacte des réponses est celle des schémas OpenAPI 0.5.1.

Les opérations de création déclarent dans OpenAPI `BearerAuth` et `EstmApiKey` comme
mécanismes d’authentification alternatifs. Pour les actions d’un membre sur le site,
utiliser exclusivement sa session `Bearer` ; ne pas envoyer une clé technique à sa place
ni envoyer les deux mécanismes ensemble. La clé technique n’est jamais une identité
d’utilisateur.

## Inscription, connexion et session

Les formulaires restent sur le site. Ils n’exposent ni clé technique ni portail
d’administration.

1. `POST /api/v1/auth/signup` reçoit l’adresse électronique. `202` signifie que la demande
   est acceptée et ne garantit ni l’envoi effectif d’un courriel ni la création d’un
   compte. Présenter un message neutre qui ne révèle pas si l’adresse est déjà enregistrée.
2. Recueillir le code reçu, le nom affiché et le mot de passe, puis envoyer
   `email`, `code`, `display_name` et `password` à
   `POST /api/v1/auth/signup/confirm`. Ne pas envoyer de rôle. Seul `201` confirme la
   création selon le contrat ; le schéma indique que `role` vaut `member` s’il est
   présent, sans rendre ce champ obligatoire dans la réponse. Ne pas exiger sa présence
   comme preuve de succès. Une adresse déjà utilisée ou un code invalide ne doit pas
   être présenté comme une création réussie.
3. La connexion utilise `POST /api/v1/auth/login`. Le jeton d’accès retourné sert aux
   requêtes authentifiées du membre ; il ne doit pas être exposé au JavaScript client.
4. `GET /api/v1/auth/me` fournit l’identité courante. `POST /api/v1/auth/logout` termine
   la session auprès de l’API ; invalider aussi la session locale du site.

Le schéma OpenAPI 0.5.1 n’impose qu’une longueur minimale de 1 au mot de passe de
confirmation ; il ne déclare pas la règle de 12 caractères décrite par l’ancienne
documentation locale. Ne pas traiter cette ancienne règle comme un contrat API. Toute
politique produit supplémentaire doit être décidée et alignée avec le service avant
d’être validée côté interface.

Conserver le jeton du membre côté serveur et utiliser un cookie de session `HttpOnly`,
`Secure` en HTTPS, avec un réglage `SameSite` adapté. Protéger les mutations contre les
requêtes intersites, invalider la session à la déconnexion et exclure les réponses privées
du cache partagé. Les cookies et la session du site ne changent pas les permissions
attribuées par le service central.

## Erreurs et reprises

Les codes ci-dessous sont ceux déclarés par OpenAPI pour les opérations concernées ; ils
ne signifient pas que chaque cas a été exercé.

| Code | Signification documentée / traitement côté site |
| --- | --- |
| `400` | Code de confirmation invalide pour l’inscription ; permettre de corriger ou redemander un code selon le contrat du service. |
| `401` | Identifiants invalides ou session absente/invalide ; ne pas continuer l’action privée et proposer une reconnexion lorsque pertinent. |
| `403` | Permission ou rôle insuffisant ; afficher une explication sans contourner le contrôle serveur. Pour la modération, l’API indique qu’un rôle `super_admin` est requis. |
| `404` | Sujet, commentaire ou autre ressource introuvable ; conserver un état introuvable utile et un retour vers le contenu public. |
| `409` | Conflit ou action interdite pour les opérations de modération. |
| `422` | Données ou paramètres invalides ; rattacher le message aux champs concernés et conserver la saisie corrigible. |
| `429` | Trop de demandes ; expliquer l’attente et éviter les répétitions automatiques. |
| `502` / `503` | Échec d’envoi du courriel ou service/inscription indisponible selon l’opération ; ne jamais afficher un succès fictif. |

Ne pas afficher les détails internes, traces, secrets ou jetons. Préserver les données de
formulaire lorsque la correction ou une nouvelle tentative est possible, et éviter les
soumissions en double. Une réponse réseau perdue après une mutation ne prouve pas que le
service n’a rien enregistré ; le comportement de reprise/idempotence doit être clarifié
avant de déclarer ce cas résolu.

## Pagination, URL et catégories

La liste de sujets accepte `offset` et `limit` et retourne ces valeurs avec `items`.
Respecter la pagination déclarée, borner la taille côté interface selon le contrat et ne
pas annoncer un total qui n’est pas fourni. Les commentaires n’exposent pas de paramètres
de pagination dans OpenAPI 0.5.1.

Les routes API de détail utilisent un identifiant numérique. Le frontend actuel possède
des chemins historiques en slug ; le choix de l’URL canonique du site et la compatibilité
des anciens liens restent à décider. Le DTO API ne fournissant pas de slug, ne pas
fabriquer un mapping durable à partir du titre. Voir aussi la [feuille de route](specs/ROADMAP-LOTS-1-8.md).

Les catégories sont des données métier fournies par le service. Conserver leur identité,
leur ordre et leur couleur renvoyés par l’API ; ne pas remplacer une réponse distante
indisponible par une liste fictive sans choix explicite de mode démo.

## Médias

`GET /api/v1/media/policy` documente les formats et limites envisagés, mais le statut
public observé est `not_implemented`. Aucune route d’envoi/traitement ne peut donc être
considérée disponible. Ne pas activer de sélection avec envoi, ne pas simuler de
téléversement et ne pas traiter la politique comme une preuve de capacité d’ingestion.
Les limites vidéo du PRD (source jusqu’à 60 secondes, extrait publié jusqu’à 30 secondes)
ne seront applicables à une interface d’envoi qu’après disponibilité d’un vrai endpoint
et confirmation du contrat. L’emplacement des images (publication, commentaire ou
profil) reste ouvert.

## Configuration et limites de vérification

Si une intégration serveur est autorisée par un futur lot, configurer uniquement les
variables nécessaires côté serveur, notamment l’URL de l’API. Toute clé technique reste
dans le gestionnaire de secrets, hors Git, journaux, JavaScript client et variables
`NEXT_PUBLIC_*`. Les créations de compte et de contenu du site s’appuient sur la session
du membre, pas sur une clé technique.

Vérifications de contrat rapportées : OpenAPI **0.5.1**, `/health/ready` prêt,
`GET /api/v1/categories` renvoyant huit catégories et
`GET /api/v1/media/policy` renvoyant `status=not_implemented`. La lecture d’OpenAPI
confirme la présence des opérations et schémas décrits ici. **Aucun courriel, POST,
création réelle, session de membre ni téléversement n’a été testé dans ce travail.**
Une recette future des mutations doit utiliser un environnement de staging et des
données synthétiques.
