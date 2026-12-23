/*
 * Recette de la version 0 : rejoue, dans Chromium, les vérifications du cahier des charges sur le dossier EqLAAT.
 * Usage : node tools/recette.js   (lance son propre serveur local ; BASE=http://… pour viser un autre serveur)
 *         CAPTURES=dossier node tools/recette.js   pour enregistrer des captures d’écran.
 * Code de sortie 1 si une vérification échoue.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");

const racine = path.join(__dirname, "..");
const DOSSIER = JSON.parse(fs.readFileSync(path.join(racine, "data", "eqlaat.json"), "utf8"));
const CAPTURES = process.env.CAPTURES || "";
const resultats = [];
const ok = (titre, vrai, detail) => { resultats.push({ titre, vrai: !!vrai, detail: detail || "" }); };

/* ---------- serveur statique minimal ---------- */
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml" };
function serveur() {
  return new Promise((resolve) => {
    const s = http.createServer((req, res) => {
      const u = decodeURIComponent(new URL(req.url, "http://x").pathname);
      const f = path.join(racine, u === "/" ? "index.html" : u);
      if (!f.startsWith(racine) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" });
      fs.createReadStream(f).pipe(res);
    });
    s.listen(0, "127.0.0.1", () => resolve(s));
  });
}

(async () => {
  const srv = process.env.BASE ? null : await serveur();
  const BASE = process.env.BASE || "http://127.0.0.1:" + srv.address().port + "/";
  const origine = new URL(BASE).origin;
  const navigateur = await chromium.launch();
  const requetes = [];
  const erreursPage = [];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "diapason-"));

  async function nouvellePage(opts) {
    const ctx = await navigateur.newContext(Object.assign({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true }, opts || {}));
    const p = await ctx.newPage();
    p.on("request", (r) => requetes.push({ url: r.url(), methode: r.method(), corps: r.postData() || "" }));
    p.on("pageerror", (e) => erreursPage.push(e.message));
    p.on("console", (m) => { if (m.type() === "error") erreursPage.push(m.text()); });
    await p.goto(BASE + "#/avant", { waitUntil: "networkidle" });
    return p;
  }
  const confirmer = async (p) => {
    await p.click("#dialogue-oui");
    await p.waitForFunction(() => !document.getElementById("dialogue").open);
    await p.waitForTimeout(60);
  };
  const texte = (p, sel) => p.$eval(sel, (el) => el.textContent.replace(/[\s\u00a0\u202f]+/g, " ").trim());
  const ids = (p, zone) => p.$$eval(".zone." + zone + " .points .pt", (els) => els.map((e) => e.getAttribute("data-id")));
  const stocke = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("diapason.dossier.v0")));
  async function remplirEtValider(p, id) {
    await p.click('#scene [data-id="' + id + '"]');
    for (const k of ["critere", "titulaire", "indicateur", "standard"]) {
      const el = await p.$("#f-" + k);
      if (!el) continue;
      const tag = await el.evaluate((e) => e.tagName);
      if (tag === "SELECT") { if (!(await el.inputValue())) await el.selectOption({ index: 1 }); }
      else if (tag === "TEXTAREA" && !(await el.inputValue())) await el.fill("Saisie de recette pour " + k);
    }
    await p.click("#p-accord-entreprise");
    await p.click("#p-accord-financeur");
  }

  /* 1. Ouverture */
  let p = await nouvellePage();
  const droiteAttendue = DOSSIER.points.filter((x) => x.branche === "droite").map((x) => x.id);
  const gaucheAttendue = DOSSIER.points.filter((x) => x.branche === "gauche").map((x) => x.id);
  const dr = await ids(p, "droite"), ga = await ids(p, "gauche"), ma = await ids(p, "manche");
  /* la section n’est plus écrite sous le libellé : elle figure dans l’infobulle et le nom lu du point, puis dans sa fiche */
  const sections = await p.$$eval(".zone.droite .pt", (els) => els.map((e) => e.title + " | " + e.textContent));
  const exemples = DOSSIER.points.filter((x) => x.exemple).map((x) => x.id);
  const laisses = DOSSIER.points.filter((x) => x.branche === "gauche" && x.origine === "texte").map((x) => x.id);
  ok("À l’ouverture, les points issus du texte sont sur la branche droite, chacun avec sa section ; les exemples et le point laissé à l’entreprise sont à gauche ; le manche est vide",
    JSON.stringify(dr) === JSON.stringify(droiteAttendue) && sections.every((t) => /§[\s\u00a0]|préambule/.test(t)) &&
    exemples.concat(laisses).every((id) => ga.includes(id)) && exemples.length === 2 && laisses.length >= 1 && ma.length === 0,
    "droite " + dr.length + ", gauche " + ga.length + " (" + exemples.length + " exemples, " + laisses.length + " laissé), manche " + ma.length);
  if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, "01-ouverture.png"), fullPage: true });

  /* 2. Fiche d’un point issu du texte */
  const pt = DOSSIER.points.find((x) => x.origine === "texte" && x.branche === "droite");
  await p.click('#scene [data-id="' + pt.id + '"]');
  const etats = await p.$$eval("#fiche .champ", (els) => els.map((e) => { const b = e.querySelector(".etat"); return b ? b.textContent : "-"; }));
  const libellesEtats = { ecrit: "Écrit dans le texte", renvoye: "Renvoyé à un autre texte", laisse: "Laissé à l’entreprise", absent: "-" };
  const etatsAttendus = ["critere", "titulaire", "indicateur", "standard"].map((k) => libellesEtats[pt.champs[k].etat]);
  const phrasesAffichees = await p.$$eval("#fiche .source blockquote", (els) => els.map((e) => e.textContent.replace(/[«»\u00a0]/g, "").trim()));
  const phrasesAttendues = ["critere", "titulaire", "indicateur", "standard"].map((k) => pt.champs[k].source).filter(Boolean).map((s) => s.phrase.trim());
  ok("La fiche d’un point issu du texte marque les champs que le texte fixe et montre la phrase source quand il y en a une",
    JSON.stringify(etats) === JSON.stringify(etatsAttendus) && JSON.stringify(phrasesAffichees) === JSON.stringify(phrasesAttendues),
    etats.join(" / "));
  if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, "02-fiche.png"), fullPage: true });

  /* 3. Cases inactives */
  const inactives = await p.$eval("#p-accord-entreprise", (e) => e.disabled) && await p.$eval("#p-accord-financeur", (e) => e.disabled);
  ok("Les cases de validation restent inactives tant qu’un des quatre champs est vide", inactives);

  /* pistes de « Ce qui le montre » */
  const pistes = (pt.pistes && pt.pistes.indicateur) || [];
  const affichees = await p.$$eval("#fiche .champ-indicateur .piste", (els) => els.map((e) => e.textContent));
  if (affichees.length) await p.click("#fiche .champ-indicateur .piste >> nth=1");
  const recopiee = affichees.length ? await p.inputValue("#f-indicateur") : "";
  const masquees = affichees.length ? await p.$eval("#fiche .champ-indicateur .pistes", (e) => e.hidden) : false;
  const enregistree = (await stocke(p)).points.find((x) => x.id === pt.id).champs.indicateur.valeur;
  ok("Sous « Ce qui le montre » encore vide, les pistes du dossier se recopient d’un clic dans le champ, puis s’effacent",
    pistes.length > 1 && JSON.stringify(affichees) === JSON.stringify(pistes) && recopiee === pistes[1] && enregistree === pistes[1] && masquees,
    affichees.length + " pistes ; recopiée : " + recopiee);

  /* 4. Descente dans le manche */
  const compteurAvant = await texte(p, ".compteur .chiffre");
  await remplirEtValider(p, pt.id);
  const dansManche = (await ids(p, "manche")).includes(pt.id);
  const compteurApres = await texte(p, ".compteur .chiffre");
  const recap = await texte(p, ".recap");
  const titulaire = (await stocke(p)).points.find((x) => x.id === pt.id).champs.titulaire.valeur;
  ok("Les deux cases cochées, le point descend dans le manche ; le compteur et le récapitulatif par titulaire se mettent à jour",
    dansManche && Number(compteurApres) === Number(compteurAvant) - 1 && recap.includes(titulaire + " 1"),
    "compteur " + compteurAvant + " → " + compteurApres + " ; " + recap);
  if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, "03-manche.png"), fullPage: true });

  /* 5. Renvoyer dans sa branche */
  await p.click("#renvoyer");
  await confirmer(p);
  const dr2 = await ids(p, "droite");
  ok("« Renvoyer dans sa branche » remet le point à sa place d’origine", JSON.stringify(dr2) === JSON.stringify(droiteAttendue) && !(await ids(p, "manche")).length);

  /* 6. Au diapason */
  for (const x of DOSSIER.points) await remplirEtValider(p, x.id);
  await p.click('#scene [data-id="pied"]');
  for (const k of ["validation", "consequence"]) { const el = await p.$("#f-" + k); if (el && !(await el.inputValue())) await el.fill("Saisie de recette pour " + k); }
  await p.click("#pied-accord-entreprise");
  await p.click("#pied-accord-financeur");
  const auDiapason = (await texte(p, ".compteur")) === "Au diapason" && !!(await p.$(".ondes.accordees"));
  ok("Tous les points accordés et le pied validé, l’écran affiche « Au diapason »", auDiapason);
  if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, "04-au-diapason.png"), fullPage: true });

  /* animations coupées quand le système demande moins de mouvement */
  await p.emulateMedia({ reducedMotion: "reduce" });
  const anim = await p.$eval(".ondes.accordees path", (e) => getComputedStyle(e).animationName);
  await p.emulateMedia({ reducedMotion: "no-preference" });
  ok("Les animations s’arrêtent quand le système demande moins de mouvement", anim === "none", "animation : " + anim);

  /* 7. Arrêter l’accord, bilans indépendants */
  const fermeesAvant = !(await p.$("#vue-mi_parcours")) && !(await p.$("#vue-fin"));
  await p.click("#arreter");
  await confirmer(p);
  const ouvertes = !!(await p.$("#vue-mi_parcours")) && !!(await p.$("#vue-fin"));
  const premier = (await ids(p, "manche"))[0];
  await p.click("#vue-mi_parcours");
  await p.click('#scene [data-id="' + premier + '"]');
  await p.fill("#b-observe", "Observé à mi-parcours");
  await p.check("#atteint-oui");
  await p.click("#vue-fin");
  await p.click('#scene [data-id="' + premier + '"]');
  const finVierge = (await p.inputValue("#b-observe")) === "" && !(await p.isChecked("#atteint-oui"));
  await p.fill("#b-observe", "Observé à la fin");
  await p.check("#atteint-non");
  await p.click('#scene [data-id="pied"]');
  await p.check("#valide-en_attente");
  if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, "05-bilan-fin.png"), fullPage: true });
  const d7 = await stocke(p);
  const b = d7.points.find((x) => x.id === premier).bilans;
  const compteurBilan = await texte(p, ".compteur");
  ok("« Arrêter l’accord » ouvre les vues de bilan ; les réponses d’un bilan ne changent pas celles de l’autre",
    fermeesAvant && ouvertes && finVierge && b.mi_parcours.atteint === "oui" && b.mi_parcours.observe === "Observé à mi-parcours" && b.fin.atteint === "non" && b.fin.observe === "Observé à la fin",
    "compteur de fin : " + compteurBilan);

  /* 8. Export puis import dans un navigateur vierge */
  await p.click("#menu-dossier summary");
  const [telechargement] = await Promise.all([p.waitForEvent("download"), p.click("#exporter")]);
  const fichierExport = path.join(tmp, telechargement.suggestedFilename());
  await telechargement.saveAs(fichierExport);
  const exporte = JSON.parse(fs.readFileSync(fichierExport, "utf8"));
  const vierge = await nouvellePage();
  await vierge.click("#menu-dossier summary");
  await vierge.click("#importer");
  await vierge.setInputFiles("#fichier", fichierExport);
  await vierge.waitForSelector("#dialogue[open]");
  await confirmer(vierge);
  await vierge.waitForTimeout(150);
  const importe = await stocke(vierge);
  const memeEcran = (await ids(vierge, "manche")).length === (await ids(p, "manche")).length;
  ok("Un dossier exporté puis importé dans un navigateur vierge se retrouve à l’identique",
    JSON.stringify(importe) === JSON.stringify(exporte) && JSON.stringify(exporte) === JSON.stringify(d7) && memeEcran, telechargement.suggestedFilename());

  /* fichier invalide refusé */
  const faux = path.join(tmp, "faux.json");
  fs.writeFileSync(faux, JSON.stringify({ version: 0, id: "x" }));
  await vierge.click("#menu-dossier summary");
  await vierge.click("#importer");
  await vierge.setInputFiles("#fichier", faux);
  await vierge.waitForSelector("#dialogue[open]");
  const refus = (await texte(vierge, "#dialogue-titre")).includes("n’est pas un dossier");
  await confirmer(vierge);
  ok("Un fichier qui ne respecte pas le modèle est refusé sans toucher au dossier ouvert", refus && JSON.stringify(await stocke(vierge)) === JSON.stringify(importe));
  await vierge.context().close();

  /* 9. Impression A4 */
  await p.goto(BASE + "#/imprimer/accord", { waitUntil: "networkidle" });
  if (CAPTURES) await p.screenshot({ path: path.join(CAPTURES, "06-apercu-accord.png"), fullPage: true });
  const blocs = await p.$$eval(".apercu .doc-point, .apercu .doc-signatures, .apercu .doc-bloc", (els) => els.map((e) => {
    const t = e.innerText.replace(/\s+/g, " ").trim();
    return { debut: t.slice(0, 30), fin: t.slice(-30) };
  }));
  const pdf = path.join(tmp, "accord.pdf");
  await p.emulateMedia({ media: "print" });
  await p.pdf({ path: pdf, format: "A4", preferCSSPageSize: true });
  await p.emulateMedia({ media: "screen" });
  let pages = [];
  try {
    const n = Number(/Pages:\s+(\d+)/.exec(execFileSync("pdfinfo", [pdf]).toString())[1]);
    for (let i = 1; i <= n; i++) pages.push(execFileSync("pdftotext", ["-f", String(i), "-l", String(i), "-raw", pdf, "-"]).toString().replace(/\s+/g, " "));
  } catch (e) { pages = null; }
  if (pages) {
    const nettoie = (t) => t.normalize("NFKC").replace(/[\s\u00a0\u202f]+/g, "");
    const propres = pages.map(nettoie);
    const page = (t) => propres.findIndex((pg) => pg.includes(nettoie(t)));
    /* un bloc est entier quand sa fin se lit, après son début, sur la même page */
    const coupes = blocs.filter((x) => {
      const a = page(x.debut);
      if (a < 0) return true;
      const debut = propres[a].indexOf(nettoie(x.debut));
      return propres[a].indexOf(nettoie(x.fin), debut) < 0;
    });
    ok("La page « L’accord » s’imprime en A4 sans élément coupé", !coupes.length,
      pages.length + " page(s) A4, " + blocs.length + " blocs" + (coupes.length ? " ; coupés ou introuvables : " + coupes.map((x) => x.debut).join(" | ") : ""));
  } else ok("La page « L’accord » s’imprime en A4 sans élément coupé", false, "pdftotext ou pdfinfo indisponible");
  if (process.env.PDF) fs.copyFileSync(pdf, process.env.PDF);

  /* 10. Parcours au clavier */
  const k = await nouvellePage();
  async function tabJusqua(test, max) {
    for (let i = 0; i < (max || 80); i++) {
      await k.keyboard.press("Tab");
      if (await k.evaluate(test)) return true;
    }
    return false;
  }
  const etapes = [];
  const cible = DOSSIER.points.find((x) => x.branche === "droite").id;
  etapes.push(await tabJusqua(new Function("return document.activeElement && document.activeElement.getAttribute('data-id') === '" + cible + "'")));
  await k.keyboard.press("Enter");
  etapes.push(await k.evaluate(() => document.activeElement.id === "fiche-titre"));
  for (const champ of ["titulaire", "indicateur", "standard"]) {
    if (!(await k.$("#f-" + champ))) continue;
    etapes.push(await tabJusqua(new Function("return document.activeElement.id === 'f-" + champ + "'")));
    if (champ === "titulaire") { if (!(await k.inputValue("#f-titulaire"))) await k.keyboard.press("ArrowDown"); }
    else await k.keyboard.type("Saisi au clavier");
  }
  etapes.push(await tabJusqua(() => document.activeElement.id === "p-accord-entreprise"));
  await k.keyboard.press("Space");
  etapes.push(await tabJusqua(() => document.activeElement.id === "p-accord-financeur"));
  await k.keyboard.press("Space");
  etapes.push(await k.evaluate((id) => !!document.querySelector('.zone.manche [data-id="' + id + '"]'), cible));
  await k.keyboard.press("Escape");
  etapes.push(await k.evaluate((id) => document.activeElement.getAttribute("data-id") === id, cible));
  etapes.push(await tabJusqua(() => document.activeElement.getAttribute("data-id") === "pied", 40));
  await k.keyboard.press("Enter");
  for (const champ of ["validation", "consequence"]) {
    if (!(await k.$("#f-" + champ))) continue;
    etapes.push(await tabJusqua(new Function("return document.activeElement.id === 'f-" + champ + "'")));
    await k.keyboard.type("Saisi au clavier");
  }
  etapes.push(await tabJusqua(() => document.activeElement.id === "pied-accord-entreprise")); await k.keyboard.press("Space");
  etapes.push(await tabJusqua(() => document.activeElement.id === "pied-accord-financeur")); await k.keyboard.press("Space");
  await k.keyboard.press("Escape");
  await k.keyboard.press("Shift+Tab");
  etapes.push(await tabJusqua(() => document.activeElement.id === "arreter", 120));
  await k.keyboard.press("Enter");
  etapes.push(await k.evaluate(() => document.getElementById("dialogue").open));
  await k.keyboard.press("Tab");
  await k.keyboard.press("Enter");
  await k.waitForTimeout(150);
  etapes.push(await k.evaluate(() => !!JSON.parse(localStorage.getItem("diapason.dossier.v0")).accord_arrete));
  etapes.push(await tabJusqua(() => document.activeElement.id === "vue-mi_parcours", 40));
  await k.keyboard.press("Enter");
  await k.waitForTimeout(100);
  etapes.push(await tabJusqua(new Function("return document.activeElement.getAttribute('data-id') === '" + cible + "'")));
  await k.keyboard.press("Enter");
  etapes.push(await tabJusqua(() => document.activeElement.id === "b-observe"));
  await k.keyboard.type("Observé au clavier");
  etapes.push(await tabJusqua(() => document.activeElement.name === "atteint"));
  await k.keyboard.press("Space");
  etapes.push(await k.evaluate((id) => JSON.parse(localStorage.getItem("diapason.dossier.v0")).points.find((x) => x.id === id).bilans.mi_parcours.atteint !== null, cible));
  etapes.push(await tabJusqua(() => document.activeElement.matches("#menu-dossier summary"), 120));
  await k.keyboard.press("Enter");
  etapes.push(await k.evaluate(() => document.getElementById("menu-dossier").open));
  await k.keyboard.press("Escape");
  etapes.push(await k.evaluate(() => !document.getElementById("menu-dossier").open));
  const visibles = await k.evaluate(() => {
    const el = document.activeElement, s = getComputedStyle(el);
    return s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2;
  });
  ok("Tout le parcours se fait au clavier", etapes.every(Boolean) && visibles, etapes.map((x) => (x ? "1" : "0")).join(""));
  await k.context().close();

  /* largeurs : diapason dessiné, listes sous 900 px, pas de défilement horizontal */
  const largeurs = [];
  for (const [nom, w, hh] of [["ordinateur", 1440, 1000], ["tablette", 1024, 768], ["tablette portrait", 820, 1180], ["téléphone", 390, 844]]) {
    const q = await nouvellePage({ viewport: { width: w, height: hh } });
    const deborde = await q.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    const forme = (await q.$(".fig")) ? "diapason" : (await q.$(".listes")) ? "listes" : "?";
    largeurs.push(nom + " " + w + " px : " + forme + (deborde ? ", défilement horizontal" : ""));
    if ((w >= 900) !== (forme === "diapason") || deborde) largeurs.push("ÉCART");
    if (CAPTURES) await q.screenshot({ path: path.join(CAPTURES, "07-" + nom.replace(" ", "-") + ".png"), fullPage: true });
    await q.context().close();
  }
  ok("Sous 900 px, le diapason laisse place à trois listes ; aucun défilement horizontal", !largeurs.includes("ÉCART"), largeurs.filter((x) => x !== "ÉCART").join(" ; "));

  /* 11. Réseau */
  const permis = (u) => u.startsWith(origine) || u.startsWith("https://fonts.googleapis.com/") || u.startsWith("https://fonts.gstatic.com/") || u.startsWith("blob:") || u.startsWith("data:");
  const marqueurs = ["Saisie de recette", "Observé", "Saisi au clavier"];
  const fuites = requetes.filter((r) => !permis(r.url) || r.methode !== "GET" || marqueurs.some((m) => decodeURIComponent(r.url).includes(m) || r.corps.includes(m)));
  ok("Aucune requête réseau ne part avec des données du dossier", !fuites.length,
    requetes.length + " requêtes, toutes vers le site ou les polices" + (fuites.length ? " ; écarts : " + fuites.map((r) => r.methode + " " + r.url).join(", ") : ""));

  /* 12. Dépôt */
  let suivis = [];
  try { suivis = execFileSync("git", ["ls-files"], { cwd: racine }).toString().split("\n").filter(Boolean); } catch (e) { suivis = []; }
  const donnees = suivis.filter((f) => f.startsWith("data/"));
  const ignore = fs.existsSync(path.join(racine, ".gitignore")) && /^dossiers_prives\/$/m.test(fs.readFileSync(path.join(racine, ".gitignore"), "utf8"));
  const json = suivis.filter((f) => f.endsWith(".json"));
  ok("Le dépôt ne contient aucun texte ni aucune donnée d’une convention réelle",
    ignore && donnees.every((f) => ["data/eqlaat.json", "data/eqlaat-data.js"].includes(f)) && json.every((f) => f === "data/eqlaat.json") && !suivis.some((f) => f.startsWith("dossiers_prives/")),
    "données suivies : " + (donnees.join(", ") || "aucune (dépôt sans commit)") + " ; dossiers_prives/ " + (ignore ? "exclu" : "NON exclu"));

  ok("Aucune erreur JavaScript", !erreursPage.length, erreursPage.slice(0, 5).join(" | "));

  await navigateur.close();
  if (srv) srv.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  let echecs = 0;
  for (const r of resultats) {
    if (!r.vrai) echecs++;
    console.log((r.vrai ? "[x] " : "[ ] ÉCHEC ") + r.titre + (r.detail ? "\n      " + r.detail : ""));
  }
  console.log(echecs ? "\n" + echecs + " vérification(s) en échec." : "\nToutes les vérifications passent (" + resultats.length + ").");
  process.exit(echecs ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
