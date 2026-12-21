# Architecture

Ce document répond au livrable « schémas d'architecture » du sujet. On y décrit notre front et notre back, leurs
modèles, leurs couches hexagonales, le rôle de chaque brique et les raisons de nos choix. Les schémas sont dans
[docs/architecture](docs/architecture).

Les couleurs ont le même sens sur tous les schémas :

| Couleur | Rôle |
| --- | --- |
| 🟧 orange | adaptateur primaire (entrée : HTTP) |
| 🟦 bleu | application (cas d'usage) |
| 🟪 violet | domaine (règles métier) |
| 🩵 cyan | port (interface) |
| 🟩 vert | adaptateur secondaire (sortie : stockage, horloge…) |
| 🩷 rose | client React |
| ⬜ pointillés | prévu, en architecture seule |

---

## 1. Vue d'ensemble

![Vue d'ensemble](docs/architecture/01-vue-ensemble.png)

On a deux applications dans un monorepo pnpm, reliées **uniquement** par le contrat OpenAPI.

- **Le contrat d'abord.** L'examinateur branche notre front sur son back et son front sur notre back : un écart au
  Swagger coûte toute la note de fonctionnement. On a donc versionné le fichier dans
  [docs/api/Swagger.yaml](docs/api/Swagger.yaml), et un de nos tests e2e valide chaque réponse de l'API contre son
  schéma ([openapi-response.e2e-spec.ts](src/api/test/openapi-response.e2e-spec.ts)).
- **Un monorepo.** Une seule installation, une seule commande pour tout lancer (`pnpm start`), une CI par
  application. Les deux applications ne partagent aucun code : on pourrait les séparer sans rien réécrire.
- **Stockage en mémoire.** Le sujet l'autorise à condition de simuler une base. Nos données vivent dans des
  repositories derrière des ports : brancher PostgreSQL, ce serait écrire un adaptateur, sans toucher au domaine
  ni aux cas d'usage (voir l'[ERD](#8-modèle-de-données)).

## 2. API : architecture hexagonale

![Architecture hexagonale de l'API](docs/architecture/02-hexagone-api.png)

| Couche | Dossier | Rôle | Dépend de |
| --- | --- | --- | --- |
| Domaine | `src/api/src/domain` | règles métier, invariants | rien |
| Application | `src/api/src/application` | un cas d'usage par intention utilisateur, et les ports | domaine |
| Adaptateurs primaires | `src/api/src/adapters/primary/http` | HTTP → cas d'usage, erreurs → codes HTTP | application, domaine |
| Adaptateurs secondaires | `src/api/src/adapters/secondary` | implémentent les ports | application, domaine |
| Racine de composition | `src/api/src/app.module.ts` | instancie et injecte | tout |

**Pourquoi l'hexagonal plutôt qu'une architecture NestJS classique (services + modules) ?**

- Notre cœur se teste sans démarrer NestJS : les tests du domaine et des cas d'usage, soit les trois quarts des
  tests unitaires de l'API, n'importent aucun framework.
- Nos règles métier ne dépendent ni de la date système, ni de `crypto.randomUUID`, ni du stockage. Ces détails
  arrivent par des ports (`Clock`, `IdGenerator`, `CardRepository`…), ce qui rend nos tests déterministes.
- On a gardé les décorateurs NestJS (`@Injectable`, `@Inject`) hors du cœur. Le câblage est écrit à la main dans
  `AppModule` avec des `useFactory`, et les constructeurs de nos cas d'usage restent du TypeScript simple.

**On vérifie les règles au lieu de seulement les décrire.** [dependency-cruiser](src/api/.dependency-cruiser.mjs)
fait échouer la CI si le domaine importe quelque chose hors de lui-même, si l'application importe un adaptateur
ou NestJS, ou si un contrôleur appelle directement un repository. Un test
([architecture.spec.ts](src/api/test/architecture/architecture.spec.ts)) vérifie sur des fichiers piégés que
chacune de ces règles détecte bien une violation.

**Les erreurs.** Notre domaine lève des erreurs typées (`InvalidThresholdError`, `SessionAlreadyStartedError`…).
Un seul fichier, [error-response.ts](src/api/src/adapters/primary/http/error-response.ts), les associe aux codes
du contrat (400, 404, 409), et `ApiExceptionFilter` renvoie `{ message }`. Le domaine ne connaît pas HTTP.

## 3. Modèle du domaine

![Modèle du domaine](docs/architecture/03-modele-domaine.png)

**Deux agrégats, et pas un seul.** `ReviewCard` porte le niveau et la date de dernière revue d'une fiche.
`ReviewSession` porte ce qui a été proposé un jour donné et ce qui a déjà été revu. En les séparant, on garde deux
invariants simples :

- seule `ReviewCard.review()` change le niveau d'une fiche ;
- seule `ReviewSession` décide si une fiche peut être revue aujourd'hui (proposée, pas encore revue, une session
  par jour).

La session référence les fiches par `CardId` et ne modifie jamais une fiche. Dans notre code, c'est le cas
d'usage `RecordCardReview` qui orchestre les deux : vérifier, revoir, enregistrer le résultat.

**Un value object dès qu'une donnée a une règle.** Chez nous, un `Threshold` est forcément strictement positif,
une `Measure` positive ou nulle, une `ReviewDate` une vraie date. Une donnée invalide est refusée à la
construction, donc une seule fois, au bord du domaine. Le reste du code n'a plus à la revalider.

**Le pattern Strategy pour les métriques.** Le sens de comparaison (`AtLeast` pour la couverture, `AtMost` pour
les quatre autres) est un objet, pas un `if` sur le code de la métrique. Pour ajouter une métrique, on ajoute
une entrée dans `metricCatalog` : le sujet demandait que ce soit facile.

**Une politique injectable pour le calendrier.** Le choix des fiches dues passe par l'interface `DueCardsPolicy`.
`CalendarDueCardsPolicy` applique la règle du sujet (jours multiples du délai). Le bonus 1 (« délai depuis la
dernière revue ») serait une deuxième implémentation, injectée dans `AppModule`, sans modifier `ReviewSession`.

## 4. Règles métier

![Niveaux, écart et calendrier](docs/architecture/04-cycle-niveaux.png)

- **`Level` est une machine à états immuable.** Chaque niveau connaît son délai et ses transitions (`next`,
  `stepBack`, `reset`) dans une seule table. `STABILIZED` refuse toute transition : on ne peut ni créer un
  niveau 7, ni faire reculer une fiche stabilisée.
- **L'écart** vaut `|mesure − seuil| / seuil`, et 0 si la mesure respecte le sens de la métrique. La limite de
  20 % est inclusive : avec un seuil de 10, une mesure de 12 donne un écart mineur. On a ajouté une tolérance
  `Number.EPSILON` pour qu'un arrondi flottant (8,4 contre 7 donne 0,2000…04) ne transforme pas un écart mineur
  en écart majeur.
- **La dérogation** (`forceConformity`) est traitée exactement comme une mesure conforme. L'évaluation réelle est
  quand même renvoyée au front, et `waived: true` indique qu'il y a eu dérogation.
- **Le calendrier** commence à la première session (J1). Les jours sans session comptent quand même, et les
  fiches proposées mais non évaluées la veille sont reproposées quel que soit leur niveau.

## 5. Séquence d'une revue

![Séquence d'une session de revue](docs/architecture/05-sequence-revue.png)

**Évaluer, puis enregistrer : deux appels.** Le Swagger sépare `POST /evaluation`, qui ne modifie rien, de
`PATCH /review`, qui modifie l'état. Notre front peut ainsi montrer l'écart avant que l'utilisateur ne décide de
déroger. Dans notre back, `EvaluateMeasure` ne fait que lire et `RecordCardReview` est le seul cas d'usage qui
écrit : on voit la séparation commande / requête rien qu'aux noms.

## 6. Authentification et rappels

![Authentification et rappels](docs/architecture/06-auth-rappels.png)

Le sujet demande ces deux fonctions **en architecture seulement**, sans route dans le Swagger. On a donc écrit
le cœur (ports, value objects, tests) et laissé les adaptateurs en pointillés.

**Authentification : chaque utilisateur ne voit que ses fiches.**

- Notre code la prend déjà en compte : chaque agrégat porte un `OwnerId`, chaque cas d'usage demande
  `currentOwnerId()` au port `CurrentUserProvider`, et nos repositories cherchent par propriétaire. Une fiche
  d'un autre utilisateur renvoie 404, comme une fiche inexistante, pour ne pas révéler qu'elle existe.
- Aujourd'hui, `DefaultUserProvider` renvoie toujours `default-user`. Pour une vraie authentification, on
  ajouterait un guard NestJS qui vérifie le jeton via le port `Authenticator` (déjà défini), puis un
  `RequestUserProvider` qui lit l'identité posée sur la requête. Il suffirait de changer une ligne dans
  `AppModule` ; le domaine et les cas d'usage ne bougeraient pas.

**Rappel à l'heure choisie.**

- `ReviewReminderTime` valide une heure locale `HH:mm`. `ReviewReminderPreference` associe un propriétaire à une
  heure facultative (`null` = pas de rappel).
- Le port `ReviewReminderScheduler.schedule(ownerId, time)` est le seul point de contact avec la planification.
  Nos tests de types ([review-reminder-scheduler.types.ts](src/api/test/unit/application/ports/review-reminder-scheduler.types.ts))
  vérifient qu'on ne peut pas lui passer une chaîne brute ni une préférence vide.
- Le fuseau horaire et le déclenchement (cron, file de messages) restent dans l'adaptateur. Au moment d'envoyer,
  il réutiliserait notre `DueCardsPolicy` pour annoncer le nombre de fiches à revoir.

## 7. Client React

![Client React](docs/architecture/07-client-react.png)

- **Nos composants ne connaissent qu'une interface.** `ReviewApi` a une méthode par opération du Swagger ;
  `HttpReviewApi` l'implémente avec `fetch`. Les composants y accèdent par `useReviewApi()`, et `main.tsx` est le
  seul fichier qui choisit l'implémentation. En test, on injecte `FakeReviewApi`, qui répond en mémoire. En
  recette croisée, seul `VITE_API_URL` change.
- **Pas de règle métier dupliquée.** Notre front affiche ce que décide l'API (niveau, écart, conformité) et ne
  recalcule rien. `src/client/src/domain` ne contient que des fonctions pures de mise en forme.
- **Un dossier par fonctionnalité** (`features/cards`, `features/review`). La revue d'une fiche est une petite
  machine à états (`measuring` → `evaluated` → `reviewed`, dans
  [card-review-steps.ts](src/client/src/features/review/card-review-steps.ts)) : l'écran ne peut pas proposer une
  dérogation avant une évaluation.

## 8. Modèle de données

![Modèle de données](docs/architecture/08-modele-donnees.png)

Notre API stocke tout en mémoire, mais nos repositories sont pensés comme une base : chaque agrégat est rechargé
avec `restore()` et sauvegardé en entier. L'ERD montre les tables qu'on aurait en branchant une base relationnelle.

- **Une table par agrégat** (`card`, `review_session`), plus les tables de liaison qui portent leurs collections
  (`card_tag`, `session_card`, `review_result`).
- **Nos règles deviennent des contraintes.** La clé `(owner_id, date)` de `review_session` garantit une seule
  session par jour. La clé `(card_id, tag)` empêche les tags en double. Un `review_result` au plus par fiche
  proposée interdit la double revue.
- **`metric` reste dans le code** (`metricCatalog`) tant que la liste des métriques est fixée par le Swagger.
  `owner` et `reminder_preference` correspondent à la partie authentification et rappels, encore en architecture
  seule.

---

## Limites

- **Stockage en mémoire** : les données sont perdues à l'arrêt de l'API, ce que le sujet autorise. 7 fiches de
  démonstration sont chargées au démarrage (`seedCards`).
- **Un seul utilisateur actif**, `default-user`, tant que l'authentification reste en architecture seule.
- **Bonus 1 et 2 non réalisés.** Le bonus 1 a déjà sa place prévue (`DueCardsPolicy`, schéma 3).
