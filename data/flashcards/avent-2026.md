# Calendrier de l'Avent 2026

### Un client signale un bug. Que fais-tu avant de corriger ?
Tu le **reproduis avec un test qui échoue**.
Ce test prouve que tu as compris le problème, dit quand il est réglé, et empêche le bug de revenir.

### En binaire, que vaut `01000001` ?
`64 + 1 = 65`. Chaque bit vaut le double de son voisin de droite : 1, 2, 4, 8, 16, 32, 64, 128.
```python
int("01000001", 2)  # 65
chr(65)             # 'A', son caractère ASCII
```
> 💡 Les majuscules commencent à 65, les minuscules à 97.

### Une variable s'appelle `x`. Comment lui trouver un bon nom ?
```javascript
const x = 24 * 60 * 60;
```
---
Cherche ce qu'elle **représente pour le métier**, pas son type ni son calcul : ici, `secondesParJour`.
Si tu as besoin d'un commentaire pour l'expliquer, le nom n'est pas encore le bon.
> 💡 Renomme avec ton éditeur, pas à la main : il change tous les usages d'un coup.

### Que veut dire `30 2 * * 1` dans une crontab ?
Tous les **lundis à 2 h 30**.
Les cinq champs sont : minute, heure, jour du mois, mois, jour de la semaine.
> 💡 `*` veut dire « à chaque fois ».

### Un job cron tourne la nuit. Comment garder une trace de ses erreurs ?
Redirige ses **deux** sorties vers un fichier : `script.sh >> job.log 2>&1`.
`>>` ajoute à la fin du fichier, et `2>&1` envoie les erreurs au même endroit que le reste.

### Une même valeur peut déclencher plusieurs règles à la fois. Comment éviter une forêt de `if / else` ?
Mets chaque règle dans une liste : une **condition** et son **résultat**. Garde ensuite celles qui s'appliquent.
```typescript
const regles: [(n: number) => boolean, string][] = [
  [(n) => n < 0, "négatif"],
  [(n) => n % 2 === 0, "pair"],
];
const noms = regles.filter(([ok]) => ok(-4)).map(([, nom]) => nom);
```
Ici, les deux s'appliquent. Ajouter une règle n'ajoute qu'une ligne.

### En SQL, comment obtenir les 3 meilleures lignes de chaque groupe ?
Avec une **fonction de fenêtrage**, qui numérote les lignes dans chaque groupe :
```sql
SELECT * FROM (
  SELECT nom, ROW_NUMBER() OVER (
    PARTITION BY equipe ORDER BY score DESC) AS rang
  FROM joueurs
) WHERE rang <= 3;
```
`LIMIT 3` seul ne garderait que 3 lignes pour toute la table.
> 💡 `RANK()` donne le même rang aux ex æquo, `ROW_NUMBER()` les départage.

### Une ligne sur 10 000 est illisible dans un fichier. Que doit faire ton programme ?
Continuer : **mettre la ligne de côté**, traiter les autres, puis signaler les erreurs.
```python
for numero, ligne in enumerate(lignes, start=1):
    try:
        total += int(ligne)
    except ValueError:
        erreurs.append(numero)
```
Tout arrêter fait perdre 9 999 lignes valides ; ignorer l'erreur en silence cache un problème.

### Quelle heure enregistrer quand un événement se produit ?
L'heure **UTC**, partout. Elle ne dépend ni du pays ni de l'heure d'été.
On convertit en heure locale au dernier moment, pour l'affichage.

### Comment tester un code qui dépend de l'heure actuelle ?
Ne lis pas l'horloge au milieu du code : **reçois-la en paramètre**.
```typescript
const estOuvert = (maintenant: Date) =>
  maintenant.getUTCHours() >= 9;

estOuvert(new Date("2026-12-01T08:59:00Z")); // false
```
Le test fournit une heure figée, et donne toujours le même résultat.

### Que met-on sur les cartes d'un Example Mapping ?
Une **story**, ses **règles**, des **exemples** concrets pour chaque règle, et les **questions** sans réponse.
On le fait à plusieurs, avant de coder.
> 💡 Beaucoup de questions ? La story n'est pas prête.

### Plusieurs règles classent une même valeur. Pourquoi leur ordre compte-t-il ?
```ruby
age = 30
tarif = case age
        when 0..   then "enfant"
        when 18..  then "adulte"
        end
```
---
Parce que la **première qui correspond l'emporte** : ici, `tarif` vaut `"enfant"`.
Vérifie les cas les plus précis d'abord, garde un cas par défaut à la fin, et teste les valeurs à la frontière.

### En shell, comment compter combien de fois chaque ligne apparaît ?
`sort fichier | uniq -c | sort -rn`
`uniq` ne regroupe que les lignes **voisines** : il faut donc trier avant. Le dernier `sort` met les plus fréquentes en tête.

### Que dit le principe CQS ?
```java
int suivant() {
    compteur++;
    return compteur;
}
```
---
Une méthode est soit une **commande**, qui change l'état, soit une **question**, qui renvoie une valeur. Jamais les deux.
Celle-ci fait les deux : l'appeler pour regarder la valeur la change.

### À quoi reconnaît-on une fonction pure ?
```python
total = 0

def ajouter(n):
    global total
    total += n
    return total
```
---
Mêmes entrées, **même résultat**, et rien d'autre ne change autour d'elle.
Celle-ci n'est pas pure : `ajouter(5)` renvoie `5`, puis `10`. Une fonction pure se teste sans préparation.

### Dans un Web Component, à quoi sert le Shadow DOM ?
À **isoler** son HTML et son CSS du reste de la page.
```javascript
const ombre = this.attachShadow({ mode: "open" });
ombre.innerHTML = `<style>p { color: red }</style>
  <p>Seul ce paragraphe est rouge</p>`;
```
Les styles de la page n'y entrent pas, et les siens n'en sortent pas.
> 💡 Les variables CSS, elles, traversent la frontière : pratique pour les couleurs d'un thème.

### Comment alléger une image Docker ?
Avec une construction **en plusieurs étapes** : la première compile, la dernière ne copie que le résultat.
```dockerfile
FROM node:24 AS construction
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM nginx:alpine
COPY --from=construction /app/dist /usr/share/nginx/html
```

### Un code est lent. Par quoi commencer ?
Par **mesurer**, avec un benchmark, avant de toucher à quoi que ce soit.
Sans mesure, tu risques d'optimiser le mauvais endroit, et tu ne sauras pas si tu as gagné quelque chose.

### Que vérifie `^[A-Z]{2}\d{3}$` ?
Que le texte **entier** est formé de 2 majuscules puis de 3 chiffres.
Sans `^` et `$`, « xxAB123yy » serait accepté aussi.

### Qu'est-ce que l'« enshittification » d'un service ?
Sa dégradation **volontaire** : il attire avec une bonne offre gratuite, puis devient pénible pour ses utilisateurs afin de rapporter plus.
> 💡 Publicité envahissante, désabonnement caché, version gratuite bridée : apprends à les repérer, et à les refuser.

### Pour décoder un message, on cherche sans cesse un code dans un tableau. Quelle structure choisir ?
Un **dictionnaire** dont la clé est le code et la valeur la lettre.
Si tu as déjà celui qui encode, construis l'inverse une seule fois :
```python
decode = {code: lettre for lettre, code in encode.items()}
```

### Que fait un outil de mutation testing ?
Il modifie ton code, puis relance les tests.
```diff
- return age >= 18;
+ return age > 18;
```
Si un test échoue, le mutant est **tué**. S'ils passent tous, il **survit** : personne ne vérifie ce comportement.

### Comment signaler un échec prévisible sans lever d'exception ?
En le **renvoyant** : la fonction rend un succès ou une erreur.
```rust
fn diviser(a: i32, b: i32) -> Result<i32, String> {
    if b == 0 {
        return Err("division par zéro".into());
    }
    Ok(a / b)
}
```
L'échec se voit dans la signature, et l'appelant doit le traiter.

### Pourquoi écrire `feat:` ou `fix:` au début d'un message de commit ?
C'est la convention **Conventional Commits** : le type dit l'intention du changement.
Un outil peut alors générer le changelog et choisir le numéro de version tout seul.
> 💡 `fix` augmente le dernier nombre, `feat` celui du milieu, un changement cassant le premier.

### En stéganographie, pourquoi cacher un message dans le bit de poids faible d'un pixel ?
```python
rouge = 200
bit = 1
rouge = (rouge & ~1) | bit
```
---
Parce que le changer ne modifie la couleur que d'**une unité sur 256** : ici, `200` devient `201`, et l'œil ne voit rien.
Pour relire le message, on récupère ce bit dans chaque pixel, dans le même ordre.

### Un mot de passe est vérifié dans le JavaScript de la page. Où est le problème ?
```javascript
if (saisie === "sesame-2026") afficherLeSecret();
```
---
Tout ce que reçoit le navigateur **peut être lu** par l'utilisateur, même minifié.
Un secret se vérifie côté **serveur**.

### Des lignes de calcul font référence au résultat d'autres lignes. Comment éviter de tout recalculer ?
Garde chaque résultat en mémoire, dans un dictionnaire : numéro de ligne → valeur.
Note aussi les lignes **invalides** : tout ce qui en dépend l'est également.

### Dans un graphe, comment trouver l'élément le plus connecté ?
Compte les **liens** de chaque élément, puis garde le maximum.
Décide avant si tu comptes les liens qui partent, ceux qui arrivent, ou les deux : la réponse peut changer.

### Pourquoi commencer un nouveau langage par un « Hello World » ?
Parce qu'il vérifie toute la **chaîne** : éditeur, compilateur, exécution, affichage.
S'il échoue, le problème vient de l'installation, pas de ton code.
