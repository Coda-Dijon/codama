# Avengers 2 : tris et textes

### Comment une boucle sait-elle qu'une chaîne C est finie ?
Elle rencontre le caractère **`'\0'`**, ajouté à la fin du texte.
```c
char nom[] = "Thor";
for (int i = 0; nom[i] != '\0'; i++)
    printf("%c-", nom[i]);
```
« Thor » occupe donc 5 cases en mémoire, alors que `strlen` renvoie `4`.

### Que veut dire modifier un tableau « en place » ?
```javascript
const ages = [30, 10, 20];
const tries = ages.sort((a, b) => a - b);
console.log(ages[0]);
```
---
Changer **directement** le tableau reçu, sans en créer un autre.
`sort` le fait : ce code affiche `10`, car `ages` aussi est trié.
> 💡 En JavaScript, `toSorted` renvoie un nouveau tableau et laisse l'original intact.

### Pourquoi faut-il une variable temporaire pour échanger deux valeurs ?
```php
$a = 1;
$b = 2;
$a = $b;
$b = $a;
```
---
Après `$a = $b`, l'ancienne valeur de `$a` est **perdue** : les deux variables valent `2`.
On la met de côté avant : `$tmp = $a; $a = $b; $b = $tmp;`.

### Pour inverser une chaîne de 5 caractères, combien d'échanges faut-il ?
**2** : le caractère du milieu reste en place.
Si tu continues jusqu'au bout, tu échanges tout deux fois et tu retrouves le texte de départ.

### Comment une fonction C « renvoie »-t-elle une liste ?
L'appelant fournit un tableau `out`, la fonction le **remplit** et renvoie le nombre d'éléments écrits.
En Java ou en PHP, tu renverrais simplement une liste.
