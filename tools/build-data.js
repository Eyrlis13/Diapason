/*
 * Copie chargeable du dossier de démonstration : l’application s’ouvre aussi en double-cliquant sur index.html, sans serveur.
 * Usage : node tools/build-data.js
 */
const fs = require("fs");
const path = require("path");
const M = require("../js/modele.js");

const dir = path.join(__dirname, "..", "data");
const dossier = JSON.parse(fs.readFileSync(path.join(dir, "eqlaat.json"), "utf8"));
const erreurs = M.verifier(dossier);
if (erreurs.length) {
  console.error("data/eqlaat.json ne respecte pas le modèle :\n- " + erreurs.join("\n- "));
  process.exit(1);
}
fs.writeFileSync(path.join(dir, "eqlaat-data.js"),
  "/* Généré par tools/build-data.js à partir de data/eqlaat.json. Ne pas modifier à la main. */\n" +
  "window.DIAPASON_DEMO = " + JSON.stringify(dossier) + ";\n");
console.log("data/eqlaat-data.js écrit (" + dossier.points.length + " points).");
