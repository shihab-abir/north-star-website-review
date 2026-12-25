/* North Star Driving Academy: site behaviour. No dependencies.
   Everything here is progressive: with scripting off, every page still reads and every link works. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------------------------------------------------------------- nav */
  var menuBtn = $('.menu-btn');
  var barNav = $('.bar__nav');
  if (menuBtn && barNav) {
    menuBtn.addEventListener('click', function () {
      var open = barNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
  }
  $$('.nav__toggle').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) {
      if (!btn.parentElement.contains(e.target)) { panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.classList.contains('is-open')) { panel.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    });
  });

  /* the phone action bar waits until the hero's own buttons have scrolled away */
  if (document.body.classList.contains('mbar-late')) {
    var heroActions = $('.hero .btn-row');
    if (heroActions && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { document.body.classList.toggle('mbar-on', !e[0].isIntersecting); }).observe(heroActions);
    } else { document.body.classList.add('mbar-on'); }
  }

  /* --------------------------------------------------------------- tabs */
  $$('[data-tabs]').forEach(function (root) {
    var tabs = $$('[role="tab"]', root);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    function select(i, focus) {
      tabs.forEach(function (t, n) {
        var on = n === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        panels[n].hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length;
        if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); select((i + 1) % n, true); }
        if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); select((i + n - 1) % n, true); }
        if (k === 'Home') { e.preventDefault(); select(0, true); }
        if (k === 'End') { e.preventDefault(); select(n - 1, true); }
      });
    });
    var hash = location.hash.replace('#', '');
    var start = panels.findIndex(function (p) { return p && p.id === hash; });
    select(start > -1 ? start : 0);
  });

  /* -------------------------------------------------------------- forms
     Forms post nowhere until `data-endpoint` is set. They validate, then say plainly that nothing was sent. */
  $$('form[data-endpoint]').forEach(function (form) {
    var status = $('.form__status', form);
    function fieldValid(el) {
      var ok = el.checkValidity();
      var host = el.type === 'radio' ? el.closest('.choices') : el;
      if (ok) { el.removeAttribute('aria-invalid'); if (host !== el) host.removeAttribute('aria-invalid'); } else { el.setAttribute('aria-invalid', 'true'); if (host !== el) host.setAttribute('aria-invalid', 'true'); }
      return ok;
    }
    $$('input, select, textarea', form).forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value !== '') fieldValid(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) fieldValid(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = $$('input, select, textarea', form).filter(function (el) { return !fieldValid(el); });
      if (bad.length) {
        status.textContent = 'Check the ' + (bad.length === 1 ? 'field' : bad.length + ' fields') + ' marked below, then send again.';
        bad[0].focus();
        return;
      }
      if (!form.dataset.endpoint) {
        status.textContent = 'Nothing was sent. This form is not connected yet.';
        return;
      }
      var btn = $('button[type="submit"]', form);
      btn.setAttribute('aria-busy', 'true');
      fetch(form.dataset.endpoint, { method: 'POST', body: new FormData(form) })
        .then(function (r) { status.textContent = r.ok ? 'Thank you. We will reply within one business day.' : 'That did not go through. Try again in a minute, or call us.'; })
        .catch(function () { status.textContent = 'That did not go through. Try again in a minute, or call us.'; })
        .then(function () { btn.removeAttribute('aria-busy'); });
    });
  });

  var topic = new URLSearchParams(location.search).get('topic');
  var topicRadio = topic && $$('input[name="program"]').filter(function (r) { return r.value === topic; })[0];
  if (topicRadio) topicRadio.checked = true;

  /* the road challenge opens in a dialog once Play is pressed; without scripting the Play link opens the game page */
  $$('[data-play]').forEach(function (play) {
    var dlg = $('.game-modal');
    if (!dlg || !dlg.showModal) return;
    play.addEventListener('click', function (e) {
      e.preventDefault();
      if (!$('iframe', dlg)) {
        var f = document.createElement('iframe');
        f.src = play.getAttribute('href'); f.title = 'Texas Road Challenge';
        dlg.appendChild(f);
      }
      dlg.showModal();
    });
    $('.game-modal__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { var f = $('iframe', dlg); if (f) f.parentNode.removeChild(f); });
  });

  /* student videos: arrows move the row one card and wrap at either end */
  $$('.reviews').forEach(function (box) {
    var track = $('.reviews__track', box), nav = $('.reviews__nav', box);
    var fit = function () { nav.hidden = track.scrollWidth <= track.clientWidth + 1; };
    fit();
    window.addEventListener('resize', fit);
    $$('button', nav).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var dir = Number(btn.getAttribute('data-dir'));
        var max = track.scrollWidth - track.clientWidth;
        var to = track.scrollLeft + dir * (track.firstElementChild.offsetWidth + parseFloat(getComputedStyle(track).columnGap));
        if (dir > 0 && track.scrollLeft >= max - 2) to = 0;
        if (dir < 0 && track.scrollLeft <= 2) to = max;
        track.scrollTo({ left: to });
      });
    });
  });

  /* a video loads from YouTube only when someone presses play, one at a time. From a folder on disk
     YouTube refuses to embed, so there the link just opens YouTube */
  var playing;
  $$('[data-video]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || location.protocol === 'file:') return;
      e.preventDefault();
      if (playing) playing.frame.parentNode.replaceChild(playing.link, playing.frame);
      var f = document.createElement('iframe');
      f.className = 'review__frame';
      f.title = link.getAttribute('data-title');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = 'https://www.youtube-nocookie.com/embed/' + link.getAttribute('data-video') + '?autoplay=1&rel=0';
      link.parentNode.replaceChild(f, link);
      f.focus();
      playing = { frame: f, link: link };
    });
  });

  /* ------------------------------------------------------------ booking
     A working prototype of the three-step flow. Availability is generated here as a sample;
     the real calendar and the card form plug in where the comments say so. */
  var wiz = $('#wizard');
  if (!wiz) return;

  var steps = $$('[data-step]', wiz);
  var stepper = $$('.wizard__steps li');
  var state = { pkg: null, date: null, time: null, step: 0, view: new Date() };
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var last = new Date(today); last.setDate(last.getDate() + 60);
  var money = function (n) { return '$' + n.toLocaleString('en-US'); };
  var fmtDate = function (d) { return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); };

  /* SAMPLE AVAILABILITY: replace isOpen() and timesFor() with a call to the real scheduling system. */
  function isOpen(d) { return d > today && d <= last && [2, 4, 6].indexOf(d.getDay()) > -1; }  function timesFor(hours) {
    var starts = [8, 10, 12, 14, 16];
    return starts.filter(function (h) { return h + (hours || 1) <= 19; });
  }
  function hourLabel(h) { var s = h >= 12 ? 'PM' : 'AM'; var x = h % 12 === 0 ? 12 : h % 12; return x + ':00 ' + s; }

  function show(n, quiet) {
    state.step = n;
    steps.forEach(function (s, i) { s.hidden = i !== n; });
    stepper.forEach(function (li, i) {
      if (i === n) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      if (i < n) li.setAttribute('data-done', ''); else li.removeAttribute('data-done');
    });
    $$('[data-act]').forEach(function (b) { b.hidden = +b.dataset.act !== n; });
    var h = $('h2', steps[n]);
    if (h && !quiet) { h.tabIndex = -1; h.focus({ preventScroll: false }); }
  }

  function renderSummary() {
    var box = $('#summary-body');
    var p = state.pkg;
    if (!p) { box.innerHTML = '<p class="summary__empty">Pick a package and your booking shows up here.</p>'; return; }
    var rows = '<div><dt>Package</dt><dd>' + p.name + '</dd></div><div><dt>Length</dt><dd>' + p.length + '</dd></div>';
    if (state.date) rows += '<div><dt>Date</dt><dd>' + state.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + '</dd></div>';
    if (state.time) rows += '<div><dt>Start</dt><dd>' + state.time + '</dd></div>';
    box.innerHTML = '<dl>' + rows + '</dl><p class="summary__total"><span>Total</span><span>' + money(p.price) + '</span></p>';
  }

  function readPkg(input) {
    var d = input.dataset;
    return { id: d.id, name: d.name, price: +d.price, length: d.length, hours: +d.hours, multi: d.multi === 'true' };
  }

  /* step 1 */
  var radios = $$('input[name="pkg"]', wiz);
  radios.forEach(function (r) { r.addEventListener('change', function () { state.pkg = readPkg(r); state.date = null; state.time = null; renderSummary(); $('#to-2').disabled = false; }); });
  $('#to-2').addEventListener('click', function () { buildStep2(); show(1); });

  /* step 2 */
  function buildStep2() {
    var p = state.pkg;
    $('#when-pkg').textContent = p.name + ', ' + p.length.toLowerCase();
    $('#multi-note').hidden = !p.multi;
    // open on the month of the first open day, so the last days of a month do not start on an empty calendar
    for (var f = new Date(today); !isOpen(f); f.setDate(f.getDate() + 1));
    state.view = new Date(f.getFullYear(), f.getMonth(), 1);
    drawCal();
    $('#slots-wrap').hidden = true;
    $('#to-3').disabled = true;
  }
  function drawCal() {
    var v = state.view, y = v.getFullYear(), m = v.getMonth();
    $('#cal-title').textContent = v.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    $('#cal-prev').disabled = y === today.getFullYear() && m === today.getMonth();
    $('#cal-next').disabled = new Date(y, m + 1, 1) > last;
    var grid = $('#cal-grid'); grid.innerHTML = '';
    var first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), i;
    for (i = 0; i < first; i++) grid.appendChild(document.createElement('span'));
    for (i = 1; i <= days; i++) {
      var d = new Date(y, m, i), b = document.createElement('button');
      b.type = 'button'; b.className = 'cal__day'; b.textContent = i;
      var open = isOpen(d);
      b.dataset.open = String(open); b.disabled = !open;
      b.setAttribute('aria-label', fmtDate(d) + (open ? ', times available' : ', not available'));
      if (state.date && +state.date === +d) b.setAttribute('aria-pressed', 'true'); else b.setAttribute('aria-pressed', 'false');
      if (open) b.addEventListener('click', pickDate.bind(null, d));
      grid.appendChild(b);
    }
  }
  function pickDate(d) {
    state.date = d; state.time = null; $('#to-3').disabled = true; drawCal();
    var wrap = $('#slots-wrap'), list = $('#slots'); wrap.hidden = false; list.innerHTML = '';
    $('#slots-title').textContent = 'Start times on ' + d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    timesFor(state.pkg.hours).forEach(function (h) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'slot'; b.textContent = hourLabel(h); b.setAttribute('aria-pressed', 'false');
      if (state.pkg.hours) b.setAttribute('aria-label', hourLabel(h) + ', ends ' + hourLabel(h + state.pkg.hours));
      b.addEventListener('click', function () {
        $$('.slot', list).forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true'); state.time = hourLabel(h); $('#to-3').disabled = false; renderSummary();
      });
      list.appendChild(b);
    });
    renderSummary();
  }
  $('#cal-prev').addEventListener('click', function () { state.view = new Date(state.view.getFullYear(), state.view.getMonth() - 1, 1); drawCal(); });
  $('#cal-next').addEventListener('click', function () { state.view = new Date(state.view.getFullYear(), state.view.getMonth() + 1, 1); drawCal(); });
  $('#back-1').addEventListener('click', function () { show(0); });
  $('#to-3').addEventListener('click', function () { buildStep3(); show(2); });

  /* step 3 */
  function buildStep3() {
    var p = state.pkg;
    $('#review-line').textContent = p.name + ' on ' + fmtDate(state.date) + ', starting ' + state.time + '.';
    $('#pay-full-label').textContent = 'Pay in full, ' + money(p.price);
    $('#pay-dep-label').textContent = 'Pay a $99 deposit now, ' + money(Math.max(p.price - 99, 0)) + ' at your first lesson';
    $('#pay-dep').closest('.choice').hidden = p.price <= 99;
  }
  $('#back-2').addEventListener('click', function () { show(1); });

  /* start: honour ?pkg= from the price lists */
  var want = new URLSearchParams(location.search).get('pkg');
  var pre = want && radios.filter(function (r) { return r.value === want; })[0];
  renderSummary();
  if (pre) { pre.checked = true; state.pkg = readPkg(pre); renderSummary(); $('#to-2').disabled = false; buildStep2(); show(1, true); }
  else { show(0, true); $('#to-2').disabled = true; }
  $('#to-2').disabled = !state.pkg;
})();
