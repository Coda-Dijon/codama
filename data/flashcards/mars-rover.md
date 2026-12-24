# Mars Rover

### Qu'est-ce qu'une grille toroïdale ?
Une grille **sans bord** : qui sort à droite réapparaît à gauche, qui sort en haut réapparaît en bas.
Comme dans certains vieux jeux vidéo.

### Des cases sont numérotées de 0 à 5 inclus. Combien y en a-t-il ?
```rust
let cases = (0..=5).count();
```
---
**6** : `dernier - premier + 1`.
> 💡 Oublier le `+ 1` est une erreur très fréquente. En Rust, `0..5` s'arrête à 4, et `0..=5` va jusqu'à 5.

### Pourquoi `-1 % 6` peut-il te surprendre ?
En JavaScript, Java, C et PHP, il vaut **`-1`**, pas `5`. On ajoute donc la taille avant le modulo :
```php
echo -1 % 6;       // -1
echo (-1 + 6) % 6; // 5
```
> 💡 Python et Ruby, eux, renvoient `5`.

### Un personnage tourne à droite ou à gauche. Comment gérer nord, est, sud et ouest sans huit `if` ?
Range les directions dans l'ordre. Tourner à droite **avance d'un cran**, et on boucle au bout.
```ruby
directions = %w[N E S W]
i = directions.index("W")
directions[(i + 1) % 4]  # "N", à droite de l'ouest
directions[(i - 1) % 4]  # "S", à sa gauche
```

### Une instruction invalide arrive au milieu d'une série. Que faire ?
Deux choix se défendent :
- tout refuser **avant** de commencer ;
- s'arrêter à l'endroit de l'erreur.

Choisis avec le métier, puis écris-le dans un test.
