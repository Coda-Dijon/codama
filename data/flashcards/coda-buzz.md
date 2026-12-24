# CodaBuzz

### Que fait chaque personne en pair programming ?
Le **driver** a le clavier et écrit. Le **navigator** relit, réfléchit à la suite et pose des questions.
On échange les rôles souvent.

### Comment tester qu'un nombre est un multiple de 3 ?
Le reste de sa division par 3 vaut zéro : `n % 3 == 0`.
```python
[n for n in range(1, 10) if n % 3 == 0]  # [3, 6, 9]
```

### Une fonction accepte les nombres de 1 à 100. Lesquels choisir pour tes tests ?
Un par **catégorie** de comportement, plutôt que les 100.
> 💡 Ajoute les bords, `1` et `100`. C'est ce qu'on appelle échantillonner.

### En C, pourquoi écrire `strcmp(a, b) == 0` plutôt que `a == b` ?
```c
char a[] = "oui", b[] = "oui";
printf("%d %d\n", a == b, strcmp(a, b) == 0);
```
---
Ce code affiche `0 1`. `a == b` compare les **adresses** en mémoire, pas les textes.
`strcmp` compare les caractères et renvoie `0` quand ils sont identiques.

### Dans une suite de `if`, pourquoi l'ordre des conditions compte-t-il ?
```java
int age = 70;
String tarif;
if (age >= 18) tarif = "adulte";
else if (age >= 65) tarif = "senior";
else tarif = "jeune";
```
---
Une condition large placée en premier **capte** aussi les cas plus précis : ici, personne n'a jamais le tarif senior.
Le cas le plus précis passe donc avant.

### Que gagne-t-on à passer une valeur en paramètre au lieu de l'écrire en dur ?
```php
function estMajeur(int $age, int $seuil = 18): bool {
    return $age >= $seuil;
}
```
---
La règle ne dépend plus de valeurs **cachées dans le code**.
Tu peux inventer une variante, comme `estMajeur(18, 21)`, sans modifier l'algorithme.

### En binôme, vous n'êtes pas d'accord sur la solution. Que faire ?
Demander un **exemple** qui départage les deux idées, et l'écrire en test.
Sinon, essayez une idée dix minutes, puis l'autre.
> 💡 Le but du binôme est de voir ce qu'on ne voit pas seul.
