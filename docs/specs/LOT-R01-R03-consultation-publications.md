# Lot R01–R03 — Consultation des publications

Statut : **validé par l’utilisateur** — 23 décembre 2026.

## 1. Exigences produit

Références : PRD, parcours **R01 Lire**, **R02 Explorer**, **R03 Protéger les personnes**,
avec les exigences de navigation **R05** et de cohérence visuelle **R06**.

Finaliser le parcours public de consultation : la personne visite la liste des publications,
ouvre un détail, lit les commentaires ou leur état vide, puis revient à la liste. La
navigation, les catégories et les informations d’auteur doivent rester compréhensibles,
accessibles au clavier et utilisables sur téléphone.

## 2. Périmètre

### Inclus

- Conserver les quatre sujets de démonstration et permettre la navigation liste → détail.
- Afficher le retour vers `/` depuis le détail, y compris après un accès direct à son URL.
- Préserver les états liste vide, commentaires vides et sujet inconnu via `notFound()`.
- Présenter les huit catégories fictives avec leur nom et leur couleur, comme information
  seulement : aucune navigation ni aucun filtrage.
- Conserver uniquement les propriétés publiques de l’auteur dans les vues ; ne pas ajouter
  de données personnelles.
- Utiliser le repository comme frontière d’accès aux sujets, y compris pour
  `generateStaticParams`.
- Compléter les tests Vitest et Playwright pour les comportements acceptés.
- N’ajuster les styles existants que si un défaut mesuré par les critères le nécessite.

### Exclus

- Toute intégration distante, donnée réelle, inscription, contribution ou autre parcours
  hors consultation.
- Toute dépendance nouvelle, changement libre de design, nouveau chargement ou état d’erreur
  artificiel pour les données locales.
- Toute mise en ligne.

Surfaces concernées : spec de lot, page App Router du détail, composant de catégories et
compositions/imports associés si le changement sémantique le justifie, tests Vitest et
`tests/e2e/topics.spec.ts`; styles uniquement en cas de défaut observé.

## 3. Décisions techniques

- **Détail serveur et données** : garder la page détail en Server Component. Résoudre le slug
  par `demoTopicRepository`, appeler `notFound()` sans sujet, et obtenir les paramètres
  statiques par le repository plutôt que lire `demoTopics` directement dans la page.
- **Retour** : lien direct `href="/"`, jamais `history.back()`, afin que le retour fonctionne
  aussi après ouverture directe de l’URL.
- **Catégories** : leur rôle est informatif et non navigable. Remplacer le landmark `nav`
  sans liens par une section/liste sémantique. Renommer `CategoryNavigation` en
  `CategoryList` uniquement si cela clarifie la responsabilité, sans ajouter de wrapper
  inutile. Le nom reste lisible indépendamment de la couleur.
- **Auteur** : exposer seulement le nom public déjà défini par le contrat des données ; ne
  pas introduire de coordonnées ou autres propriétés.
- **Architecture** : conserver les frontières existantes page/repository/composants et les
  composants serveur par défaut. Ne pas introduire de patron logiciel : la composition
  directe et le repository existant répondent au besoin. Un changement de nom de composant,
  s’il est utile, reflète le changement de sémantique, pas une nouvelle couche.
- **Style** : les tokens et styles existants restent la référence. Aucun changement visuel
  libre ni token nouveau.

## 4. Critères d’acceptation

1. **Liste** — la page publique montre les quatre sujets de démonstration et des liens de
   détail accessibles au clavier.
2. **Retour** — depuis la liste puis depuis une URL de détail ouverte directement, activer
   le lien de retour navigue vers `/` et affiche la liste.
3. **Sujet inconnu** — un slug inconnu conserve la page `notFound()` et y propose un lien
   de retour vers `/`.
4. **Catégories** — les huit catégories ont chacune un nom et une couleur; le texte reste
   identifiable sans perception de la couleur seule. Elles forment une section/list
   informative, pas un landmark de navigation vide, sans liens ni filtrage.
5. **Auteur** — le détail affiche uniquement le nom public de l’auteur.
6. **Accessibilité et mobile** — navigation clavier et focus visible; liste et détail sans
   débordement horizontal à 375 px.
7. **États existants** — la liste vide et l’état sans commentaires restent représentés;
   aucun état asynchrone artificiel n’est ajouté aux données locales.

Preuves attendues : Vitest ciblé pour la sémantique et les libellés de catégories si utile;
Playwright pour retour, accès direct, sujet inconnu, catégories, clavier/focus et largeur
mobile. Réutiliser les tests repository, données et `TopicList` existants; ne compléter que
si une preuve comportementale utile manque.

## 5. Limites et inconnues

- Le contenu demeure fictif et local; aucune intégration distante n’est couverte.
- Aucun état de chargement ou d’erreur réseau n’est attendu pour ce lot.
- Pas de migration ni de permission externe. La mise en ligne est hors périmètre.
- Si un défaut de style est constaté, le corriger au minimum dans le système existant et
  rapporter le constat qui le justifie.

## 6. Validation

L’utilisateur a validé les décisions de fond R01–R03, le périmètre et les critères de ce
lot le 23 décembre 2026. Haby peut implémenter ce lot. La vérification indépendante par
Bineta reste à effectuer après l’implémentation.

## 7. Vérification indépendante

À compléter par Bineta pour chaque critère d’acceptation, avec preuve observable; distinguer
un défaut d’une limite de preuve. Le rapport d’implémentation de Haby ne vaut pas validation
indépendante.
