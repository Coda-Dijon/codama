# C# 2 : types et objets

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

### `class`, `record` ou `struct` : comment choisir ?
- `class` : un objet qui a une **identité** et change au fil du temps.
- `record` : des **données**, comparées par leurs valeurs.
- `struct` : une **petite valeur**, copiée à chaque affectation.

### Que vaut `bob.Faim` à la fin ?
```csharp
var bob = new Zombie("Bob", 7);
var affame = bob with { Faim = 10 };

record Zombie(string Nom, int Faim);
```
---
Toujours `7`. `with` crée une **copie** modifiée, et l'original ne bouge pas.

### Pourquoi une propriété plutôt qu'un champ public ?
La lecture et l'écriture peuvent avoir des **droits différents**, et tu peux ajouter une vérification plus tard.
L'appelant écrit toujours `zombie.Vie` : pas besoin de `getVie()` comme en Java.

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

### Quelle différence entre `init` et `required` sur une propriété ?
- `init` : elle se remplit à la création, puis **ne change plus**.
- `required` : on est **obligé** de la remplir à la création.

Les deux se combinent.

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

### Sans modificateur, qui peut voir une classe C# ? Et ses membres ?
La classe est `internal` : visible dans tout le **projet**. Ses membres sont `private`.
En Java, sans modificateur, les deux sont visibles dans le package.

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

### À l'exécution, une liste C# connaît-elle le type de ses éléments ?
Oui : `List<int>` et `List<string>` restent deux types **différents** pendant l'exécution.
En Java, les génériques sont effacés à la compilation : il ne reste que `List`.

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
