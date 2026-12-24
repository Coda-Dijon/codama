# Avengers 2 : tris et textes

### Comment une boucle sait-elle qu'une chaîne C est finie ?
Elle rencontre le caractère **`'\0'`**.
« Thor » occupe donc 5 cases en mémoire, alors que `strlen` renvoie `4`.

### Que veut dire modifier un tableau « en place » ?
Changer **directement** le tableau reçu, sans en créer un autre.
L'appelant voit donc la modification, et la fonction n'a rien à renvoyer.

### Pourquoi faut-il une variable temporaire pour échanger deux valeurs ?
Après `a = b`, l'ancienne valeur de `a` est **perdue**.
On la met de côté avant : `tmp = a; a = b; b = tmp;`.

### Pour inverser une chaîne de 5 caractères, combien d'échanges faut-il ?
**2** : le caractère du milieu reste en place.
Si tu continues jusqu'au bout, tu échanges tout deux fois et tu retrouves le texte de départ.

### Comment une fonction C « renvoie »-t-elle une liste ?
L'appelant fournit un tableau `out`, la fonction le **remplit** et renvoie le nombre d'éléments écrits.
En Java ou en PHP, tu renverrais simplement une liste.
