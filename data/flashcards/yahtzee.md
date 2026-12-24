# Yahtzee

### Comment éviter un `switch` géant ?
Associe chaque cas à **sa règle**, dans un dictionnaire de fonctions.
```python
calculs = {
    "+": lambda a, b: a + b,
    "-": lambda a, b: a - b,
}
calculs["-"](5, 3)  # 2
```
Ajouter un cas revient alors à ajouter une entrée.

### Pourquoi ne pas renvoyer `0` ou `-1` quand un calcul de score est impossible ?
`0` est un **vrai score** : impossible de distinguer un mauvais résultat d'une erreur.
`-1` se glisse sans bruit dans un total et le fausse.

### Comment rendre une donnée invalide impossible à représenter ?
Avec un **type** qu'on ne peut construire qu'avec des valeurs valables.
```java
record Pourcentage(int valeur) {
    Pourcentage {
        if (valeur < 0 || valeur > 100)
            throw new IllegalArgumentException("0 à 100");
    }
}
```
Le reste du code n'a alors plus rien à vérifier.
