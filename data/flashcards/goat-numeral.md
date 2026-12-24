# Goat Numeral

### Convertir un nombre en chiffres romains : quelle idée fait disparaître presque tous les `if` ?
Traiter `IV`, `IX`, `XL`, `XC`, `CD` et `CM` comme des **symboles à part entière**.
Avec les sept lettres, cela fait une table de 13 lignes et une seule boucle.

### Qu'est-ce qu'un algorithme glouton ?
Un algorithme qui prend à chaque étape **le meilleur choix immédiat**, sans revenir en arrière.
```python
def rendre(reste, pieces):  # de la plus grande à la plus petite
    rendu = []
    for piece in pieces:
        while reste >= piece:
            rendu.append(piece)
            reste -= piece
    return rendu
```
> 💡 Rapide, mais pas toujours optimal : `rendre(6, [4, 3, 1])` donne `4, 1, 1` au lieu de `3, 3`.

### Tu découpes un code source et tu cherches les symboles `<` et `<=`. Quel est le piège ?
```javascript
"a <= b".match(/<|<=/)[0];
```
---
L'un est le **début** de l'autre : ce code trouve `<`, pas `<=`.
Il faut essayer les symboles les plus longs d'abord : `/<=|</`.

### Deux fonctions font l'inverse l'une de l'autre. Quelle propriété tester ?
L'**aller-retour** : il redonne la valeur de départ.
```ruby
100.times do
  n = rand(1_000_000)
  raise "Cassé pour #{n}" unless n.to_s(2).to_i(2) == n
end
```
Un seul test couvre ainsi beaucoup de valeurs.
