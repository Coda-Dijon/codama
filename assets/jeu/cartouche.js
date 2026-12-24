// Le thème secret, seulement sur les appareils où il a été débloqué : son choix dans les listes (site et badge de profil), et le filtre qui passe les dessins en quatre bleus.
(function () {
  var themes = document.querySelector('.themes select');
  if (themes.querySelector('[value=cartouche]')) return;
  // Luminosité, puis quatre paliers : #101c48, #2f55b8, #7fa8ee, #eaf3ff.
  document.body.insertAdjacentHTML('beforeend', '<svg width="0" height="0" class="sheet" aria-hidden="true"><filter id="cartouche" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/><feComponentTransfer><feFuncR type="discrete" tableValues=".063 .184 .498 .918"/><feFuncG type="discrete" tableValues=".11 .333 .659 .953"/><feFuncB type="discrete" tableValues=".282 .722 .933 1"/></feComponentTransfer></filter></svg>');
  document.querySelectorAll('.liste select').forEach(function (list) {
    var chosen = list.value || 'cartouche'; // vide : la page est déjà en Cartouche, et l'attendait
    if (!list.querySelector('[value=cartouche]')) list.add(new Option('Cartouche', 'cartouche')); // le badge des jardinier·es l'a déjà
    list.value = chosen;
  });
})();
