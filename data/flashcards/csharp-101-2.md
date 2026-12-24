# C# 2 : types et objets

### Que remplace cette ligne ?
```csharp
public int Vie { get; private set; } = 100;
```
---
Un champ, son getter et son setter. Ici, tout le monde peut **lire** `Vie`, mais seule la classe peut la **modifier**.

### Cette propriété a-t-elle une valeur en mémoire ?
```csharp
public bool EstVivant => Vie > 0;
```
---
Non : elle est **recalculée à chaque lecture**.
Avec `=>`, il n'y a ni champ caché, ni risque d'oublier de la mettre à jour.

### Ces deux `record` sont-ils égaux ?
```csharp
var a = new Zombie("Bob", 7);
var b = new Zombie("Bob", 7);
Console.WriteLine(a == b);

record Zombie(string Nom, int Faim);
```
---
Oui, `True` : deux `record` sont égaux quand **leurs valeurs** le sont.
Avec une `class`, ce serait `False`.

### Que vaut `bob.Faim` à la fin ?
```csharp
var bob = new Zombie("Bob", 7);
var affame = bob with { Faim = 10 };

record Zombie(string Nom, int Faim);
```
---
Toujours `7`. `with` crée une **copie** modifiée, et l'original ne bouge pas.

### Que vaut `a.X` à la fin ?
```csharp
var a = new Point { X = 1 };
var b = a;
b.X = 99;

struct Point { public int X; }
```
---
`1` : une `struct` est **copiée** quand on l'affecte.
Avec une `class`, `a` et `b` désigneraient le même objet, et `a.X` vaudrait `99`.

### Quel cri s'affiche ?
```csharp
Creature c = new Zombie();
Console.WriteLine(c.Cri());

class Creature { public string Cri() => "…"; }
class Zombie : Creature { public new string Cri() => "Braaains"; }
```
---
`…` : sans `virtual`, c'est le type de la **variable** qui choisit la méthode.
Pour obtenir `Braaains`, écris `virtual` dans `Creature` et `override` dans `Zombie`.
> 💡 En Java, toutes les méthodes sont virtuelles par défaut.

### Que fait ce `is` ?
```csharp
object trouvaille = 42;
if (trouvaille is int n && n > 40)
    Console.WriteLine(n);
```
---
Il teste le type **et** range la valeur dans `n`, déjà convertie. Le programme affiche `42`.

### Pour quels humains cette condition est-elle vraie ?
```csharp
creature is Humain { Vie: > 0 and < 50 }
```
---
Ceux dont la vie va de **1 à 49**.
Entre accolades, on décrit la **forme** attendue de l'objet. `and`, `or` et `not` combinent les conditions.

### Que renvoie `Resumer([4, 8, 15])` ?
```csharp
string Resumer(int[] scores) => scores switch
{
    [] => "rien",
    [var seul] => $"{seul}",
    [var premier, .., var dernier] => $"{premier} à {dernier}",
};
```
---
`"4 à 15"`. On peut comparer une liste à une **forme** : vide, un seul élément, ou un début et une fin.

### Comment `"bof".EnCri()` peut-il compiler ?
```csharp
static class Cris
{
    public static string EnCri(this string texte)
        => texte.ToUpper() + " !";
}
```
---
C'est une **méthode d'extension** : le `this` devant le premier paramètre l'accroche au type `string`.
Résultat : `"BOF !"`, sans avoir modifié `string`.

### Que garantit le `where` ?
```csharp
T Max<T>(T a, T b) where T : IComparable<T>
    => a.CompareTo(b) >= 0 ? a : b;
```
---
Que `T` sait **se comparer**. Sans lui, `a.CompareTo(b)` ne compilerait pas.
En Java, on écrirait `<T extends Comparable<T>>`.
