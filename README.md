# Blog ESTM

Application web Next.js, React et TypeScript pour découvrir les publications du campus et participer aux discussions.

## Démarrage

Avec Node.js et npm, lancer dans le dossier du projet :

```bash
npm ci
npm run dev
```

Ouvrir http://localhost:3000. Les pages publiques utilisent les lectures API côté serveur
lorsque `ESTM_BLOG_API_URL` est configurée. Une erreur ou une réponse vide n’est jamais
remplacée par des données fictives. Les sujets de démonstration sont séparés sous `/demo`
et `/demo/topics/{slug}` avec une mention visible. Le parcours de demande et de confirmation
d’inscription, la connexion, les sujets et les commentaires sont raccordés à l’API.
L’envoi de médias reste à intégrer.

## Repères

- [Produit et parcours](docs/PRD.md) · [état du socle](docs/specs/SOCLE.md) · [intégration et comptes](docs/api-integration.md)
- Routes dans `src/app`, contrats dans `src/domain`, accès aux sujets dans `src/features/topics` et exemples dans `src/data`.
- [Atomic Design](docs/atomic-design.md) dans `src/components` et styles partagés dans `src/styles/tokens.css`.
- [Nafy, Haby et Bineta](AGENTS.md) accompagnent le cadrage, le développement et les tests. Les stratégies sont dans `.artist/test-strategies` et les scénarios dans `test-playbooks`.

## Vérifications

Avec Chrome installé, arrêter toute instance utilisant le port 3100 puis exécuter :

```bash
npm run check:agent-config
npm run check:architecture
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run build
```

## Mise en ligne

Choisir un hébergeur compatible avec le serveur Next.js. Configurer le dépôt, la branche, le domaine HTTPS et les variables propres à cette application. Utiliser `npm ci`, puis `npm run build` et `npm start` ou le préréglage Next.js de la plateforme. Conserver la version précédente pour un retour arrière.

La démo `/demo` fonctionne sans configuration. Pour activer les lectures distantes et
l’inscription, configurer `ESTM_BLOG_API_URL` côté serveur : copier uniquement le nom de
variable nécessaire de `.env.example` vers `.env.local` en développement et utiliser le
gestionnaire de secrets de l’hébergeur en production. Une absence de configuration ou une
erreur API affiche un état distinct, jamais les sujets de démonstration comme repli. Voir
le [contrat disponible](docs/api-integration.md) et la [spec de lecture publique](docs/specs/LOT-2-lecture-publique-api.md).

Sur l’URL publiée, vérifier la liste API, un détail numérique, la page introuvable, les
commentaires, les états d’erreur et le rendu mobile. La recette réelle de l’inscription
la connexion et les publications reste à faire. En production, définir `SESSION_SECRET` (32 caractères aléatoires au
minimum) : il chiffre le cookie de session.
