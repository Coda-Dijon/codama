# SQL Murder Mystery

### Comment lister les tables d'une base SQLite ?
```sql
SELECT name FROM sqlite_master WHERE type = 'table';
```
Cette commande est propre à SQLite : chaque base a la sienne.

### Clé primaire, clé étrangère : quelle différence ?
La clé **primaire** identifie chaque ligne d'une table, sans doublon.
La clé **étrangère** fait référence à une ligne d'une autre table. C'est elle qui relie les tables.

### En SQL, que trouve `LIKE 'B_b'` ?
`Bob` et `Bub`, mais pas `Babe`. Le `_` remplace **exactement un** caractère.
Le `%` remplace n'importe quel nombre de caractères, même zéro.

### Tu ne trouves rien avec `city = 'paris'`. Pourquoi ?
```sql
SELECT * FROM person WHERE city = 'paris';
```
---
La comparaison avec `=` tient compte des **majuscules** : la ville est sans doute écrite `Paris`.
> 💡 `LOWER(city) = 'paris'` évite de deviner.

### Dans un `WHERE`, quand choisir `AND`, et quand choisir `OR` ?
`AND` exige **toutes** les conditions, donc il réduit les résultats. `OR` en accepte **une seule**, donc il les élargit.
```sql
WHERE (ville = 'Lyon' OR ville = 'Dijon')
  AND age > 30
```
> 💡 Si tu mélanges les deux, mets des parenthèses : sinon, `AND` passe avant `OR`.

### Pourquoi une jointure plutôt que de recopier un identifiant d'une requête à l'autre ?
Recopier marche une fois, mais c'est long et source d'erreurs.
Une jointure **garde le raisonnement** dans la requête : tu peux la relire et la rejouer.

### En SQL, tu joins deux tables en oubliant la condition. Que se passe-t-il ?
```sql
SELECT * FROM clients, commandes;
```
---
Chaque ligne de l'une est associée à **toutes** les lignes de l'autre.
Avec 1 000 et 500 lignes, tu en obtiens 500 000.

### Ta requête SQL renvoie trop de lignes. Comment avancer ?
Ajoute les conditions **une par une**, en regardant combien de lignes restent à chaque fois.
Si tu tombes à zéro, la dernière condition ajoutée est à revoir.

### En SQL, comment trouver qui a participé au moins trois fois à un événement ?
On **regroupe** par personne, puis on filtre les groupes :
```sql
GROUP BY person_id HAVING COUNT(*) >= 3
```
