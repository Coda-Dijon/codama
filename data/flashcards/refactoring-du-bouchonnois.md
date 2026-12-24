# Refactoring du Bouchonnois

### Qu'est-ce qu'un code smell ?
Un **indice** que quelque chose pourrait être mieux conçu : méthode trop longue, code dupliqué, noms flous.
Ce n'est pas un bug, et ce n'est pas toujours un problème.

### Par quoi commencer face à une base de code inconnue ?
Par **observer** : la compiler, lancer les tests, regarder les dépendances, la couverture et les fichiers les plus gros.
> 💡 Note tes impressions sans rien corriger encore.

### Pourquoi traiter les avertissements du compilateur comme des erreurs ?
Un avertissement ignoré en cache d'autres, et bientôt **plus personne** ne les lit.
Si la compilation échoue, on corrige tout de suite.

### Que fait un test d'approbation (approval test) ?
Il compare le résultat complet à une version **déjà validée** par une personne.
Pratique pour couvrir vite un code existant dont la sortie est riche.

### À quoi sert un Example Mapping ?
À se mettre d'accord **avant de coder** : on part d'une histoire, on en tire les règles, et on illustre chaque règle par des exemples.
Les questions sans réponse sont notées à part.

### Qu'est-ce qu'un Test Data Builder ?
Un petit constructeur qui crée des données de test avec des **valeurs par défaut**.
```java
var mineur = unClient().avecAge(16).build();
```
Le test ne montre que ce qui compte pour lui : ici, l'âge.

### La couverture est haute, et pourtant des mutants survivent. Pourquoi ?
```csharp
[Fact]
public void Une_commande_est_livree()
    => service.Livrer(commande);
```
---
Des lignes sont **exécutées** sans que leur résultat soit vérifié : ce test n'a aucune assertion.
Il manque des vérifications, ou des cas aux frontières.

### Que protège un test d'architecture ?
Les règles de **dépendance** entre les parties du code. Avec ArchUnit, en Java :
```java
noClasses().that().resideInAPackage("..domaine..")
    .should().dependOnClassesThat()
    .resideInAPackage("..infrastructure..")
    .check(classes);
```
Une règle écrite dans un document s'oublie ; un test qui échoue, non.

### Que gagne-t-on à découper un gros service en cas d'usage (use cases) ?
Chaque classe a **une seule raison de changer**, et son nom dit ce que fait l'application.
On retrouve et on teste une action sans lire toutes les autres.

### Qu'apporte un objet « commande » à la place d'une longue liste de paramètres ?
```typescript
reserver(3, 2, true);
reserver({ nuits: 3, personnes: 2, petitDejeuner: true });
```
---
L'**intention** a un nom, et les paramètres ne peuvent plus être inversés sans qu'on le voie.
En ajouter un, s'il est facultatif, ne casse pas les appels existants.

### Qu'est-ce que l'Event Sourcing ?
On enregistre **ce qui s'est passé**, au lieu du seul état actuel. L'état se recalcule en rejouant l'histoire.
```javascript
const operations = [100, -30, 5];
const solde = operations.reduce((s, o) => s + o, 0); // 75
```
> 💡 On gagne l'historique complet, mais on y perd en simplicité. Ce n'est pas un choix par défaut.
