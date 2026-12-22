# Écrire ses premiers tests

### « Mon code est trop simple pour être testé. » Vrai ou faux ?
**Faux.** Un code simple demande un test simple, donc il n'y a pas d'excuse.
Et le code simple d'aujourd'hui sera modifié demain.

### Qui écrit les tests unitaires ?
Les **développeurs et développeuses**, en même temps que le code.
Dans l'idéal, on les lance à chaque modification.

### Que veulent dire les trois A de « AAA » ?
- **Arrange** : préparer les données.
- **Act** : exécuter l'action à tester.
- **Assert** : vérifier le résultat.

### Que montre la pyramide des tests ?
Beaucoup de tests **unitaires** à la base, rapides et précis.
Moins de tests d'**intégration** au milieu, et très peu de tests de **bout en bout** au sommet, plus lents et plus fragiles.

### Quels cas limites chercher sur une calculatrice ?
La **division par zéro**, un opérateur inconnu, les nombres négatifs, les nombres à virgule.
> 💡 Demande-toi : « qu'est-ce qui pourrait surprendre ce code ? »

### Pourquoi faire échouer volontairement un test ?
Pour vérifier qu'il **peut** échouer. Un test qui reste vert quoi qu'il arrive ne protège de rien.
Tu vois aussi si son message d'erreur est clair.

### Une fonction lit l'heure du système. Pourquoi est-ce difficile à tester ?
Le résultat **change selon le moment** où tu lances le test : vert le matin, rouge le soir.
Un test fiable donne toujours le même résultat pour le même code.

### Comment rendre testable une fonction qui dépend de l'heure ?
En lui **donnant l'heure**, au lieu de la laisser aller la chercher.
En paramètre, ou par une horloge qu'on remplace dans les tests.
> 💡 Le même principe marche pour le hasard, le réseau ou la base de données.

### Une fonction dit « matin » de 6 h à midi, midi exclu. Quelles heures tester ?
Les frontières : `5` et `12` (pas le matin), **`6`** et **`11`** (le matin).
Tester `9` seul ne détecterait pas une erreur entre `>` et `>=`.

### À quoi reconnais-tu un bon nom de test ?
En le lisant seul, tu comprends **la règle** et la situation.
« Diviser par zéro lève une erreur » dit plus que « test3 ».
