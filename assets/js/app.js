// Thème, « mon » arbre et panneaux à choisir. Tout reste dans le navigateur, et fonctionne sans stockage.
(function () {
  var root = document.documentElement;
  var base = document.body.dataset.base;
  var all = function (selector, from) { return Array.prototype.slice.call((from || document).querySelectorAll(selector)); };
  function store(key, value) {
    try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { return null; }
  }

  function paintThemes() {
    all('[data-theme-pick]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.themePick === root.dataset.theme)); });
  }
  all('[data-theme-pick]').forEach(function (b) {
    b.addEventListener('click', function () { root.dataset.theme = b.dataset.themePick; store('codama:theme', b.dataset.themePick); paintThemes(); });
  });
  paintThemes();

  // « Mon arbre » : le login retenu sur l'appareil, choisi explicitement (visiter un arbre ne le retient pas).
  var me = store('codama:me');
  if (me && !/^[a-z\d-]+$/.test(me)) me = null;
  var person = document.body.dataset.person;
  if (me) {
    all('[data-mine]').forEach(function (a) {
      a.href = base + 'arbre/' + me + '/' + a.dataset.mine;
      if (person && person !== me) a.removeAttribute('aria-current');
    });
  }
  if (person && !me) all('[data-claim]').forEach(function (p) {
    p.hidden = false;
    p.querySelector('button').addEventListener('click', function () { store('codama:me', person); p.textContent = 'Retenu. « Mon arbre » t\'amènera ici.'; });
  });
  if (person && me && person !== me) all('[data-visitor]').forEach(function (el) { el.hidden = false; });
  all('[data-me]').forEach(function (b) {
    b.addEventListener('click', function () {
      store('codama:me', b.dataset.me);
      var sub = { '#badges': 'badges/', '#carnet': 'carnet/' }[location.hash] || '';
      location.href = base + 'arbre/' + b.dataset.me + '/' + sub;
    });
  });

  // Panneaux : un bouton data-show affiche son panneau et masque les autres du même groupe.
  function show(id) {
    var button = all('[data-show]').filter(function (b) { return b.dataset.show === id; })[0];
    if (!button) return;
    all('[data-show]').forEach(function (b) { if (b.dataset.group === button.dataset.group) b.setAttribute('aria-pressed', String(b === button)); });
    all('[data-panel="' + button.dataset.group + '"]').forEach(function (p) { p.hidden = p.id !== id; });
  }
  all('[data-show]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.show); }); });
  // Cliquer le nom d'une branche sur l'arbre ouvre son détail (au clavier : les boutons sous l'arbre).
  all('[data-branch]').forEach(function (g) {
    g.addEventListener('click', function () {
      var id = 'branche-' + g.dataset.branch;
      show(id);
      document.getElementById(id).scrollIntoView({ block: 'center' });
    });
  });

  // Petit écran : montrer la page courante dans la navigation, et l'arbre centré sur son tronc.
  var current = document.querySelector('nav [aria-current]');
  if (current) current.parentNode.scrollLeft = current.offsetLeft - current.parentNode.offsetLeft - 16;
  all('.scroll').forEach(function (el) { el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2; });

  // Copier un code. Sans presse-papiers, le bouton reste caché : le texte se sélectionne à la main.
  if (navigator.clipboard) all('[data-copy]').forEach(function (b) {
    var status = b.parentNode.querySelector('[data-copied]');
    b.hidden = false;
    b.addEventListener('click', function () {
      navigator.clipboard.writeText(document.getElementById(b.dataset.copy).textContent).then(
        function () { status.textContent = 'Copié.'; },
        function () { status.textContent = 'La copie a échoué. Sélectionne le code à la main.'; }
      );
    });
  });

  all('[data-promo-pick]').forEach(function (b) {
    b.addEventListener('click', function () {
      all('[data-promo-pick]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      all('.forest [data-promo]').forEach(function (li) { li.hidden = Boolean(b.dataset.promoPick) && li.dataset.promo !== b.dataset.promoPick; });
    });
  });
})();
