# C# 3 : LINQ et fonctions

### Que contient `noms` ?
```csharp
Zombie[] horde = [new("Bob", 7), new("Lia", 2), new("Max", 9)];
var noms = horde
    .Where(z => z.Faim > 5)
    .OrderByDescending(z => z.Faim)
    .Select(z => z.Nom)
    .ToList();

record Zombie(string Nom, int Faim);
```
---
`Max`, puis `Bob`. `Where` **filtre**, `OrderByDescending` **trie**, `Select` **transforme**.
> 💡 En Java : `filter`, `sorted` et `map`.

### `Func` ou `Action` : quelle différence ?
`Func` **renvoie** une valeur : son dernier type est celui du résultat. `Func<int, string>` prend un `int` et rend un `string`.
`Action` ne renvoie **rien**, comme une méthode `void`.

### La requête voit-elle le `9` ajouté après elle ?
```csharp
List<int> faims = [3, 8];
var affames = faims.Where(f => f > 5);
faims.Add(9);
Console.WriteLine(affames.Count());
```
---
Oui, le programme affiche `2`. La requête ne s'exécute pas quand on l'écrit, mais **quand on la parcourt**.
> 💡 Ajoute `.ToList()` pour figer le résultat tout de suite.

### `First`, `FirstOrDefault` ou `Single` : lequel choisir ?
- `First` : le premier, ou une **exception** s'il n'y en a aucun.
- `FirstOrDefault` : le premier, ou la valeur par défaut (`null`, `0`…).
- `Single` : il doit y en avoir **exactement un**, sinon exception.

### Ce code tourne-t-il sans fin ?
```csharp
IEnumerable<int> Jours()
{
    var jour = 1;
    while (true) yield return jour++;
}

var semaine = Jours().Take(7).ToList();
```
---
Non. `yield return` donne **un élément à la fois**, puis attend qu'on demande le suivant.
`Take(7)` s'arrête après sept : la suite n'est jamais calculée.

### Quand ajouter `ToList()` à la fin d'une requête LINQ ?
Quand tu veux **figer** le résultat, ou le parcourir plusieurs fois.
Sans lui, la requête est rejouée à chaque parcours : c'est du temps perdu, et le résultat peut changer entre-temps.

### Que se passe-t-il ici ?
```csharp
var faims = new Dictionary<string, int> { ["Bob"] = 7 };
var x = faims["Zorg"];
```
---
Une **exception** : `KeyNotFoundException`. En Java, `get` renverrait `null`.
Si la clé peut manquer, utilise `faims.GetValueOrDefault("Zorg", -1)` ou `TryGetValue`.

### Pourquoi ne jamais modifier une variable dans un `Where` ?
Parce que tu ne sais pas **combien de fois** la condition sera exécutée : zéro, une ou plusieurs, selon les parcours.
Une condition doit seulement répondre vrai ou faux.

### Que renvoie la première fonction ?
```csharp
var actions = new List<Func<int>>();
for (var i = 0; i < 3; i++)
    actions.Add(() => i);
Console.WriteLine(actions[0]());
```
---
`3` : les trois fonctions partagent **la même variable** `i`, qui vaut `3` à la fin de la boucle.
Avec `foreach`, chaque tour a sa propre variable.

### Que fait `Add` sur une `ImmutableList` ?
Elle renvoie une **nouvelle** liste, avec l'élément en plus. L'originale ne change pas.
Si tu ne gardes pas le résultat, l'ajout est perdu.
