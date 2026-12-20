# Architecture de l’authentification

Issue #27

## Utilisateur par défaut

Le câblage NestJS prévu dans l’issue #23 transmet le même `OwnerId` au fournisseur et aux fiches initiales.

```mermaid
flowchart LR
  Front["Front React"] -->|HTTP| API["Contrôleurs NestJS"]
  API --> App["Cas d’usage des fiches et sessions"]
  App --> Port["CurrentUserProvider"]
  Default["DefaultUserProvider"] -. implémente .-> Port
  Config["OwnerId injecté"] --> Default
  Config --> Seed["seedCards"]
  App --> Domain["ReviewCard et ReviewSession · OwnerId"]
```

## Future authentification JWT

```mermaid
sequenceDiagram
  participant F as Front React
  participant G as Guard NestJS
  participant A as Port Authenticator · adaptateur JWT
  participant C as Contrôleur
  participant U as Cas d’usage
  participant P as CurrentUserProvider · par requête
  F->>G: Requête avec jeton
  G->>A: Vérifie le jeton
  alt Identité vérifiée
    A-->>G: OwnerId
    G->>G: Associe OwnerId à la requête
    G->>C: Transmet la requête
    C->>U: Exécute la demande
    U->>P: currentOwnerId()
    P-->>U: OwnerId de la requête
    U->>U: Applique les règles de propriété
    U-->>C: Résultat
    C-->>F: Réponse HTTP
  else Jeton refusé
    A-->>G: null
    G-->>F: 401
  end
```

Le remplacement du fournisseur conserve les agrégats et leurs règles. `ListMetrics` utilise le catalogue commun et ne demande aucune identité.
