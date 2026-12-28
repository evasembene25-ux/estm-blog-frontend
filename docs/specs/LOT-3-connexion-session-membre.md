# Spec technique — LOT 3 : connexion, membre courant et déconnexion (R04)

**Statut : validée explicitement par l’utilisateur le 28 décembre 2026.** Périmètre autorisé : étape A LOT 3 — connexion, membre courant et déconnexion.

## 1. Exigences produit

- **R04** — Le visiteur se connecte sur le site, retrouve la page interne demandée, accède à son compte depuis la navigation et peut se déconnecter. Le jeton représente le membre et reste côté serveur.
- **R03** — Ne pas exposer les identifiants, le jeton ou des données privées.
- **R05** — Formulaire et navigation utilisables au clavier et sur mobile, avec focus visible et états distincts.

## 2. Périmètre

**Inclus :** connexion, résolution du membre courant, session du site, affichage de `display_name` et déconnexion; retour après connexion vers un chemin interne; états d’erreur et de disponibilité.

**Exclus :** inscription (déjà existante), participation/contributions, médias, modération et gestion administrative de comptes. Aucune API réelle, aucun compte réel, aucune modification du PRD, dépendance, configuration ou script. Cette spec seule n’autorise pas le développement ni les appels à l’API réelle.

**Surfaces candidates, à confirmer au lot validé :** pages, routes et formulaires `src/app/`; domaine `src/domain/auth/`; API/repository côté serveur; handlers/actions Next.js si appropriés; composants limités aux interactions; tests `tests/` et `tests/e2e/`. Ce sont des pistes, pas des fichiers à créer d’avance.

## 3. Décisions techniques

### Contrat relu dans `openapi.json` (OpenAPI 0.5.1)

- `POST /api/v1/auth/login` : corps JSON requis `LoginRequest` — `email` (string, format email) et `password` (string, longueur 1 à 1024), tous deux requis. `200` retourne `TokenRead` : `access_token` (string) et `expires_in` (integer) requis; `token_type` (string, défaut `Bearer`) n’est pas requis. `401` retourne `ErrorResponse`; `422` retourne `HTTPValidationError`.
- `GET /api/v1/auth/me` : sécurité `BearerAuth`; `200` retourne `UserProfileRead` avec les champs requis `id` (integer), `email` (string, format email), `display_name` (string), `role` (`member`, `student` ou `super_admin`). `401` retourne `ErrorResponse`.
- `POST /api/v1/auth/logout` : sécurité `BearerAuth`; `204` sans corps; `401` retourne `ErrorResponse`.
- `ErrorResponse` contient `error` requis; `error` contient `code` et `message` requis, et `details` facultatif. `HTTPValidationError` décrit `detail` comme une liste de `ValidationError` (la propriété n’est pas déclarée requise); `loc`, `msg` et `type` sont requis dans chaque erreur. Ne pas exposer les détails internes ou les valeurs sensibles.

### Parcours et protections

- Le serveur du site appelle ces opérations. Après connexion, il conserve et utilise le `access_token` uniquement côté serveur pour appeler `/me` et les opérations protégées; le navigateur ne reçoit jamais le jeton dans le HTML, le JavaScript, les erreurs, les logs ou les réponses client.
- Le navigateur reçoit un cookie de session `HttpOnly`, `Secure` en HTTPS, avec `SameSite` adapté. Vérifier l’`Origin` sur chaque mutation du site, dont login et logout; ne pas considérer `SameSite` comme l’unique protection.
- Réponses et rendus privés : `private, no-store`; aucune mise en cache partagée de session ou de profil.
- N’accepter comme retour qu’un chemin interne au site; rejeter les URL absolues, protocol-relative et tout retour externe. Ne jamais rediriger vers un domaine externe.
- Navigation déconnectée : action de connexion. Navigation connectée : nom affiché (`display_name`) et action de déconnexion.
- Déconnexion : appeler `/logout` avec le Bearer côté serveur, puis invalider la session locale. Ne pas annoncer une révocation distante confirmée sans réponse contractuelle `204`; traiter `401` comme session distante absente/invalide et vider également la session locale.
- Les réponses `401` et `422` suivent les schémas ci-dessus aux seules opérations qui les déclarent. Présenter aussi un état explicite si une réponse `403`, `429` ou une indisponibilité réseau/service est observée, sans prétendre que ces statuts sont déclarés par ces trois opérations OpenAPI.
- Utiliser exclusivement des fixtures fictives pour les tests; aucun repli silencieux vers des données fictives en usage réel.

## 4. Critères d’acceptation

1. **Connexion** — Le formulaire envoie uniquement les champs du contrat. Sur `200`, le serveur utilise le jeton pour obtenir le profil et ouvre la session du site; ni jeton ni mot de passe n’apparaît côté navigateur ou dans les logs.
2. **Retour interne** — Après connexion, un retour interne demandé est conservé; un retour externe ou invalide ne provoque aucune redirection externe.
3. **Membre courant et navigation** — Une session valide affiche `display_name` et la déconnexion; sans session valide, la navigation propose la connexion. Le profil n’est pas exposé à un cache partagé.
4. **Déconnexion** — Le site invalide sa session locale; la confirmation de déconnexion distante n’est affichée que si elle est établie par la réponse de l’API. Une session expirée/refusée ne permet pas de continuer une action membre.
5. **Erreurs et indisponibilité** — `401`, `422`, `403`, `429` lorsqu’ils sont reçus, et indisponibilité réseau/service ont chacun un état compréhensible; aucun ne produit un succès fictif. Les champs non sensibles restent corrigibles; le mot de passe, le jeton et les détails sensibles ne sont jamais réaffichés.
6. **Protection et ergonomie** — Les mutations vérifient l’`Origin`; cookies et réponses privées respectent les protections décrites. Les contrôles sont utilisables au clavier et sur mobile, avec focus visible.
7. **Preuves locales** — Vitest couvre routes/services, mapping des réponses et erreurs, session/cookies et composants. Playwright couvre les parcours avec fixtures fictives sur mobile et desktop, y compris connexion, retour interne, navigation et déconnexion. Aucun test ne contacte l’API réelle.

## 5. Limites et inconnues

- OpenAPI ne déclare pas `403` ni `429` pour ces trois opérations; la disponibilité peut également échouer sans réponse HTTP. Leur présence dans l’interface de gestion d’erreur ne prouve pas qu’ils sont émis par l’API.
- L’unité de `expires_in`, le renouvellement, les délais de session du site, les règles de rotation et la stratégie exacte de stockage serveur ne sont pas définis par ce contrat; ne pas les deviner.
- La révocation distante en cas d’indisponibilité ou de refus n’est pas garantie par le contrat. La session locale doit néanmoins être invalidée et l’état présenté ne doit pas surpromettre.
- La forme du retour interne et sa destination par défaut si elle est absente/invalide restent à fixer lors de l’implémentation, sans autoriser de destination externe.
- La lecture du contrat confirme les schémas documentés, pas le comportement d’un serveur réel ni le succès d’une connexion ou déconnexion.

## 6. Validation

**Responsable :** l’utilisateur. **Date :** 28 décembre 2026. **Périmètre validé :** étape A uniquement — connexion, membre courant, déconnexion et retour interne. L’inscription, les contributions, les médias et la modération restent hors périmètre.

**Sources de cadrage :** [PRD](../PRD.md) (R03–R05), [contrat d’intégration](../api-integration.md), [modèle](MODELE.md), [feuille de route](ROADMAP-LOTS-1-8.md) et contrat local `C:\Users\DELL\Documents\dev_frontend\openapi.json` (0.5.1). **Preuve produite :** lecture des trois opérations et schémas référencés; aucune requête API ni vérification d’exécution.

## 7. Vérification indépendante

Après implémentation autorisée, Bineta vérifie indépendamment chaque critère avec les preuves Vitest et Playwright indiquées. Pour chaque critère, consigner le résultat observable ou « non vérifié » et distinguer un défaut d’une limite de preuve. À ce stade documentaire, aucun critère d’implémentation n’est vérifié.
