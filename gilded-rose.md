# Gilded Rose

## Avant

### Qu'est-ce qu'un test de caractérisation ?
Un test qui décrit ce que le code fait **aujourd'hui**, pas ce qu'il devrait faire.
On exécute le code, on observe le résultat, et on l'écrit dans l'assertion.
> 💡 Écris une assertion volontairement fausse : le message d'échec te donne la vraie valeur.

### Que veut dire « refactorer » ?
Améliorer la **structure** du code sans changer son **comportement observable**.
Ajouter une règle métier n'est donc pas du refactoring : on fait l'un, puis l'autre, jamais les deux en même temps.

### Pourquoi écrire les tests avant de toucher au code ?
Sans test, rien ne dit si une modification a cassé une règle.
Les tests forment un **filet de sécurité** : verts, on continue ; rouges, on annule la dernière étape.

### Une règle s'applique « quand `sellIn < 11` ». Quelles valeurs tester ?
Les deux côtés de la frontière : `11` (la règle ne s'applique pas) et `10` (elle s'applique).
> 💡 C'est souvent là que se cachent les erreurs entre `<` et `<=`.

### Le code existant a un comportement étrange. On le corrige tout de suite ?
Non. On le **fige dans un test** et on le note.
C'est peut-être un bug, ou une règle que quelqu'un utilise. La question se pose au métier, pas au milieu d'un refactoring.

## Après

### Tous tes tests passent et la couverture est de 100 %. Ton filet est-il solide ?
Pas forcément. La couverture dit quelles lignes sont **exécutées**, pas si leur résultat est **vérifié**.
Pour le savoir, change un `<` en `<=` ou un `+` en `-` : au moins un test doit devenir rouge.
> 💡 C'est ce que font automatiquement les outils de mutation testing.

### Comment rendre lisibles des `if` imbriqués sur cinq niveaux ?
Par petits pas, tests au vert à chaque fois :
- inverser une condition pour **sortir tôt** ;
- **extraire** une fonction avec un nom métier ;
- **regrouper** tout ce qui concerne un même type d'article.

### Pourquoi isoler une règle par type d'article ?
Chaque règle se lit, se teste et se modifie **seule**.
Ajouter un type d'article revient alors à ajouter du code, au lieu de modifier une grosse condition partagée par tous.

### Un article « Conjured » démarre à `sellIn = 0`, `quality = 10`. Quelle qualité après une mise à jour ?
`6`. Une fois la date dépassée, un article normal perd 2 par jour. Un article « Conjured » se dégrade deux fois plus vite, donc il perd **4**.

### Comment savoir que ton refactoring a réussi ?
Ajouter les articles « Conjured » est devenu **rapide**, sans modifier les règles des autres articles.
Un bon refactoring se juge à la facilité du changement suivant.
