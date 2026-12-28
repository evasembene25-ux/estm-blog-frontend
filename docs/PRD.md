# Blog ESTM — Expérience web

## Finalité

Une personne qui découvre le blog peut consulter les publications du campus, ouvrir une discussion et y participer sous sa propre identité. Elle accomplit tout le parcours sur le même site, de la première visite à la déconnexion.

## Parcours et critères de réussite

- **R01 — Lire.** Sans compte, le visiteur parcourt les sujets publiés, ouvre un sujet et lit les commentaires associés. Un lien introuvable propose un retour à la liste. Les sujets et commentaires publics proviennent du service central ; leur disponibilité ne doit pas être remplacée silencieusement par des exemples fictifs. Le contrat API actuel adresse un sujet par identifiant numérique, tandis que le site possède des URLs en slug : le choix de l’URL canonique et la compatibilité des anciens slugs restent à arbitrer.
- **R02 — Explorer.** Chaque sujet indique sa catégorie par son nom et sa couleur. Les huit catégories sont Actualités ESTM, Vie étudiante, Technologie, Management & entrepreneuriat, Projets étudiants, Carrières & stages, Événements et Ressources & conseils.
- **R03 — Protéger les personnes.** Les visiteurs voient les informations publiques des auteurs. Les coordonnées privées, identifiants de connexion et secrets restent confidentiels.
- **R04 — Se connecter.** Depuis le site, un membre saisit son adresse et son mot de passe puis retrouve la page demandée. Son compte et la déconnexion sont accessibles depuis la navigation. Après déconnexion ou expiration, une nouvelle connexion est nécessaire pour écrire. Le jeton de session représente le membre et reste côté serveur ; une clé technique n’est jamais son substitut.
- **R05 — Naviguer.** La liste, le détail et les formulaires sont utilisables au clavier et sur téléphone. Le focus est visible. Un chargement, un résultat vide et une erreur ont chacun un affichage distinct.
- **R06 — Se repérer.** La direction graphique est libre, mais le style retenu doit être choisi et consigné par une personne avant son application. Les pages partagent une identité cohérente, des textes lisibles et des actions reconnaissables sans dépendre de la couleur.
- **R07 — Participer.** Un membre peut créer un sujet dans une catégorie existante et commenter une discussion. Son nom apparaît sur sa contribution. En cas de refus, le texte reste disponible pour correction et une nouvelle tentative ne doit pas créer de doublon. Le service central demeure la source de vérité ; un succès ne s’affiche qu’après confirmation de l’API.
- **R08 — S’inscrire.** Le visiteur crée son compte depuis le site, sans passer par un portail technique ni fournir de clé. Chaque inscription confirmée fait apparaître exactement un compte dans la liste centrale de l’administration ESTM. Une adresse déjà utilisée ne crée pas de second compte. En cas d’indisponibilité, le site ne confirme pas une création fictive.
- **R09 — Médias.** Pour une publication avec vidéo, le membre choisit un extrait de 30 secondes maximum dans une source de 60 secondes maximum. Les médias indisponibles ou en traitement laissent le texte lisible. Le contrat public de politique média indique actuellement `not_implemented` ; aucun envoi ne doit être simulé. Les emplacements possibles des images (publication, commentaire ou profil) restent à décider.
- **R10 — Retrouver les données.** Un sujet publié reste accessible après rechargement et depuis une autre visite. Un contenu masqué disparaît des vues publiques. Une panne est signalée sans remplacer les publications par des exemples.

## Limites du site

La gestion des comptes d’autrui, l’import en masse, la modération administrative et la gestion de clés techniques appartiennent à l’espace central. Le blog présente uniquement les fonctions du visiteur et du membre.

## Alignement des demandes de parcours

Les demandes de lecture publique, d’inscription/connexion, de création de sujets et de
commentaires, de direction visuelle, de médias/images et de modération de commentaires
sont suivies sous les exigences existantes **R01–R10** ci-dessus ; elles ne créent pas de
nouveaux identifiants produit.

- Les lectures incluent les sujets publiés et leurs commentaires (R01–R03). L’API publique
  0.5.1 expose des détails par identifiant numérique, mais ne fournit pas de slug,
  d’extrait ni de nombre de commentaires dans le DTO sujet. L’URL canonique et le
  traitement des slugs historiques doivent être décidés avant le raccordement.
- L’inscription et la connexion restent des parcours du site (R04, R08). Une réponse
  `202` à la demande d’inscription n’est pas une création de compte ; seule la confirmation
  `201` autorise à annoncer la création. Ni compte ni contribution fictifs ne doivent
  être présentés comme persistés.
- Les sujets et commentaires sont créés par un membre authentifié, dans une catégorie
  existante pour le sujet (R02, R07). Les droits sont contrôlés par le service central ;
  les exemples locaux ne remplacent pas les données à l’exécution.
- Le choix de style reste humain (R06) : aucune option visuelle n’est appliquée
  automatiquement. Voir les [options de styles](design-style-options.md).
- La politique média publique répond actuellement `not_implemented` (R09). Le choix de
  l’emplacement des images reste ouvert et aucun envoi ne peut être considéré disponible
  avant la livraison d’un endpoint réel.
- La modération des commentaires demeure **administrative uniquement**, conformément à
  la limite produit ci-dessus ; elle n’est pas ajoutée au parcours public du blog. Le
  contrat API exige `super_admin` pour masquer ou republier un commentaire. La
  correspondance entre le rôle métier « administrateur » et `super_admin` doit être
  confirmée par le propriétaire de l’API. Si elle reste incertaine, seule la fonction de
  modération est bloquée ; aucun droit n’est attribué par cette formulation. Le résultat
  attendu par R10 — un contenu masqué absent des vues publiques — reste distinct de
  l’autorisation d’effectuer cette action.

Les décisions et critères d’implémentation sont à préciser dans une spec de lot validée.
La [feuille de route documentaire](specs/ROADMAP-LOTS-1-8.md) est un brouillon et
n’autorise aucun développement.
