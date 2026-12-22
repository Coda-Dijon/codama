# Mars Rover

### Qu'est-ce qu'une grille toroïdale ?
Une grille **sans bord** : qui sort à droite réapparaît à gauche, qui sort en haut réapparaît en bas.
Comme dans certains vieux jeux vidéo.

### Des cases sont numérotées de 0 à 5 inclus. Combien y en a-t-il ?
**6** : `dernier - premier + 1`.
> 💡 Oublier le `+ 1` est une erreur très fréquente.

### Pourquoi `-1 % 6` peut-il te surprendre ?
En JavaScript, Java, C et PHP, il vaut **`-1`**, pas `5`.
On ajoute donc la taille avant le modulo : `(x + 6) % 6`.
> 💡 Python, lui, renvoie `5`.

### Un personnage tourne à droite ou à gauche. Comment gérer nord, est, sud et ouest sans huit `if` ?
Range les directions dans l'ordre `N, E, S, W`.
Tourner à droite **avance d'un cran**, tourner à gauche recule d'un cran, et on boucle au bout.

### Une instruction invalide arrive au milieu d'une série. Que faire ?
Deux choix se défendent :
- tout refuser **avant** de commencer ;
- s'arrêter à l'endroit de l'erreur.

Choisis avec le métier, puis écris-le dans un test.
