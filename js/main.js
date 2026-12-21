/* Diapason · état, routes par ancre, en-tête, actions sur le dossier, rendu. */
(function () {
  var D = window.DIAPASON, M = D.M, h = D.h, T = D.T, NB = T.nb;
  var app = document.getElementById("app");
  var tete = document.getElementById("tete");
  var imprime = document.getElementById("imprime");
  var large = window.matchMedia("(min-width: 900px)");

  if (!D.DEMO) {
    app.appendChild(h("p", { class: "alerte", text: "Le dossier de démonstration n’a pas pu être chargé (data/eqlaat-data.js)." }));
    return;
  }

  var state = { dossier: D.charger() || D.copie(D.DEMO), vue: "avant", sel: null, imprimer: null };

  /* ---------- routes : #/avant, #/mi-parcours, #/fin, suivies d’un point (#/avant/p3, #/fin/pied) ; #/imprimer/… ---------- */
  var VUE_PAR_SLUG = { "avant": "avant", "mi-parcours": "mi_parcours", "fin": "fin" };
  var SLUG_PAR_VUE = { avant: "avant", mi_parcours: "mi-parcours", fin: "fin" };
  function hashCourant() { return "#/" + SLUG_PAR_VUE[state.vue] + (state.sel ? "/" + state.sel : ""); }
  function route() {
    var m = (location.hash || "").match(/^#\/([a-z-]+)(?:\/([A-Za-z0-9_-]+))?$/);
    var slug = m ? m[1] : "avant", suite = m ? m[2] : null;
    state.imprimer = null;
    if (slug === "imprimer") {
      var quoi = { "accord": "accord", "mi-parcours": "mi_parcours", "fin": "fin" }[suite];
      if (quoi && (quoi === "accord" || D.arrete(state.dossier))) { state.imprimer = quoi; return rendre(); }
      slug = "avant"; suite = null;
    }
    var vue = VUE_PAR_SLUG[slug] || "avant";
    if (vue !== "avant" && !D.arrete(state.dossier)) { vue = "avant"; D.annoncer("Les bilans s’ouvrent une fois l’accord arrêté."); }
    state.vue = vue;
    state.sel = suite === "pied" || (suite && D.point(state.dossier, suite)) ? suite : null;
    if (location.hash !== hashCourant() && history.replaceState) history.replaceState(null, "", hashCourant());
    rendre();
  }
  function aller(vue, sel) { location.hash = "#/" + SLUG_PAR_VUE[vue] + (sel ? "/" + sel : ""); }

  /* ---------- enregistrement ---------- */
  function enregistrer() { D.enregistrer(state.dossier); }

  /* ---------- actions passées aux vues ---------- */
  function ctx() {
    return {
      dossier: state.dossier, vue: state.vue, sel: state.sel,
      ouvrir: ouvrir, fermer: fermer, ajouter: ajouter, modifier: modifier,
      valider: valider, renvoyer: renvoyer, supprimer: supprimer,
    };
  }
  function selectionner(sel) {
    state.sel = sel;
    if (history.replaceState) history.replaceState(null, "", hashCourant());
  }
  function ouvrir(id) {
    selectionner(id);
    rendre();
    focaliser("fiche-titre");
    if (!large.matches) document.getElementById("fiche").scrollIntoView({ block: "start" });
  }
  function fermer() {
    var avant = state.sel;
    selectionner(null);
    rendre();
    var b = document.querySelector('#scene [data-id="' + avant + '"]');
    if (b) b.focus(); else focaliser("scene");
  }
  function modifier(changer) {
    changer();
    enregistrer();
    rendreFigure();
  }
  function valider(porteur, partie, coche) {
    porteur.accord[partie] = coche;
    var accorde = M.estAccorde(porteur);
    porteur.accord.date = accorde ? D.aujourdhui() : null;
    enregistrer();
    rendre();
    if (accorde) {
      focaliser("fiche-titre");
      D.annoncer(porteur === state.dossier.pied ? "La suite est validée par les deux parties." : "Le point descend dans l’accord.");
    }
  }
  function renvoyer(porteur) {
    var pied = porteur === state.dossier.pied;
    D.confirmer(pied
      ? { titre: "Rouvrir la fiche de la suite ?", texte: "Les deux cases seront décochées. La fiche redevient modifiable.", oui: "Rouvrir la fiche" }
      : { titre: "Renvoyer ce point dans sa branche ?", texte: "Les deux cases seront décochées. Le point quitte l’accord et redevient modifiable.", oui: "Renvoyer dans sa branche" })
      .then(function (ok) {
        if (!ok) return;
        porteur.accord = { entreprise: false, financeur: false, date: null };
        enregistrer();
        rendre();
        focaliser("fiche-titre");
        D.annoncer(pied ? "La fiche de la suite est rouverte." : "Le point est revenu dans sa branche.");
      });
  }
  function supprimer(p) {
    D.confirmer({ titre: "Supprimer ce point ?", texte: "Le point « " + (p.champs.critere.valeur || "à nommer") + " » sera retiré du dossier.", oui: "Supprimer" })
      .then(function (ok) {
        if (!ok) return;
        state.dossier.points = state.dossier.points.filter(function (x) { return x !== p; });
        enregistrer();
        selectionner(null);
        rendre();
        var b = document.querySelector('#scene .ajout[data-cote="' + p.branche + '"]');
        if (b) b.focus();
        D.annoncer("Le point est supprimé.");
      });
  }
  function ajouter(cote) {
    var p = D.nouveauPoint(state.dossier, cote);
    state.dossier.points.push(p);
    enregistrer();
    selectionner(p.id);
    rendre();
    focaliser("f-critere");
    if (!large.matches) document.getElementById("fiche").scrollIntoView({ block: "start" });
  }

  function arreter() {
    var d = state.dossier, reste = d.points.filter(function (p) { return !M.estAccorde(p); }).length;
    var texte = ["Le manche et le pied seront figés à la date du jour. Les bilans s’ouvriront."];
    if (reste) texte.push(D.pluriel(reste, "point reste", "points restent") + " dans les branches : " + (reste > 1 ? "ils resteront" : "il restera") + " hors accord.");
    if (!D.piedValide(d)) texte.push("La fiche de la suite n’est pas validée.");
    D.confirmer({ titre: "Arrêter l’accord ?", texte: texte, oui: "Arrêter l’accord" }).then(function (ok) {
      if (!ok) return;
      d.accord_arrete = D.aujourdhui();
      enregistrer();
      rendre();
      focaliser("rouvrir");
      D.annoncer("L’accord est arrêté. Les bilans sont ouverts.");
    });
  }
  function rouvrir() {
    D.confirmer({ titre: "Rouvrir l’accord ?", texte: ["Le manche et le pied redeviennent modifiables, et les bilans se ferment.", "Les réponses déjà inscrites aux bilans sont conservées."], oui: "Rouvrir l’accord" })
      .then(function (ok) {
        if (!ok) return;
        state.dossier.accord_arrete = null;
        enregistrer();
        if (state.vue !== "avant") aller("avant"); else rendre();
        focaliser("arreter");
        D.annoncer("L’accord est rouvert.");
      });
  }

  /* ---------- import, export, retour à la lecture ---------- */
  function exporter() {
    var d = state.dossier;
    var blob = new Blob([JSON.stringify(d, null, 2) + "\n"], { type: "application/json" });
    var a = h("a", { href: URL.createObjectURL(blob), download: "diapason-" + d.id + "-" + D.aujourdhui() + ".json" });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    D.annoncer("Le dossier est exporté.");
  }
  var fichier = document.getElementById("fichier");
  function importer() { fichier.value = ""; fichier.click(); }
  fichier.addEventListener("change", function () {
    var f = fichier.files && fichier.files[0];
    if (!f) return;
    var lecteur = new FileReader();
    lecteur.onload = function () {
      var d, erreurs;
      try { d = JSON.parse(lecteur.result); erreurs = M.verifier(d); }
      catch (e) { erreurs = ["le fichier n’est pas un JSON lisible (" + e.message + ")"]; }
      if (erreurs.length) {
        D.confirmer({ titre: "Ce fichier n’est pas un dossier Diapason", seul: true, oui: "Fermer",
          texte: [h("p", { text: "Le dossier ouvert n’a pas été modifié. Écarts relevés :" }),
            h("ul", { class: "erreurs" }, erreurs.slice(0, 12).map(function (x) { return h("li", { text: x }); }),
              erreurs.length > 12 ? h("li", { text: "et " + (erreurs.length - 12) + " autres." }) : null)] });
        return;
      }
      D.confirmer({ titre: "Ouvrir « " + d.titre + " » ?", texte: ["Le dossier ouvert, « " + state.dossier.titre + " », sera remplacé dans ce navigateur. Exportez-le d’abord si vous voulez le garder."], oui: "Ouvrir ce dossier" })
        .then(function (ok) {
          if (!ok) return;
          state.dossier = d;
          enregistrer();
          state.sel = null;
          if (state.vue !== "avant" || location.hash !== "#/avant") aller("avant"); else rendre();
          D.annoncer("Le dossier « " + d.titre + " » est ouvert.");
        });
    };
    lecteur.readAsText(f, "utf-8");
  });
  function repartir() {
    D.confirmer({ titre: "Repartir du texte ?", texte: ["Tout ce qui a été écrit en séance et aux bilans sera effacé, ainsi que les validations et l’arrêt de l’accord.", "Le dossier revient à l’état de la lecture des textes."], oui: "Repartir du texte" })
      .then(function (ok) {
        if (!ok) return;
        state.dossier = D.etatDeLecture(state.dossier);
        enregistrer();
        state.sel = null;
        if (location.hash !== "#/avant") aller("avant"); else rendre();
        D.annoncer("Le dossier est revenu à l’état de la lecture.");
      });
  }

  /* ---------- en-tête ---------- */
  function menu(id, libelle, items) {
    var det = h("details", { class: "menu", id: id },
      h("summary", { class: "btn" }, libelle),
      h("div", { class: "menu-liste" }, items.map(function (it) {
        return h("button", { type: "button", class: "menu-item", id: it.id, onclick: function () { det.open = false; it.action(); } }, it.texte);
      })));
    return det;
  }
  function rendreTete() {
    var d = state.dossier, arrete = D.arrete(d);
    tete.textContent = "";
    var imprimer = [{ id: "imp-accord", texte: "L’accord", action: function () { location.hash = "#/imprimer/accord"; } }];
    if (arrete) imprimer.push({ id: "imp-mi", texte: "Le bilan de mi-parcours", action: function () { location.hash = "#/imprimer/mi-parcours"; } },
      { id: "imp-fin", texte: "Le bilan de fin", action: function () { location.hash = "#/imprimer/fin"; } });
    tete.appendChild(h("div", { class: "tete-haut" },
      h("a", { class: "marque", href: "#/avant", text: "Diapason" }),
      h("p", { class: "tete-dossier" }, h("span", { class: "tete-titre", text: d.titre }), h("span", { class: "tete-parties", text: D.cap(d.parties.entreprise) + " et " + d.parties.financeur })),
      h("div", { class: "menus" },
        menu("menu-imprimer", "Imprimer", imprimer),
        menu("menu-dossier", "Dossier", [
          { id: "exporter", texte: "Exporter le dossier", action: exporter },
          { id: "importer", texte: "Importer un dossier", action: importer },
          { id: "repartir", texte: "Repartir du texte", action: repartir },
        ]))));
    var vues = h("nav", { class: "vues", "aria-label": "Moment de l’accord" }, T.vues.map(function (v) {
      var on = !state.imprimer && state.vue === v.id;
      if (v.id !== "avant" && !arrete) return h("span", { class: "vue off", "aria-disabled": "true", title: "S’ouvre une fois l’accord arrêté" }, v.nom, h("span", { class: "sr-only", text: " (s’ouvre une fois l’accord arrêté)" }));
      return h("a", { class: "vue" + (on ? " on" : ""), href: v.hash, id: "vue-" + v.id, "aria-current": on ? "page" : null, text: v.nom });
    }));
    var arret = arrete
      ? h("div", { class: "arret" }, h("span", { class: "arret-date", text: "Accord arrêté le " + D.dateFr(d.accord_arrete) }),
        h("button", { type: "button", class: "btn", id: "rouvrir", onclick: rouvrir }, "Rouvrir l’accord"))
      : h("div", { class: "arret" }, h("button", { type: "button", class: "btn plein", id: "arreter", onclick: arreter }, "Arrêter l’accord"));
    tete.appendChild(h("div", { class: "tete-bas" }, vues, arret));
    if (!d.lecture.validee) tete.appendChild(h("p", { class: "bandeau", role: "note" },
      h("strong", { text: "Lecture à valider" }), " · Les points et les phrases tirés du texte n’ont pas encore été relus."));
  }

  /* ---------- rendu ---------- */
  function focaliser(id) { var el = document.getElementById(id); if (el) el.focus(); }
  function memoFocus() {
    var a = document.activeElement;
    if (!a || a === document.body) return null;
    var pt = a.closest && a.closest("#scene [data-id]");
    if (pt) return { pt: pt.getAttribute("data-id") };
    var aj = a.closest && a.closest("#scene .ajout");
    if (aj) return { ajout: aj.getAttribute("data-cote") };
    return a.id ? { id: a.id } : null;
  }
  function rendreFocus(f) {
    if (!f) return;
    var el = f.pt ? document.querySelector('#scene [data-id="' + f.pt + '"]') : f.ajout ? document.querySelector('#scene .ajout[data-cote="' + f.ajout + '"]') : document.getElementById(f.id);
    if (el && el !== document.activeElement) el.focus({ preventScroll: true });
  }

  function rendreFigure() {
    var col = document.getElementById("col-figure");
    if (!col) return;
    var f = memoFocus();
    col.textContent = "";
    if (large.matches) {
      var fig = D.figure(ctx(), col.clientWidth);
      col.appendChild(fig);
      var reglage = D.chevauchement(fig);
      if (reglage) {
        col.textContent = "";
        fig = D.figure(ctx(), col.clientWidth, reglage);
        col.appendChild(fig);
        var encore = D.chevauchement(fig);
        if (encore) {
          ["dy", "dm", "dt"].forEach(function (k) { reglage[k] += encore[k]; });
          col.textContent = "";
          col.appendChild(D.figure(ctx(), col.clientWidth, reglage));
        }
      }
    } else col.appendChild(D.listes(ctx()));
    rendreFocus(f);
  }

  function rendreImpression() {
    imprime.textContent = "";
    var quoi = state.imprimer || (state.vue === "avant" ? "accord" : state.vue);
    imprime.appendChild(D.documentImpression(state.dossier, quoi));
  }

  function rendre() {
    var f = memoFocus();
    rendreTete();
    app.textContent = "";
    document.body.classList.toggle("mode-impression", !!state.imprimer);
    if (state.imprimer) {
      app.appendChild(h("div", { class: "apercu" },
        h("div", { class: "apercu-barre" },
          h("a", { href: hashCourant(), class: "lien", text: "Revenir au diapason" }),
          h("button", { type: "button", class: "btn plein", id: "lancer-impression", onclick: function () { window.print(); } }, "Imprimer")),
        h("p", { class: "apercu-note", text: "Aperçu de la page imprimée, au format A4." }),
        D.documentImpression(state.dossier, state.imprimer)));
    } else {
      var ecran = h("div", { class: "ecran vue-" + state.vue },
        h("div", { class: "col-figure", id: "col-figure" }),
        D.panneau(ctx()));
      app.appendChild(ecran);
      rendreFigure();
    }
    rendreImpression();
    rendreFocus(f);
  }

  /* ---------- événements globaux ---------- */
  var attente = null;
  window.addEventListener("resize", function () { clearTimeout(attente); attente = setTimeout(rendreFigure, 80); });
  if (large.addEventListener) large.addEventListener("change", function () { rendre(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(rendreFigure);
  window.addEventListener("beforeprint", rendreImpression);
  window.addEventListener("hashchange", route);
  document.addEventListener("click", function (e) {
    document.querySelectorAll("details.menu[open]").forEach(function (m) { if (!m.contains(e.target)) m.open = false; });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape" || document.getElementById("dialogue").open) return;
    var menuOuvert = document.querySelector("details.menu[open]");
    if (menuOuvert) { menuOuvert.open = false; menuOuvert.querySelector("summary").focus(); return; }
    if (state.sel && !state.imprimer) { e.preventDefault(); fermer(); }
  });
  window.addEventListener("storage", function (e) {
    if (e.key === "diapason.dossier.v0") { var d = D.charger(); if (d) { state.dossier = d; route(); } }
  });

  enregistrer();
  route();
})();
