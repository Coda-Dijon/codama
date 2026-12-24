# Diamond Kata

### En TDD, que veut dire « Test Recycling » ?
Partir d'un test très simple et le **transformer** au fil des étapes, au lieu d'en ajouter un nouveau.
Le test intermédiaire disparaît : il n'a servi que d'échafaudage.

### En TDD, le test suivant demande un trop grand saut. Que faire ?
Cherche un résultat **intermédiaire**, même imparfait, qui ne traite qu'une seule difficulté.
Tu avances ainsi par petits pas, au lieu de tout résoudre d'un coup.

### Tous tes tests de propriétés passent. Le code est-il forcément juste ?
```python
def trier(liste):
    return []

resultat = trier([3, 1, 2])
assert resultat == sorted(resultat)
```
---
Non : ce tri est faux, mais une liste **vide** est toujours triée, donc le test passe.
Il faut assez de propriétés, ou **un exemple complet** en complément.
