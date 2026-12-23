#!/usr/bin/env bash
# Crée (ou met à jour) les labels de Codama. Idempotent.
#   ./scripts/setup-labels.sh            (repo courant)
#   ./scripts/setup-labels.sh owner/repo
set -euo pipefail
REPO_ARG=${1:-}
label() { gh label create "$1" --color "$2" --description "$3" --force ${REPO_ARG:+--repo "$REPO_ARG"}; }
label "⏳ en attente"        "f5b82e" "Déclaration en attente de validation"
label "✅ validé"            "4d9e3f" "Validée par un·e jardinier·e : l'arbre pousse"
label "🔁 à revoir"          "ff9a6b" "Correction demandée par un·e jardinier·e"
label "🌱 première demande"  "8fd12f" "La valider inscrit la personne"
label "🔮 badge caché"       "9b86d0" "Le badge caché du kata est trouvé"
label "🎤 animer"            "6fb3c9" "Proposition d'animer un kata"
label "👥 groupe"            "2f55b8" "Posé par le bot : déclaration d'un·e jardinier·e pour plusieurs personnes"
