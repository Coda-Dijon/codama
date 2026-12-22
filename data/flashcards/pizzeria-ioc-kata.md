# Pizzeria du Coin

### Quel problème pose `new StripeGateway()` au milieu d'un service ?
Le service **choisit lui-même** son moyen de paiement. Impossible de le remplacer, dans un test comme en production.

### Que dit le principe d'inversion de dépendance ?
Le code métier et les détails techniques dépendent tous les deux d'**abstractions**.
Un service de commande connaît l'interface `PaymentGateway`, pas la classe qui débite la carte.

### Qu'est-ce qu'une doublure de test ?
Un remplaçant qui respecte **la même interface** que la vraie dépendance.
Par exemple un `Logger` qui range les messages dans une liste, pour les vérifier ensuite.

### Quelles sont les trois façons d'injecter une dépendance ?
- Par **constructeur**.
- Par **propriété** (setter).
- Par **paramètre de méthode**.

### Que doit savoir faire un conteneur IoC, au minimum ?
**Enregistrer** comment créer un objet d'un certain type, et **résoudre** : en fournir un à la demande.

### Dans un conteneur IoC, Singleton, Transient, Scoped : quelle différence ?
- **Singleton** : une seule instance pour tout le monde.
- **Transient** : une nouvelle à chaque demande.
- **Scoped** : une par opération, par exemple une par commande.

### Six commandes simultanées partagent un objet verrouillé 100 ms par sauvegarde. Quelle durée totale ?
Environ **600 ms** : elles attendent chacune leur tour.
Avec un objet par commande, on reste proche de 100 ms.

### Quel risque prends-tu si un repository est recréé à chaque demande (Transient) ?
La perte de **cohérence** : au sein d'une même opération, deux classes reçoivent deux repositories différents.
Ce qui est gardé en mémoire dans l'un n'est pas visible dans l'autre.

### Pourquoi injecter les dépendances obligatoires par le constructeur ?
L'objet ne peut pas exister **sans elles**, et la signature montre tout ce dont il a besoin.
Une liste de paramètres trop longue est aussi un signal : la classe en fait peut-être trop.

### Pourquoi passer l'identifiant d'une requête en paramètre plutôt que dans un champ du service ?
Il change **à chaque appel**.
Dans un champ d'un service partagé, une requête pourrait écraser l'identifiant d'une autre.

### Quelle différence entre un conteneur bien utilisé et un Service Locator ?
L'endroit où l'on appelle `resolve`.
- Seulement au **point de démarrage** (Composition Root) : c'est de l'injection.
- **Au milieu du métier** : c'est un Service Locator, qui cache les dépendances et complique les tests.
