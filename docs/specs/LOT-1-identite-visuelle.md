# Spec technique — Lot 1 : identité visuelle et responsive

**Statut : validée par Nafy et Bineta le 2026-12-23 — implémentation autorisée pour LOT1-AC-01 à LOT1-AC-09.**
Cette spec décrit le lot autorisé après ces contrôles ; elle ne constitue pas encore
une autorisation de modifier le code.

## 1. Exigences produit

Références : PRD **R05** (navigation, clavier, téléphone et états visibles), **R06**
(identité cohérente, lisibilité, actions reconnaissables sans dépendre de la couleur) et
les invariants de consultation **R01–R03**.

Résultat utilisateur : les vues de consultation déjà présentes partagent une identité
visuelle académique moderne, de ton magazine numérique. La liste, les détails et l’état
introuvable restent compréhensibles, accessibles au clavier, redistribués selon la largeur
et fidèles aux données et comportements actuellement livrés.

La direction ci-dessous a déjà été choisie et validée par l’utilisateur ; aucun nouvel
arbitrage visuel n’est demandé dans ce lot :

- bleu dominant `#174B87`, vert d’accent `#079B57`, blanc `#FFFFFF`, gris clair `#F3F6FA` ;
- en-tête clair avec identité, navigation principale bleue, introduction éditoriale,
  publications en cartes, catégories en zone latérale sur grand écran et pied de page ;
- redistribution mobile, lisibilité et contraste prioritaires ; pas de surcharge ni de
  dégradé.

Les éléments de maquette absents du dépôt ne sont pas une référence de détail : ne pas
inventer de composition, de contenu ou de média au-delà de ces exigences textuelles.

## 2. Périmètre

### Inclus

- Harmoniser visuellement les vues existantes de la liste, du détail d’un sujet et du
  sujet introuvable, sans changer leur contenu ni leur comportement métier.
- Composer l’identité commune — en-tête, navigation, lien d’évitement et pied de page —
  avec les routes App Router existantes.
- Harmoniser la présentation de l’introduction, de la liste et des cartes, ainsi que de la
  liste informative de catégories ; conserver les catégories sans filtrage.
- Réutiliser ou faire évoluer les tokens partagés pour la palette approuvée, la
  typographie, les espacements, le focus et le mouvement réduit.
- Vérifier clavier, redistribution responsive, contrastes et préservation des parcours et
  états actuels.

### Exclus et interdits

- Aucune fonction métier nouvelle, aucun accès API et aucune donnée nouvelle. Conserver
  les quatre publications locales de démonstration et les huit catégories informatives,
  sans inventer résultats, comptes, auteurs, commentaires, compteurs ou contacts.
- Pas de champ de recherche : cette fonction n’est pas dans le PRD et n’existe pas dans
  l’API publique.
- Pas de liens d’inscription ou de connexion vers des routes inexistantes (R04/R08 à
  venir), ni de bouton « créer un sujet » ou formulaire sans parcours authentifié et
  POST réel (R07 à venir). Ces actions ne seront ajoutées que dans leurs lots dédiés.
- Aucun filtre de catégories, formulaire, lien de navigation fictif, bouton inactif,
  chargement ou erreur asynchrones simulés. La navigation ne relie qu’à des routes ou
  ancres effectivement présentes.
- Ne pas créer, dessiner, reconstruire ou remplacer le logo ESTM. Le dépôt ne contient
  aucun logo ESTM public ; seuls des SVG génériques (`next.svg`, `vercel.svg`,
  `window.svg`, `globe.svg`, `file.svg`) sont présents. L’intégration du logo officiel
  est différée jusqu’à ce que le propriétaire ajoute l’asset original au dépôt et
  communique son chemin réel. N’inventer ni nom, ni format, ni chemin d’asset. Cette
  disponibilité ne bloque pas la spécification ni l’identité typographique provisoire.
- Pas de dépendance, police distante, image, contenu institutionnel, donnée de contact,
  nouvelle route, migration ou mise en ligne.

### Surfaces candidates

Les chemins marqués **existant** sont le socle observé, pas des modifications déjà
réalisées par ce lot. Les chemins **proposés** sont des candidats conditionnels à confirmer
au moment de l’implémentation ; aucun n’est créé par cette spec.

| Chemin exact | Statut | Rôle envisagé |
|---|---|---|
| `src/app/layout.tsx` | Existant | Brancher l’identité commune au layout sans transformer les pages en composants client. |
| `src/app/globals.css` | Existant | Règles globales strictement partagées, si les modules locaux ne suffisent pas. |
| `src/styles/tokens.css` | Existant | Source unique des tokens visuels durables. |
| `src/components/templates/blog-index-template/blog-index-template.tsx` | Existant | Conserver la composition de la page d’index et harmoniser son introduction et ses régions. |
| `src/components/templates/blog-index-template/blog-index-template.module.css` | Existant | Mise en page de l’index, zone latérale et redistribution. |
| `src/components/organisms/category-list/category-list.tsx` | Existant | Conserver la liste informative ; aucune sémantique de navigation ou de filtre. |
| `src/components/organisms/category-list/category-list.module.css` | Existant | Présentation de la zone catégories. |
| `src/components/organisms/topic-list/topic-list.tsx` | Existant | Conserver les sujets et l’état vide explicite. |
| `src/components/organisms/topic-list/topic-list.module.css` | Existant | Présentation de la région publications et de son état vide. |
| `src/components/molecules/topic-card/topic-card.tsx` | Existant | Conserver titre/lien, extrait, auteur public et catégorie déjà présents. |
| `src/components/molecules/topic-card/topic-card.module.css` | Existant | Présentation cohérente des cartes. |
| `src/components/molecules/category-label/category-label.tsx` | Existant | Libellé de catégorie lisible indépendamment de la couleur. |
| `src/components/molecules/category-label/category-label.module.css` | Existant | Présentation du libellé. |
| `src/components/atoms/category-dot/category-dot.tsx` | Existant | Marque visuelle de catégorie, décorative et masquée aux technologies d’assistance. |
| `src/components/atoms/category-dot/category-dot.module.css` | Existant | Présentation du point ; sa couleur reste une donnée métier dynamique. |
| `src/app/topics/[slug]/topic.module.css` | Existant, conditionnel | Harmoniser le détail seulement si l’identité commune l’exige. |
| `src/app/not-found.module.css` | Existant, conditionnel | Harmoniser l’état introuvable seulement si l’identité commune l’exige. |
| `src/components/organisms/site-header/site-header.tsx` et `src/components/organisms/site-header/site-header.module.css` | Proposé | Organisme partagé pour identité textuelle, nav réelle et lien d’évitement, si l’extraction simplifie la réutilisation depuis le layout. |
| `src/components/organisms/site-footer/site-footer.tsx` et `src/components/organisms/site-footer/site-footer.module.css` | Proposé | Organisme partagé de pied de page, seulement si le layout le réutilise sur les vues concernées. |
| `src/components/organisms/site-header/site-header.test.tsx` et `src/components/organisms/site-footer/site-footer.test.tsx` | Proposé | Tests sémantiques ciblés uniquement si ces organismes sont extraits. |
| `src/components/organisms/category-list/category-list.test.tsx` et `src/components/organisms/topic-list/topic-list.test.tsx` | Existant | Étendre seulement si les critères de présentation sémantique nécessitent une preuve unitaire. |
| `tests/e2e/topics.spec.ts` | Existant, déjà modifié dans le baseline R01–R03 | Étendre de façon additive pour les parcours responsive/clavier ; préserver intégralement les changements préexistants. |
| `tests/e2e/visual-identity.spec.ts` | Proposé | Nouveau test navigateur seulement si une séparation des parcours rend le test plus lisible. |

`src/app/page.tsx`, `src/app/topics/[slug]/page.tsx` et les données, domaine et
repository ne sont pas des cibles de changement prévues : ils restent les frontières de
chargement/routage et les sources des contenus actuels.

## 3. Décisions techniques et design

### Composition et frontières

La page serveur et le repository existants restent inchangés ; `BlogIndexTemplate` reçoit
toujours les données existantes. Les composants restent des Server Components tant
qu’aucune interaction navigateur n’est requise. Aucun état React ni composant client n’est
justifié par ce lot visuel.

| Niveau | Composant | Entrées | Responsabilité | Réutilisation |
|---|---|---|---|---|
| Atom | `CategoryDot` (existant) | couleur de catégorie | Indice décoratif dynamique, caché aux technologies d’assistance. | Liste et carte ; conserver. |
| Molecule | `CategoryLabel` (existant) | nom et couleur | Nommer une catégorie sans dépendre uniquement de sa couleur. | Liste et carte ; conserver. |
| Molecule | `TopicCard` (existant) | sujet existant | Présenter un sujet et son lien de détail. | Collection de sujets ; conserver. |
| Organism | `TopicList` (existant) | sujets existants | Région publications, collection et état vide. | Index ; conserver. |
| Organism | `CategoryList` (existant) | catégories existantes | Liste informative de catégories. | Index ; conserver. |
| Organism | `SiteHeader` (proposé, conditionnel) | aucune donnée nouvelle ; identité et destinations fixes | Identité textuelle, nav réelle et lien d’évitement partagés. | Layout commun aux pages. |
| Organism | `SiteFooter` (proposé, conditionnel) | textes institutionnels déjà sûrs | Pied de page commun, sans coordonnées ou liens non vérifiés. | Layout commun aux pages. |
| Template | `BlogIndexTemplate` (existant) | catégories et sujets | Composition de l’index, introduction et régions. | Index ; conserver. |
| Page/layout | `RootLayout`, pages App Router (existants) | enfants/routes | Shell partagé au layout ; pages serveur et détails restent propriétaires du chargement et du routage. | Routes actuelles. |

**Comparaison architecture/patron :**

- **Solution directe :** conserver les composants existants et placer l’éventuel shell
  partagé dans la composition App Router.
- **Extraction justifiée envisagée :** `SiteHeader` et `SiteFooter` uniquement parce que
  l’identité doit être cohérente entre index, détail et introuvable. Avant extraction,
  confirmer qu’ils sont effectivement consommés via le layout et que chaque composant
  porte une région/responsabilité réutilisable.
- **Alternative écartée :** dupliquer le header/footer dans chaque page/template, car cela
  ferait diverger les vues ; créer un composant par balise ou un « atom » décoratif
  supplémentaire, car cela n’isole aucune responsabilité utile.
- Aucun patron logiciel (Adaptateur, Stratégie, Context, etc.) : aucun comportement
  interchangeable ni aucune frontière externe nouvelle ne le justifie. Le coût des
  organismes proposés est un petit nombre de fichiers en plus ; les tests de rendu
  sémantique et de navigation partagée en apporteront la preuve.

La nav peut contenir le lien de marque vers `/` et seulement les ancres existantes de la
page d’index, par exemple la région catégories et la région publications
(`/#categories` et `/#contenu`) si ces cibles sont présentes après composition. Depuis les
autres routes, ces liens ramènent à ces régions réelles de l’index. Le lien d’évitement
reste opérationnel et son contenu cible focalisable. Aucun item ne doit donner l’apparence
d’une action sans destination fonctionnelle.

### Tokens et règles visuelles

Garder `src/styles/tokens.css` comme source unique. Évoluer les tokens existants lorsqu’ils
représentent déjà la même décision ; ne créer que des rôles sémantiques partagés. Palette
approuvée comme référence de design et non comme charte officielle :

| Décision | Token sémantique candidat | Valeur de référence | Consommateurs/limites |
|---|---|---|---|
| Fond général clair | `--color-canvas` | `#F3F6FA` | Pages et zones de respiration ; remplace la valeur actuelle du canvas si les vues la partagent. |
| Surfaces blanches | `--color-surface` | `#FFFFFF` | Cartes, en-tête et pied de page clair ; token existant à conserver. |
| Identité/navigation dominante | `--color-brand-primary` | `#174B87` | Nav, liens ou accents principaux ; ne pas multiplier les variantes de bleu. |
| Accent institutionnel | `--color-brand-accent` | `#079B57` | Accent ponctuel, sans porter seul une information. |
| Texte courant | `--color-text`, `--color-text-muted` | Valeurs neutres existantes | Conserver les valeurs tant qu’un contrôle de contraste n’indique pas de correction nécessaire. |
| Bordures | `--color-border`, `--color-border-strong` | Valeurs existantes | Conserver pour séparation, sans leur donner un rôle de texte. |
| Focus | token existant de largeur/décalage, couleur `currentColor` ou adaptation locale | Valeurs actuelles | Garder le focus visible sur chaque fond ; corriger localement seulement si la revue constate une perte de distinction. |

Les couleurs des catégories restent des données métier fournies à `CategoryDot`, jamais des
tokens de thème. Ne pas utiliser le vert comme seul signal ni comme couleur de petit texte
sur fond blanc sans vérification de contraste. Le texte des liens et catégories demeure
identifiable sans perception des couleurs. Aucun ratio ou niveau de conformité WCAG n’est
présumé dans cette spec : la revue ultérieure doit mesurer les couples réellement rendus
et consigner les constats.

- **Typographie :** garder `--font-family-body` et la pile système existante ; aucune
  police n’est fournie ni ajoutée. Réutiliser les tailles, graisses et interlignes
  existants, et contrôler le confort de lecture après redistribution.
- **Espacements et surfaces :** réutiliser l’échelle `--space-*`, rayons, bordures et
  ombres existants. Ne créer aucune valeur/token ponctuel seulement pour reproduire une
  maquette absente.
- **Focus :** conserver largeur et décalage de focus visibles ; vérifier les liens de nav,
  les cartes/liens, le lien d’évitement et les ancres sur fonds clairs et bleus.
- **Mouvement :** conserver `prefers-reduced-motion` et la règle globale existante.
  N’introduire aucun mouvement décoratif nécessaire à la compréhension ; si une transition
  est conservée, le mode réduit doit la supprimer/réduire sans retirer d’information.
- **Contraste :** le bleu est dominant ; vert accent limité. Contrôler texte, états de
  focus, bordures informatives et éléments non textuels réellement utilisés. Si un couple
  échoue, ajuster le rôle sémantique ou le traitement local, jamais les couleurs métier des
  catégories.

### Actions et états d’interface

Il n’existe pas de formulaire métier dans ce lot. Ne pas créer de styles de formulaire,
boutons, shells, états d’envoi ou erreurs qui ne serviraient aucun contrôle réel. Les liens
existants restent des liens visuellement reconnaissables ; seuls les boutons correspondant
à une action réellement livrée pourraient recevoir un style de bouton, mais aucune action
de ce type n’est prévue ici.

Préserver strictement les états locaux atteignables : liste avec ses quatre sujets,
liste vide, catégories informatives, détail et état `notFound()` existants. Ne pas inventer
d’état chargement/erreur API. Les messages, liens de retour et contenus déjà en place
restent disponibles et cohérents avec l’identité commune.

## 4. Critères d’acceptation

Chaque critère est à vérifier indépendamment après implémentation ; les preuves ci-dessous
sont attendues, aucun résultat n’est déclaré à ce stade.

1. **LOT1-AC-01 — Identité commune.** Sur `/`, un détail de sujet et une URL introuvable,
   les vues présentent une identité cohérente avec la palette de référence, l’en-tête,
   l’introduction, les publications, les catégories et le pied de page prévus ; le logo
   n’est pas remplacé par un dessin/asset inventé. **Preuve :** Playwright sur les routes
   et revue visuelle des régions ; vérifier l’asset officiel uniquement s’il est fourni.
2. **LOT1-AC-02 — Navigation vraie.** La nav ne contient que des liens avec destination
   réelle : la marque revient à `/`, les liens de section atteignent les ancres présentes
   sur l’index ; aucune recherche, route de compte, inscription, création ou action
   factice n’apparaît. **Preuve :** test Testing Library des noms/rôles et destinations,
   puis Playwright depuis index et détail.
3. **LOT1-AC-03 — Ordre et repères.** Les titres restent hiérarchisés, les régions sont
   nommées, l’ordre de lecture est identité/nav, introduction, publications et catégories
   selon leur ordre DOM cohérent, puis pied de page ; la zone catégories devient latérale
   sur grand écran sans casser cet ordre sur petit écran. **Preuve :** tests sémantiques et
   vérification du DOM/ordre dans Playwright aux largeurs retenues.
4. **LOT1-AC-04 — Largeurs cibles.** À 320, 375, 768, 1024 et 1440 pixels CSS, le contenu,
   les liens et les régions restent disponibles et se redistribuent sans perte
   d’information, sans débordement horizontal ni défilement bidimensionnel injustifié.
   À 320 pixels CSS, vérifier explicitement le reflow. La zone catégories est latérale
   lorsque l’espace le permet et redistribuée dans le flux lorsque nécessaire.
   **Preuve :** Playwright aux cinq largeurs, avec contrôle du reflow à 320 pixels CSS,
   du débordement horizontal, du défilement bidimensionnel injustifié et du contenu visible.
5. **LOT1-AC-05 — Clavier et focus.** Sur l’index, le détail et une URL introuvable, tout
   lien de navigation et de contenu est atteignable au clavier ; l’ordre des éléments
   focalisables est cohérent et le focus reste visible. Sur chacune de ces pages, le lien
   d’évitement existant mène à la cible `main`, identifiée et focalisable, sans perte de
   focus sur les ancres. **Preuve :** rejouer avec Playwright le parcours clavier et
   l’activation du lien d’évitement sur les trois pages ; vérifier l’ordre des éléments
   focalisables, la visibilité du focus après activation et la cible `main` focalisable
   propre à chaque page.
6. **LOT1-AC-06 — Lisibilité et couleur.** Titres, textes, métadonnées et liens restent
   lisibles ; l’information n’est jamais portée uniquement par la couleur. Pour les
   couleurs réellement rendues, le contraste atteint au minimum 4,5:1 pour le texte
   courant, 3:1 pour le grand texte et 3:1 pour les composants et repères non textuels
   nécessaires. Mesurer chaque couple de couleurs rendu. En cas d’échec, ajuster localement
   les tokens ou rôles nécessaires, sans modifier arbitrairement les références de marque
   ni les couleurs métier des catégories. Aucune conformité certifiée n’est déclarée.
   **Preuve :** relevé des couples et ratios mesurés sur les éléments rendus, vérification
   du focus et revue manuelle des libellés, incluant les catégories.
7. **LOT1-AC-07 — Mouvement réduit.** Avec préférence système « réduire les animations »,
   aucun mouvement/transitoire ajouté n’est nécessaire à la lecture ou à la navigation ;
   l’information et les états restent disponibles. **Preuve :** Playwright avec
   `prefers-reduced-motion: reduce` et revue des animations/transitions introduites.
8. **LOT1-AC-08 — Invariants de consultation.** La liste affiche les quatre mêmes sujets
   de démonstration et leurs données existantes, les huit catégories restent informatives
   sans liens/filtre, les détails et le retour, le cas introuvable et les états vides
   existants restent accessibles ; aucune donnée nouvelle ou personnelle n’est ajoutée.
   **Preuve :** tests Vitest/Testing Library existants et tests Playwright de liste,
   détail, catégorie, retour et URL inconnue.
9. **LOT1-AC-09 — Architecture et périmètre.** Les données restent derrière les frontières
   existantes, les pages demeurent serveur, aucun package/asset non autorisé ni nouvelle
   fonction n’est introduit ; seuls les fichiers candidats nécessaires sont modifiés.
   **Preuve :** `check:architecture`, lint, typecheck et revue du diff/de la liste de
   fichiers.

## 5. Limites et inconnues

- **Logo officiel :** indisponible dans le dépôt. Le propriétaire doit ajouter l’asset
  original et communiquer son chemin réel. Ne pas le créer ni le deviner. Seule
  l’intégration du logo est différée ; le reste du lot peut être spécifié et réalisé.
- **Contrôles fonctionnels différés :** recherche absente du PRD/API publique ; accès
  compte/inscription, création de sujet et commentaire relèvent des futurs lots R04,
  R07 et R08. Aucun faux contrôle dans l’intervalle.
- La palette est une référence approuvée par l’utilisateur, pas une charte officielle.
  Les contrastes des usages finaux doivent encore être vérifiés ; cette spec ne prétend
  pas établir un score ni une conformité certifiée.
- Aucun document de maquette visuelle utilisable n’est disponible dans les assets publics ;
  les détails non énoncés ici restent des choix d’exécution bornés par les critères et ne
  doivent pas être présentés comme une reproduction pixel-perfect.
- Les données restent locales/fictives comme avant ; aucune connexion au service central
  n’est autorisée ni supposée.
- Retour arrière : rétablir les seuls changements du lot 1 après leur revue sans toucher
  aux modifications déjà présentes au baseline (notamment R01–R03).

## 6. Validation

- Direction graphique : choix explicite déjà validé par l’utilisateur dans le brief du
  lot ; aucune revalidation du choix n’est demandée.
- Spec : **validée par Nafy et Bineta le 2026-12-23** pour le périmètre LOT1-AC-01 à
  LOT1-AC-09. Toute contradiction avec le PRD ou toute extension de périmètre suspend
  l’implémentation jusqu’à arbitrage.
- Implémentation : interdite avant la fin des deux contrôles et la validation de la spec
  par le flux convenu.
- Responsable/date de validation finale de la spec : Nafy et Bineta, 2026-12-23.

## 7. Vérification indépendante

À compléter par Bineta après l’implémentation, critère par critère (LOT1-AC-01 à
LOT1-AC-09), avec commande/parcours, preuve observable et verdict. Distinguer défaut
reproductible, critère non vérifié et limite de preuve. Le présent brouillon ne contient
aucun résultat de test, build, capture ni vérification indépendante.
