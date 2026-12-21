/*
 * Vérifie qu’un dossier respecte le modèle de données de Diapason (version 0).
 * Usage : node tools/verifier-dossier.js [dossier.json …]
 * Sans argument, vérifie le dossier de démonstration data/eqlaat.json, sa copie chargeable data/eqlaat-data.js,
 * et, quand le texte source est déposé sous docs/sources/<id du dossier>-<id du texte>.txt, que chaque phrase citée
 * s’y trouve mot pour mot (espaces et coupures de ligne mis à part).
 * Code de sortie 1 au premier dossier non conforme.
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const M = require("../js/modele.js");

const racine = path.join(__dirname, "..");
const args = process.argv.slice(2);
const demo = !args.length;
const fichiers = demo ? [path.join(racine, "data", "eqlaat.json")] : args;
let echec = false;

/* Une phrase citée se compare au texte source sans tenir compte des espaces, des coupures de ligne ni des césures. */
const normaliser = (t) => t.normalize("NFC").replace(/[\u00a0\u202f]/g, " ").replace(/-\s*\n\s*/g, "-").replace(/\s+/g, " ").trim();

for (const f of fichiers) {
  const erreurs = [];
  let d;
  try { d = JSON.parse(fs.readFileSync(f, "utf8")); }
  catch (e) { console.error("ÉCHEC " + f + " : " + e.message); echec = true; continue; }
  erreurs.push(...M.verifier(d));

  if (!erreurs.length) {
    /* phrases citées : présentes mot pour mot dans le texte source, quand il est déposé */
    const sources = {};
    for (const t of d.textes) {
      const p = path.join(racine, "docs", "sources", d.id + "-" + t.id + ".txt");
      if (fs.existsSync(p)) sources[t.id] = normaliser(fs.readFileSync(p, "utf8"));
    }
    const citer = (ou, c) => {
      if (!c.source || !sources[c.source.texte]) return;
      if (sources[c.source.texte].indexOf(normaliser(c.source.phrase)) < 0) erreurs.push(ou + " : la phrase citée ne se trouve pas dans le texte source");
    };
    d.points.forEach((p) => M.CHAMPS_POINT.forEach((k) => citer(p.id + "." + k, p.champs[k])));
    M.CHAMPS_PIED.forEach((k) => citer("pied." + k, d.pied.champs[k]));
    if (Object.keys(sources).length) console.log("Phrases citées comparées au texte source : " + Object.keys(sources).map((k) => d.id + "-" + k + ".txt").join(", "));
  }

  if (demo) {
    const js = path.join(racine, "data", "eqlaat-data.js");
    const bac = { window: {} };
    vm.createContext(bac);
    vm.runInContext(fs.readFileSync(js, "utf8"), bac);
    if (JSON.stringify(bac.window.DIAPASON_DEMO) !== JSON.stringify(d)) erreurs.push("data/eqlaat-data.js n’est pas à jour : lancer node tools/build-data.js");
  }

  if (erreurs.length) { echec = true; console.error("ÉCHEC " + path.relative(process.cwd(), f) + "\n- " + erreurs.join("\n- ")); continue; }
  const droite = d.points.filter((p) => p.branche === "droite").length, gauche = d.points.length - droite;
  console.log("Conforme : " + path.relative(process.cwd(), f) + " · " + d.points.length + " points (" + droite + " à droite, " + gauche + " à gauche), " +
    d.points.filter(M.estAccorde).length + " dans le manche, lecture " + (d.lecture.validee ? "validée" : "à valider") + ".");
}
process.exit(echec ? 1 : 0);
