// Thème, « mon » arbre et panneaux à choisir. Tout reste dans le navigateur, et fonctionne sans stockage.
(function () {
  var root = document.documentElement;
  var base = document.body.dataset.base;
  var all = function (selector, from) { return Array.prototype.slice.call((from || document).querySelectorAll(selector)); };
  function store(key, value) {
    try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { return null; }
  }

  var themes = document.querySelector('.themes select');
  // Codadvent : débloqué par l'arbre d'une personne qui a fini le calendrier de l'Avent, s'il est retenu ici.
  var CODADVENT = 'codadvent', finisher = 'finisher' in document.body.dataset;
  function offer() {
    if (store('codama:codadvent') && !themes.querySelector('[value=' + CODADVENT + ']')) themes.add(new Option('Codadvent', CODADVENT));
  }
  function unlock() {
    store('codama:codadvent', '1');
    offer();
    all('[data-codadvent]').forEach(function (b) { b.hidden = false; });
  }
  offer();
  // Les spores de Codadvent, et le bouton qui les arrête : une animation sans fin doit pouvoir l'être (RGAA 13.8).
  var spores, stop;
  function drift() {
    if (root.dataset.theme !== CODADVENT) return;
    if (!stop) {
      stop = document.createElement('button');
      stop.type = 'button';
      stop.className = 'btn2';
      stop.dataset.spores = '';
      stop.addEventListener('click', function () { store('codama:spores', spores ? 'non' : 'oui'); drift(); });
      document.querySelector('footer div').appendChild(stop);
    }
    var on = store('codama:spores') !== 'non';
    if (on && !spores) {
      spores = document.createElement('div');
      spores.className = 'spores';
      spores.setAttribute('aria-hidden', 'true');
      document.body.appendChild(spores);
    } else if (!on && spores) {
      spores.remove();
      spores = null;
    }
    stop.textContent = on ? 'Arrêter les spores' : 'Relancer les spores';
  }
  drift();
  themes.value = root.dataset.theme;
  themes.addEventListener('change', function () { root.dataset.theme = themes.value; store('codama:theme', themes.value); drift(); });

  // « Mon arbre » : le login retenu sur l'appareil, choisi explicitement (visiter un arbre ne le retient pas).
  var me = store('codama:me');
  if (me && !/^[a-z\d-]+$/.test(me)) me = null;
  var person = document.body.dataset.person;
  all('[data-codadvent]').forEach(function (b) {
    b.addEventListener('click', function () { themes.value = CODADVENT; themes.dispatchEvent(new Event('change')); });
  });
  if (finisher && me === person) unlock();
  if (me) {
    all('[data-mine]').forEach(function (a) {
      a.href = base + 'arbre/' + me + '/' + a.dataset.mine;
      if (person && person !== me) a.removeAttribute('aria-current');
    });
  }
  if (person && !me) all('[data-claim]').forEach(function (p) {
    p.hidden = false;
    p.querySelector('button').addEventListener('click', function () { store('codama:me', person); if (finisher) unlock(); p.textContent = 'Retenu. « Mon arbre » t\'amènera ici.'; });
  });
  if (person && me === person) all('[data-own]').forEach(function (el) { el.hidden = false; });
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

  // Le badge de profil prend le thème du site, ou celui choisi dans sa liste : l'aperçu et le code à copier suivent.
  all('[data-badge-pick]').forEach(function (label) {
    var pick = label.querySelector('select'), image = document.querySelector('[data-badge]'), code = document.getElementById('code-badge');
    function paint(theme) {
      if (theme === CODADVENT && !pick.querySelector('[value=' + CODADVENT + ']')) theme = 'nuit'; // ce badge n'existe que pour les finishers
      var swap = function (text) { return text.replace(/badge[a-z-]*\.svg/, theme === 'nuit' ? 'badge.svg' : 'badge-' + theme + '.svg'); };
      pick.value = theme;
      image.src = swap(image.src);
      code.textContent = swap(code.textContent);
      document.querySelector('[data-copied]').textContent = '';
    }
    label.hidden = false;
    paint(root.dataset.theme);
    pick.addEventListener('change', function () { paint(pick.value); });
    themes.addEventListener('change', function () { paint(themes.value); });
  });

  all('[data-forest]').forEach(function (b) {
    b.addEventListener('click', function () {
      all('[data-forest]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
      document.querySelector('.forest').classList.toggle('tous', b.dataset.forest === 'tous');
    });
  });

  // La visite guidée ne se charge qu'au premier clic.
  all('[data-visite]').forEach(function (b) {
    var asked = false;
    function add(tag, values, next) {
      var el = document.createElement(tag);
      Object.keys(values).forEach(function (k) { el[k] = values[k]; });
      el.onload = next;
      el.onerror = function () { asked = false; };
      document.head.appendChild(el);
    }
    b.hidden = false;
    b.addEventListener('click', function () {
      if (window.codamaVisite) return window.codamaVisite(b);
      if (asked) return;
      asked = true;
      add('link', { rel: 'stylesheet', href: base + 'assets/visite/visite.css' }, function () {
        add('script', { src: base + 'assets/visite/visite.js' }, function () { window.codamaVisite(b); });
      });
    });
  });

  // Un vieux code dort ici. Le reste n'est chargé que si on le trouve, ou si la partie est en cours.
  var CODE = 'arrowup arrowup arrowdown arrowdown arrowleft arrowright arrowleft arrowright b a', typed = [], taps = [], game;
  function script(name) {
    var s = document.createElement('script');
    s.src = base + 'assets/jeu/' + name + '.js';
    s.onerror = function () { game = null; };
    return document.head.appendChild(s);
  }
  function wake(code) {
    // Safari n'autorise le son que s'il naît dans le geste lui-même, avant le chargement du script.
    if (code) try { window.codamaSon = window.codamaSon || new AudioContext(); } catch (e) {}
    if (window.codamaJeu) return window.codamaJeu();
    game = game || script('jeu');
    if (code) game.dataset.code = code; // même fait pendant le chargement, le code compte
  }
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey || e.key === 'Shift' || e.target.closest('input, textarea, select, [contenteditable]')) return;
    typed = typed.concat(String(e.key).toLowerCase()).slice(-10);
    if (typed.join(' ') === CODE) { typed = []; wake('1'); }
    if (/jardinier$/.test(typed.join(''))) location.href = base + 'jardinier/';
  });
  // Échap referme la bulle de l'arbre, jusqu'à la prochaine survolée.
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.documentElement.dataset.quiet = ''; });
  ['pointerover', 'focusin'].forEach(function (type) { document.addEventListener(type, function () { delete document.documentElement.dataset.quiet; }); });
  all('[data-kodama]').forEach(function (k) {
    k.addEventListener('click', function () {
      taps = taps.concat(Date.now()).slice(-8);
      if (taps.length === 8 && taps[7] - taps[0] < 4000) { taps = []; wake('1'); }
    });
  });
  if (/"pause":false/.test(store('codama:jeu'))) wake();
  if (store('codama:secret')) script('cartouche');
  console.log('Un vieux code dort ici. ↑ ↑ ↓ ↓ ← → ← → ? ?');
})();
