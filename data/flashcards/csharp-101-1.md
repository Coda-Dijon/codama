# C# 1 : premiers pas

### En C#, `var` rend-il le typage dynamique ?
```csharp
var age = 42;
age = "vieux";
```
---
Non, et la deuxième ligne **ne compile pas**.
Le compilateur devine le type une fois pour toutes : ici, `age` est un `int`.

### En C#, faut-il `Equals` pour comparer deux textes ?
Non : `==` compare déjà leur **contenu**.
En Java, `==` comparerait les références, et il faudrait `equals`.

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

### Que change le `?` dans `string?` ?
Il annonce que la valeur **peut être `null`**. Le compilateur t'avertit si tu l'utilises sans vérifier.
Sans `?`, tu promets qu'il y a toujours un texte.
> 💡 C'est un avertissement, pas une garantie à l'exécution.

### Que contient `tout` ?
```csharp
int[] nombres = [1, 2, 3];
int[] tout = [0, .. nombres, 4];
```
---
`0, 1, 2, 3, 4`.
Dans des crochets, `..` déverse les éléments d'une autre collection.

### Java oblige à déclarer certaines exceptions avec `throws`. Et C# ?
Non : **aucune exception n'est vérifiée** par le compilateur, et rien ne l'indique dans la signature.
C'est une raison de plus pour renvoyer un résultat quand l'échec est prévisible.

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

### À quoi sert `using` devant un fichier ou une connexion ?
À les **fermer tout seuls** à la fin du bloc, même si une exception est levée.
C'est l'équivalent du `try (…)` de Java. Il marche avec tout objet `IDisposable`.

### Que vaut `taille` ?
```csharp
string? nom = null;
var taille = nom?.Length ?? 0;
```
---
`0`. `?.` s'arrête et donne `null` si `nom` est `null`, puis `??` fournit la valeur de secours.
> 💡 Le `?` de `string?` prévient le compilateur que `null` est possible.

### Une variable de type `enum` contient-elle toujours une valeur prévue ?
Non : en C#, un `enum` n'est qu'un **nombre** avec des noms, et on peut y convertir n'importe quel entier.
Garde donc un cas par défaut dans tes `switch`. En Java, chaque valeur est un objet, et ce problème n'existe pas.

### Que valent `ok` et `nombre` ?
```csharp
var ok = int.TryParse("cent", out var nombre);
```
---
`false` et `0`. Une méthode `TryXxx` dit si elle a réussi, et donne sa valeur par `out`.
Pas d'exception à attraper, contrairement à `int.Parse("cent")`.
