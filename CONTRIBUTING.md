# Contribuer

Ce guide décrit comment on travaille sur ce dépôt, et la marche à suivre pour les extensions les plus probables.
L'architecture elle-même est expliquée dans [ARCHITECTURE.md](ARCHITECTURE.md).

## Organisation

- **Une issue par tâche**, avec une priorité (`must`, `should`, `could`), une zone (`front`, `back`, `domain`,
  `application`, `adapter`, `archi`…) et un jalon de sprint.
- **Une branche par issue**, créée depuis `dev` : `feat/…`, `test/…`, `ci/…`, `docs/…`.
- **Une PR vers `dev`**, relue par un autre membre avant la fusion. `main` ne reçoit que les versions livrées.

## Commits et titres de PR

On suit [Conventional Commits](https://www.conventionalcommits.org/fr/), en français, avec la couche touchée comme
scope. La CI refuse une PR dont le titre ne respecte pas ce format (commitlint). Quelques exemples de notre
historique :

```text
feat(domain): implémenter les niveaux de revue et leurs transitions
feat(application): démarrer la session de revue du jour
feat(http): traduire les erreurs métier en réponses HTTP
feat(client): mener une session de revue avec évaluation et dérogation
test(archi): vérifier automatiquement les règles de l'architecture hexagonale
```

Le code, les noms et les messages d'erreur sont en anglais. Les commits, les PR, la documentation et l'interface
sont en français.

## Avant d'ouvrir une PR

| Vérification | API | Client |
| --- | --- | --- |
| Lint (Oxlint / ESLint) | `make lint` | `make client-lint` |
| Règles de dépendance de l'hexagone | `make archi` | |
| Tests unitaires | `make test` | `make client-test` |
| Couverture | `make test-cov` | `make client-coverage` |
| Tests e2e, dont la conformité au Swagger | `make test-e2e` | |
| Compilation | `make build` | `make client-build` |

`make check` enchaîne lint, architecture, tests et build côté API. La CI lance tout ce tableau sur chaque PR.

Si la PR ajoute ou retire des tests, lancer aussi `node scripts/readme-stats.mjs` : le script met à jour les
chiffres du README (nombre de tests, couverture par couche), et la CI échoue s'ils ne correspondent plus. Une PR
qui fait baisser la couverture doit expliquer pourquoi.

## Nos règles de code

- **Le domaine ne dépend de rien**, l'application ne dépend que du domaine. NestJS, `fetch`, la date système et
  `crypto` restent dans les adaptateurs. dependency-cruiser fait échouer la CI sinon.
- **Une donnée qui a une règle devient un value object** qui la vérifie dans son constructeur et lève une erreur
  typée. On ne la revalide pas ailleurs.
- **Un cas d'usage = une classe, une méthode `execute()`**, avec ses dépendances reçues par le constructeur.
- **Des erreurs typées, pas de codes HTTP dans le cœur.** Leur traduction en 400 / 404 / 409 se fait dans un seul
  fichier : [error-response.ts](src/api/src/adapters/primary/http/error-response.ts).
- **Les tests suivent l'arborescence du code** : `src/api/src/domain/value-objects/level.ts` est testé dans
  `src/api/test/unit/domain/value-objects/level.spec.ts`. Côté client, le test est à côté du fichier.

## Recettes

### Ajouter une métrique

1. Ajouter une entrée dans [metric-catalog.ts](src/api/src/domain/metrics/metric-catalog.ts) :
   `new Metric('CODE', 'Libellé', 'unité', atMost)`.
2. Si le sens de comparaison est nouveau, créer une classe qui implémente `Comparison` dans
   [comparison.ts](src/api/src/domain/metrics/comparison.ts).
3. Compléter [metric-catalog.spec.ts](src/api/test/unit/domain/metrics/metric-catalog.spec.ts).
4. ⚠️ Le Swagger fixe la liste des codes (`MetricCode`) : un nouveau code doit d'abord être ajouté au contrat, puis
   dans [review-types.ts](src/client/src/api/review-types.ts) côté client.

Aucun cas d'usage, contrôleur ou écran n'est à modifier : notre client récupère la liste par `GET /metrics`.

### Ajouter une route

1. **Domaine** : la règle, avec ses tests, sans mock.
2. **Application** : un cas d'usage dans `src/api/src/application/<contexte>/`, testé avec nos repositories en
   mémoire et les doublures de [fakes](src/api/test/unit/application/fakes).
3. **HTTP** : le DTO dans [requests.ts](src/api/src/adapters/primary/http/requests.ts), la conversion vers le JSON
   du contrat dans [responses.ts](src/api/src/adapters/primary/http/responses.ts), puis le contrôleur.
4. **Erreurs** : associer chaque nouvelle erreur à son code HTTP dans `error-response.ts`.
5. **Câblage** : un `provider` dans [app.module.ts](src/api/src/app.module.ts).
6. **Contrat** : si la route est dans le Swagger, ajouter le cas au test
   [openapi-response.e2e-spec.ts](src/api/test/openapi-response.e2e-spec.ts).

### Remplacer un adaptateur (par exemple une vraie base de données)

1. Implémenter le port (`CardRepository`, `ReviewSessionRepository`…) dans `src/api/src/adapters/secondary/`,
   en suivant le [modèle de données](ARCHITECTURE.md#8-modèle-de-données).
2. Le tester avec les mêmes scénarios que la version en mémoire.
3. Changer le `provider` correspondant dans `app.module.ts`. Rien d'autre ne bouge.

### Ajouter un écran au client

1. Créer `src/client/src/features/<nom>/<Nom>Page.tsx`. L'API s'obtient par `useReviewApi()`, jamais par `fetch`.
2. L'ajouter à `PAGES` dans [App.tsx](src/client/src/App.tsx).
3. Le tester avec `renderWithApi(<Page />, new FakeReviewApi())`, depuis
   [src/client/src/test](src/client/src/test).
