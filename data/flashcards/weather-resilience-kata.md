# Météo Express

### Un appel réseau échoue. Échec transitoire ou définitif : comment les distinguer ?
Un échec **transitoire** peut disparaître tout seul : coupure réseau, serveur surchargé.
Un échec **définitif** se répétera à l'identique : une ville qui n'existe pas.

### `400`, `404`, `429` ou `503` : lesquels vaut-il la peine de retenter ?
**`429`** et **`503`** : le serveur est débordé pour l'instant.
`400` et `404` disent que la requête elle-même pose problème : elle échouera encore.

### Que veut dire « idempotent » ?
```python
invites = {"Zoé"}
invites.add("Max")
invites.add("Max")
```
---
Le faire plusieurs fois a le **même effet** qu'une seule fois : cet ensemble contient deux personnes, pas trois.
Débiter une carte ne l'est pas : attention avant de recommencer.

### Qu'est-ce qu'un décorateur ?
Un objet, ou une fonction, qui en **enveloppe** un autre de même forme et lui ajoute un comportement.
```typescript
type Client = (url: string) => string;
const avecJournal = (client: Client): Client => (url) => {
  console.log("Appel de", url);
  return client(url);
};
```

### Comment tester un délai de 30 secondes sans attendre 30 secondes ?
En injectant une fausse **horloge** que le test avance à la main.
```javascript
let maintenant = 0;
const cache = creerCache({ horloge: () => maintenant });
maintenant += 30_000; // 30 secondes « passent » d'un coup
```
Même idée pour les pauses : une fausse attente note les durées sans dormir.

### 40 % d'appels en échec, 3 tentatives indépendantes. Quel risque que tout échoue ?
**6,4 %** : `0,4 × 0,4 × 0,4`.
> 💡 Ce calcul ne tient que pour des échecs indépendants. Pendant une vraie panne, les trois tentatives échouent ensemble.

### Entre deux tentatives, on attend 100, 200 puis 400 ms. Pourquoi augmenter à chaque fois ?
```java
for (int essai = 0; essai < 3; essai++) {
    long pause = 100L << essai; // 100, 200, 400
}
```
---
Pour laisser au serveur de plus en plus de temps pour **récupérer**.
Retenter aussitôt charge encore plus un service déjà en difficulté.

### À quoi sert l'aléa (jitter) ajouté au délai entre deux tentatives ?
À **désynchroniser** les clients.
Sans lui, tous ceux qui ont échoué ensemble réessaient ensemble, et provoquent une nouvelle vague.

### Quels sont les trois états d'un circuit breaker ?
- **Closed** : les appels passent.
- **Open** : ils échouent tout de suite, sans solliciter le service.
- **Half-Open** : après un délai, un appel d'essai décide de la suite.

### Retry ou circuit breaker : lequel pour quelle panne ?
Le **retry** répond à un échec passager.
Le **circuit breaker** répond à une panne qui dure : il arrête d'insister. Ils se complètent.

### Pourquoi placer le circuit breaker autour du retry ?
Il compte la séquence entière comme **un seul** résultat.
À l'intérieur, chaque tentative ratée ferait monter son compteur, même si la suivante réussit.

### Que perd-on en basculant sur un service de secours ?
```javascript
const meteo = await principal().catch(() => secours());
```
---
Souvent de la **précision** : ses données peuvent être plus anciennes ou moins complètes.
Une réponse dégradée vaut souvent mieux qu'une erreur, à condition de le savoir. Pense à le signaler et à le mesurer.
