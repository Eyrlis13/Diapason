/*
 * Les deux pages d’impression, au format A4 : « L’accord », à joindre à la convention, et « Le bilan ».
 * Chaque bloc évite d’être coupé d’une page à l’autre.
 */
(function () {
  var D = window.DIAPASON, M = D.M, h = D.h, T = D.T, NB = T.nb;

  function source(d, c) {
    if (!c.source) return null;
    var t = D.texte(d, c.source.texte);
    return h("span", { class: "doc-source" }, D.guillemets(c.source.phrase) + " (" + (t ? t.titre : c.source.texte) + ", " + D.section(c.source.section) + ")");
  }
  function ligne(d, porteur, cle) {
    var c = porteur.champs[cle];
    return [h("dt", { text: T.champs[cle].libelle }),
      h("dd", null,
        h("span", { class: M.champEcrit(c) ? null : "doc-vide", text: M.champEcrit(c) ? c.valeur : "non écrit" }),
        h("span", { class: "doc-etat", text: " · " + T.etats[D.etatAffiche(c)] }),
        source(d, c))];
  }
  function entete(d, titre, mention) {
    return h("header", { class: "doc-tete" },
      h("p", { class: "doc-marque", text: "Diapason" }),
      h("h1", { text: titre }),
      h("p", { class: "doc-dossier", text: d.titre }),
      h("p", { text: "Entre " + d.parties.entreprise + " et " + d.parties.financeur + ". " + mention }));
  }
  function textesLus(d) {
    return h("section", { class: "doc-bloc" },
      h("h2", { text: d.textes.length > 1 ? "Les textes lus" : "Le texte lu" }),
      h("ul", null, d.textes.map(function (t) { return h("li", { text: t.titre + ". " + t.reference + (t.url ? ". " + t.url : "") }); })),
      h("p", { class: "doc-note", text: d.lecture.validee ? "Lecture validée par " + d.lecture.par + " le " + D.dateFr(d.lecture.date) + "." : "Lecture à valider : les points et les phrases tirés du texte n’ont pas encore été relus." }));
  }
  function recap(d) {
    return h("p", { text: "L’accord compte pour" + NB + ": " + D.recap(d).map(function (x) { return x.titulaire + NB + x.n; }).join(", ") + "." });
  }
  function meta(d, p) {
    var src = D.sourcePoint(p);
    return "Porté par " + D.porteur(d, p) + " · " + (p.origine === "texte" ? "lu dans le texte" + (src ? ", " + D.section(src.section) : "") : "ajouté en séance") +
      (p.exemple ? " · exemple" : "") + (p.accord.date ? " · accordé le " + D.dateFr(p.accord.date) : "");
  }

  function accord(d) {
    var ma = D.manche(d), hors = d.points.filter(function (p) { return !M.estAccorde(p); });
    var mention = d.accord_arrete ? "Accord arrêté le " + D.dateFr(d.accord_arrete) + "." : "Version de travail du " + D.dateFr(D.aujourdhui()) + " : l’accord n’est pas arrêté.";
    return h("article", { class: "doc" },
      entete(d, "L’accord", mention),
      textesLus(d),
      h("section", { class: "doc-bloc" }, h("h2", { text: "Les points de l’accord (" + ma.length + ")" }), recap(d),
        h("p", { class: "doc-note", text: T.phraseAccord })),
      ma.length ? null : h("p", { class: "doc-vide", text: "Aucun point accordé." }),
      ma.map(function (p, i) {
        return h("section", { class: "doc-point" },
          h("h3", { text: (i + 1) + ". " + (p.champs.critere.valeur || "Point à nommer") }),
          h("p", { class: "doc-meta", text: meta(d, p) }),
          h("dl", null, M.CHAMPS_POINT.map(function (k) { return ligne(d, p, k); })));
      }),
      h("section", { class: "doc-point" },
        h("h2", { text: "La suite" }),
        h("dl", null, M.CHAMPS_PIED.map(function (k) { return ligne(d, d.pied, k); })),
        h("p", { class: "doc-meta", text: D.piedValide(d) ? "Fiche validée par les deux parties le " + D.dateFr(d.pied.accord.date) + "." : "Fiche non validée." })),
      h("section", { class: "doc-bloc" },
        h("h2", { text: "Les points restés hors accord (" + hors.length + ")" }),
        hors.length ? h("ul", { class: "doc-hors" }, hors.map(function (p) {
          return h("li", { text: (p.champs.critere.valeur || "Point à nommer") + " · porté par " + D.porteur(d, p) + " · " + M.nbEcrits(p) + " champs écrits sur 4" });
        })) : h("p", { text: "Aucun." })),
      h("section", { class: "doc-signatures" },
        ["entreprise", "financeur"].map(function (k) {
          return h("div", { class: "doc-signe" },
            h("p", { class: "doc-signe-titre", text: "Pour " + d.parties[k] }),
            h("p", { text: "Nom et fonction" }), h("p", { text: "Date" }), h("p", { class: "doc-signe-zone", text: "Signature" }));
        })));
  }

  function bilan(d, vue) {
    var ma = D.manche(d);
    var oui = ma.filter(function (p) { return p.bilans[vue].atteint === "oui"; }).length;
    var partie = ma.filter(function (p) { return p.bilans[vue].atteint === "en_partie"; }).length;
    var b = d.pied.bilans[vue];
    return h("article", { class: "doc" },
      entete(d, "Le bilan · " + (vue === "fin" ? "fin" : "mi-parcours"), d.accord_arrete ? "Accord arrêté le " + D.dateFr(d.accord_arrete) + "." : "L’accord n’est pas arrêté."),
      h("section", { class: "doc-bloc" },
        h("h2", { text: T.bilans[vue] }),
        h("p", { text: oui + " " + (oui > 1 ? "points atteints" : "point atteint") + " sur " + ma.length + (partie ? ", " + partie + " en partie" : "") + ". Bilan validé" + NB + ": " + (b.valide ? T.valide[b.valide] : "non saisi") + "." })),
      ma.map(function (p, i) {
        var x = p.bilans[vue];
        return h("section", { class: "doc-point" },
          h("h3", { text: (i + 1) + ". " + (p.champs.critere.valeur || "Point à nommer") }),
          h("p", { class: "doc-meta", text: meta(d, p) }),
          h("dl", null,
            M.CHAMPS_POINT.slice(1).map(function (k) { return ligne(d, p, k); }),
            h("dt", { class: "doc-fort", text: "Ce qui a été observé" }), h("dd", { class: x.observe ? null : "doc-vide", text: x.observe || "non saisi" }),
            h("dt", { class: "doc-fort", text: "Niveau atteint" }), h("dd", { text: x.atteint ? T.atteint[x.atteint] : "non saisi" })));
      }),
      h("section", { class: "doc-point" },
        h("h2", { text: "La suite" }),
        h("dl", null, M.CHAMPS_PIED.map(function (k) { return ligne(d, d.pied, k); }),
          h("dt", { class: "doc-fort", text: "Bilan validé" }), h("dd", { text: b.valide ? T.valide[b.valide] : "non saisi" }),
          h("dt", { class: "doc-fort", text: "Suite décidée" }), h("dd", { class: b.suite ? null : "doc-vide", text: b.suite || "non saisie" }))));
  }

  /* quoi : « accord », « mi_parcours » ou « fin ». */
  D.documentImpression = function (d, quoi) { return quoi === "accord" ? accord(d) : bilan(d, quoi); };
})();
