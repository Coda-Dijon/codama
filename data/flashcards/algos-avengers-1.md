# Avengers 1 : premières boucles

### En C, tu lances `./programme Thor "Iron Man"`. Que vaut `argc` ?
```c
int main(int argc, char *argv[]) {
    printf("%d\n", argc);
}
```
---
**`3`** : le nom du programme compte pour un, et les guillemets gardent « Iron Man » en un seul argument.
> 💡 Les arguments de l'utilisateur commencent donc à `argv[1]`.

### Tu cherches un maximum. Avec quelle valeur démarrer ?
```php
$temperatures = [-12, -3, -8];
$max = 0;
foreach ($temperatures as $t) {
    if ($t > $max) $max = $t;
}
```
---
Avec le **premier élément** du tableau, pas avec `0`.
Ici, toutes les valeurs sont négatives : `$max` reste à `0`, qui n'est même pas dans le tableau. Et pense au tableau vide avant tout.

### Tu cherches un nom dans une liste. Quand peux-tu dire qu'il n'y est pas ?
Seulement **après la boucle**, quand tout a été comparé.
En revanche, dès que tu le trouves, tu peux t'arrêter : inutile de lire la suite.

### En C, pourquoi ne pas comparer deux textes avec `==` ?
```c
char a[] = "Thor";
char b[] = "Thor";
printf("%d\n", a == b);
```
---
`==` compare leurs **adresses** en mémoire, pas leurs lettres : ce code affiche `0`, c'est-à-dire faux.
Utilise `strcmp(a, b) == 0` pour savoir si deux textes sont identiques.

### En C, pourquoi une moyenne peut-elle perdre ses décimales ?
```c
int total = 5, nombre = 2;
double moyenne = total / nombre;
```
---
Entre deux entiers, la division est **entière** : `moyenne` vaut `2.0`, pas `2.5`.
Convertis l'un des deux avant de diviser : `(double) total / nombre`.
