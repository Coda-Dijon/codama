# Prime numbers

### Qu'est-ce qu'un nombre premier ?
Un entier **supérieur à 1** qui n'est divisible que par 1 et par lui-même.
`5`, `7` et `13` sont premiers. `4`, `6` et `8` ne le sont pas.

### `0`, `1` et `2` : lesquels sont des nombres premiers ?
Seulement `2`, et c'est le **seul nombre premier pair**.
`0` et `1` ne sont pas premiers.
> 💡 Écris un test pour chacun : ce sont les cas qu'on oublie.

### Comment savoir si un nombre en divise un autre ?
Avec le **modulo** (`%`), le reste de la division entière.
`15 % 3` vaut `0`, donc 3 divise 15. `15 % 4` vaut `3`, donc 4 ne divise pas 15.

### `91` est-il premier ?
Non : `91 = 7 × 13`.
Un nombre impair qui n'est pas dans la table de 3 ou de 5 peut quand même avoir un diviseur.

### Que veut dire « un algorithme en O(n) » ?
Que le nombre d'opérations grandit **au même rythme** que `n`.
Si `n` est dix fois plus grand, le calcul demande environ dix fois plus d'étapes.

### Pour chercher les diviseurs de `n`, pourquoi peut-on s'arrêter à sa racine carrée ?
Les diviseurs vont **par paires** : si `a × b = n`, l'un des deux est forcément plus petit ou égal à `√n`.
Si tu n'as rien trouvé jusque-là, il n'y a rien à trouver après.

### Pour savoir que `97` est premier, jusqu'à quel diviseur faut-il aller ?
Jusqu'à `9`, car `10 × 10 = 100` dépasse déjà 97.
Tester `2`, `3`, `5` et `7` suffit même, puisque les autres sont des multiples de ceux-là.

### Pour savoir si `1 000 003` est premier, combien d'essais gagnes-tu en t'arrêtant à sa racine carrée ?
Tu passes d'environ **un million** d'essais à environ **mille**.
La complexité passe de `O(n)` à `O(√n)` : plus le nombre est grand, plus l'écart se creuse.

### Tu cherches si `n` est premier. `i < √n` ou `i <= √n` : quel nombre révèle l'erreur ?
Un **carré parfait**, comme `9`, `25` ou `49`.
Avec `<`, tu t'arrêtes avant `3` pour `9` et tu le déclares premier à tort.

### Une boucle s'arrête à `√n`. Comment éviter de calculer la racine carrée ?
Compare `i * i <= n` : tu restes avec des entiers, sans arrondi.
> 💡 Attention au dépassement de capacité si `n` est proche du plus grand entier du langage.
