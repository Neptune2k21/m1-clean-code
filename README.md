# M1 Clean Code

Le workspace réunit l’API NestJS dans `src/api/` et le client React + Vite dans `src/client/`.

Avec Node.js 22.12+ et pnpm 10.30.1, lancer à la racine du dépôt

```sh
pnpm install --frozen-lockfile
npm run start
```

Ouvrir [le client React](http://localhost:5173) ou [l’API](http://localhost:3000). Lancer `npm test` et `npm run test:cov` pour tester les deux applications.

Consulter le [guide de développement](docs/setup.md) pour les commandes, les ports et le cycle TDD obligatoire.
