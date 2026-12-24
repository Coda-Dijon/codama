# Pricing

### Par combien multiplies-tu pour ajouter 20 % ? Et pour retirer 3 % ?
Par `1,20` pour ajouter 20 %, et par `0,97` pour retirer 3 %.
Attention aux divisions entre entiers, en C ou en Java :
```c
double taux = 20 / 100;    // 0
double juste = 20 / 100.0; // 0.2
```

### Une règle s'applique « si le total dépasse 1000 € ». Quelle question poses-tu avant de coder ?
« Et à **exactement 1000 €** ? »
« Dépasse » laisse penser que non, mais seul le métier peut trancher. Une fois la réponse connue, elle devient un test.

### Une fonction peut déduire une remise du total. Pourquoi ne pas la demander en paramètre ?
L'appelant pourrait passer une valeur **incohérente** avec le total.
Moins une fonction a de paramètres, moins on peut se tromper en l'appelant.

### Dans un calcul de prix, pourquoi arrondir seulement à la fin ?
```python
part = round(10 / 3, 2)
total = part * 3
```
---
Chaque arrondi intermédiaire perd un peu de précision, et les écarts **s'additionnent** : ici, `total` vaut `9,99` au lieu de `10`.
On garde la valeur complète pendant le calcul et on arrondit au moment d'afficher.
> 💡 Certaines règles métier imposent d'arrondir ligne par ligne : là encore, c'est au métier de le dire.

### Pourquoi `0.1 + 0.2` ne vaut-il pas exactement `0.3` ?
```javascript
console.log(0.1 + 0.2); // 0.30000000000000004
```
---
Un nombre à virgule flottante est stocké en binaire, et `0,1` n'y a pas d'écriture exacte.
Pour de l'argent, on préfère un type décimal, ou des **centimes** dans un entier.

### La remise dépend de seuils sur le total. Quel code rend un nouveau seuil facile à ajouter ?
Une **liste de paliers** triée du plus grand au plus petit : on prend le premier dépassé.
```ruby
paliers = [[500, 10], [100, 5], [0, 0]]
_, remise = paliers.find { |seuil, _| total > seuil }
```
Pour un total de 300, la remise est de 5 %. Ajouter un palier, c'est ajouter un élément, pas un `if`.

### Pourquoi séparer le calcul d'un prix et son affichage, comme « 3.63 € » ?
Ce sont deux raisons de changer : une règle de prix, ou un format d'affichage.
Séparés, tu testes le calcul sur un **nombre** et tu réutilises le prix ailleurs.
