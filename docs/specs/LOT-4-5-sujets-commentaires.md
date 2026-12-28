# Spec — LOT 4 et 5 : sujets, commentaires et réponses (R07)

**Statut : demandée par l’étudiant le 28 décembre 2026 (« faisons tout ») ; à relire.**
La vérification indépendante reste à faire.

## Périmètre
Un membre connecté crée un sujet dans une catégorie existante, commente et répond.
Un visiteur est invité à se connecter. Exclus : médias, modération, modification, suppression.

## Contrat (OpenAPI 0.5.1)
- `POST /api/v1/topics` : `title` (4–180), `body` (10–20000), `category_id` (> 0).
- `POST /api/v1/topics/{topic_id}/comments` : `body` (1–5000), `parent_id` facultatif.
- Jeton `Bearer` du membre uniquement, ajouté côté serveur.

## Critères
1. Succès annoncé seulement après `201`.
2. Texte conservé en cas d’erreur ; double envoi bloqué.
3. Résultat incertain : renvoi bloqué jusqu’à vérification.
4. Origine vérifiée ; `401` ferme la session du site.

## Limites
Sessions gardées en mémoire du serveur : un redémarrage déconnecte les membres et
l’hébergement doit utiliser une seule instance. Aucun essai sur la vraie API.
