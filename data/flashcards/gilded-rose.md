# Gilded Rose

### Qu'est-ce qu'un test de caractérisation ?
Un test qui décrit ce que le code fait **aujourd'hui**, pas ce qu'il devrait faire.
```javascript
assert.equal(fraisDePort(12), -1); // échec : 7 !== -1
assert.equal(fraisDePort(12), 7);  // vert : c'est figé
```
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

### Tous tes tests passent et la couverture est de 100 %. Ton filet est-il solide ?
```java
@Test
void calcule_la_remise() {
    remise(100);
}
```
---
Pas forcément : ce test **exécute** la ligne, mais ne **vérifie** rien.
Pour le savoir, change un `<` en `<=` ou un `+` en `-` : au moins un test doit devenir rouge.
> 💡 C'est ce que font automatiquement les outils de mutation testing.

### Comment rendre lisibles des `if` imbriqués sur cinq niveaux ?
```php
if ($client) {
    if ($client->actif) {
        return $client->remise;
    }
}
return 0;
```
---
Par petits pas, tests au vert à chaque fois. D'abord, inverser une condition pour **sortir tôt** :
```php
if (!$client?->actif) return 0;
return $client->remise;
```
Ensuite, **extraire** des fonctions aux noms métier et **regrouper** ce qui concerne un même type.

### Pourquoi isoler une règle par type d'article ?
Chaque règle se lit, se teste et se modifie **seule**.
```python
frais = {
    "livre": lambda poids: 3,
    "meuble": lambda poids: 20 + poids,
}
frais["meuble"](15)  # 35
```
Ajouter un type revient à ajouter une ligne, au lieu de modifier une grosse condition partagée.

### Comment savoir que ton refactoring a réussi ?
L'évolution qui te faisait peur est devenue **rapide**, sans modifier les règles voisines.
Un bon refactoring se juge à la facilité du changement suivant.
