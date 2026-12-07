// Screenshot-Galerie der Startseite: Mausrad über der Galerie blättert seitwärts, ein Bild pro Raste.
// Am ersten bzw. letzten Bild scrollt das Rad wieder die Seite, damit man nicht in der Galerie hängen bleibt.
// Seitwärts-Gesten (Touchpad, Shift+Rad) und Wischen bleiben wie im Browser.
(function () {
  var SCHWELLE = 40; // gesammelte Rad-Pixel bis zum nächsten Bild (Touchpads liefern viele kleine Schritte)
  // Einrastpunkte wie im CSS (scroll-snap-align: center): Bildmitte in die Galeriemitte, begrenzt auf den Scrollbereich
  function naechsterHalt(g, max, vor) {
    var links = g.getBoundingClientRect().left - g.scrollLeft;
    var bilder = g.querySelectorAll('figure');
    var ziel = vor ? max : 0;
    for (var i = 0; i < bilder.length; i++) {
      var r = bilder[i].getBoundingClientRect();
      var halt = Math.min(max, Math.max(0, r.left - links + r.width / 2 - g.clientWidth / 2));
      if (vor && halt > g.scrollLeft + 2 && halt < ziel) ziel = halt;
      if (!vor && halt < g.scrollLeft - 2 && halt > ziel) ziel = halt;
    }
    return ziel;
  }
  function einrichten(g) {
    var summe = 0;
    var sperreBis = 0;
    g.addEventListener('wheel', function (e) {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      var max = g.scrollWidth - g.clientWidth;
      if (max <= 1) return;
      var dy = e.deltaMode === 1 ? e.deltaY * 40 : e.deltaMode === 2 ? e.deltaY * g.clientHeight : e.deltaY;
      var amAnfang = g.scrollLeft <= 1;
      var amEnde = g.scrollLeft >= max - 1;
      if ((dy < 0 && amAnfang) || (dy > 0 && amEnde)) { summe = 0; return; }
      e.preventDefault();
      var jetzt = Date.now();
      if (jetzt < sperreBis) return;
      if (summe !== 0 && (summe > 0) !== (dy > 0)) summe = 0;
      summe += dy;
      if (Math.abs(summe) < SCHWELLE) return;
      g.scrollTo({ left: naechsterHalt(g, max, summe > 0), behavior: 'smooth' });
      summe = 0;
      sperreBis = jetzt + 250;
    }, { passive: false });
  }
  function los() {
    var galerien = document.querySelectorAll('.galerie');
    for (var i = 0; i < galerien.length; i++) einrichten(galerien[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los);
  else los();
})();

// Punkte unter der Galerie (zeigen, welches Bild gerade in der Mitte steht) und Großansicht beim Antippen eines Screenshots.
// Ohne Skript bleibt die Galerie wischbar, die Handyrahmen tun dann nichts.
(function () {
  function sichtbareGalerie() {
    var g = document.querySelectorAll('.galerie');
    for (var i = 0; i < g.length; i++) if (g[i].offsetParent) return g[i];
    return null;
  }
  function punkte() {
    var box = document.querySelector('.punkte');
    var g = sichtbareGalerie();
    if (!box || !g) return;
    var bilder = g.querySelectorAll('figure');
    if (box.childElementCount !== bilder.length) {
      box.innerHTML = '';
      for (var i = 0; i < bilder.length; i++) box.appendChild(document.createElement('i'));
    }
    var mitte = g.getBoundingClientRect().left + g.clientWidth / 2;
    var best = 0, abstand = Infinity;
    for (var j = 0; j < bilder.length; j++) {
      var r = bilder[j].getBoundingClientRect();
      var d = Math.abs(r.left + r.width / 2 - mitte);
      if (d < abstand) { abstand = d; best = j; }
    }
    for (var k = 0; k < box.children.length; k++) box.children[k].className = k === best ? 'an' : '';
  }
  function grossansicht() {
    var dlg = document.querySelector('dialog.gross');
    if (!dlg || !dlg.showModal) return;
    var img = dlg.querySelector('img');
    var liste = [], nr = 0;
    function zeige(i) {
      nr = (i + liste.length) % liste.length;
      img.src = liste[nr].src;
      img.alt = liste[nr].alt;
    }
    document.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('button.telefon');
      if (!t) return;
      var g = t.closest('.galerie');
      liste = Array.prototype.slice.call(g.querySelectorAll('button.telefon img'));
      zeige(liste.indexOf(t.querySelector('img')));
      dlg.showModal();
    });
    dlg.querySelector('.zu').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.vor').addEventListener('click', function () { zeige(nr + 1); });
    dlg.querySelector('.zurueck').addEventListener('click', function () { zeige(nr - 1); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') zeige(nr + 1);
      if (e.key === 'ArrowLeft') zeige(nr - 1);
    });
    // Wischen in der Großansicht
    var x0 = null;
    img.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    img.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) zeige(nr + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }
  function los() {
    var g = document.querySelectorAll('.galerie');
    for (var i = 0; i < g.length; i++) g[i].addEventListener('scroll', punkte, { passive: true });
    window.addEventListener('resize', punkte);
    document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-wahl]')) setTimeout(punkte, 0); });
    punkte();
    grossansicht();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los);
  else los();
})();
