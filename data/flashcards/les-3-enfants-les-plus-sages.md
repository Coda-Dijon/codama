# Les 3 enfants les plus sages

### Que fait une jointure (`JOIN`) ?
Elle rapproche les lignes de deux tables grâce à une **valeur commune**.
```sql
SELECT clients.nom, commandes.total
FROM commandes
JOIN clients ON commandes.client_id = clients.id;
```

### En SQL, comment obtenir les lignes avec les plus grandes valeurs ?
En triant du plus grand au plus petit, puis en limitant :
```sql
SELECT nom, score FROM joueurs
ORDER BY score DESC
LIMIT 3;
```
Sans `DESC`, le tri est **croissant**.

### À quoi sert `WHERE` par rapport à `ORDER BY` ?
`WHERE` **choisit** les lignes, `ORDER BY` les **range**.
Quand tu lis « en 2025 » dans une demande, pense à un filtre.

### Qu'est-ce que `EPSG:3857` ?
Un **système de coordonnées** : la projection utilisée par la plupart des cartes en ligne.
Les positions y sont en mètres, et non en degrés de latitude et de longitude.

### Tu veux les ventes de 2025 et tu oublies le filtre sur l'année. Que se passe-t-il ?
```sql
SELECT produit, SUM(quantite)
FROM ventes
GROUP BY produit;
```
---
Les années sont **mélangées**, et le total est faux.
La requête s'exécute sans erreur : c'est ce qui rend l'oubli dangereux.

### Deux lignes sont à égalité à la troisième place. Que fait `LIMIT 3` ?
Il en garde **un seul**, sans te prévenir.
Pour voir les ex æquo, utilise `RANK()`, ou regarde quelques lignes de plus.
> 💡 Ajoute un second critère de tri pour que le résultat soit toujours le même.

### Tu places des mètres `EPSG:3857` sur une carte en degrés. Que se passe-t-il ?
Les points tombent **n'importe où**, souvent hors de la carte.
Il faut soit une carte dans la même projection, soit convertir, soit utiliser `lat` et `lon`.

### Dans une base de données, pourquoi stocker les villes dans une table à part ?
Pour écrire son nom et ses coordonnées **une seule fois**.
Une correction se fait à un seul endroit, et toutes les adresses de la ville en profitent.

### Un client n'a aucune commande. Apparaît-il dans un `JOIN` entre clients et commandes ?
Non : un `JOIN` simple ne garde que les lignes qui ont une correspondance **des deux côtés**. Pour le garder :
```sql
SELECT clients.nom, commandes.total
FROM clients
LEFT JOIN commandes ON commandes.client_id = clients.id;
```
Il apparaît alors avec un total à `NULL`.
