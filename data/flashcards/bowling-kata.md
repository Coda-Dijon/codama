# Bowling

### Comment rendre un calcul lisible pour quelqu'un du métier ?
```php
return $t * 1.2 - ($n > 10 ? 5 : 0);
```
---
Avec les **mots du métier**. Le calcul se lit alors comme la règle, sans commentaire :
```php
return $totalHorsTaxe * TVA - $remiseFidelite;
```

### Où placer la validation des données d'entrée ?
**Avant** le calcul, au moment de lire l'entrée.
Le calcul peut alors supposer que les données sont valables, et rester simple.
