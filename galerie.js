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
