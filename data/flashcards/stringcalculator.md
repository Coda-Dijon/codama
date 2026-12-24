# String Calculator

### En TDD, quel est le tout premier test à écrire ?
Le plus simple : l'entrée **vide**, ou zéro.
Vient ensuite un seul élément, puis deux. Chaque test ajoute une seule difficulté.

### Que veut dire « parser » une chaîne ?
La **découper et l'interpréter** pour en tirer des données utilisables.
```javascript
const [heures, minutes] = "12:30".split(":").map(Number);
```
On passe d'un texte à deux nombres, avec lesquels on peut calculer.

### Tu connais déjà toutes les règles. En TDD, pourquoi ne pas tout coder d'un coup ?
Tu n'écris que le code **demandé par un test**, et tu sais toujours ce qui vient de casser.
C'est aussi un bon entraînement : dans un vrai projet, on ne connaît pas toutes les règles au départ.

### Une saisie contient plusieurs erreurs. Pourquoi les signaler toutes ?
La personne corrige tout **en une fois**, au lieu de découvrir les erreurs une par une.
```php
$vides = array_keys($formulaire, "");
if ($vides) echo "À remplir : " . implode(", ", $vides);
```
Il faut donc parcourir toute la saisie avant de la refuser.

### Tu découpes un texte sur `.` ou `*` avec une expression régulière. Quel est le piège ?
```java
var morceaux = "10.0.0.1".split(".");
```
---
Ces caractères ont un **sens spécial** : `.` veut dire « n'importe quel caractère ». Ici, `morceaux` est vide !
Il faut les échapper, `split("\\.")`, ou découper sans expression régulière.

### En TDD, quand refactorer ?
Quand les tests sont **verts** et que la règle suivante serait pénible à ajouter.
> 💡 « Rends le changement facile, puis fais le changement facile » (Kent Beck).

### L'énoncé ne dit rien d'un cas que tu viens de trouver. Que fais-tu ?
Tu ne devines pas en silence : tu **poses la question**.
Puis tu écris le comportement choisi dans un test, pour que la décision reste visible.
