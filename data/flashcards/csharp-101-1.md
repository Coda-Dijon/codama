# C# 1 : premiers pas

### En C#, `var` rend-il le typage dynamique ?
```csharp
var age = 42;
age = "vieux";
```
---
Non, et la deuxième ligne **ne compile pas**.
Le compilateur devine le type une fois pour toutes : ici, `age` est un `int`.

### Que contient `message` ?
```csharp
var nom = "Rick";
var message = $"{nom} aura {70 + 1} ans";
```
---
`"Rick aura 71 ans"`.
Le `$` devant les guillemets permet de glisser n'importe quelle expression entre `{ }`.

### Ces deux textes sont-ils égaux ?
```csharp
var a = "zombie";
var b = new string(['z', 'o', 'm', 'b', 'i', 'e']);
Console.WriteLine(a == b);
```
---
Oui, `True` : en C#, `==` compare le **contenu** des textes.
> 💡 En Java, `==` comparerait les références, et il faudrait `equals`.

### Que valent ces trois morceaux ?
```csharp
var mot = "apocalypse";
var debut = mot[..3];
var suite = mot[5..];
var fin = mot[^1];
```
---
`"apo"`, `"lypse"` et `'e'`.
`..` découpe, sans inclure la borne de droite. `^1` compte **depuis la fin**.

### Que contient `tout` ?
```csharp
int[] nombres = [1, 2, 3];
int[] tout = [0, .. nombres, 4];
```
---
`0, 1, 2, 3, 4`.
Dans des crochets, `..` déverse les éléments d'une autre collection.

### Que renvoie `Danger(12)` ?
```csharp
string Danger(int zombies) => zombies switch
{
    0 => "calme",
    < 5 => "inquiétant",
    < 50 => "horde",
    _ => "fin du monde",
};
```
---
`"horde"` : la **première** ligne qui correspond gagne.
`_` attrape tout le reste, comme `default`.

### Que vaut `taille` ?
```csharp
string? nom = null;
var taille = nom?.Length ?? 0;
```
---
`0`. `?.` s'arrête et donne `null` si `nom` est `null`, puis `??` fournit la valeur de secours.
> 💡 Le `?` de `string?` prévient le compilateur que `null` est possible.

### Quelle arme reste-t-il à la fin ?
```csharp
string? arme = null;
arme ??= "batte";
arme ??= "tronçonneuse";
```
---
`"batte"`. `??=` n'affecte une valeur **que si la variable est `null`**.

### Que valent `ok` et `nombre` ?
```csharp
var ok = int.TryParse("cent", out var nombre);
```
---
`false` et `0`. Une méthode `TryXxx` dit si elle a réussi, et donne sa valeur par `out`.
Pas d'exception à attraper, contrairement à `int.Parse("cent")`.

### Que fait cette ligne ?
```csharp
(a, b) = (b, a);
```
---
Elle **échange** les deux variables, sans variable temporaire.
À droite, on crée un tuple. À gauche, on le déballe.

### Que se passe-t-il à la fin de ce bloc ?
```csharp
using (var fichier = File.OpenRead("horde.txt"))
{
    // on lit le fichier
}
```
---
`fichier` est **fermé tout seul**, même si une exception est levée.
`using` appelle `Dispose()`, comme le `try (…)` de Java appelle `close()`.
