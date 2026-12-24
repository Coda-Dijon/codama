# Algo Wars 2 : piles et comptages

### Tu empiles R2-D2, C-3PO puis BB-8. Lequel sort en premier ?
```java
var pile = new ArrayDeque<String>();
pile.push("R2-D2");
pile.push("C-3PO");
pile.push("BB-8");
var premier = pile.pop();
```
---
**BB-8** : dans une pile, le dernier arrivé est le premier sorti (LIFO).
> 💡 Pense à une pile d'assiettes.

### Pour compter combien de fois chaque mot apparaît, quelle structure choisir ?
Un **dictionnaire** : le mot comme clé, le nombre d'apparitions comme valeur.

### Tu comptes des mots avec un dictionnaire. Que faire quand un mot arrive pour la première fois ?
Il n'a pas encore de valeur : pars de **`0`**, puis ajoute 1.
```php
foreach (["a", "b", "a"] as $mot) {
    $compte[$mot] = ($compte[$mot] ?? 0) + 1;
}
```
> 💡 Oublier ce cas donne souvent une erreur ou un résultat vide.

### Comment supprimer les doublons sans comparer chaque nom à tous les autres ?
Avec un **ensemble** (`Set`), qui dit tout de suite si un nom est déjà connu.
Sur 10 000 noms, tu évites des millions de comparaisons.
