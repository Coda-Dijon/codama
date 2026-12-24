# Tell Don't Ask

### Que veut dire « Tell, don't ask » ?
```java
if (commande.getStatut() == Statut.CREEE) {
    commande.setStatut(Statut.APPROUVEE);
}
```
---
**Dis** à un objet ce que tu veux, au lieu de lui **demander** ses données pour décider à sa place.
Ici, on écrirait `commande.approuver()`, et la règle vivrait dans la commande.

### Qu'est-ce qu'un modèle anémique ?
```php
class Compte {
    public function getSolde(): int { … }
    public function setSolde(int $solde): void { … }
}
```
---
Des objets qui n'ont que des getters et des setters, **sans comportement**.
Ici, rien n'empêche un solde interdit : les règles vivent ailleurs, dispersées dans les services.

### Que dois-tu vérifier après chaque petit pas de refactoring ?
Que les tests sont **toujours verts**.
S'ils passent au rouge, annule le dernier pas au lieu de chercher longtemps.

### Comment repérer du code qui « demande » au lieu de « dire » ?
Une suite de `getX()` sur un même objet, puis un `if`, puis un `setX()`.
Cette décision appartient à l'**objet interrogé**.

### Que reste-t-il dans un use case quand les règles sont dans les objets métier ?
Un **enchaînement** court : récupérer l'objet, lui dire quoi faire, le sauvegarder.
```typescript
approuver(id: string) {
  const commande = this.commandes.trouver(id);
  commande.approuver();
  this.commandes.sauver(commande);
}
```
Les règles se testent alors directement sur l'objet, sans repository.

### Pourquoi supprimer les setters d'un objet métier comme `Order` ?
Avec `setStatus`, n'importe qui peut **contourner** les règles.
Sans lui, le seul chemin passe par `approuver` ou `expédier`, qui les vérifient.

### Pourquoi remplacer une map « nom → quantité » par un objet ?
```javascript
const stock = new Map([["bananes", -3], ["", 12]]);
```
---
L'objet **nomme** le concept et peut garantir ses règles, comme une quantité positive.
Une map accepte n'importe quel texte et n'importe quel nombre, comme ces deux erreurs.

### Que change le fait de renvoyer une erreur au lieu de lever une exception ?
```rust
fn approuver(commande: Commande) -> Result<Commande, Refus>
```
---
La signature **annonce** que l'opération peut échouer, et l'appelant doit s'en occuper.
Avec une exception, il ne le découvre qu'en lisant le code, ou en production.
