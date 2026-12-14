/* =========================================================
   konsole.js – gemeinsame Steuerung fuer alle Spiele
   Fernbedienung / Tastatur UND Gamepad -> gleiche Aktionen:
   "hoch", "runter", "links", "rechts", "ok", "zurueck"
   Nutzung im Spiel:
     <script src="../../konsole.js"></script>
     Konsole.steuerung(function (aktion, spieler) { ... });
   ========================================================= */
(function () {
  var hoerer = [];

  function melde(aktion, spieler) {
    for (var i = 0; i < hoerer.length; i++) hoerer[i](aktion, spieler || 0);
  }

  // --- Fernbedienung / Tastatur ---
  var tasten = {
    ArrowUp: "hoch", ArrowDown: "runter", ArrowLeft: "links", ArrowRight: "rechts",
    Enter: "ok", " ": "ok", Escape: "zurueck", Backspace: "zurueck"
  };
  var codes = { 38: "hoch", 40: "runter", 37: "links", 39: "rechts", 13: "ok", 23: "ok", 32: "ok", 27: "zurueck", 8: "zurueck" };

  document.addEventListener("keydown", function (e) {
    var a = tasten[e.key] || codes[e.keyCode];
    if (a) {
      e.preventDefault();
      melde(a, 0);
    }
  });

  // --- Gamepads (Standard-Layout: 0=A, 1=B, 2=X, 3=Y, 12-15 = Steuerkreuz) ---
  var vorher = {};
  var knoepfe = { 0: "ok", 1: "zurueck", 12: "hoch", 13: "runter", 14: "links", 15: "rechts", 9: "start", 2: "x", 3: "y" };

  function pollen() {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var p = 0; p < pads.length; p++) {
      var pad = pads[p];
      if (!pad) continue;
      var alt = vorher[p] || {};
      var neu = {};
      for (var b in knoepfe) {
        var gedrueckt = pad.buttons[b] && pad.buttons[b].pressed;
        neu[b] = gedrueckt;
        if (gedrueckt && !alt[b]) melde(knoepfe[b], p);
      }
      // linker Stick wie Steuerkreuz
      var x = pad.axes[0] || 0, y = pad.axes[1] || 0;
      neu.sl = x < -0.6; neu.sr = x > 0.6; neu.su = y < -0.6; neu.sd = y > 0.6;
      if (neu.sl && !alt.sl) melde("links", p);
      if (neu.sr && !alt.sr) melde("rechts", p);
      if (neu.su && !alt.su) melde("hoch", p);
      if (neu.sd && !alt.sd) melde("runter", p);
      vorher[p] = neu;
    }
    requestAnimationFrame(pollen);
  }
  requestAnimationFrame(pollen);

  window.Konsole = {
    steuerung: function (fn) { hoerer.push(fn); },
    zurBibliothek: function () { location.href = "../../index.html"; }
  };

  // Offline-Cache aktivieren (nur ueber http/https, nicht bei file://)
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) {
    var tiefe = location.pathname.indexOf("/spiele/") >= 0 ? "../../" : "./";
    navigator.serviceWorker.register(tiefe + "sw.js").catch(function () {});
  }
})();
