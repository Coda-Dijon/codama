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

### En ASP.NET, combien de temps vit un service singleton, scoped ou transient ?
- **Singleton** : autant que l'application.
- **Scoped** : le temps d'une requête HTTP.
- **Transient** : une nouvelle instance à chaque injection.

### Quels codes HTTP cette route peut-elle renvoyer ?
```csharp
app.MapGet("/plats/{id:int}", (int id) =>
    Trouver(id) is { } plat ? Results.Ok(plat) : Results.NotFound());
```
---
**200** avec le plat, ou **404** s'il n'existe pas.
`is { } plat` veut dire : « si ce n'est pas `null`, appelle-le `plat` ».

### Architecture hexagonale : qu'est-ce qu'un port, et qu'est-ce qu'un adaptateur ?
Le **port** est une interface écrite par le métier : il dit ce dont il a besoin.
L'**adaptateur** y répond, avec PostgreSQL, un fichier ou une liste en mémoire. Tu en changes sans toucher au métier.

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

### Où placer les règles métier : dans la route ou dans le domaine ?
Dans le **domaine**. La route traduit seulement : elle lit la requête, appelle le métier et choisit le code HTTP.
Les règles se testent alors sans démarrer de serveur.

### Quel piège cache cette classe, enregistrée en singleton ?
```csharp
services.AddScoped<Connexion>();
services.AddSingleton<Cache>();

class Cache(Connexion connexion);
```
---
`Cache` garderait **pour toujours** une `Connexion` prévue pour une seule requête.
Un service ne doit dépendre que de services qui vivent au moins aussi longtemps que lui.
