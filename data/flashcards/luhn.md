# Algorithme de Luhn

### À quoi sert un chiffre de contrôle ?
À détecter une **faute de saisie** par un simple calcul, sans consulter de base de données.
Sur une carte bancaire, il ne dit pas si la carte existe, ni si elle est approvisionnée.

### Une fonction attend un texte composé de chiffres. Quelles entrées invalides tester ?
Un texte **vide**, une valeur **nulle**, un texte qui contient des **lettres**.
```javascript
/^\d+$/.test("");     // false
/^\d+$/.test("12a4"); // false
/^\d+$/.test(null);   // false
```
> 💡 Demande aussi ce qu'on fait des espaces : refusés ou ignorés ?

### Pourquoi vérifier le format d'une donnée avant de calculer avec ?
« Mauvais format » et « calcul faux » sont deux problèmes différents, avec deux messages différents.
Une fois le format vérifié, le calcul ne reçoit **que des données propres** et reste simple.

### Pourquoi éviter de lever une exception pour une faute de saisie ?
Une faute de frappe est un cas **attendu**, pas un accident. Un résultat « succès ou échec » oblige à prévoir les deux :
```rust
match saisie.parse::<u32>() {
    Ok(age) => println!("Tu as {age} ans"),
    Err(_) => println!("Écris un nombre"),
}
```

### Comment tester un générateur sans connaître ses résultats à l'avance ?
Vérifie une **propriété** : tout ce qu'il génère est accepté par ta fonction de validation.
> 💡 Si les deux fonctions partagent la même erreur, ce test ne la voit pas. Garde aussi des valeurs connues.
