# DDoS Guard

### Que veut dire « stateful » ?
```javascript
let visites = 0;
const saluer = () =>
  ++visites > 1 ? "Rebonjour" : "Bonjour";
```
---
Qu'un programme **se souvient** de ce qui s'est passé avant.
Deux appels identiques donnent ici deux réponses différentes : `Bonjour`, puis `Rebonjour`.

### On bloque « au-delà de 10 requêtes par seconde ». Que devient la dixième ? Et la onzième ?
```java
boolean bloquee(int numero) {
    return numero > 10;
}
```
---
La dixième est **acceptée**, la onzième est **bloquée**.
> 💡 Écris un test pour chacune : c'est là que `>` et `>=` se confondent.

### Pourquoi protéger tous les services par un seul point d'entrée ?
Une adresse bloquée l'est **partout à la fois**, et la règle ne s'écrit qu'une fois.
En contrepartie, si ce point d'entrée tombe ou se trompe, tous les services sont touchés.

### Que signifie le code HTTP `429` ?
**Too Many Requests** : trop de requêtes en peu de temps.
Le client peut réessayer, mais plus tard.

### On limite à 10 requêtes par seconde, avec un compteur remis à zéro chaque seconde. Quel est l'angle mort ?
Une rafale **à cheval** sur deux secondes : 9 requêtes à la fin de l'une, 9 au début de l'autre.
Chacune semble correcte, alors que 18 requêtes sont passées presque en même temps.
> 💡 C'est la limite d'une fenêtre fixe. Une fenêtre glissante n'a pas ce défaut.

### Limiter un débit : comment fonctionne une fenêtre glissante ?
À chaque requête, on ne compte que celles de la **dernière seconde**.
```python
recentes = [t for t in heures if maintenant - t < 1]
```
Les plus anciennes sortent du compte, et il n'y a plus de remise à zéro.

### Pourquoi limiter chaque adresse IP ne suffit-il pas contre un DDoS ?
L'attaque vient de **centaines d'adresses**, et chacune reste sous le seuil.
Il faut regarder le trafic dans son ensemble, pas seulement adresse par adresse.

### Deux règles métier se contredisent. Que faire ?
Choisir une priorité avec le métier et **l'écrire dans un test**.
Sinon, le comportement dépend de l'ordre des `if`, et personne ne sait que c'est un choix.

### Comment ajouter une règle sans allonger une suite de `if` ?
Donne à chaque règle la même forme : elle dit « bloque », « accepte », ou `null` pour « **je ne sais pas** ».
```php
foreach ($regles as $regle) {
    $avis = $regle($requete);
    if ($avis !== null) return $avis;
}
return "accepte";
```
La première réponse l'emporte. C'est une chaîne de responsabilité.

### Un programme garde l'heure de toutes les requêtes reçues. Que devient sa mémoire ?
Elle **grandit sans fin**, et une attaque la remplit encore plus vite.
Supprime ce qui est trop ancien pour servir :
```ruby
heures.reject! { |t| t < maintenant - 60 }
```

### Pour arrêter une attaque, on bloque un pays entier. Quel est le revers ?
Des visiteurs **innocents** sont bloqués aussi.
Un tel blocage doit donc rester temporaire. Régler un seuil, c'est choisir entre laisser passer et bloquer à tort.
