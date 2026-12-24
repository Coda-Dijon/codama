# Avengers 1 : premières boucles

### En C, tu lances `./programme Thor "Iron Man"`. Que vaut `argc` ?
**`3`** : le nom du programme compte pour un, et les guillemets gardent « Iron Man » en un seul argument.
> 💡 Les arguments de l'utilisateur commencent donc à `argv[1]`.

### Tu cherches un maximum. Avec quelle valeur démarrer ?
Avec le **premier élément** du tableau, pas avec `0`.
Sinon, le résultat est faux si toutes les valeurs sont négatives. Et pense au tableau vide avant tout.

### Tu cherches un nom dans une liste. Quand peux-tu dire qu'il n'y est pas ?
Seulement **après la boucle**, quand tout a été comparé.
En revanche, dès que tu le trouves, tu peux t'arrêter : inutile de lire la suite.

### En C, pourquoi ne pas comparer deux textes avec `==` ?
`==` compare leurs **adresses** en mémoire, pas leurs lettres.
Utilise `strcmp(a, b) == 0` pour savoir si deux textes sont identiques.

### En C, pourquoi une moyenne peut-elle perdre ses décimales ?
Entre deux entiers, la division est **entière** : `5 / 2` vaut `2`.
Convertis l'un des deux en `double` avant de diviser.
