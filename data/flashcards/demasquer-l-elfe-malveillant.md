# Démasquer l'elfe malveillant

### Par quoi commencer face à une base inconnue ?
Lister les tables, **compter** leurs lignes et en afficher quelques-unes.
```sql
SELECT COUNT(*) FROM connexions;
SELECT * FROM connexions LIMIT 5;
```
Tu sauras ce que chaque colonne contient vraiment, avant de chercher quoi que ce soit.

### À quoi sert `GROUP BY` ?
```sql
SELECT statut, COUNT(*)
FROM commandes
GROUP BY statut;
```
---
À **regrouper** les lignes qui partagent une valeur, pour calculer une donnée par groupe.
Ici, on obtient une ligne par statut, avec son nombre de commandes.

### Quelle est la différence entre `WHERE` et `HAVING` ?
`WHERE` filtre les **lignes**, avant le regroupement. `HAVING` filtre les **groupes**, après.
```sql
SELECT ip FROM connexions
WHERE jour = '2026-12-01'
GROUP BY ip
HAVING COUNT(DISTINCT compte) > 1;
```

### Comment chercher un mot à l'intérieur d'un texte ?
Avec `LIKE` et le joker `%`, qui remplace n'importe quelle suite de caractères.
`details LIKE '%missing%'` trouve le mot où qu'il soit.

### En SQL, comment relier deux événements qui n'ont pas exactement la même heure ?
Avec une **tolérance** : l'écart doit être inférieur à deux minutes, par exemple.
```sql
SELECT * FROM entrees e JOIN alarmes a
  ON ABS(strftime('%s', e.date)
       - strftime('%s', a.date)) < 120;
```
En SQLite, `strftime('%s', …)` donne des secondes, faciles à soustraire.

### Plusieurs comptes utilisent la même adresse IP. Est-ce forcément une fraude ?
Non : un **poste partagé** ou une même box donnent le même résultat.
Croise avec l'appareil, le lieu et l'heure avant d'accuser quelqu'un.

### Comment limiter les abus sur les comptes internes d'une entreprise ?
Des comptes **personnels**, des droits limités au strict nécessaire et une alerte sur les actions inhabituelles.
> 💡 Un journal d'accès ne sert que si quelqu'un le regarde.
