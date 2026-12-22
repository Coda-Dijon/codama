# DOOM Fire

### Une grille est rangée dans un tableau à une dimension. Où est la case `(2, 1)` si la largeur vaut 4 ?
À l'index **`6`** : `y × largeur + x`, donc `1 × 4 + 2`.

### Que vaut `3 & 1` ? Et `2 & 1` ?
`1`, puis `0`. Le ET binaire avec 1 dit si un nombre est **impair**.

### Comment tester un algorithme qui lance un dé ?
En lui **donnant** le dé. Dans les tests, tu passes un dé truqué dont tu choisis les valeurs.
Le résultat devient prévisible.

### Qu'est-ce qu'une fonction pure ?
Une fonction qui ne modifie rien autour d'elle et dont le résultat ne dépend **que de ses paramètres**.
Elle se teste donc sans rien préparer d'autre.

### Dans une simulation sur une grille, pourquoi lire l'ancienne grille et écrire dans une nouvelle ?
Sinon, une case déjà modifiée servirait de source **pendant la même étape**.
Le résultat dépendrait alors de l'ordre de parcours.

### Qu'est-ce qu'un comportement émergent ?
Un résultat complexe que **personne n'a codé** : il naît d'une petite règle locale appliquée partout.
Le jeu de la vie en est l'exemple le plus connu.

### Le résultat d'une fonction dépend du hasard. Que peux-tu quand même vérifier ?
Des **propriétés** : la taille du résultat, ses valeurs minimale et maximale, ce qui ne doit jamais changer.

### Une image de 4 × 3 pixels est stockée en RGBA. Combien d'octets occupe-t-elle ?
**`48`** : 12 pixels, avec 4 octets chacun (rouge, vert, bleu, opacité).
> 💡 Avec une opacité oubliée à 0, l'image est transparente.
