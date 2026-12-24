# C# 5 : modéliser un domaine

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

### Value object ou entité : comment les distinguer ?
Deux **value objects** sont égaux si leurs valeurs le sont : deux prix de 12 € sont le même prix.
Une **entité** a une identité : deux clients du même nom restent deux clients.

### Quel intérêt à donner un type à chaque état ?
```csharp
abstract record Etat;
sealed record Passee : Etat;
sealed record EnCuisine(string Cuisinier) : Etat;
sealed record Servie : Etat;
```
---
Chaque état ne porte **que ses propres données**. `Cuisinier` n'existe qu'en cuisine : pas de champ `null` à surveiller ailleurs.

### Refus métier ou bug : lequel mérite une exception ?
Le **bug**. Un refus prévu, comme « rupture de stock », se renvoie dans un type comme `Result<T>`.
La signature prévient alors l'appelant que l'opération peut échouer.

### Pourquoi passer la date en paramètre ?
```csharp
bool EstPerime(DateOnly aujourdhui)
    => aujourdhui > PrepareLe.AddDays(3);
```
---
La fonction reste **pure** : mêmes entrées, même résultat. Tu la testes à n'importe quelle date.
Avec `DateTime.Now` à l'intérieur, le test dépendrait du jour où tu le lances.

### Qu'est-ce qu'un agrégat ?
Un groupe d'objets qu'on modifie **par une seule porte d'entrée**, qui garantit leurs règles communes.
On ajoute une ligne en passant par la commande, jamais directement : elle peut ainsi vérifier son total.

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
