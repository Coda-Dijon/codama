// Montre sur le catalogue ce que la personne retenue sur l'appareil a déjà fait.
(function () {
  var me;
  try { me = localStorage.getItem('codama:me'); } catch (e) {}
  if (!me || !/^[a-z\d-]+$/.test(me)) return;
  var LABEL = { leaf: 'Pratiqué', flower: 'Refait', fruit: 'Animé' };
  var DEGREE = ['à ouvrir', 'découvrir', 'pratiquer', 'transmettre'];
  if (!document.querySelector('[data-kata]')) return;
  fetch(document.body.dataset.base + 'arbre/' + me + '/moi.json')
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
    .then(function (data) {
      var legend = document.querySelector('[data-legend]');
      if (legend) legend.hidden = false;
      document.querySelectorAll('[data-kata]').forEach(function (li) {
        var kind = data.katas[li.dataset.kata];
        if (!kind) return;
        li.dataset.done = kind;
        li.querySelector('use').setAttribute('href', '#icon-' + kind);
        var note = document.createElement('span');
        note.className = 'sr';
        note.textContent = ' (' + LABEL[kind] + ')';
        li.querySelector('.name > span').appendChild(note);
      });
      document.querySelectorAll('[data-count]').forEach(function (el) {
        var b = data.branches[el.dataset.count];
        if (b) el.textContent = b.done + ' sur ' + parseInt(el.textContent, 10) + (b.degree === undefined ? '' : ', ' + DEGREE[b.degree]); // le calendrier n'a pas de degré
      });
    })
    .catch(function () {});
})();
