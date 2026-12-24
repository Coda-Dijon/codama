# C# 3 : LINQ et fonctions

### Que renvoie cette fonction : un `int` ou un `string` ?
```csharp
Func<int, string> decrire = n => $"{n} zombies";
```
---
Un `string` : dans `Func<…>`, le **dernier** type est celui du résultat.
Les autres sont les paramètres. On l'appelle comme une méthode : `decrire(3)`.

### Pourquoi `Action` et pas `Func` ?
```csharp
Action<string> crier = mot => Console.WriteLine(mot);
```
---
Parce que cette fonction **ne renvoie rien**. `Action` est au `void` ce que `Func` est aux méthodes qui renvoient une valeur.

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

### Combien de fois `Verifier` est-elle appelée ?
```csharp
int[] ages = [10, 20, 30];
var adultes = ages.Where(Verifier);
var total = adultes.Count();
var liste = adultes.ToList();
```
---
**6 fois** : chaque parcours rejoue toute la requête, d'abord `Count()`, puis `ToList()`.
Garde le résultat d'un seul `ToList()` pour ne filtrer qu'une fois.

### Quelle différence entre ces deux lignes si la liste est vide ?
```csharp
var a = zombies.First();
var b = zombies.FirstOrDefault();
```
---
`First()` lève une **exception**. `FirstOrDefault()` renvoie la valeur par défaut : `null` pour une classe, `0` pour un `int`.

### Que contient `parType` ?
```csharp
string[] horde = ["rôdeur", "coureur", "rôdeur"];
var parType = horde
    .GroupBy(type => type)
    .ToDictionary(g => g.Key, g => g.Count());
```
---
`rôdeur` → `2` et `coureur` → `1`.
Chaque groupe a une clé (`Key`), et se parcourt comme une liste.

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

### Que se passe-t-il ici ?
```csharp
var faims = new Dictionary<string, int> { ["Bob"] = 7 };
var x = faims["Zorg"];
```
---
Une **exception** : `KeyNotFoundException`. En Java, `get` renverrait `null`.
Si la clé peut manquer, utilise `faims.GetValueOrDefault("Zorg", -1)` ou `TryGetValue`.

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
