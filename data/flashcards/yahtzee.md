# Yahtzee

### Comment éviter un `switch` géant ?
Associe chaque cas à **sa règle**, dans un dictionnaire de fonctions.
Ajouter un cas revient alors à ajouter une entrée.

### Pourquoi ne pas renvoyer `0` ou `-1` quand un calcul de score est impossible ?
`0` est un **vrai score** : impossible de distinguer un mauvais résultat d'une erreur.
`-1` se glisse sans bruit dans un total et le fausse.

### Comment rendre une donnée invalide impossible à représenter ?
Avec un **type** qu'on ne peut construire qu'avec des valeurs valables, comme un `Email` ou un `Pourcentage`.
Le reste du code n'a alors plus rien à vérifier.
