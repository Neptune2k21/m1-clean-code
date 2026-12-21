<div align="center">

# Projet final du module **Clean Code** · Master 1 · ESGI · 2026

<p>
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/nodejs/nodejs-original.svg" alt="Node.js" title="Node.js 22" width="46" height="46">&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/pnpm/pnpm-original.svg" alt="pnpm" title="pnpm 10" width="46" height="46">&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/nestjs/nestjs-original.svg" alt="NestJS" title="NestJS" width="46" height="46">&nbsp;&nbsp;&nbsp;
  <img src="https://cdn.jsdelivr.net/gh/devicons/devicon@v2.17.0/icons/react/react-original.svg" alt="React" title="React" width="46" height="46">
</p>

[![CI API](https://github.com/Neptune2k21/m1-clean-code/actions/workflows/api.yml/badge.svg?branch=dev)](https://github.com/Neptune2k21/m1-clean-code/actions/workflows/api.yml)
[![CI client](https://github.com/Neptune2k21/m1-clean-code/actions/workflows/client.yml/badge.svg?branch=dev)](https://github.com/Neptune2k21/m1-clean-code/actions/workflows/client.yml)

<!-- stats:badges:start -->
![tests API](https://img.shields.io/badge/tests%20API-373%20unitaires%20%2B%2019%20e2e-2f9e44)
![tests client](https://img.shields.io/badge/tests%20client-65-2f9e44)
![couverture API](https://img.shields.io/badge/couverture%20API-100%20%25%20lignes-2f9e44)
![couverture client](https://img.shields.io/badge/couverture%20client-100%20%25%20lignes-2f9e44)
<!-- stats:badges:end -->

</div>

---

## Contexte

On a réalisé ce projet dans le cadre du module Clean Code du M1 à l'ESGI. Le sujet : une application web et son
back-end pour **suivre la qualité d'un code dans le temps**, sur le principe des cartes de révision à répétition
espacée.

Une **fiche** associe un module (`src/order/OrderService.ts`), une **métrique** (complexité cyclomatique,
couverture…) et un **seuil**. À chaque session de revue, on mesure le module :

- si la mesure respecte le seuil, la fiche monte d'un niveau et revient de plus en plus rarement (1, 2, 3, 5, 8 puis 13 jours) ;
- au-delà du niveau 6, elle est **stabilisée** et n'est plus jamais proposée ;
- un **écart mineur** (≤ 20 %) la fait reculer d'un niveau, un **écart majeur** la renvoie au niveau 1.

La note portait d'abord sur la **qualité du code** : nommage, fonctions, SOLID, DDD, architecture hexagonale, tests
et facilité d'extension. Notre front et notre back respectent le contrat OpenAPI fourni
([docs/api/Swagger.yaml](docs/api/Swagger.yaml)), parce que l'examinateur branche notre front sur son back, et
inversement.

<p align="center"><img src="docs/architecture/01-vue-ensemble.png" alt="Vue d'ensemble : client React et API NestJS reliés par le contrat Swagger" width="100%"></p>

## Le groupe

<table>
  <tr>
    <td align="center" width="25%">
      <a href="https://github.com/78TURIAN"><img src="https://github.com/78TURIAN.png?size=160" width="100" alt="Théo Robert"><br><b>Théo Robert</b></a><br><sub>@78TURIAN</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/Neptune2k21"><img src="https://github.com/Neptune2k21.png?size=160" width="100" alt="Mamadou Cisse"><br><b>Mamadou Cisse</b></a><br><sub>@Neptune2k21</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/Skevkraya"><img src="https://github.com/Skevkraya.png?size=160" width="100" alt="Augustin Desombre"><br><b>Augustin Desombre</b></a><br><sub>@Skevkraya</sub>
    </td>
    <td align="center" width="25%">
      <a href="https://github.com/svndrine"><img src="https://github.com/svndrine.png?size=160" width="100" alt="Sandrine Ebelebe-Akouala"><br><b>Sandrine Ebelebe-Akouala</b></a><br><sub>@svndrine</sub>
    </td>
  </tr>
</table>

## Démarrage rapide

**Node.js 22.12+ et pnpm sont déjà installés ?** Depuis la racine du dépôt :

```sh
make install   # dépendances des deux applications
make start     # API sur http://localhost:8080
make client    # dans un second terminal : client sur http://localhost:5173
```
Equivalent Windows le fichier `make.ps1` fournit les mêmes commandes(à tester).

Ou les deux d'un coup avec `pnpm start` (Ctrl+C arrête les deux serveurs). Ouvrir ensuite
**http://localhost:5173**. L'API démarre avec 7 fiches de démonstration.

## Installation complète (macOS)

Sur une machine sans outils JavaScript sinon sauté jusqu'à l'etape 3. Le projet fonctionne sur Linux et Windows aussi, mais les commandes sont différentes.:

```sh
# 1. Node.js 22 (Homebrew ; nvm ou le .pkg de nodejs.org conviennent aussi)
brew install node@22
brew link --overwrite node@22
node -v                         # doit afficher v22.12 ou plus

# 2. pnpm, à la version fixée dans package.json (fourni par Node via corepack)
corepack enable

# 3. Le projet
git clone https://github.com/Neptune2k21/m1-clean-code.git
cd m1-clean-code
pnpm install --frozen-lockfile
pnpm start
```

| Service | Adresse | Lancer seul |
| --- | --- | --- |
| Client React | http://localhost:5173 | `make client` ou `pnpm --filter ./src/client start` |
| API NestJS | http://localhost:8080 | `make start` ou `pnpm --filter ./src/api start` |

Si le port 5173 est pris, Vite en choisit un autre et l'affiche dans le terminal. Le port 8080 est imposé par le
Swagger et doit être libre. Une fois les deux serveurs lancés, `pnpm test:start` vérifie depuis un second
terminal qu'ils répondent.

### Brancher notre client sur un autre back

Notre client appelle `http://localhost:8080` par défaut. Pour viser un autre serveur, par exemple celui de
l'examinateur ou un mock Prism, créer `src/client/.env.local` puis relancer Vite :

```sh
VITE_API_URL=http://localhost:8080
```

Dans l'autre sens, n'importe quel front peut appeler notre API : elle écoute sur 8080 et autorise toutes les
origines (CORS).

## Tests et couverture

```sh
pnpm test:cov    # tests unitaires des deux applications + couverture
pnpm test:e2e    # API démarrée en mémoire, réponses validées contre le Swagger
make check       # côté API : lint, règles d'architecture, tests, build
make client-lint client-coverage client-build   # la même chose côté client
```

Notre couverture, couche par couche :

<!-- stats:coverage:start -->
| Application | Partie | Fichiers | Lignes | Branches |
| --- | --- | ---: | ---: | ---: |
| **API** | `domain`, règles métier | 17 | 100 % (209/209) | 98,6 % (71/72) |
|  | `application`, cas d'usage | 8 | 100 % (59/59) | 100 % (17/17) |
|  | `adapters/primary`, HTTP | 9 | 100 % (62/62) | 88,5 % (31/35) |
|  | `adapters/secondary`, stockage, horloge, UUID | 6 | 100 % (39/39) | 100 % (10/10) |
| | **Total API** | 40 | **100 %** | **96,2 %** |
| **Client** | `features`, écrans | 15 | 100 % (108/108) | 100 % (48/48) |
|  | `api`, port et adaptateur HTTP | 3 | 100 % (22/22) | 100 % (17/17) |
|  | `domain`, mise en forme | 6 | 100 % (22/22) | 100 % (4/4) |
|  | `App.tsx`, navigation | 1 | 100 % (6/6) | 100 % (2/2) |
| | **Total Client** | 25 | **100 %** | **100 %** |
<!-- stats:coverage:end -->

<sub>Ce tableau et les badges du haut sont générés à partir des rapports Vitest par `node scripts/readme-stats.mjs`. La CI relance les tests et échoue si le README ne correspond plus. Dans `adapters/primary`, les branches non couvertes sont celles que TypeScript génère pour les métadonnées des décorateurs NestJS, pas du code qu'on a écrit.</sub>

Les rapports HTML détaillés sont dans `src/api/coverage/index.html` et `src/client/coverage/index.html`.

Nos tests suivent la forme de l'architecture :

- **domaine** : tests purs, sans mock, un fichier par value object ou agrégat ;
- **cas d'usage** : vrais repositories en mémoire, horloge et générateur d'identifiants contrôlés (`test/unit/application/fakes`) ;
- **contrôleurs** : application NestJS de test interrogée avec supertest (codes HTTP, corps, erreurs) ;
- **e2e** : chaque réponse est validée contre le schéma du Swagger (`test/openapi-response.e2e-spec.ts`) ;
- **architecture** : `test/architecture` prouve que chaque règle de dépendance détecte bien une violation ;
- **client** : composants rendus avec un faux `ReviewApi`, sans serveur.

## Architecture

<p align="center"><img src="docs/architecture/02-hexagone-api.png" alt="Architecture hexagonale de l'API" width="100%"></p>

Le détail est dans **[ARCHITECTURE.md](ARCHITECTURE.md)** : huit schémas, chacun suivi des choix qu'on a faits et
de leur raison. Les PNG sont dans [docs/architecture](docs/architecture).

1. [Vue d'ensemble](ARCHITECTURE.md#1-vue-densemble) : deux applications et un contrat
2. [API hexagonale](ARCHITECTURE.md#2-api--architecture-hexagonale) : ports, adaptateurs, racine de composition
3. [Modèle du domaine](ARCHITECTURE.md#3-modèle-du-domaine) : agrégats, value objects, stratégies
4. [Règles métier](ARCHITECTURE.md#4-règles-métier) : niveaux, écart, calendrier
5. [Séquence d'une revue](ARCHITECTURE.md#5-séquence-dune-revue) : du clic à la sauvegarde
6. [Authentification et rappels](ARCHITECTURE.md#6-authentification-et-rappels) : architecture seule
7. [Client React](ARCHITECTURE.md#7-client-react) : écrans, port `ReviewApi`, adaptateurs
8. [Modèle de données](ARCHITECTURE.md#8-modèle-de-données) : ERD de ce que stockent nos repositories

## Structure du dépôt

```text
.
├── docs/
│   ├── api/Swagger.yaml          contrat OpenAPI fourni avec le sujet
│   └── architecture/             les schémas (PNG)
├── scripts/readme-stats.mjs      chiffres des tests et de la couverture du README
├── src/
│   ├── api/                      NestJS
│   │   ├── src/domain/           règles métier, TypeScript pur
│   │   ├── src/application/      cas d'usage + ports
│   │   ├── src/adapters/         primary (HTTP) et secondary (mémoire, horloge, UUID)
│   │   ├── src/app.module.ts     racine de composition
│   │   └── test/                 unit, e2e, architecture
│   └── client/                   React + Vite
│       └── src/                  features/, domain/, api/
├── tests/start.test.mjs          vérification des deux serveurs lancés
├── ARCHITECTURE.md
├── CONTRIBUTING.md
└── Makefile
```

## Contribuer

Nos conventions de branche et de commit, les vérifications avant une PR, et la marche à suivre pour ajouter une
métrique, une route ou un écran sont dans **[CONTRIBUTING.md](CONTRIBUTING.md)**.
