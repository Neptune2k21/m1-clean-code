# Architecture des rappels de revue

ARCHI-2 définit la préférence horaire du propriétaire et le port sortant de
planification. Le schéma montre les dépendances du code et les deux composants
futurs qui utiliseront ce port.

```mermaid
flowchart LR
    subgraph domain["Domaine"]
        owner["OwnerId"]
        time["ReviewReminderTime · HH:mm"]
    end
    subgraph application["Application"]
        preference["ReviewReminderPreference"]
        scheduler["Port sortant · ReviewReminderScheduler"]
        useCase["Futur cas d’usage de gestion des rappels"]
    end
    subgraph infrastructure["Infrastructure"]
        adapter["Futur adaptateur de planification"]
    end
    preference --> owner
    preference --> time
    scheduler --> owner
    scheduler --> time
    useCase -.->|lit| preference
    useCase -.->|appelle| scheduler
    adapter -.->|implémente| scheduler
```

`ReviewReminderPreference` associe un `OwnerId` à une heure locale
`ReviewReminderTime`. Une valeur `null` signifie que le propriétaire n’a pas
encore choisi d’heure. Le futur cas d’usage pourra appeler
`schedule(ownerId, time)` après avoir obtenu une heure validée.

Le choix du fuseau horaire, de la cadence, du canal et du traitement des
changements d’heure sera défini lors de l’implémentation. Le stockage de la
préférence et le branchement du port dans NestJS font partie de cette étape
future. Le contrat HTTP reste celui du [Swagger](../api/Swagger.yaml).
