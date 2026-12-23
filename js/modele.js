/*
 * Modèle de données d’un dossier Diapason, version 0.
 * Un dossier est l’accord entre une entreprise et un financeur, contenu dans un seul fichier JSON.
 * Ce fichier sert à l’application (window.DIAPASON_MODELE) et aux outils Node (require).
 */
(function (racine, fabrique) {
  var M = fabrique();
  if (typeof module === "object" && module.exports) module.exports = M;
  else racine.DIAPASON_MODELE = M;
})(this, function () {
  var CHAMPS_POINT = ["critere", "titulaire", "indicateur", "standard"];
  var CHAMPS_PIED = ["validation", "consequence"];
  var ETATS = ["ecrit", "renvoye", "laisse", "absent"];
  var BILANS = ["mi_parcours", "fin"];
  var ATTEINT = ["oui", "en_partie", "non"];
  var VALIDE = ["oui", "non", "en_attente"];
  var BRANCHES = ["gauche", "droite"];
  var ORIGINES = ["texte", "seance"];

  function estObjet(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
  function estTexte(x) { return typeof x === "string"; }
  function estRempli(x) { return typeof x === "string" && x.trim() !== ""; }
  function estDate(x) {
    if (typeof x !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(x)) return false;
    var p = x.split("-").map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    return d.getUTCFullYear() === p[0] && d.getUTCMonth() === p[1] - 1 && d.getUTCDate() === p[2];
  }

  /* Un champ est écrit quand sa valeur n’est pas vide, quel que soit son état. */
  function champEcrit(champ) { return !!champ && estRempli(champ.valeur); }
  function nbEcrits(point) { return CHAMPS_POINT.filter(function (c) { return champEcrit(point.champs[c]); }).length; }
  function estComplet(point) { return nbEcrits(point) === CHAMPS_POINT.length; }
  function piedComplet(pied) { return CHAMPS_PIED.every(function (c) { return champEcrit(pied.champs[c]); }); }
  /* Un point est dans le manche quand les deux parties l’ont validé ; la fiche du pied, de même. */
  function estAccorde(x) { return !!(x && x.accord && x.accord.entreprise === true && x.accord.financeur === true); }

  /* Vérifie qu’un dossier respecte le modèle. Rend la liste des écarts, vide si le dossier est conforme. */
  function verifier(d) {
    var e = [];
    function err(ou, m) { e.push(ou + " : " + m); }
    function cles(o, attendues, ou, facultatives) {
      if (!estObjet(o)) { err(ou, "objet attendu"); return false; }
      var permises = attendues.concat(facultatives || []);
      attendues.forEach(function (k) { if (!(k in o)) err(ou, "clé « " + k + " » manquante"); });
      Object.keys(o).forEach(function (k) { if (permises.indexOf(k) < 0) err(ou, "clé « " + k + " » inconnue"); });
      return true;
    }

    if (!cles(d, ["version", "id", "titre", "parties", "titulaires", "textes", "lecture", "points", "pied", "accord_arrete"], "dossier")) return e;
    if (d.version !== 0) err("version", "0 attendu");
    if (!estRempli(d.id) || !/^[a-z0-9][a-z0-9-]*$/.test(d.id)) err("id", "identifiant en minuscules, chiffres et tirets attendu");
    if (!estRempli(d.titre)) err("titre", "texte attendu");

    if (cles(d.parties, ["entreprise", "financeur"], "parties")) {
      ["entreprise", "financeur"].forEach(function (k) {
        var v = d.parties[k];
        if (!estRempli(v)) err("parties." + k, "nom attendu");
        else if (v.charAt(0) !== v.charAt(0).toLowerCase()) err("parties." + k, "le nom s’écrit avec son article et sans majuscule initiale");
      });
    }

    var titulaires = Array.isArray(d.titulaires) ? d.titulaires : [];
    if (!Array.isArray(d.titulaires) || !d.titulaires.length) err("titulaires", "liste non vide attendue");
    titulaires.forEach(function (t, i) {
      if (!estRempli(t)) err("titulaires[" + i + "]", "texte attendu");
      if (titulaires.indexOf(t) !== i) err("titulaires", "« " + t + " » figure deux fois");
    });

    var idsTextes = [];
    if (!Array.isArray(d.textes)) err("textes", "liste attendue");
    else d.textes.forEach(function (t, i) {
      var ou = "textes[" + i + "]";
      if (!cles(t, ["id", "type", "titre", "reference", "url"], ou)) return;
      ["id", "type", "titre", "reference"].forEach(function (k) { if (!estRempli(t[k])) err(ou + "." + k, "texte attendu"); });
      if (!estTexte(t.url)) err(ou + ".url", "texte attendu (vide s’il n’y a pas d’adresse)");
      if (idsTextes.indexOf(t.id) >= 0) err(ou + ".id", "« " + t.id + " » figure deux fois");
      idsTextes.push(t.id);
    });

    if (cles(d.lecture, ["validee", "par", "date"], "lecture")) {
      if (typeof d.lecture.validee !== "boolean") err("lecture.validee", "vrai ou faux attendu");
      if (d.lecture.validee) {
        if (!estRempli(d.lecture.par)) err("lecture.par", "nom attendu quand la lecture est validée");
        if (!estDate(d.lecture.date)) err("lecture.date", "date AAAA-MM-JJ attendue quand la lecture est validée");
      } else {
        if (d.lecture.par !== null && !estTexte(d.lecture.par)) err("lecture.par", "texte ou null attendu");
        if (d.lecture.date !== null && !estDate(d.lecture.date)) err("lecture.date", "date AAAA-MM-JJ ou null attendue");
      }
    }

    function champ(c, ou, seance, liste) {
      if (!cles(c, ["valeur", "etat", "source"], ou)) return;
      if (!estTexte(c.valeur)) err(ou + ".valeur", "texte attendu");
      if (ETATS.indexOf(c.etat) < 0) err(ou + ".etat", "« " + c.etat + " » n’est pas un état admis (" + ETATS.join(", ") + ")");
      if (c.etat === "ecrit" && !estRempli(c.valeur)) err(ou + ".valeur", "un champ écrit dans le texte a une valeur");
      if (seance && c.etat !== "absent") err(ou + ".etat", "un point ajouté en séance n’a que des champs « absent »");
      if (seance && c.source !== null) err(ou + ".source", "un point ajouté en séance n’a pas de source");
      if (c.source === null) {
        if (c.etat === "ecrit" || c.etat === "renvoye" || c.etat === "laisse") err(ou + ".source", "un champ « " + c.etat + " » cite sa phrase source");
      } else if (cles(c.source, ["texte", "section", "phrase"], ou + ".source")) {
        if (idsTextes.indexOf(c.source.texte) < 0) err(ou + ".source.texte", "texte « " + c.source.texte + " » inconnu");
        if (!estRempli(c.source.section)) err(ou + ".source.section", "section attendue");
        if (!estRempli(c.source.phrase)) err(ou + ".source.phrase", "phrase exacte attendue");
      }
      if (liste && estRempli(c.valeur) && liste.indexOf(c.valeur) < 0) err(ou + ".valeur", "« " + c.valeur + " » n’est pas un titulaire du dossier");
    }
    function accord(a, ou, complet) {
      if (!cles(a, ["entreprise", "financeur", "date"], ou)) return;
      if (typeof a.entreprise !== "boolean" || typeof a.financeur !== "boolean") err(ou, "vrai ou faux attendu pour chaque partie");
      var les2 = a.entreprise === true && a.financeur === true;
      if (les2 && !estDate(a.date)) err(ou + ".date", "date AAAA-MM-JJ attendue quand les deux parties ont validé");
      if (!les2 && a.date !== null) err(ou + ".date", "null attendu tant que les deux parties n’ont pas validé");
      if ((a.entreprise || a.financeur) && !complet) err(ou, "validation d’une fiche dont un champ est vide");
    }

    var idsPoints = [];
    if (!Array.isArray(d.points)) err("points", "liste attendue");
    else d.points.forEach(function (p, i) {
      var ou = "points[" + i + "]" + (p && p.id ? " (" + p.id + ")" : "");
      if (!cles(p, ["id", "origine", "branche", "exemple", "champs", "accord", "bilans"], ou, ["pistes"])) return;
      if (!estRempli(p.id)) err(ou + ".id", "identifiant attendu");
      else if (idsPoints.indexOf(p.id) >= 0) err(ou + ".id", "« " + p.id + " » figure deux fois");
      idsPoints.push(p.id);
      if (ORIGINES.indexOf(p.origine) < 0) err(ou + ".origine", "texte ou seance attendu");
      if (BRANCHES.indexOf(p.branche) < 0) err(ou + ".branche", "gauche ou droite attendu");
      if (typeof p.exemple !== "boolean") err(ou + ".exemple", "vrai ou faux attendu");
      if (cles(p.champs, CHAMPS_POINT, ou + ".champs")) {
        CHAMPS_POINT.forEach(function (c) {
          if (p.champs[c] !== undefined) champ(p.champs[c], ou + ".champs." + c, p.origine === "seance", c === "titulaire" ? titulaires : null);
        });
      }
      /* pistes : propositions affichées sous un champ vide, que les parties peuvent reprendre ; elles ne viennent pas du texte */
      if (p.pistes !== undefined && cles(p.pistes, [], ou + ".pistes", CHAMPS_POINT)) Object.keys(p.pistes).forEach(function (c) {
        var l = p.pistes[c];
        if (!Array.isArray(l) || !l.length || l.length > 6 || !l.every(estRempli)) err(ou + ".pistes." + c, "liste de une à six propositions écrites attendue");
      });
      if (estObjet(p.champs) && CHAMPS_POINT.every(function (c) { return estObjet(p.champs[c]); })) accord(p.accord, ou + ".accord", estComplet(p));
      if (cles(p.bilans, BILANS, ou + ".bilans")) BILANS.forEach(function (b) {
        var x = p.bilans[b], o = ou + ".bilans." + b;
        if (!cles(x, ["observe", "atteint"], o)) return;
        if (!estTexte(x.observe)) err(o + ".observe", "texte attendu");
        if (x.atteint !== null && ATTEINT.indexOf(x.atteint) < 0) err(o + ".atteint", "oui, en_partie, non ou null attendu");
      });
    });

    if (cles(d.pied, ["champs", "accord", "bilans"], "pied")) {
      if (cles(d.pied.champs, CHAMPS_PIED, "pied.champs")) CHAMPS_PIED.forEach(function (c) { if (d.pied.champs[c] !== undefined) champ(d.pied.champs[c], "pied.champs." + c, false, null); });
      if (estObjet(d.pied.champs) && CHAMPS_PIED.every(function (c) { return estObjet(d.pied.champs[c]); })) accord(d.pied.accord, "pied.accord", piedComplet(d.pied));
      if (cles(d.pied.bilans, BILANS, "pied.bilans")) BILANS.forEach(function (b) {
        var x = d.pied.bilans[b], o = "pied.bilans." + b;
        if (!cles(x, ["valide", "suite"], o)) return;
        if (x.valide !== null && VALIDE.indexOf(x.valide) < 0) err(o + ".valide", "oui, non, en_attente ou null attendu");
        if (!estTexte(x.suite)) err(o + ".suite", "texte attendu");
      });
    }

    if (d.accord_arrete !== null && !estDate(d.accord_arrete)) err("accord_arrete", "date AAAA-MM-JJ ou null attendue");
    return e;
  }

  return {
    CHAMPS_POINT: CHAMPS_POINT, CHAMPS_PIED: CHAMPS_PIED, ETATS: ETATS, BILANS: BILANS,
    ATTEINT: ATTEINT, VALIDE: VALIDE,
    champEcrit: champEcrit, nbEcrits: nbEcrits, estComplet: estComplet, piedComplet: piedComplet,
    estAccorde: estAccorde, estDate: estDate, verifier: verifier,
  };
});
