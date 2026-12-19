# Développer sur M1 Clean Code

## Installation

Utiliser Node.js 22.12 ou supérieur avec npm. Depuis la racine, exécuter `pnpm install --frozen-lockfile`. Si pnpm manque, utiliser `npx --yes pnpm@10.30.1 install --frozen-lockfile`. Sous PowerShell, utiliser `npm.cmd` et `npx.cmd` si les scripts PowerShell sont bloqués.

Les deux applications partagent le fichier `pnpm-lock.yaml`. Pour ajouter une dépendance, utiliser par exemple `pnpm --filter ./front add <paquet>` et versionner le lockfile avec le manifeste.

## Démarrage

Lancer `npm run start` à la racine. Vite sert le client sur http://localhost:5173 et NestJS répond à `GET http://localhost:8080/` par `Api Clean Code`. Ctrl+C arrête les deux processus. Libérer le port 5173 si Vite signale un conflit. La variable `PORT` permet de changer le port de l’API.

Une fois les serveurs prêts avec les ports par défaut, lancer `npm run test:start` dans un second terminal pour vérifier les deux réponses HTTP.

## Commandes

| Commande à la racine | Effet |
| --- | --- |
| `npm test` | Tests Jest du back puis Vitest du front |
| `npm run test:cov` | Rapports dans `back/coverage/` et `front/coverage/` |
| `npm run test:e2e` | Test HTTP de NestJS avec Supertest, sans serveur externe |
| `npm run lint` | ESLint sur les deux applications |
| `npm run format` | Formatage des sources et tests avec Prettier |
| `npm run build` | Compilation des deux applications en TypeScript strict |

Dans `back/` ou `front/`, les commandes de démarrage, de test et de couverture ciblent l’application courante. Jest utilise les modules ESM de Node pour NestJS. Le lancement peut afficher un avertissement expérimental.

## TDD obligatoire

Pour chaque comportement, écrire le test, constater l’échec attendu et committer le test seul. Implémenter le minimum, vérifier que les tests passent et committer l’implémentation. Si le code nécessite un refactoring, relancer les tests et créer un commit distinct. Préserver cet historique lors de la fusion pour l’évaluation du projet.
