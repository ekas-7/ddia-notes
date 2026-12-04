/* Chapter quiz.
   Usage in a page:
     <link rel="stylesheet" href="assets/quiz.css">
     <div class="quiz" data-src="quiz-data" data-id="ch05"></div>
     <script type="application/json" id="quiz-data">[{"q":"…","options":["…","…","…","…"],"answer":0,"explain":"…","page":"p. 148","section":"Handling node outages"}]</script>
     <script src="assets/quiz.js" defer></script>
   "answer" is the 0-based index of the correct option. "section" is optional and is used for the
   "sections to review" summary. Banks larger than QUICK questions get a Quick / Full chooser;
   add data-mode="fixed" to the div to skip it and run every question. */
(function () {
  var QUICK = 10;

  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || 'null');
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function button(cls, text, onClick) {
    var b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function mount(root) {
    var src = document.getElementById(root.getAttribute('data-src'));
    if (!src) return;
    var bank;
    try { bank = JSON.parse(src.textContent); } catch (e) { root.textContent = 'Quiz data could not be read.'; return; }
    var baseId = 'ddia-quiz-' + (root.getAttribute('data-id') || location.pathname);
    var fixed = root.getAttribute('data-mode') === 'fixed' || bank.length <= QUICK + 2;

    function bestText(mode) {
      var b = store(baseId + '-' + mode);
      return b ? 'best ' + b.correct + '/' + b.total : '';
    }

    function chooser() {
      root.innerHTML = '';
      var box = el('div', 'quiz-modes');
      var quick = button('quiz-mode', '', function () { run('quick', shuffle(bank.slice()).slice(0, QUICK)); });
      quick.appendChild(el('span', 'quiz-mode-t', 'Quick'));
      quick.appendChild(el('span', 'quiz-mode-s', QUICK + ' random questions' + (bestText('quick') ? ' · ' + bestText('quick') : '')));
      var full = button('quiz-mode', '', function () { run('full', shuffle(bank.slice())); });
      full.appendChild(el('span', 'quiz-mode-t', 'Full'));
      full.appendChild(el('span', 'quiz-mode-s', 'All ' + bank.length + ' questions' + (bestText('full') ? ' · ' + bestText('full') : '')));
      box.appendChild(quick); box.appendChild(full);
      root.appendChild(box);
    }

    function run(mode, data) {
      root.innerHTML = '';
      var answered = 0, correct = 0, missed = {};
      var head = el('div', 'quiz-head');
      var score = el('div', 'quiz-score', '0 / ' + data.length + ' answered');
      head.appendChild(score);
      head.appendChild(el('div', 'quiz-best', (mode === 'quick' ? 'Quick' : mode === 'full' ? 'Full' : '') +
        (bestText(mode) ? ' · ' + bestText(mode) : '')));
      root.appendChild(head);

      data.forEach(function (item, qi) {
        var card = el('div', 'quiz-q');
        var top = el('div', 'quiz-num', 'Q' + (qi + 1));
        if (item.section) top.appendChild(el('span', 'quiz-sec', ' · ' + item.section));
        card.appendChild(top);
        card.appendChild(el('p', 'quiz-text', item.q));
        var opts = el('div', 'quiz-opts');
        var buttons = [];
        shuffle(item.options.map(function (_, i) { return i; })).forEach(function (oi) {
          var b = button('quiz-opt', item.options[oi], function () {
            if (card.classList.contains('done')) return;
            card.classList.add('done');
            answered++;
            var ok = oi === item.answer;
            if (ok) correct++;
            else if (item.section) missed[item.section] = (missed[item.section] || 0) + 1;
            buttons.forEach(function (x) { x.disabled = true; if (x._oi === item.answer) x.classList.add('right'); });
            if (!ok) b.classList.add('wrong');
            var fb = el('div', 'quiz-fb ' + (ok ? 'ok' : 'no'));
            fb.appendChild(el('strong', null, ok ? 'Correct. ' : 'Not quite. '));
            fb.appendChild(document.createTextNode(item.explain || ''));
            if (item.page) fb.appendChild(el('span', 'pg', ' ' + item.page));
            card.appendChild(fb);
            score.textContent = correct + ' correct · ' + answered + ' / ' + data.length + ' answered';
            if (answered === data.length) finish();
          });
          b._oi = oi;
          buttons.push(b);
          opts.appendChild(b);
        });
        card.appendChild(opts);
        root.appendChild(card);
      });

      function finish() {
        var key = baseId + '-' + mode;
        var prev = store(key);
        if (!prev || correct / data.length > prev.correct / prev.total) store(key, { correct: correct, total: data.length });
        var end = el('div', 'quiz-end');
        var pct = Math.round(100 * correct / data.length);
        end.appendChild(el('p', null, 'You scored ' + correct + ' / ' + data.length + ' (' + pct + '%). ' +
          (pct >= 80 ? 'Solid. You know this material.' : pct >= 50 ? 'Getting there. Reread the sections below.' : 'Worth another pass through the notes.')));
        var secs = Object.keys(missed).sort(function (a, b) { return missed[b] - missed[a]; });
        if (secs.length) {
          end.appendChild(el('div', 'quiz-review-t', 'Sections to review'));
          var ul = el('ul', 'quiz-review');
          secs.forEach(function (s) { ul.appendChild(el('li', null, s + ' (' + missed[s] + ' missed)')); });
          end.appendChild(ul);
        }
        var row = el('div', 'quiz-actions');
        row.appendChild(button('quiz-retry', 'Try again', function () {
          if (mode === 'quick') run('quick', shuffle(bank.slice()).slice(0, QUICK));
          else run(mode, shuffle(data.slice()));
          root.scrollIntoView({ behavior: 'smooth' });
        }));
        if (!fixed) row.appendChild(button('quiz-retry alt', 'Change mode', function () { chooser(); root.scrollIntoView({ behavior: 'smooth' }); }));
        end.appendChild(row);
        root.appendChild(end);
      }
    }

    if (fixed) run(root.getAttribute('data-mode') === 'fixed' ? 'mixed' : 'full', shuffle(bank.slice()));
    else chooser();
  }

  window.DDIAQuiz = { mount: mount, store: store };
  function init() { Array.prototype.forEach.call(document.querySelectorAll('.quiz[data-src]'), mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
