/* Diapason · textes de l’interface, utilitaires, enregistrement dans le navigateur, opérations sur le dossier. */
(function () {
  var D = (window.DIAPASON = window.DIAPASON || {});
  var M = (D.M = window.DIAPASON_MODELE);
  D.DEMO = window.DIAPASON_DEMO;

  /* ---------- création d’éléments ; les textes passent toujours par textContent ---------- */
  function fabriquer(el, attrs, enfants) {
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k === "class") el.setAttribute("class", v);
      else if (k === "text") el.textContent = v;
      else if (k === "style" && typeof v === "object") Object.keys(v).forEach(function (p) { el.style.setProperty(p, v[p]); });
      else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    });
    (function ajouter(c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) c.forEach(ajouter);
      else if (c.nodeType) el.appendChild(c);
      else el.appendChild(document.createTextNode(String(c)));
    })(enfants);
    return el;
  }
  D.h = function (tag, attrs) { return fabriquer(document.createElement(tag), attrs, Array.prototype.slice.call(arguments, 2)); };
  D.s = function (tag, attrs) { return fabriquer(document.createElementNS("http://www.w3.org/2000/svg", tag), attrs, Array.prototype.slice.call(arguments, 2)); };

  /* ---------- textes de l’interface ---------- */
  var NB = "\u00a0";
  D.T = {
    vues: [
      { id: "avant", hash: "#/avant", nom: "Avant le service" },
      { id: "mi_parcours", hash: "#/mi-parcours", nom: "Bilan de mi-parcours" },
      { id: "fin", hash: "#/fin", nom: "Bilan de fin" },
    ],
    champs: {
      critere: { libelle: "Ce qu’on regarde", aide: "Une propriété du service, par exemple l’usage de l’aide préconisée" },
      titulaire: { libelle: "Pour qui", aide: "Ceux pour qui le point vaut, personnes ou collectif" },
      indicateur: { libelle: "Ce qui le montre", aide: "La donnée retenue, et le moment où on la relève" },
      standard: { libelle: "Le niveau attendu", aide: "Un seuil ou une description" },
      validation: { libelle: "Le bilan sera validé si…", aide: "Qui apprécie le bilan, et selon quelle règle" },
      consequence: { libelle: "Alors…", aide: "Ce qui s’ensuit pour le financement : une reconduction, un versement, un avenant" },
    },
    etats: {
      ecrit: "Écrit dans le texte",
      renvoye: "Renvoyé à un autre texte",
      laisse: "Laissé à l’entreprise",
      a_ecrire: "À écrire",
      seance: "Écrit en séance",
    },
    phraseAccord: "Si ce niveau est atteint, ce point est réussi pour nous deux.",
    legendeGauche: "Ce qui reste dans cette branche sera fait sans être reconnu.",
    legendeDroite: "Ce qui reste dans cette branche sera jugé sans avoir été convenu.",
    atteint: { oui: "oui", en_partie: "en partie", non: "non" },
    valide: { oui: "oui", non: "non", en_attente: "en attente" },
    bilans: { mi_parcours: "Bilan de mi-parcours", fin: "Bilan de fin" },
    nb: NB,
  };

  /* ---------- mise en forme ---------- */
  D.cap = function (t) { return t ? t.charAt(0).toUpperCase() + t.slice(1) : t; };
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  D.dateFr = function (iso) {
    if (!iso) return "";
    var p = iso.split("-").map(Number);
    return (p[2] === 1 ? "1er" : String(p[2])) + NB + MOIS[p[1] - 1] + NB + p[0];
  };
  D.aujourdhui = function () {
    var d = new Date(), z = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  };
  /* « § 5 » pour une section numérotée, le nom de la section sinon (« préambule »). */
  D.section = function (s) { return /^\d/.test(s) ? "§" + NB + s : s; };
  D.guillemets = function (t) { return "«" + NB + t + NB + "»"; };
  D.pluriel = function (n, un, plusieurs) { return n + " " + (n > 1 ? plusieurs : un); };

  /* ---------- titulaires : couleur de la charte, dans l’ordre du dossier ---------- */
  var COULEURS = {
    "la personne accompagnée": "#E4552B",
    "le proche aidant": "#F2B134",
    "l’équipe": "#8EC5E6",
    "le territoire": "#D9B8EA",
  };
  var RESERVE = ["#E4552B", "#F2B134", "#8EC5E6", "#D9B8EA", "#9FD3B4", "#F4A3A8"];
  D.couleur = function (dossier, titulaire) {
    if (!titulaire) return null;
    if (COULEURS[titulaire]) return COULEURS[titulaire];
    var i = dossier.titulaires.indexOf(titulaire);
    return RESERVE[(i < 0 ? 0 : i) % RESERVE.length];
  };

  /* ---------- lecture du dossier ---------- */
  D.texte = function (dossier, id) { return dossier.textes.filter(function (t) { return t.id === id; })[0] || null; };
  D.point = function (dossier, id) { return dossier.points.filter(function (p) { return p.id === id; })[0] || null; };
  D.dansManche = function (p) { return M.estAccorde(p); };
  D.branche = function (dossier, cote) { return dossier.points.filter(function (p) { return p.branche === cote && !M.estAccorde(p); }); };
  D.manche = function (dossier) { return dossier.points.filter(M.estAccorde); };
  D.piedValide = function (dossier) { return M.estAccorde(dossier.pied); };
  D.arrete = function (dossier) { return !!dossier.accord_arrete; };
  /* Nombre de points encore dans les branches, plus un si la fiche du pied n’est pas validée. */
  D.restants = function (dossier) {
    return dossier.points.filter(function (p) { return !M.estAccorde(p); }).length + (D.piedValide(dossier) ? 0 : 1);
  };
  D.recap = function (dossier) {
    var m = D.manche(dossier);
    return dossier.titulaires.map(function (t) {
      return { titulaire: t, n: m.filter(function (p) { return p.champs.titulaire.valeur === t; }).length };
    });
  };
  /* La source qui situe le point dans le texte : celle du critère, sinon la première trouvée. */
  D.sourcePoint = function (p) {
    if (p.origine !== "texte") return null;
    var c = M.CHAMPS_POINT.map(function (k) { return p.champs[k]; }).filter(function (x) { return x.source; });
    return c.length ? (p.champs.critere.source || c[0].source) : null;
  };
  /* Affichage de l’état d’un champ : un champ « absent » se lit « À écrire » vide, « Écrit en séance » rempli. */
  D.etatAffiche = function (champ) {
    if (champ.etat === "absent") return M.champEcrit(champ) ? "seance" : "a_ecrire";
    return champ.etat;
  };
  D.porteur = function (dossier, p) { return p.branche === "gauche" ? dossier.parties.entreprise : dossier.parties.financeur; };

  /* ---------- opérations ---------- */
  D.copie = function (x) { return JSON.parse(JSON.stringify(x)); };
  function champVide() { return { valeur: "", etat: "absent", source: null }; }
  function bilansVides() { return { mi_parcours: { observe: "", atteint: null }, fin: { observe: "", atteint: null } }; }
  D.nouveauPoint = function (dossier, cote) {
    var n = 1, id;
    do { id = "s" + n++; } while (D.point(dossier, id));
    return {
      id: id, origine: "seance", branche: cote, exemple: false,
      champs: { critere: champVide(), titulaire: champVide(), indicateur: champVide(), standard: champVide() },
      accord: { entreprise: false, financeur: false, date: null },
      bilans: bilansVides(),
    };
  };
  /* « Repartir du texte » : le dossier de démonstration revient tel qu’il est livré ; un autre dossier
     garde ses points lus dans un texte, vidés de ce que les parties ont écrit, et perd ceux de la séance. */
  D.etatDeLecture = function (dossier) {
    if (D.DEMO && dossier.id === D.DEMO.id) return D.copie(D.DEMO);
    var d = D.copie(dossier);
    d.points = d.points.filter(function (p) { return p.origine === "texte"; });
    d.points.forEach(function (p) {
      M.CHAMPS_POINT.forEach(function (k) { if (p.champs[k].etat !== "ecrit") p.champs[k].valeur = ""; });
      p.accord = { entreprise: false, financeur: false, date: null };
      p.bilans = bilansVides();
    });
    M.CHAMPS_PIED.forEach(function (k) { if (d.pied.champs[k].etat !== "ecrit") d.pied.champs[k].valeur = ""; });
    d.pied.accord = { entreprise: false, financeur: false, date: null };
    d.pied.bilans = { mi_parcours: { valide: null, suite: "" }, fin: { valide: null, suite: "" } };
    d.accord_arrete = null;
    return d;
  };

  /* ---------- enregistrement dans le navigateur ---------- */
  var CLE = "diapason.dossier.v0";
  D.stockageOk = true;
  D.charger = function () {
    try {
      var s = window.localStorage.getItem(CLE);
      if (!s) return null;
      var d = JSON.parse(s);
      return M.verifier(d).length ? null : d;
    } catch (e) { return null; }
  };
  D.enregistrer = function (dossier) {
    try { window.localStorage.setItem(CLE, JSON.stringify(dossier)); D.stockageOk = true; }
    catch (e) { D.stockageOk = false; }
  };

  /* ---------- annonces pour les lecteurs d’écran ---------- */
  D.annoncer = function (t) {
    var el = document.getElementById("annonce");
    el.textContent = "";
    setTimeout(function () { el.textContent = t; }, 30);
  };

  /* ---------- confirmation ---------- */
  D.confirmer = function (o) {
    var dlg = document.getElementById("dialogue");
    document.getElementById("dialogue-titre").textContent = o.titre;
    var corps = document.getElementById("dialogue-texte");
    corps.textContent = "";
    [].concat(o.texte || []).forEach(function (t) { corps.appendChild(typeof t === "string" ? D.h("p", { text: t }) : t); });
    document.getElementById("dialogue-oui").textContent = o.oui || "Confirmer";
    var non = document.getElementById("dialogue-non");
    non.textContent = o.non || "Annuler";
    non.hidden = !!o.seul;
    var retour = document.activeElement;
    return new Promise(function (resolve) {
      function fin() {
        dlg.removeEventListener("close", fin);
        resolve(dlg.returnValue === "oui");
        if (retour && retour.focus && document.body.contains(retour)) retour.focus();
      }
      dlg.returnValue = "";
      dlg.addEventListener("close", fin);
      dlg.showModal();
      (o.seul ? document.getElementById("dialogue-oui") : non).focus();
    });
  };
})();
