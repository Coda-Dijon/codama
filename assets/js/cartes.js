// Flashcards : révéler, s'auto-évaluer, reprendre les cartes à revoir. Réponses gardées dans le navigateur.
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var run = $('[data-run]');
  if (!run) return;
  var cards = [];
  var end = $('[data-end]'), rate = $('[data-rate]'), reveal = $('[data-reveal]');
  // Page Flashcards : une thématique à la fois, choisie par un bouton ou par l'adresse (#sql).
  // Ses cartes attendent dans un <noscript> : elles n'entrent dans la page qu'à ce moment.
  var topics = Array.prototype.slice.call(run.querySelectorAll('[data-topic-cards]'));
  var picks = Array.prototype.slice.call(document.querySelectorAll('[data-topic-pick]'));
  var topic = topics.filter(function (t) { return '#' + t.dataset.topicCards === location.hash; })[0] || topics[0];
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

  function open() {
    if (topic) {
      var holder = document.createElement('template'), old = run.querySelector('[data-topic]');
      holder.innerHTML = topic.textContent;
      if (old) old.remove();
      run.insertBefore(holder.content, $('[data-controls]'));
      picks.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.topicPick === topic.dataset.topicCards)); });
    }
    cards = Array.prototype.slice.call(run.querySelectorAll('[data-card]'));
    start(cards);
  }
  picks.forEach(function (b) {
    b.addEventListener('click', function () {
      topic = topics.filter(function (t) { return t.dataset.topicCards === b.dataset.topicPick; })[0];
      history.replaceState(null, '', '#' + topic.dataset.topicCards);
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
    if ((e.key !== ' ' && e.key !== 'Enter') || run.hidden || reveal.hidden || e.altKey || e.ctrlKey || e.metaKey || e.target.closest('a, button')) return;
    e.preventDefault();
    reveal.click();
  });
  $('[data-controls]').hidden = false;
  open();
})();
