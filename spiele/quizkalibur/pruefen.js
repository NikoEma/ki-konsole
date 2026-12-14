/* Prüft den Fragenkatalog: node pruefen.js
   - mind. 3 Quellen pro Frage
   - ABCD: richtige Antwort ist nie (strikt) die längste
   - Ordnen: 4 Elemente + 4 Angaben */
global.window = {}; require("./fragen.js");
const F = window.FRAGEN, K = window.KATEGORIEN; let fehler = [];
for (const q of F) {
  if (!K[q.kat]) fehler.push("Unbekannte Kategorie: " + q.frage);
  if (!q.quellen || q.quellen.length < 3) fehler.push("Weniger als 3 Quellen: " + q.frage);
  if (q.typ === "abcd") {
    const L = q.antworten.map(a => a.length);
    if (q.antworten.length !== 4) fehler.push("ABCD braucht 4 Antworten: " + q.frage);
    if (L[0] > Math.max(...L.slice(1))) fehler.push("Richtige Antwort ist die längste: " + q.frage);
  }
  if (q.typ === "ordnen" && (q.reihenfolge.length !== 4 || q.jahre.length !== 4)) fehler.push("Ordnen unvollständig: " + q.frage);
  if (q.typ === "schaetzen" && !(q.wert >= q.min && q.wert <= q.max)) fehler.push("Schätzwert außerhalb: " + q.frage);
}
console.log(F.length + " Fragen geprüft. " + (fehler.length ? "FEHLER:\n" + fehler.join("\n") : "Alles in Ordnung."));
process.exit(fehler.length ? 1 : 0);
