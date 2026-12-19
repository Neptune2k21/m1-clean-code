# Développer sur M1 Clean Code

## Installation

Utiliser Node.js 22.12 ou supérieur avec npm. Depuis la racine, exécuter `pnpm install --frozen-lockfile`. Si pnpm manque, utiliser `npx --yes pnpm@10.30.1 install --frozen-lockfile`. Sous PowerShell, utiliser `npm.cmd` et `npx.cmd` si les scripts PowerShell sont bloqués.

La racine et chaque application ont leur propre fichier `pnpm-lock.yaml`. Pour ajouter une dépendance, utiliser par exemple `pnpm --filter ./src/client add <paquet>` et versionner le lockfile avec le manifeste.

## Démarrage

Lancer `npm run start` à la racine. Vite sert le client sur http://localhost:5173 et NestJS répond à `GET http://localhost:3000/` par `Bienvenue sur l'API Clean Code`. Ctrl+C arrête les deux processus. Si 5173 est occupé, consulter le port choisi par Vite dans le terminal. La variable `PORT` permet de changer le port de l’API.

Une fois les serveurs prêts avec les ports par défaut, lancer `npm run test:start` dans un second terminal pour vérifier les deux réponses HTTP.

## URL de l’API côté client

Copier `src/client/.env.example` dans `src/client/.env.local` et adapter `VITE_API_URL` si nécessaire. Relancer Vite après modification. Le code React peut lire cette valeur avec `import.meta.env.VITE_API_URL`. La page initiale ne fait encore aucun appel à l’API.

## Commandes

| Commande à la racine | Effet |
| --- | --- |
| `npm test` | Tests Vitest de chaque application |
| `npm run test:cov` | Rapports dans `src/api/coverage/` et `src/client/coverage/` |
| `npm run test:e2e` | Test HTTP de NestJS avec Supertest, sans serveur externe |
| `npm run lint` | Oxlint sur l’API et ESLint sur le client |
| `npm run format` | Formatage du client avec Prettier |
| `npm run build` | Compilation des deux applications en TypeScript strict |

Dans `src/api/` ou `src/client/`, les commandes de démarrage, de test et de couverture ciblent l’application courante.

## TDD obligatoire

Pour chaque comportement, écrire le test, constater l’échec attendu et committer le test seul. Implémenter le minimum, vérifier que les tests passent et committer l’implémentation. Si le code nécessite un refactoring, relancer les tests et créer un commit distinct. Préserver cet historique lors de la fusion pour l’évaluation du projet.
