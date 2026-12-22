# No More Loops

### Quelles façons de parcourir une liste connais-tu, en plus de `for (int i…)` ?
- Le **for-each**, qui donne directement chaque élément.
- La **délégation** à une méthode comme `forEach`.
- La **récursivité**, une fonction qui s'appelle elle-même.

### Qu'est-ce qu'un `Consumer` en Java ?
Une fonction qui **reçoit une valeur et ne renvoie rien**.
Elle dit quoi faire de chaque élément : l'afficher, l'ajouter à une liste…

### `for (int i = 0; i < 5; i++)` : quelles valeurs prend `i` ?
`0, 1, 2, 3, 4`. Le `5` est **exclu**.
> 💡 L'erreur d'un cran, avec `<=` à la place de `<`, est l'une des plus fréquentes en programmation.

### En TDD, pourquoi faire passer un seul test à la fois ?
Tu sais toujours **quelle ligne** a fait passer ou casser le test.
Penser aux cas suivants trop tôt pousse à compliquer la solution du moment.

### Que gagne-t-on à passer de la boucle indexée au for-each ?
Plus d'indice, donc plus d'erreur d'indice.
On perd la **position** : si tu en as besoin, la boucle indexée reste un bon choix.

### Pourquoi rendre générique une méthode qui parcourt une liste ?
Parcourir une liste ne dépend pas du **type** de ses éléments.
Avec `<T>`, une seule méthode sert pour des nombres comme pour des lettres, et le compilateur vérifie les types.

### Quel est le risque de la récursivité sur une très longue liste ?
Une **StackOverflowError** : chaque appel occupe une place dans la pile, et elle est limitée.
En Java, chaque appel compte : le langage ne transforme pas la récursion terminale en boucle.

### Remplacer un `for` par `forEach`, est-ce vraiment « ne plus faire de boucle » ?
La boucle existe toujours, mais **ailleurs** : dans la bibliothèque standard.
Ton code ne dit plus comment parcourir, seulement quoi faire.
