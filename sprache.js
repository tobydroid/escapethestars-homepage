// Sprachwahl der Website: Deutsch oder Englisch, nach Wahl oder nach Browsersprache. Ohne Skript sind beide Sprachen sichtbar.
// Startseite (html.wahl): blendet die andere Sprache aus. Rechtstexte: zeigen immer beide und springen nur zum gewählten Abschnitt.
(function () {
  var KEY = 'ets-web-sprache';
  var html = document.documentElement;
  function setze(s) {
    html.setAttribute('data-sprache', s);
    html.lang = s;
    var knoepfe = document.querySelectorAll('[data-wahl]');
    for (var i = 0; i < knoepfe.length; i++) knoepfe[i].setAttribute('aria-pressed', String(knoepfe[i].getAttribute('data-wahl') === s));
    var t = document.querySelector('meta[name="titel-' + s + '"]');
    if (t) document.title = t.content;
  }
  function springe(s) {
    if (html.classList.contains('wahl')) return;
    var ziel = document.getElementById(s);
    if (ziel) ziel.scrollIntoView();
  }
  var gespeichert = null;
  try { gespeichert = localStorage.getItem(KEY); } catch (e) {}
  var start = gespeichert || ((navigator.language || 'de').toLowerCase().indexOf('de') === 0 ? 'de' : 'en');
  setze(start);
  document.addEventListener('click', function (e) {
    var k = e.target.closest && e.target.closest('[data-wahl]');
    if (!k) return;
    var s = k.getAttribute('data-wahl');
    try { localStorage.setItem(KEY, s); } catch (e2) {}
    setze(s);
    springe(s);
  });
  document.addEventListener('DOMContentLoaded', function () { setze(html.getAttribute('data-sprache')); });
  window.addEventListener('load', function () {
    if (html.getAttribute('data-sprache') === 'en' && !location.hash && window.scrollY < 10) springe('en');
  });
})();
