# C# 4 : async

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

### `await` bloque-t-il le thread ?
Non. La méthode se met **en pause**, et le thread part faire autre chose.
Quand le résultat arrive, l'exécution reprend à cet endroit.

### Combien de temps prend ce code, environ ?
```csharp
var a = Task.Delay(1000);
var b = Task.Delay(1000);
await Task.WhenAll(a, b);
```
---
**Une seconde**, pas deux : les deux tâches ont démarré avant qu'on attende.
Avec `await Task.Delay(1000)` écrit deux fois, il en faudrait deux.

### `async` rend-il une requête plus rapide ?
Non : elle prend **le même temps**. Mais pendant l'attente, le thread peut servir quelqu'un d'autre.
Une API répond ainsi à plus de monde avec les mêmes moyens.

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

### Pourquoi éviter `async void` en C# ?
L'appelant ne peut ni **attendre** la fin, ni **attraper** une erreur, qui peut arrêter tout le programme.
Renvoie `Task` à la place.

### Quel est le danger de cette requête ?
```csharp
var sql = $"SELECT * FROM plats WHERE nom = '{saisie}'";
```
---
Une **injection SQL** : `saisie` peut contenir du SQL, qui serait exécuté.
Passe la valeur en paramètre : `WHERE nom = @nom`, avec `new { nom = saisie }` si tu utilises Dapper.

### À quoi sert une transaction dans une base de données ?
À grouper plusieurs opérations : elles réussissent **toutes**, ou aucune.
Si la deuxième échoue, un `rollback` annule aussi la première.
> 💡 Débiter un compte et en créditer un autre : l'un sans l'autre serait un désastre.
