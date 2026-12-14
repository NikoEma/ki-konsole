/* =========================================================
   tv.js – macht fertige Spiele fernsehtauglich
   1. Pfeiltasten (Fernbedienung) springen von Knopf zu Knopf,
      OK/Enter drückt den markierten Knopf.
   2. Gamepad: Steuerkreuz/Stick = Pfeiltasten, Knöpfe = Tasten.
   3. Gamepad-Knopf "Back/Select" = zurück zur Bibliothek.

   Einbinden vor </body>:
     <script src="../../tv.js" data-scope="#panel"
             data-pad='{"0":"Enter","1":"ArrowDown"}'></script>
   data-scope : nur navigieren, wenn dieses Element sichtbar ist
                und Knöpfe enthält (Standard: ganze Seite)
   data-nav   : "off" = keine Knopf-Navigation, nur Gamepad
   data-pad   : Gamepad-Knopfnummer -> Taste (ergänzt den Standard)
   ========================================================= */
(function () {
  var me = document.currentScript || {};
  var ds = me.dataset || {};
  var scopeSel = ds.scope || "body";
  var navOn = ds.nav !== "off";
  var library = (me.src || "").replace(/tv\.js(\?.*)?$/, "index.html");

  var PAD = { 0: "Enter", 1: "Escape", 12: "ArrowUp", 13: "ArrowDown", 14: "ArrowLeft", 15: "ArrowRight" };
  try { var extra = JSON.parse(ds.pad || "{}"); for (var k in extra) PAD[k] = extra[k]; } catch (e) {}

  // ---------- sichtbarer Fokus ----------
  var st = document.createElement("style");
  st.textContent = ".tv-fokus{outline:4px solid #ffd23f!important;outline-offset:3px!important;" +
    "box-shadow:0 0 0 8px rgba(0,0,0,.55)!important;position:relative;z-index:2}";
  document.head.appendChild(st);
  var markiert = null;
  document.addEventListener("focusin", function (e) {
    if (markiert) markiert.classList.remove("tv-fokus");
    markiert = navAktiv() ? e.target : null;
    if (markiert && markiert.classList) markiert.classList.add("tv-fokus");
  });

  // ---------- Knopf-Navigation ----------
  var SEL = "button,a[href],input,select,textarea,summary,[tabindex]:not([tabindex='-1'])";
  function scopeEl() { return document.querySelector(scopeSel); }
  function sichtbar(el) {
    if (!el || !el.getClientRects().length) return false;
    var s = getComputedStyle(el);
    return s.visibility !== "hidden" && s.display !== "none" && !el.disabled;
  }
  function kandidaten() {
    var sc = scopeEl();
    if (!sc || !sichtbar(sc)) return [];
    return Array.prototype.filter.call(sc.querySelectorAll(SEL), sichtbar);
  }
  function navAktiv() { return navOn && kandidaten().length > 0; }
  function mitte(r) { return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  function bewege(richtung) {
    var liste = kandidaten();
    if (!liste.length) return false;
    var cur = document.activeElement;
    if (liste.indexOf(cur) < 0) { fokus(liste[0]); return true; }
    var a = cur.getBoundingClientRect(), am = mitte(a), waag = richtung === "links" || richtung === "rechts";
    function suche(nurUeberlappend) {
      var best = null, bestW = Infinity;
      liste.forEach(function (el) {
        if (el === cur) return;
        var r = el.getBoundingClientRect(), m = mitte(r), haupt, quer, ueber;
        if (richtung === "rechts") haupt = r.left - a.right;
        if (richtung === "links") haupt = a.left - r.right;
        if (richtung === "runter") haupt = r.top - a.bottom;
        if (richtung === "hoch") haupt = a.top - r.bottom;
        if (haupt < -6) return;                       // liegt nicht in dieser Richtung
        quer = waag ? m.y - am.y : m.x - am.x;
        ueber = waag ? (r.top < a.bottom && r.bottom > a.top) : (r.left < a.right && r.right > a.left);
        if (nurUeberlappend && !ueber) return;
        var w = Math.max(0, haupt) + Math.abs(quer) * (ueber ? 0.5 : 2.5);
        if (w < bestW) { bestW = w; best = el; }
      });
      return best;
    }
    var best = suche(true) || (waag ? null : suche(false));
    if (best) { fokus(best); return true; }
    // nichts mehr in dieser Richtung: Seite weiterscrollen (lange Seiten)
    if (richtung === "runter" || richtung === "hoch") {
      window.scrollBy(0, (richtung === "runter" ? 1 : -1) * innerHeight * 0.4);
      return true;
    }
    return false;
  }
  function fokus(el) {
    try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
    try { el.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
  }

  var RICHT = { ArrowUp: "hoch", ArrowDown: "runter", ArrowLeft: "links", ArrowRight: "rechts",
    38: "hoch", 40: "runter", 37: "links", 39: "rechts" };

  window.addEventListener("keydown", function (e) {
    if (!navAktiv()) return;
    var r = RICHT[e.key] || RICHT[e.keyCode];
    var t = e.target, feld = t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    if (r) {
      if (feld && (r === "links" || r === "rechts")) return;   // Cursor im Textfeld
      e.preventDefault(); e.stopImmediatePropagation();
      bewege(r);
      return;
    }
    // Gamepad-"Enter" ist ein künstliches Ereignis: Knopf selbst drücken
    if ((e.key === "Enter" || e.keyCode === 13 || e.keyCode === 23) && !e.isTrusted) {
      var el = document.activeElement;
      if (el && el !== document.body && !feld) { e.preventDefault(); e.stopImmediatePropagation(); el.click(); }
    }
  }, true);

  // ---------- Gamepad -> Tasten ----------
  function taste(typ, key, p) {
    var codes = { ArrowUp: 38, ArrowDown: 40, ArrowLeft: 37, ArrowRight: 39, Enter: 13, Escape: 27, " ": 32 };
    var code = codes[key] || (key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0);
    var ev = new KeyboardEvent(typ, { key: key, code: key, keyCode: code, which: code, bubbles: true, cancelable: true });
    try { Object.defineProperty(ev, "keyCode", { get: function () { return code; } }); } catch (e) {}
    ev.tvPad = p || 0;
    (document.activeElement || document.body).dispatchEvent(ev);
  }
  var vorher = {}, wiederhol = {};
  function pollen(t) {
    var pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (var p = 0; p < pads.length; p++) {
      var pad = pads[p]; if (!pad) continue;
      var alt = vorher[p] || {}, neu = {};
      var x = pad.axes[0] || 0, y = pad.axes[1] || 0;
      var stick = { ArrowLeft: x < -0.6, ArrowRight: x > 0.6, ArrowUp: y < -0.6, ArrowDown: y > 0.6 };
      for (var b in PAD) {
        var key = PAD[b], an = !!(pad.buttons[b] && pad.buttons[b].pressed) || !!stick[key];
        neu[key] = neu[key] || an;
      }
      for (var key2 in neu) {
        var id = p + key2;
        if (neu[key2] && !alt[key2]) { taste("keydown", key2, p); wiederhol[id] = t + 450; }
        else if (neu[key2] && navAktiv() && /^Arrow/.test(key2) && t > wiederhol[id]) { taste("keydown", key2, p); wiederhol[id] = t + 160; }
        else if (!neu[key2] && alt[key2]) taste("keyup", key2, p);
      }
      if (pad.buttons[8] && pad.buttons[8].pressed && !alt.__zurueck) location.href = library;
      neu.__zurueck = !!(pad.buttons[8] && pad.buttons[8].pressed);
      vorher[p] = neu;
    }
    requestAnimationFrame(pollen);
  }
  requestAnimationFrame(pollen);
})();
