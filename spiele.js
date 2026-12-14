/* =========================================================
   spiele.js – DEINE BIBLIOTHEK
   Fuer jedes neue Spiel einen Eintrag ergaenzen.
   ordner = Name des Ordners unter /spiele/ (ohne Leerzeichen, ohne Umlaute)
   icon   = ein Emoji fuer die Kachel
   url    = statt ordner: direkter Pfad oder Link zum Spiel (z. B. "spiele/name.html")
   ========================================================= */
window.SPIELE = [
  {
    titel: "Einhorn-Rennen A8",
    icon: "🦄",
    url: "spiele/einhorn-rennen.html",
    fach: "Spiel",
    beschreibung: "Mit dem Einhorn von Stuttgart nach München",
    farbe: "#e5e5e5"
  },
  {
    titel: "Würfelspiel",
    icon: "🎲",
    ordner: "wuerfelspiel",
    fach: "Spiel",
    beschreibung: "Strategisches Würfel-Duell, allein oder zu zweit",
    farbe: "#8a5cd6"
  },
  {
    titel: "Atoll-Abenteuer",
    icon: "🏝️",
    url: "spiele/malediven.html",
    fach: "Sprache",
    beschreibung: "Dhivehi für den Malediven-Urlaub",
    farbe: "#0e8a92"
  },
  {
    titel: "Beispiel-Quiz",
    icon: "📝",
    ordner: "beispiel-quiz",
    fach: "Deutsch",
    beschreibung: "Operatoren-Quiz zum Ausprobieren",
    farbe: "#2f6fde"
  }
  // ,{
  //   titel: "Mein neues Spiel",
  //   ordner: "mein-neues-spiel",
  //   fach: "Ethik",
  //   beschreibung: "Kurzer Satz, worum es geht",
  //   farbe: "#c2410c"
  // }
];
