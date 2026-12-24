# C# 5 : modéliser un domaine

### Pourquoi un type `Dents` plutôt qu'un simple `int` ?
```csharp
readonly record struct Dents(int Valeur);
```
---
Pour que le compilateur refuse d'additionner un prix et une quantité.
C'est un **value object** : pas d'identité, et deux prix de 12 dents sont le même prix.

### Pourquoi le constructeur est-il `private` ?
```csharp
public sealed record Commande
{
    private Commande(int quantite) => Quantite = quantite;
    public int Quantite { get; }

    public static Commande? Creer(int quantite)
        => quantite > 0 ? new Commande(quantite) : null;
}
```
---
Pour qu'on passe **forcément par `Creer`**, qui vérifie les règles. Une commande invalide ne peut donc pas exister.
On appelle `Creer` une *factory method*.

### Que dit cette signature, qu'une exception cacherait ?
```csharp
Result<Commande> Passer(Client client, Plat plat)
```
---
Que l'opération **peut être refusée**. L'appelant le voit dans le type, et doit s'en occuper.
> 💡 Garde les exceptions pour les bugs, pas pour les refus prévus par le métier.

### Quel intérêt à donner un type à chaque état ?
```csharp
abstract record Etat;
sealed record Passee : Etat;
sealed record EnCuisine(string Cuisinier) : Etat;
sealed record Servie : Etat;
```
---
Chaque état ne porte **que ses propres données**. `Cuisinier` n'existe qu'en cuisine : pas de champ `null` à surveiller ailleurs.

### Pourquoi passer la date en paramètre ?
```csharp
bool EstPerime(DateOnly aujourdhui)
    => aujourdhui > PrepareLe.AddDays(3);
```
---
La fonction reste **pure** : mêmes entrées, même résultat. Tu la testes à n'importe quelle date.
Avec `DateTime.Now` à l'intérieur, le test dépendrait du jour où tu le lances.

### Que permet cette méthode ?
```csharp
public static Dents operator +(Dents a, Dents b)
    => new(a.Valeur + b.Valeur);
```
---
D'écrire `prix + pourboire` avec tes propres types.
En Java, on passerait par une méthode, comme `prix.plus(pourboire)`.

### Quelle règle cette classe oublie-t-elle de protéger ?
```csharp
public class Groupe
{
    private readonly List<string> _membres = [];
    public IReadOnlyList<string> Membres => _membres;
}
```
---
Rien n'empêche de reconvertir `Membres` en `List<string>` pour la modifier : c'est **toujours la même liste**.
Renvoie `_membres.AsReadOnly()`, ou utilise une `ImmutableList`.
