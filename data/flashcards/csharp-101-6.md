# C# 6 : une API avec ASP.NET

### Que répond `GET /bonjour/Rick` ?
```csharp
var app = WebApplication.Create();
app.MapGet("/bonjour/{nom}", (string nom) => $"Salut {nom} !");
app.Run();
```
---
`Salut Rick !`. `{nom}` dans la route remplit le paramètre du même nom.
Ces quelques lignes sont un serveur complet : c'est une **Minimal API**.

### D'où vient `categorie` dans cette route ?
```csharp
app.MapGet("/menu", (string? categorie) => Menu(categorie));
```
---
De l'adresse, après le `?` : `/menu?categorie=dessert`.
Elle n'est pas dans la route, donc ASP.NET la cherche dans la **query string**. Le `?` du type la rend facultative.

### Quels codes HTTP cette route peut-elle renvoyer ?
```csharp
app.MapGet("/plats/{id:int}", (int id) =>
    Trouver(id) is { } plat ? Results.Ok(plat) : Results.NotFound());
```
---
**200** avec le plat, ou **404** s'il n'existe pas.
`is { } plat` veut dire : « si ce n'est pas `null`, appelle-le `plat` ».

### Combien d'instances de chaque service ?
```csharp
services.AddSingleton<Horloge>();
services.AddScoped<Panier>();
services.AddTransient<Calcul>();
```
---
- **Singleton** : une seule pour toute l'application.
- **Scoped** : une par requête HTTP.
- **Transient** : une nouvelle à chaque injection.

### Qui crée le `depot` ?
```csharp
class Cuisine(IDepot depot)
{
    public int Stock() => depot.Compter();
}
```
---
Pas `Cuisine` : elle le **reçoit** par son constructeur. Le conteneur choisit l'implémentation, enregistrée au démarrage.
Dans un test, tu lui en donnes une fausse, sans base de données.

### Quel piège cache cette classe, enregistrée en singleton ?
```csharp
services.AddScoped<Connexion>();
services.AddSingleton<Cache>();

class Cache(Connexion connexion);
```
---
`Cache` garderait **pour toujours** une `Connexion` prévue pour une seule requête.
Un service ne doit dépendre que de services qui vivent au moins aussi longtemps que lui.

### Pourquoi une interface entre le métier et la base ?
```csharp
interface IDepotDesPlats
{
    Task<Plat?> TrouverAsync(int id);
}
```
---
Le métier dit **ce dont il a besoin**, sans savoir d'où ça vient. C'est un *port*.
PostgreSQL, un fichier ou une liste en mémoire sont des *adaptateurs* : tu en changes sans toucher au métier.
