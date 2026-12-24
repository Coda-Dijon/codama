# Avengers 3 : récursivité et mémoire

### Quels sont les deux ingrédients d'une fonction récursive ?
Un **cas de base**, qui répond tout de suite, et un appel sur un problème **plus petit**.
S'il manque l'un des deux, elle ne s'arrête jamais.

### Que se passe-t-il si tu oublies le `free` d'un `malloc` ?
Une **fuite mémoire** : la place reste réservée alors que plus personne ne s'en sert.
> 💡 Chaque `malloc` a son `free`, comme chaque parenthèse ouverte a sa fermante.

### Avec 60 caractères possibles, combien de mots de passe de longueur 3 ?
`60³ = 216 000`. Un caractère de plus et il y en a **60 fois plus**.
C'est pour cela qu'un mot de passe long résiste mieux qu'un mot de passe compliqué mais court.

### On te donne le hash d'un mot de passe. Comment retrouver le mot de passe ?
Un hash ne se remonte pas à l'envers. Il faut **essayer des candidats** : on calcule le hash de chacun, et on compare.

### Tu as deux vérifications à faire, une rapide et une lente. Par laquelle commencer ?
Par la **rapide** : elle élimine déjà beaucoup de candidats, et la lente ne tourne que sur ceux qui restent.
