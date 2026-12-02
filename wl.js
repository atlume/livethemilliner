/* Shared waitlist behaviour for the Milliner pages.
   Saving: set window.WL_ENDPOINT (a Google Apps Script web-app URL) before this script loads.
   With no endpoint the page stays a design preview and nothing is sent. */
(function () {
  var form = document.getElementById('waitlist');
  if (!form) return;
  var step2 = document.getElementById('step2');
  var views = [].slice.call(document.querySelectorAll('[data-view]'));
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var rm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var kindly = document.getElementById('kindly');
  var kindlyText = kindly ? kindly.textContent : '';
  /* once entries are really saved, drop the 'design preview' note */
  if (window.WL_ENDPOINT) document.querySelectorAll('.done .note').forEach(function (n) { n.remove(); });

  /* send a lead to the sheet; fire-and-forget so the visitor never waits */
  window.wlSend = function (data) {
    var url = window.WL_ENDPOINT;
    if (!url) return;
    data.page = location.pathname.split('/').pop() || 'index';
    data.ts = new Date().toISOString();
    var q = new URLSearchParams(location.search);
    ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { if (q.get(k)) data[k] = q.get(k); });
    try {
      fetch(url, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(data) });
    } catch (e) { /* preview or offline: ignore */ }
  };

  function val(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function setErr(id, msg) {
    var el = document.getElementById(id);
    if (!el) return true;
    var f = el.closest('.field'), err = f.querySelector('.err');
    if (!err.id) err.id = 'err-' + id;
    f.classList.toggle('bad', !!msg);
    err.textContent = msg || '';
    if (msg) { el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', err.id); }
    else { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
    return !msg;
  }
  function show(id) {
    views.forEach(function (v) { v.hidden = v.id !== id; });
    var el = document.getElementById(id);
    var target = el.querySelector('[data-focus]') || el.querySelector('input, button');
    if (target) target.focus({ preventScroll: true });
    /* bring the whole card back into view, below the fixed bar (cards set scroll-margin-top) */
    var card = el.closest('.card, .label') || el;
    var r = card.getBoundingClientRect();
    if (r.top < 60 || r.top > window.innerHeight * 0.6) card.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
    document.dispatchEvent(new CustomEvent('wl:view', { detail: id }));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    /* honeypot: people never see it; if a bot (or autofill) filled it, show thanks but send nothing */
    if (val('hp_x') || val('company')) { show(step2 ? 'step2' : 'doneView'); return; }
    var ok = true;
    ok = setErr('first', val('first') ? '' : 'Add your first name.') && ok;
    ok = setErr('last', val('last') ? '' : 'Add your last name.') && ok;
    ok = setErr('email', emailRe.test(val('email')) ? '' : 'Enter an email like name@example.com.') && ok;
    ok = setErr('phone', val('phone').replace(/\D/g, '').length >= 10 ? '' : 'Enter a 10-digit phone number.') && ok;
    if (!ok) { var bad = form.querySelector('.bad input, .bad select'); if (bad) bad.focus(); return; }
    var homes = [].slice.call(form.querySelectorAll('input[name=home]:checked')).map(function (c) { return c.value; });
    var consent = document.getElementById('consent');
    window.wlSend({ stage: 'full', first: val('first'), last: val('last'), email: val('email'), phone: val('phone'),
      home: homes.join(', '), movein: val('movein'), heard: val('heard'),
      sms_consent: consent && consent.checked ? 'yes' : 'no',
      sms_wording: consent && consent.checked ? consent.parentNode.textContent.replace(/\s+/g, ' ').trim() : '' });
    document.querySelectorAll('[data-first]').forEach(function (n) { n.textContent = val('first'); });
    document.querySelectorAll('[data-email]').forEach(function (n) { n.textContent = val('email'); });
    show(step2 ? 'step2' : 'doneView');
  });

  if (step2) {
    step2.addEventListener('submit', function (e) { e.preventDefault(); show('doneView'); });
    var skip = document.getElementById('skip');
    if (skip) skip.addEventListener('click', function () { show('doneView'); });
  }

  document.querySelectorAll('[data-again]').forEach(function (b) {
    b.addEventListener('click', function () {
      form.reset(); if (step2) step2.reset();
      if (kindly) kindly.textContent = kindlyText;
      ['first', 'last', 'email', 'phone'].forEach(function (id) { setErr(id, ''); });
      show('formView');
      document.getElementById('first').focus();
    });
  });

  document.addEventListener('input', function (e) {
    var f = e.target.closest && e.target.closest('.field');
    if (f && f.classList.contains('bad') && e.target.id) setErr(e.target.id, '');
  });
})();
