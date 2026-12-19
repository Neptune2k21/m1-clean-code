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

## Vérifications

| Commande | Effet |
| --- | --- |
| `pnpm test` | Tests unitaires Vitest des deux applications |
| `pnpm test:cov` | Couverture des tests |
| `pnpm lint` | Oxlint pour l’API et ESLint pour le client |
| `pnpm --filter ./src/api archi` | Règles de l’architecture hexagonale de l’API (dependency-cruiser, voir `src/api/.dependency-cruiser.mjs`) |
| `pnpm build` | Compilation des deux applications |
| `pnpm test:start` | Vérification HTTP dans un second terminal une fois les deux serveurs prêts sur leurs ports par défaut |
