# C# 4 : async

### Que contient `texte` : un `string` ou une `Task` ?
```csharp
var texte = await File.ReadAllTextAsync("horde.txt");
```
---
Un `string`. `ReadAllTextAsync` renvoie une `Task<string>`, et `await` **attend son résultat**.
Pendant ce temps, le thread est libre de faire autre chose.

### Pourquoi cette ligne ne compile-t-elle pas ?
```csharp
Task<string> lecture = File.ReadAllTextAsync("horde.txt");
Console.WriteLine(lecture.Length);
```
---
Il manque `await` : `lecture` n'est encore qu'une **promesse** de texte, sans `Length`.
Écris `(await lecture).Length`.

### Pourquoi cette méthode renvoie-t-elle `Task<int>` et pas `int` ?
```csharp
async Task<int> CompterAsync(string chemin)
{
    var lignes = await File.ReadAllLinesAsync(chemin);
    return lignes.Length;
}
```
---
Parce que le résultat arrivera **plus tard**. `async` autorise `await` dans la méthode, et emballe le `return` dans une `Task`.

### Combien de temps prend ce code, environ ?
```csharp
var a = Task.Delay(1000);
var b = Task.Delay(1000);
await Task.WhenAll(a, b);
```
---
**Une seconde**, pas deux : les deux tâches ont démarré avant qu'on attende.
Avec `await Task.Delay(1000)` écrit deux fois, il en faudrait deux.

### Ce `catch` attrape-t-il l'erreur ?
```csharp
try
{
    await File.ReadAllTextAsync("absent.txt");
}
catch (FileNotFoundException)
{
    Console.WriteLine("Rien ici");
}
```
---
**Oui**, grâce à `await` : il relance l'exception à cet endroit, comme dans du code classique.
Sans `await`, l'erreur resterait dans la `Task`, et personne ne la verrait.

### À quoi sert `await foreach` ?
```csharp
await foreach (var ligne in File.ReadLinesAsync("horde.csv"))
    Console.WriteLine(ligne);
```
---
À traiter les lignes **au fur et à mesure**, sans charger tout le fichier en mémoire.
Entre deux lignes, le programme attend sans bloquer.

### Pourquoi éviter `async void` ?
```csharp
async void Sauver() => await File.WriteAllTextAsync("a.txt", "…");
```
---
L'appelant ne peut ni **attendre** la fin, ni **attraper** une erreur, qui peut arrêter tout le programme.
Renvoie `Task` à la place.

### Quel est le danger de cette requête ?
```csharp
var sql = $"SELECT * FROM plats WHERE nom = '{saisie}'";
```
---
Une **injection SQL** : `saisie` peut contenir du SQL, qui serait exécuté.
Passe la valeur en paramètre : `WHERE nom = @nom`, avec `new { nom = saisie }` si tu utilises Dapper.
