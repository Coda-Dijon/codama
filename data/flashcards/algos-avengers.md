# Avengers: CDays

### En C, tu lances `./programme Thor "Iron Man"`. Que vaut `argc` ?
**`3`** : le nom du programme compte pour un, et les guillemets gardent « Iron Man » en un seul argument.
> 💡 Les arguments de l'utilisateur commencent donc à `argv[1]`.

### Tu cherches un maximum. Avec quelle valeur démarrer ?
Avec le **premier élément** du tableau, pas avec `0`.
Sinon, le résultat est faux si toutes les valeurs sont négatives. Et pense au tableau vide avant tout.

### Comment une boucle sait-elle qu'une chaîne C est finie ?
Elle rencontre le caractère **`'\0'`**.
« Thor » occupe donc 5 cases en mémoire, alors que `strlen` renvoie `4`.

### Que veut dire modifier un tableau « en place » ?
Changer **directement** le tableau reçu, sans en créer un autre.
L'appelant voit donc la modification, et la fonction n'a rien à renvoyer.

### Quels sont les deux ingrédients d'une fonction récursive ?
Un **cas de base**, qui répond tout de suite, et un appel sur un problème **plus petit**.
S'il manque l'un des deux, elle ne s'arrête jamais.

### En C, pourquoi une moyenne peut-elle perdre ses décimales ?
Entre deux entiers, la division est **entière** : `5 / 2` vaut `2`.
Convertis l'un des deux en `double` avant de diviser.

### Pour inverser une chaîne de 5 caractères, combien d'échanges faut-il ?
**2** : le caractère du milieu reste en place.
Si tu continues jusqu'au bout, tu échanges tout deux fois et tu retrouves le texte de départ.

### Pourquoi faut-il une variable temporaire pour échanger deux valeurs ?
Après `a = b`, l'ancienne valeur de `a` est **perdue**.
On la met de côté avant : `tmp = a; a = b; b = tmp;`.

### Comment une fonction C « renvoie »-t-elle une liste ?
L'appelant fournit un tableau `out`, la fonction le **remplit** et renvoie le nombre d'éléments écrits.
En Java ou en PHP, tu renverrais simplement une liste.

### Que se passe-t-il si tu oublies le `free` d'un `malloc` ?
Une **fuite mémoire** : la place reste réservée alors que plus personne ne s'en sert.
> 💡 Chaque `malloc` a son `free`, comme chaque parenthèse ouverte a sa fermante.

### Avec 60 caractères possibles, combien de mots de passe de longueur 3 ?
`60³ = 216 000`. Un caractère de plus et il y en a **60 fois plus**.
C'est pour cela qu'un mot de passe long résiste mieux qu'un mot de passe compliqué mais court.
