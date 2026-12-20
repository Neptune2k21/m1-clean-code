# Architecture de l’authentification

Issue #27

## Architecture actuelle

Les cas d’usage qui manipulent les fiches et les sessions reçoivent leur identité via `CurrentUserProvider`. L’adaptateur `DefaultUserProvider` retourne l’`OwnerId` fourni à sa construction. Le montage des tests HTTP utilise déjà cet adaptateur. Le câblage dans le module NestJS principal relève de l’issue #23.

```mermaid
flowchart LR
  Tests["Montage des tests HTTP"] -->|injecte OwnerId| Default["DefaultUserProvider"]
  Default -. implémente .-> Port["CurrentUserProvider"]
  HTTP["Contrôleurs NestJS"] --> App["Cas d’usage des fiches et sessions"]
  App -->|demande l’identité| Port
  App --> Domain["ReviewCard et ReviewSession · OwnerId"]
```

## Architecture hypothétique avec une authentification réelle

Si l’application utilisait une authentification JWT, un guard NestJS vérifierait le jeton via le port `Authenticator`. Après validation, il placerait l’`OwnerId` dans le contexte de la requête. Un fournisseur d’identité par requête le transmettrait aux cas d’usage. Le contrôle de propriété resterait dans le cœur applicatif.

```mermaid
flowchart LR
  Front["Front React"] -->|requête avec jeton| Guard["Guard NestJS"]
  Guard -->|vérifie le jeton| Auth["Port Authenticator"]
  JWT["Adaptateur JWT"] -. implémente .-> Auth
  Guard -->|jeton refusé| Reject["HTTP 401"]
  Guard -->|identité vérifiée| Context["Contexte de la requête · OwnerId"]
  Guard -->|requête autorisée| HTTP["Contrôleurs NestJS"]
  HTTP --> App["Cas d’usage des fiches et sessions"]
  App -->|demande l’identité| Port["CurrentUserProvider"]
  RequestUser["Fournisseur par requête"] -. implémente .-> Port
  RequestUser -->|lit OwnerId| Context
  App --> Domain["ReviewCard et ReviewSession · OwnerId"]
```
