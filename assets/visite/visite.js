// La visite guidée. À la construction, driver.js et les étapes (data/visite.json) sont ajoutés avant ce code.
window.codamaVisite = function (button) {
  window.driver.js.driver({
    steps: window.codamaEtapes,
    animate: !matchMedia('(prefers-reduced-motion: reduce)').matches,
    showProgress: true,
    progressText: '{{current}} sur {{total}}',
    nextBtnText: 'Suivant',
    prevBtnText: 'Précédent',
    doneBtnText: 'Terminer',
    closeBtnLabel: 'Fermer la visite',
    popoverClass: 'visite',
    stagePadding: 8,
    stageRadius: 0,
    disableActiveInteraction: true,
    skipMissingElement: true, // une forêt encore vide n'a pas d'arbre à montrer
    // driver.js décrit l'élément montré comme un bouton de menu, ce qui est faux pour un titre ou une carte (RGAA 7.1).
    onHighlighted: function (element) {
      if (element) ['aria-haspopup', 'aria-expanded', 'aria-controls'].forEach(function (name) { element.removeAttribute(name); });
    },
    // Terminée ou fermée, la visite rend le focus au bouton qui l'a lancée.
    onDestroyed: function () { setTimeout(function () { button.focus(); }); }
  }).drive();
};
