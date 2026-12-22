// Prépare le formulaire GitHub : la page remplit l'issue, la personne la relit et l'envoie.
(function () {
  var form = document.querySelector('[data-declare]');
  if (!form) return;
  var $ = function (s) { return document.querySelector(s); };
  var data = JSON.parse($('#declare-data').textContent);
  var params = new URLSearchParams(location.search);
  var find = function (list, key, value) { return list.filter(function (x) { return x[key] === value; })[0]; };
  var f = form.elements;
  var me;
  try { me = localStorage.getItem('codama:me'); } catch (e) {}
  f.first.checked = false;

  // Séances déjà passées (ou du jour), les plus récentes d'abord.
  var now = new Date();
  var today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  var asked = find(data.sessions, 'date', params.get('seance'));
  data.sessions.filter(function (s) { return s.date <= today || s === asked; }).reverse().slice(0, 8).forEach(function (s) {
    f.session.add(new Option(s.label + ' · ' + find(data.katas, 'id', s.kata).title, s.date));
  });
  if (asked && !find(Array.prototype.slice.call(f.session.options), 'value', asked.date)) f.session.add(new Option(asked.label, asked.date));

  // Arrivée par le QR code : la séance et son kata sont déjà choisis.
  var preset = Boolean(asked);
  $('[data-change]').addEventListener('click', function () { preset = false; refresh(); f.kata.focus(); });

  var kata = function () { return find(data.katas, 'id', f.kata.value); };
  var session = function () { return find(data.sessions, 'date', f.session.value); };
  var isMirror = function () { return Boolean(session() && session().mirror && kata() && kata().id === data.mirror.kata); };

  function ema(branch, finish, width) {
    return '<svg class="px" viewBox="0 0 34 32" aria-hidden="true" style="width:' + width + 'px"><use href="#ema-' + branch.motif + '-' + finish + '"/></svg>';
  }
  function chip(value) {
    var label = document.createElement('label'), input = document.createElement('input'), span = document.createElement('span');
    input.type = 'radio'; input.name = 'language'; input.value = value; span.textContent = value;
    label.append(input, span);
    return label;
  }
  function refresh() {
    var k = kata(), s = session();
    var branch = k && find(data.branches, 'id', k.branch);
    if (k) {
      $('[data-title]').textContent = k.title;
      $('[data-subtitle]').textContent = branch.title + (s ? ', séance du ' + s.label : ', en dehors du midi');
      $('[data-ema]').innerHTML = ema(branch, 'locked', 84);
    }
    $('[data-change]').hidden = !preset;
    $('[data-kata-field]').hidden = preset;
    $('[data-session-field]').hidden = preset || f.session.options.length < 2;
    var parts = (k && k.parts) || [];
    $('[data-part-field]').hidden = !parts.length;
    f.part.replaceChildren.apply(f.part, [new Option('Je ne sais plus', '')].concat(parts.map(function (p) { return new Option(p, p); })));
    var chosen = f.language && f.language.value;
    $('[data-languages]').replaceChildren.apply($('[data-languages]'), ((k && k.languages) || data.languages).concat('Autre').map(chip));
    Array.prototype.forEach.call(form.querySelectorAll('[name=language]'), function (i) { if (i.value === chosen) i.checked = true; });
    refreshOther();
    $('[data-mirror]').hidden = !isMirror();
    $('[data-gestures]').hidden = isMirror();
    $('[data-learned-label]').textContent = isMirror() ? "Qu'est-ce que tu ne ferais plus aujourd'hui ?" : 'Une chose apprise (facultatif)';
  }
  function refreshOther() {
    var checked = form.querySelector('[name=language]:checked');
    f.otherLanguage.hidden = !checked || checked.value !== 'Autre';
  }
  form.addEventListener('change', function (e) {
    if (e.target.name === 'session' && session()) f.kata.value = session().kata;
    if (e.target.name === 'kata' || e.target.name === 'session') refresh();
    if (e.target.name === 'language') refreshOther();
    if (e.target.name === 'first') $('[data-promo]').hidden = !f.first.checked;
  });

  function issueUrl() {
    var k = kata(), s = session(), mirror = isMirror();
    var checked = form.querySelector('[name=language]:checked');
    var language = checked ? (checked.value === 'Autre' ? f.otherLanguage.value.trim() : checked.value) : '';
    var promo = f.first.checked && form.querySelector('[name=promo]:checked');
    var learned = f.learned.value.trim().replace(/\s+/g, ' ');
    var fields = {
      template: mirror ? 'miroir.yml' : 'kata.yml',
      title: (mirror ? '[Miroir] ' : '[Kata] ') + (s ? s.date : 'hors séance') + ' · ' + k.title,
      kata: k.title,
      seance: s ? s.date : 'hors séance',
      langage: language,
      // Sans « @ » : on ne notifie personne.
      binome: f.partners.value.replace(/@/g, '').trim(),
      code: f.code.value.trim(),
      promo: promo ? promo.value : '',
    };
    if (mirror) {
      fields.extensions = f.rules.value; fields.tests = f.tests.value; fields.commits = f.commits.value; fields.plus = learned;
    } else {
      fields.episode = f.part.value; fields.appris = learned;
      fields.gestes = Array.prototype.map.call(form.querySelectorAll('[name=gestures]:checked'), function (g) { return g.value; }).join(', ');
    }
    return data.repo + '/issues/new?' + Object.keys(fields).filter(function (n) { return fields[n]; }).map(function (n) { return n + '=' + encodeURIComponent(fields[n]); }).join('&');
  }
  function promise(branch) {
    var text = 'Dès que le formateur valide, ton arbre pousse. Tes badges se mettent à jour en même temps.';
    $('[data-promise]').textContent = text;
    var opens = function () { $('[data-promise]').textContent = 'Dès que le formateur valide, ta branche ' + branch.title + ' s\'ouvre et tu gagnes l\'ema «\u00a0' + branch.badge + '\u00a0».'; };
    if (f.first.checked) return opens();
    if (!me || !/^[a-z\d-]+$/.test(me)) return;
    fetch(document.body.dataset.base + 'arbre/' + me + '/moi.json').then(function (r) { return r.json(); }).then(function (mine) {
      if (mine.branches[branch.id] && !mine.branches[branch.id].degree) opens();
    }).catch(function () {});
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var url = issueUrl();
    var branch = find(data.branches, 'id', kata().branch);
    window.open(url, '_blank', 'noopener');
    form.hidden = true;
    $('[data-sent]').hidden = false;
    $('[data-reopen]').href = url;
    $('[data-ema-sent]').innerHTML = ema(branch, 'wood', 116);
    promise(branch);
    $('[data-sent] h2').focus();
  });
  $('[data-again]').addEventListener('click', function () { form.reset(); $('[data-sent]').hidden = true; form.hidden = false; $('[data-promo]').hidden = true; refresh(); });

  if (asked) { f.session.value = asked.date; f.kata.value = asked.kata; }
  else if (find(data.katas, 'id', params.get('kata'))) f.kata.value = params.get('kata');
  refresh();
})();
