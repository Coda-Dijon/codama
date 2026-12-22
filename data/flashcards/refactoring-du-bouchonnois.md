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
Le test ne montre que ce qui compte pour lui.

### La couverture est haute, et pourtant des mutants survivent. Pourquoi ?
Des lignes sont **exécutées** sans que leur résultat soit vérifié.
Il manque des assertions, ou des cas aux frontières.

### Que protège un test d'architecture ?
Les règles de **dépendance** entre les parties du code, comme « le domaine ne connaît pas l'infrastructure ».
Une règle écrite dans un document s'oublie ; un test qui échoue, non.

### Que gagne-t-on à découper un gros service en cas d'usage (use cases) ?
Chaque classe a **une seule raison de changer**, et son nom dit ce que fait l'application.
On retrouve et on teste une action sans lire toutes les autres.

### Qu'apporte un objet « commande » à la place d'une longue liste de paramètres ?
L'**intention** a un nom, et les paramètres ne peuvent plus être inversés.
En ajouter un ne casse pas tous les appels.

### Qu'est-ce que l'Event Sourcing ?
On enregistre **ce qui s'est passé**, événement par événement, au lieu du seul état actuel.
L'état se recalcule en rejouant l'histoire.
> 💡 On gagne l'historique complet, mais on y perd en simplicité. Ce n'est pas un choix par défaut.
