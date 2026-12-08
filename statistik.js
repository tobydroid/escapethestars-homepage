// Google Analytics auf der Website nur mit Einwilligung (Datenschutzerklärung Abschnitt 15).
// Ohne Wahl: Hinweis unten mit „Ablehnen“ und „Zustimmen“ gleichwertig. Vorher lädt nichts von Google und es gibt keine Cookies.
// Die Wahl liegt im localStorage (ets-web-statistik). „Cookie-Einstellungen“ in der Fußzeile öffnet den Hinweis wieder.
// Widerruf: Analytics-Cookies (_ga*) werden gelöscht, die Seite lädt neu, damit Google nicht weiterläuft.
(function () {
  var ID = 'G-36VDDYM5H8'; // Mess-ID der Web-App „Escape the Stars Web“ im Firebase-Projekt (Google Analytics); als Platzhalter G-XXXXXXXXXX wäre alles aus
  var KEY = 'ets-web-statistik';
  if (!/^G-[A-Z0-9]{6,}$/.test(ID) || ID === 'G-XXXXXXXXXX') return;

  function wahl() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function merke(w) { try { localStorage.setItem(KEY, w); } catch (e) {} }

  function laden() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  function cookiesLoeschen() {
    var teile = location.hostname.split('.');
    var domains = ['', location.hostname, '.' + teile.slice(-2).join('.')];
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  var hinweis = null;
  function zeige() {
    if (hinweis) return;
    hinweis = document.createElement('div');
    hinweis.className = 'statistik-hinweis';
    hinweis.setAttribute('role', 'dialog');
    hinweis.setAttribute('aria-label', 'Statistik / Statistics');
    var en = document.documentElement.getAttribute('data-sprache') === 'en';
    hinweis.innerHTML = en
      ? '<p>May this site use Google Analytics to count visits anonymously? Google sets cookies for this. ' +
        'Without consent nothing is loaded from Google. More in the <a href="datenschutz.html#en">Privacy Policy</a>.</p>' +
        '<div class="knoepfe"><button type="button" data-statistik="nein">Decline</button><button type="button" data-statistik="ja">Accept</button></div>'
      : '<p>Darf diese Seite mit Google Analytics anonym zählen, wie sie besucht wird? Dafür setzt Google Cookies. ' +
        'Ohne Zustimmung lädt nichts von Google. Mehr in der <a href="datenschutz.html#de">Datenschutzerklärung</a>.</p>' +
        '<div class="knoepfe"><button type="button" data-statistik="nein">Ablehnen</button><button type="button" data-statistik="ja">Zustimmen</button></div>';
    document.body.appendChild(hinweis);
  }

  document.addEventListener('click', function (e) {
    var k = e.target.closest && e.target.closest('[data-statistik]');
    if (!k) return;
    var w = k.getAttribute('data-statistik');
    if (w === 'einstellungen') { e.preventDefault(); zeige(); return; }
    var vorher = wahl();
    merke(w);
    if (hinweis) { hinweis.remove(); hinweis = null; }
    if (w === 'ja' && vorher !== 'ja') laden();
    if (w === 'nein' && vorher === 'ja') { cookiesLoeschen(); location.reload(); }
  });

  document.addEventListener('DOMContentLoaded', function () {
    // Link zum Ändern in jede Fußzeile
    var fuss = document.querySelector('.fuss .rechts') || document.querySelector('.fuss > span:last-child');
    if (fuss) {
      var a = document.createElement('a');
      a.href = '#';
      a.setAttribute('data-statistik', 'einstellungen');
      a.innerHTML = '<span lang="de">Cookie-Einstellungen</span><span lang="en">Cookie settings</span>';
      fuss.appendChild(document.createTextNode(' · '));
      fuss.appendChild(a);
    }
    var w = wahl();
    if (w === 'ja') laden();
    else if (w !== 'nein') zeige();
  });
})();
