// Flashcards : révéler, s'auto-évaluer, reprendre les cartes à revoir. Réponses gardées dans le navigateur.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var run = $('[data-run]');
  if (!run) return;
  var cards = [];
  var end = $('[data-end]'), rate = $('[data-rate]'), reveal = $('[data-reveal]');
  // Page Flashcards : une thématique à la fois, choisie par un bouton ou par l'adresse (#sql).
  // Ses cartes ne sont chargées qu'à ce moment.
  var picks = Array.prototype.slice.call(document.querySelectorAll('[data-topic-pick]'));
  var topic = (picks.filter(function (b) { return '#' + b.dataset.topicPick === location.hash; })[0] || picks[0] || { dataset: {} }).dataset.topicPick;
  var list = [], index = 0, review = [];

  var key = function (card) { return 'codama:cartes:' + card.dataset.card; };
  function read(card) { try { return localStorage.getItem(key(card)); } catch (e) { return null; } }
  function write(card, value) { try { localStorage.setItem(key(card), value); } catch (e) {} }
  function flip(on) {
    list[index].querySelector('[data-answer]').hidden = !on;
    rate.hidden = !on;
    reveal.hidden = on;
  }
  function show(i, focus) {
    index = Math.max(0, i);
    var over = index >= list.length;
    run.hidden = over;
    end.hidden = !over;
    if (over) {
      var known = list.length - review.length;
      $('[data-score]').textContent = known + (known > 1 ? ' sues, ' : ' sue, ') + review.length + ' à revoir';
      $('[data-redo]').hidden = !review.length;
      $('[data-score]').focus();
      return;
    }
    cards.forEach(function (c) { c.hidden = c !== list[index]; });
    flip(false);
    $('[data-position]').textContent = 'Carte ' + (index + 1) + ' sur ' + list.length + (read(list[index]) === 'review' ? ', à revoir la dernière fois' : '');
    $('[data-prev]').disabled = index === 0;
    if (focus) list[index].querySelector('h3').focus();
  }
  function start(cardsToShow, focus) { list = cardsToShow; review = []; show(0, focus); }
  function answer(value) {
    var card = list[index];
    write(card, value);
    review = review.filter(function (c) { return c !== card; });
    if (value === 'review') review.push(card);
    show(index + 1, true);
  }

  function begin() {
    cards = Array.prototype.slice.call(run.querySelectorAll('[data-card]'));
    $('[data-controls]').hidden = false;
    start(cards);
  }
  function open() {
    if (!topic) return begin();
    var wanted = topic;
    picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.topicPick === wanted)); });
    fetch(document.body.dataset.base + 'flashcards/' + wanted + '.json')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (html) {
        if (wanted !== topic) return; // une autre thématique a été choisie entre-temps
        var holder = document.createElement('template'), old = run.querySelector('[data-topic]');
        holder.innerHTML = html;
        if (old) old.remove();
        run.insertBefore(holder.content, $('[data-controls]'));
        begin();
      })
      .catch(function () {
        if (wanted !== topic) return;
        var old = run.querySelector('[data-topic]');
        if (old) old.remove();
        run.hidden = false;
        end.hidden = $('[data-controls]').hidden = true;
        $('[data-position]').textContent = 'Les cartes ne se chargent pas. Vérifie ta connexion, puis choisis à nouveau une thématique.';
      });
  }
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      topic = b.dataset.topicPick;
      history.replaceState(null, '', '#' + topic);
      open();
    });
  });
  if (topic) $('[data-topics]').hidden = false;
  reveal.addEventListener('click', function () { flip(true); rate.querySelector('[data-value=known]').focus(); });
  rate.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { answer(b.dataset.value); }); });
  $('[data-prev]').addEventListener('click', function () { show(index - 1, true); });
  $('[data-mix]').addEventListener('click', function () {
    var shuffled = list.slice();
    for (var i = shuffled.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = shuffled[i]; shuffled[i] = shuffled[j]; shuffled[j] = t; }
    start(shuffled, true);
  });
  $('[data-redo]').addEventListener('click', function () { start(review.slice(), true); });
  $('[data-restart]').addEventListener('click', function () { start(cards, true); });
  // Espace ou Entrée révèle la réponse, sauf si un bouton ou un lien a déjà le focus.
  document.addEventListener('keydown', function (e) {
    if ((e.key !== ' ' && e.key !== 'Enter') || run.hidden || !list.length || $('[data-controls]').hidden || reveal.hidden || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('a, button')) return;
    e.preventDefault();
    reveal.click();
  });
  open();
})();
