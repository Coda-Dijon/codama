# Manhattan Distance

### Qu'est-ce qui distingue la distance de Manhattan du vol d'oiseau ?
On ne se déplace que **le long des rues**, à l'horizontale ou à la verticale.
La distance est la somme des deux déplacements, sans diagonale.

### De `(0, 0)` à `(3, 4)` : combien à vol d'oiseau, et combien de Manhattan ?
`5` à vol d'oiseau (Pythagore : `√(9 + 16)`), et **`7`** blocs en suivant les rues.
```python
math.dist((0, 0), (3, 4))    # 5.0
abs(3 - 0) + abs(4 - 0)      # 7
```

### Quelles propriétés toute distance respecte-t-elle, quels que soient les points A et B ?
- `distance(A, A) = 0`.
- `distance(A, B) = distance(B, A)`.
- Passer par un point C n'est jamais plus court que d'aller directement.

### `distance(x1, y1, x2, y2)` : quel risque avec quatre entiers ?
On peut les passer dans le **mauvais ordre** sans que rien ne le signale. Un type `Point` rend l'appel lisible :
```java
record Point(int x, int y) {}

int distance(Point depart, Point arrivee) { … }
```
