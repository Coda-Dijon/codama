# Goat Numeral

### Convertir un nombre en chiffres romains : quelle idée fait disparaître presque tous les `if` ?
Traiter `IV`, `IX`, `XL`, `XC`, `CD` et `CM` comme des **symboles à part entière**.
Avec les sept lettres, cela fait une table de 13 lignes et une seule boucle.

### Qu'est-ce qu'un algorithme glouton ?
Un algorithme qui prend à chaque étape **le meilleur choix immédiat**, sans revenir en arrière.
Pour rendre la monnaie : la plus grande pièce qui rentre, puis on recommence avec le reste.
> 💡 C'est simple et rapide, mais pas toujours optimal : avec des pièces de 1, 3 et 4, il rend 6 en trois pièces au lieu de deux.

### Tu découpes un code source et tu cherches les symboles `<` et `<=`. Quel est le piège ?
L'un est le **début** de l'autre : en lisant `<=`, tu pourrais t'arrêter à `<`.
Il faut essayer les symboles les plus longs d'abord.

### Deux fonctions font l'inverse l'une de l'autre. Quelle propriété tester ?
L'**aller-retour** : il redonne la valeur de départ.
```text
decoder(encoder(x)) = x
```
Un seul test couvre ainsi beaucoup de valeurs.
