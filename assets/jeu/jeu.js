// Le grand cache-cache. Tout reste dans le navigateur : rien à gagner sur l'arbre, rien d'envoyé.
(function () {
  var KEY = 'codama:jeu';
  var base = document.body.dataset.base;
  var person = document.body.dataset.person;
  var me = document.currentScript; // data-code : le code a été fait, peut-être pendant le chargement
  var all = function (selector, from) { return Array.prototype.slice.call((from || document).querySelectorAll(selector)); };
  var animals = [], state = null, panel = null, hint = 0;

  /* ---------- La partie, gardée dans le navigateur ---------- */

  function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  var login = function (v) { return typeof v === 'string' && /^[a-z\d-]+$/.test(v) ? v : null; };
  function load() {
    var saved;
    try { saved = JSON.parse(get(KEY)); } catch (e) {}
    if (!saved || typeof saved !== 'object') return null;
    var found = Array.isArray(saved.trouves) ? saved.trouves : [];
    return {
      trouves: animals.map(function (a) { return a.branche; }).filter(function (id) { return found.indexOf(id) >= 0; }),
      pause: saved.pause === true,
      arbre: login(saved.arbre),
      fete: saved.fete === true,
      muet: saved.muet === true,
      debut: Number(saved.debut) || 0
    };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch (e) { return false; }
  }
  function erase() { state = null; try { localStorage.removeItem(KEY); } catch (e) {} }
  var isFound = function (id) { return state.trouves.indexOf(id) >= 0; };
  var score = function () { return state.trouves.length + ' sur ' + animals.length; };

  /* ---------- Le panneau ---------- */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }
  function button(label, className, action) {
    var b = el('button', className, label);
    b.type = 'button';
    b.addEventListener('click', action);
    return b;
  }
  /** La page défile assez pour que le panneau ne couvre jamais l'élément qui a le focus. */
  function makeRoom() { document.documentElement.style.scrollPaddingBottom = panel ? panel.offsetHeight + 12 + 'px' : ''; }
  var resized = new ResizeObserver(makeRoom);
  function openPanel() {
    if (panel) return;
    panel = el('section', 'jeu');
    panel.setAttribute('aria-label', 'Cache-cache');
    panel.fold = button('', 'jeu-pli', function () {
      if (panel.classList.contains('ouvert')) unfold(false); else if (panel.text.textContent) unfold(true); else remind();
    });
    panel.text = el('p');
    panel.text.setAttribute('role', 'status');
    panel.buttons = el('div', 'jeu-boutons');
    panel.mute = button('', 'jeu-son', toggleSound);
    panel.mute.innerHTML = SPEAKER;
    var head = el('div', 'jeu-tete');
    head.append(panel.fold, panel.mute);
    panel.append(head, panel.text, panel.buttons);
    document.body.appendChild(panel);
    resized.observe(panel);
  }
  function unfold(open) {
    panel.classList.toggle('ouvert', open);
    panel.fold.setAttribute('aria-expanded', String(open));
    panel.fold.textContent = 'Cache-cache' + (open || !state ? '' : ', ' + score());
    panel.text.hidden = panel.buttons.hidden = !open;
    music();
  }
  var saying;
  /** Dit un message, `code` compris, et propose des boutons. Le message arrive après la zone, sinon il n'est pas annoncé. */
  function say(message, buttons) {
    openPanel();
    unfold(true);
    panel.buttons.replaceChildren.apply(panel.buttons, buttons);
    var text = panel.text;
    text.textContent = '';
    clearTimeout(saying);
    saying = setTimeout(function () {
      text.replaceChildren.apply(text, message.split('`').map(function (part, i) { return i % 2 ? el('code', '', part) : part; }));
    }, 50);
  }
  function closePanel() {
    if (!panel) return;
    keepFocus(panel);
    panel.remove();
    panel = null;
  }
  /** Un élément va disparaître : s'il a le focus, le contenu de la page le reprend. */
  function keepFocus(node) {
    if (!node.contains(document.activeElement)) return;
    var main = document.getElementById('contenu');
    main.tabIndex = -1;
    main.focus({ preventScroll: true });
  }
  function controls() {
    return [button('Un indice', 'btn2', giveHint), button('Arrêter le jeu', 'btn2', stop)];
  }
  function remind() { say('Ils sont bien cachés. ' + score(), controls()); }
  function giveHint() {
    clearTimeout(saying); // un message en route n'efface pas l'indice
    var left = animals.filter(function (a) { return !isFound(a.branche); });
    panel.text.textContent = left[hint++ % left.length].indice;
  }

  /* ---------- Les animaux ---------- */

  function drawing(id) {
    var box = el('div');
    box.innerHTML = '<svg class="px jeu-animal" viewBox="0 0 20 18" aria-hidden="true"><use href="' + base + 'assets/jeu/animaux.svg#' + id + '"/></svg>';
    return box.firstChild;
  }
  /** Les grands arbres perdent les animaux encore cachés, et chaque cachette de la page reçoit le sien. */
  function place() {
    var playing = state && !state.pause;
    animals.forEach(function (a) {
      var away = playing && !isFound(a.branche);
      all('[data-animal="' + a.branche + '"], [data-branch="' + a.branche + '"] .animal').forEach(function (node) { node.style.display = away ? 'none' : ''; });
      all('[data-cachette="' + a.branche + '"]').forEach(function (spot) {
        if (!away) { keepFocus(spot); spot.replaceChildren(); }
        spot.hidden = !away;
        if (!away || spot.firstChild) return;
        spot.parentNode.classList.add('jeu-lieu');
        var hidden = button('', 'jeu-cache', function () { find(a); });
        hidden.setAttribute('aria-label', 'Un animal est caché ici');
        hidden.appendChild(el('span')).appendChild(drawing(a.branche));
        spot.appendChild(hidden);
      });
    });
    music();
  }
  function find(animal) {
    jump(animal.branche, all('[data-cachette="' + animal.branche + '"]')[0].firstChild);
    state = load() || state; // un autre onglet a pu avancer
    if (!isFound(animal.branche)) state.trouves.push(animal.branche);
    save();
    chime();
    if (state.trouves.length === animals.length) allHome(animal.replique);
    else say(animal.replique + ' ' + score(), controls());
    panel.buttons.firstChild.focus({ preventScroll: true });
    place();
  }
  function allHome(line) {
    say((line ? line + ' ' : '') + 'Tout le monde est rentré ! ' + score(), [button('Voir la fête', 'btn', goParty), button('Arrêter le jeu', 'btn2', stop)]);
  }

  /* ---------- Le mouvement, sauf pour qui n'en veut pas ---------- */

  var calm = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var visibleTree = function () { return all('.tree').filter(function (t) { return t.getClientRects().length; })[0]; };
  /** Fait bouger des dessins par-dessus la page : `moves` = { id, frames, duration, delay }. Tout s'efface en 5 secondes au plus. */
  function fly(moves, className) {
    if (calm()) return;
    var sky = el('div', 'jeu-ciel ' + (className || ''));
    sky.setAttribute('aria-hidden', 'true');
    document.body.appendChild(sky);
    moves.forEach(function (m) {
      sky.appendChild(drawing(m.id)).animate(m.frames, { duration: m.duration, delay: m.delay || 0, fill: 'both', easing: m.easing || 'linear' });
    });
    setTimeout(function () { sky.remove(); }, Math.max.apply(null, moves.map(function (m) { return m.duration + (m.delay || 0); })));
  }
  var at = function (x, y, scale) { return 'translate(' + x + 'px,' + y + 'px) scale(' + (scale || 1) + ')'; };
  /** L'arbre tremble, les animaux sautent puis traversent l'écran. Ailleurs, ils le traversent seulement. */
  function escape() {
    var tree = visibleTree(), floor = innerHeight - 230; // juste au-dessus du panneau
    if (tree && !calm()) {
      tree.classList.add('jeu-tremble');
      setTimeout(function () { tree.classList.remove('jeu-tremble'); }, 700);
    }
    fly(animals.map(function (a, i) {
      var start = tree && (tree.querySelector('[data-animal="' + a.branche + '"]') || tree.querySelector('[data-branch="' + a.branche + '"]')).getBoundingClientRect();
      var frames = [{ transform: at(-60, floor) }, { transform: at(innerWidth + 10, floor) }];
      if (start) {
        // Sur petit écran, l'arbre dépasse : ils partent du bord visible.
        var x = Math.max(0, Math.min(innerWidth - 56, start.left)), y = Math.max(0, Math.min(floor, start.top));
        frames = [{ transform: at(x, y, 0.8) }, { transform: at(x + 30, Math.max(0, y - 60)), offset: 0.15, easing: 'ease-in' }, { transform: at(x + 70, floor), offset: 0.35 }, frames[1]];
      }
      return { id: a.branche, frames: frames, duration: 2200, delay: (start ? 600 : 0) + i * 160 };
    }), 'jeu-court');
  }
  function jump(id, spot) {
    var r = spot.getBoundingClientRect();
    fly([{ id: id, duration: 700, easing: 'ease-out', frames: [{ transform: at(r.left, r.top) }, { transform: at(r.left, r.top - 70), offset: 0.5 }, { transform: at(r.left, r.top - 40), opacity: 0 }] }]);
  }
  function rain() {
    var flowers = [];
    for (var i = 0; i < 28; i++) {
      var x = Math.random() * innerWidth - 28;
      flowers.push({ id: 'fleur', duration: 2000 + Math.random() * 1000, delay: Math.random() * 1900, frames: [{ transform: at(x, -60, 0.7) }, { transform: at(x + 40, innerHeight / 2, 0.7) }, { transform: at(x, innerHeight, 0.7) }] });
    }
    fly(flowers);
  }

  /* ---------- La musique ---------- */

  // Un pas par case, en demi-tons depuis le la 440 ; un point = un silence.
  // Sur la pointe des pieds, une hésitation, la débandade, puis deux petites notes : plus personne. Et on recommence.
  var PACE = 0.15;
  var LEAD = ('0 . 2 . 3 . 2 3 6 . 5 . 3 . . . 0 . 2 . 3 . 5 6 7 8 7 6 5 3 2 0 ' +
    '5 . 7 . 8 . 7 8 11 . 10 . 8 . . . 5 . 3 . 2 . 3 5 7 . . 7 . . -5 . ' +
    '0 . . 3 . . 6 . 5 . . 3 . . 2 . 0 2 3 5 6 7 8 11 12 . . . 12 . 15 .').split(' ');
  var BASS = ('-24 . -17 . -24 . -17 . -19 . -12 . -19 . -18 . -24 . -17 . -24 . -17 . -17 . -13 . -17 . -13 . ' +
    '-19 . -12 . -19 . -12 . -19 . -12 . -19 . -16 . -24 . -17 . -24 . -17 . -17 . -13 . -17 . -15 . ' +
    '-24 . . . -18 . . . -19 . . . -20 . . . -24 . -17 . -24 . -17 . -24 . . . . . . .').split(' ');
  var sound = null;
  // Le haut-parleur, en pixels : des ondes s'il joue, une croix s'il est coupé.
  var WAVES = 'M8 4h1v4h-1zM10 2h1v8h-1z', CROSS = 'M8 4h1v1h-1zM11 4h1v1h-1zM9 5h2v2h-2zM8 7h1v1h-1zM11 7h1v1h-1z';
  var SPEAKER = '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M0 4h3v-1h1v-1h1v-1h1v10h-1v-1h-1v-1h-1v-1h-3z"/><path/></svg>';
  var melody = null, chimeEnd = 0;
  /** Une note pincée, courte et sèche. */
  function pluck(ctx, out, type, note, t, loud) {
    var osc = ctx.createOscillator(), volume = ctx.createGain();
    osc.type = type;
    osc.frequency.value = 440 * Math.pow(2, note / 12);
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(loud, t + 0.008);
    volume.gain.exponentialRampToValueAtTime(0.0005, t + 0.14);
    osc.connect(volume).connect(out);
    osc.start(t);
    osc.stop(t + 0.145);
  }
  /** Attrapé ! Quatre notes qui montent, et une petite fanfare pour le dernier. */
  function chime() {
    if (!sound || state.muet) return;
    var last = state.trouves.length === animals.length;
    var notes = last ? [3, 7, 10, 15, '', 10, 15, 19, '', 22, 27] : [15, 19, 22, 27];
    sound.resume().catch(function () {});
    notes.forEach(function (note, i) { if (note !== '') pluck(sound, sound.destination, 'square', note, sound.currentTime + 0.02 + i * 0.08, 0.08); });
    chimeEnd = Date.now() + notes.length * 80 + 200;
  }
  /** Dessine l'air une seule fois en mémoire : la boucle ne coûte ensuite presque rien. */
  function record(rate) {
    var tape = new OfflineAudioContext(1, Math.round(LEAD.length * PACE * rate), rate);
    [[LEAD, 'square', 0.04], [BASS, 'triangle', 0.14]].forEach(function (voice) {
      voice[0].forEach(function (note, i) {
        if (note !== '.') pluck(tape, tape.destination, voice[1], note, i * PACE, voice[2]);
      });
    });
    return tape.startRendering();
  }
  /** L'air tourne tant qu'il reste quelqu'un à trouver, sauf son coupé, pause ou onglet caché. D'une page à l'autre, il reprend où il en est. */
  function music() {
    var hiding = Boolean(state && !state.pause && state.trouves.length < animals.length);
    if (panel) {
      panel.mute.hidden = !hiding || !window.AudioContext;
      var off = Boolean(hiding && state.muet), label = off ? 'Remettre le son' : 'Couper le son';
      panel.mute.setAttribute('aria-label', label);
      panel.mute.title = label;
      panel.mute.firstChild.lastChild.setAttribute('d', off ? CROSS : WAVES);
    }
    if (!hiding || state.muet || document.hidden) {
      // Le dernier attrapé : l'air se tait, sa fanfare va au bout.
      var rest = state && !state.muet && !state.pause && !document.hidden ? chimeEnd - Date.now() : 0;
      if (melody) melody.gain.value = 0;
      if (rest > 0) setTimeout(music, rest); else if (window.codamaSon) window.codamaSon.suspend();
      return;
    }
    try { window.codamaSon = window.codamaSon || new AudioContext(); } catch (e) { return; }
    window.codamaSon.resume().catch(function () {});
    if (melody) melody.gain.value = 1;
    if (sound) return;
    sound = window.codamaSon;
    melody = sound.createGain();
    melody.connect(sound.destination);
    record(sound.sampleRate).then(function (air) {
      var player = sound.createBufferSource();
      player.buffer = air;
      player.loop = true;
      player.connect(melody);
      player.start(0, Math.max(0, Date.now() - (state ? state.debut : 0)) / 1000 % air.duration);
    });
  }
  function toggleSound() { state.muet = !state.muet; save(); music(); }
  document.addEventListener('visibilitychange', music);
  // Un navigateur peut refuser le son d'une page neuve : il part alors au premier geste.
  ['click', 'keydown'].forEach(function (type) {
    document.addEventListener(type, function () { if (sound && sound.state !== 'running') music(); });
  });

  /* ---------- La fête ---------- */

  /** Chez soi, sinon sur le dernier arbre visité, sinon à l'accueil. */
  function goParty() {
    var home = login(get('codama:me')) || state.arbre;
    var url = home ? base + 'arbre/' + home + '/' : base;
    if (url === location.pathname) return party();
    state.fete = true;
    save();
    location.href = url;
  }
  /** Au pied du pot, du milieu vers les bords, pour ceux dont la branche n'est pas ouverte : tous visibles sur un téléphone. */
  var GROUND = [163, 148, 178, 133, 193, 118, 208, 103, 223];
  function party() {
    var tree = visibleTree();
    if (!tree && location.pathname !== base) { location.replace(base); return; } // l'arbre a disparu du site
    erase();
    place();
    var stage = tree || el('div', 'jeu-scene'), free = GROUND.slice();
    if (!tree) document.getElementById('contenu').prepend(stage);
    animals.forEach(function (a) {
      var dancer = tree && tree.querySelector('[data-animal="' + a.branche + '"]');
      if (!dancer) {
        dancer = drawing(a.branche);
        if (tree) {
          dancer = dancer.firstChild;
          var spot = { x: free.shift(), y: 191, width: 13.33, height: 12 };
          Object.keys(spot).forEach(function (k) { dancer.setAttribute(k, spot[k]); });
        }
        stage.appendChild(dancer);
      }
      dancer.classList.add('jeu-danse');
    });
    try { localStorage.setItem('codama:secret', '1'); } catch (e) {}
    var theme = el('script');
    theme.src = base + 'assets/jeu/cartouche.js';
    document.head.appendChild(theme);
    say('Thème Cartouche débloqué. Il t\'attend dans la liste des thèmes.', [
      button("L'essayer", 'btn', function () {
        var themes = document.querySelector('.themes select');
        themes.value = 'cartouche';
        themes.dispatchEvent(new Event('change'));
      }),
      button('Fermer', 'btn2', closePanel)
    ]);
    panel.buttons.firstChild.focus({ preventScroll: true });
    rain();
    // Message affiché et police chargée, le bas de la scène se pose juste au-dessus du panneau.
    setTimeout(function () {
      document.fonts.ready.then(function () { makeRoom(); stage.scrollIntoView({ block: tree ? 'end' : 'nearest', behavior: 'instant' }); });
    }, 100);
  }

  /* ---------- Le déroulé ---------- */

  function show(message) {
    if (person) state.arbre = person;
    save();
    if (state.fete && state.trouves.length === animals.length) return party();
    place();
    if (state.trouves.length === animals.length) return allHome();
    say(message, controls());
    if (!message) unfold(false);
  }
  function pause() { state.pause = true; save(); place(); closePanel(); }
  function stop() { erase(); place(); closePanel(); }

  /** Le code vient d'être fait : nouvelle partie, reprise, ou simple rappel du panneau. */
  function play() {
    if (state && !state.pause) return state.trouves.length === animals.length ? allHome() : remind();
    var resumed = state = load();
    if (!state) state = { trouves: [], pause: false, arbre: null, muet: false, debut: Date.now() };
    state.pause = false;
    if (!save()) {
      state = null;
      return say('Ton navigateur bloque le stockage : la partie se perdrait à la page suivante. Autorise-le pour ce site, puis recommence.', [button('Fermer', 'btn2', closePanel)]);
    }
    if (!resumed) escape();
    show((resumed ? 'La partie reprend. ' : 'Ils se sont cachés dans tout le site. ') + score());
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !panel || e.target.closest('select')) return; // dans la liste des thèmes, Échap la referme
    if (state) pause(); else closePanel();
  });
  // Page rendue par le bouton « Précédent » : la partie a pu avancer entre-temps.
  addEventListener('pageshow', function (e) {
    if (!e.persisted || !animals.length) return;
    state = load();
    if (state && !state.pause) show(''); else { place(); closePanel(); }
  });

  var style = el('link');
  style.rel = 'stylesheet';
  style.href = base + 'assets/jeu/jeu.css';
  var styled = new Promise(function (done) { style.onload = style.onerror = done; });
  document.head.appendChild(style);
  Promise.all([fetch(base + 'assets/jeu/cachettes.json').then(function (r) { return r.json(); }), styled]).then(function (r) {
    animals = r[0];
    window.codamaJeu = play;
    if (me.dataset.code) return play();
    state = load();
    if (state && !state.pause) show(''); else state = null;
  });
})();
