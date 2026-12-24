# Écrire ses premiers tests

### « Mon code est trop simple pour être testé. » Vrai ou faux ?
**Faux.** Un code simple demande un test simple, donc il n'y a pas d'excuse.
Et le code simple d'aujourd'hui sera modifié demain.

### Qui écrit les tests unitaires ?
Les **développeurs et développeuses**, en même temps que le code.
Dans l'idéal, on les lance à chaque modification.

### Que veulent dire les trois A de « AAA » ?
**Arrange** : préparer. **Act** : exécuter. **Assert** : vérifier.
```python
def test_un_article_s_ajoute_au_panier():
    panier = []             # Arrange
    panier.append("livre")  # Act
    assert len(panier) == 1 # Assert
```

### Que montre la pyramide des tests ?
Beaucoup de tests **unitaires** à la base, rapides et précis.
Moins de tests d'**intégration** au milieu, et très peu de tests de **bout en bout** au sommet, plus lents et plus fragiles.

### Quels cas limites chercher sur une calculatrice ?
La **division par zéro**, un opérateur inconnu, les nombres négatifs, les nombres à virgule.
> 💡 Demande-toi : « qu'est-ce qui pourrait surprendre ce code ? »

### Pourquoi faire échouer volontairement un test ?
```javascript
test("applique la remise", () => {
  const prix = appliquerRemise(100);
  assert.ok(prix);
});
```
---
Pour vérifier qu'il **peut** échouer. Celui-ci reste vert même si la remise est fausse : il accepte tout prix différent de zéro.
Tu vois aussi si son message d'erreur est clair.

### Une fonction lit l'heure du système. Pourquoi est-ce difficile à tester ?
```php
function saluer(): string {
    return date("G") < 18 ? "Bonjour" : "Bonsoir";
}
```
---
Le résultat **change selon le moment** où tu lances le test : vert le matin, rouge le soir.
Un test fiable donne toujours le même résultat pour le même code.

### Comment rendre testable une fonction qui dépend de l'heure ?
En lui **donnant l'heure**, au lieu de la laisser aller la chercher.
```php
function saluer(int $heure): string {
    return $heure < 18 ? "Bonjour" : "Bonsoir";
}
```
> 💡 Le même principe marche pour le hasard, le réseau ou la base de données.

### Une fonction dit « matin » de 6 h à midi, midi exclu. Quelles heures tester ?
Les frontières : `5` et `12` (pas le matin), **`6`** et **`11`** (le matin).
```python
def est_le_matin(heure):
    return 6 <= heure < 12
```
Tester `9` seul ne détecterait pas une erreur entre `<` et `<=`.

### À quoi reconnais-tu un bon nom de test ?
En le lisant seul, tu comprends **la règle** et la situation.
« Diviser par zéro lève une erreur » dit plus que « test3 ».
