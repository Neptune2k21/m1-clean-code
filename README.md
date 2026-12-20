# M1 Clean Code

Le dépôt réunit une API NestJS dans `src/api` et un client React + Vite dans `src/client`.

## Démarrage

Avec Node.js 22.12+ et pnpm 10.30.1, exécuter depuis la racine du dépôt

```sh
pnpm install --frozen-lockfile
pnpm start
```

Ouvrir [le client React](http://localhost:5173) et [l’API](http://localhost:3000). Si le port 5173 est occupé, Vite affiche le port choisi dans le terminal. Ctrl+C arrête les deux serveurs.

Pour démarrer une seule application, utiliser `pnpm --filter ./src/client start` ou `pnpm --filter ./src/api start`.

## Configurer le client de revue

Le client utilise `http://localhost:8080` par défaut. Pour cibler le serveur NestJS
local actuel, définir `VITE_API_URL=http://localhost:3000` dans `src/client/.env.local`.
Redémarrer Vite après un changement de configuration ou reconstruire le client pour la production.

Pour simuler les six opérations sans attendre les routes NestJS, lancer Prism
depuis le dossier contenant le fichier Swagger fourni avec le sujet.

```sh
npx @stoplight/prism-cli mock Swagger.yaml --port 4010
```

Définir alors `VITE_API_URL=http://127.0.0.1:4010` et relancer le client.
Prism renvoie des exemples et ne conserve pas les fiches créées.
Dans les composants React, utiliser `useReviewApi()` pour accéder au port injecté dans `main.tsx`.

## Architecture

- [Rappels de revue](docs/architecture/review-reminders.md)

## Vérifications

| Commande | Effet |
| --- | --- |
| `pnpm test` | Tests unitaires Vitest des deux applications |
| `pnpm test:cov` | Couverture des tests |
| `pnpm lint` | Oxlint pour l’API et ESLint pour le client |
| `pnpm --filter ./src/api archi` | Règles de l’architecture hexagonale de l’API (dependency-cruiser, voir `src/api/.dependency-cruiser.mjs`) |
| `pnpm build` | Compilation des deux applications |
| `pnpm test:start` | Vérification HTTP dans un second terminal une fois les deux serveurs prêts sur leurs ports par défaut |
