/*
 * Le panneau à côté du diapason : présentation du dossier, fiche d’un point, fiche du pied.
 * Les saisies mettent à jour le dossier à chaque frappe ; le panneau n’est reconstruit qu’aux changements de structure
 * (validation, renvoi, suppression), pour ne pas faire perdre le curseur.
 */
(function () {
  var D = window.DIAPASON, M = D.M, h = D.h, T = D.T, NB = T.nb;

  function grandir(ta) { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + 2 + "px"; }

  function blocSource(ctx, champ) {
    if (!champ.source) return null;
    var t = D.texte(ctx.dossier, champ.source.texte);
    var intro = { ecrit: "Le texte", renvoye: "Le texte renvoie", laisse: "Le texte demande", absent: "Le texte en dit" }[champ.etat];
    return h("figure", { class: "source" },
      h("figcaption", { class: "source-intro", text: intro + NB + ":" }),
      h("blockquote", null, h("p", { text: D.guillemets(champ.source.phrase) })),
      h("p", { class: "source-ref" }, (t ? t.titre : champ.source.texte) + ", " + D.section(champ.source.section)));
  }

  /* Un champ : libellé, état, saisie ou valeur, aide, phrase source. maj() est appelée après chaque saisie. */
  function blocChamp(ctx, porteur, cle, modifiable, apresSaisie) {
    var c = porteur.champs[cle], def = T.champs[cle], id = "f-" + cle;
    var libre = modifiable && c.etat !== "ecrit";
    var badge = h("span", { class: "etat" });
    var plus = h("span", { class: "etat-plus" });
    function majEtat() {
      var e = D.etatAffiche(c);
      badge.className = "etat etat-" + e;
      badge.textContent = T.etats[e];
      plus.textContent = (c.etat === "renvoye" || c.etat === "laisse") && M.champEcrit(c) ? "rempli en séance" : "";
    }
    majEtat();
    var ctrl;
    if (libre && cle === "titulaire") {
      ctrl = h("select", { id: id, "aria-describedby": id + "-aide" },
        h("option", { value: "", text: "Choisir…" }),
        ctx.dossier.titulaires.map(function (t) { return h("option", { value: t, selected: c.valeur === t, text: t }); }));
      ctrl.addEventListener("change", function () { apresSaisie(function () { c.valeur = ctrl.value; }); majEtat(); });
    } else if (libre) {
      ctrl = h("textarea", { id: id, rows: cle === "critere" ? 2 : 3, "aria-describedby": id + "-aide" });
      ctrl.value = c.valeur;
      ctrl.addEventListener("input", function () { grandir(ctrl); apresSaisie(function () { c.valeur = ctrl.value; }); majEtat(); });
      requestAnimationFrame(function () { grandir(ctrl); });
    } else {
      ctrl = h("p", { class: "valeur" + (M.champEcrit(c) ? "" : " vide"), "aria-labelledby": id + "-lib", text: M.champEcrit(c) ? c.valeur : "non écrit" });
    }
    var tete = h("div", { class: "champ-tete" },
      libre ? h("label", { for: id, class: "champ-lib", id: id + "-lib", text: def.libelle }) : h("h3", { class: "champ-lib", id: id + "-lib", text: def.libelle }),
      badge, plus);
    return h("div", { class: "champ champ-" + cle, "data-champ": cle }, tete, ctrl,
      libre ? h("p", { class: "aide", id: id + "-aide", text: def.aide }) : null,
      blocSource(ctx, c));
  }

  /* Les deux cases de validation, communes aux points et au pied. */
  function blocCases(ctx, porteur, complet, nbChamps, prefixe) {
    var d = ctx.dossier;
    var aide = h("p", { class: "aide", id: prefixe + "-cases-aide" });
    var cases = ["entreprise", "financeur"].map(function (partie) {
      var cb = h("input", { type: "checkbox", id: prefixe + "-accord-" + partie, "aria-describedby": prefixe + "-cases-aide" });
      cb.checked = porteur.accord[partie];
      cb.addEventListener("change", function () { ctx.valider(porteur, partie, cb.checked); });
      return { cb: cb, partie: partie, el: h("label", { class: "case" }, cb, h("span", { text: "D’accord pour " + d.parties[partie] })) };
    });
    function maj() {
      var ok = complet();
      cases.forEach(function (x) { x.cb.disabled = !ok; x.cb.checked = ok && porteur.accord[x.partie]; });
      var n = nbEcrit();
      aide.textContent = ok ? (prefixe === "pied" ? "La fiche est validée quand les deux cases sont cochées." : "Le point descend dans l’accord quand les deux cases sont cochées.")
        : "Les cases s’activent quand les " + (nbChamps === 4 ? "quatre" : "deux") + " champs sont écrits" + NB + ": " + n + " sur " + nbChamps + ".";
    }
    function nbEcrit() { return (prefixe === "pied" ? M.CHAMPS_PIED : M.CHAMPS_POINT).filter(function (k) { return M.champEcrit(porteur.champs[k]); }).length; }
    maj();
    return { el: h("div", { class: "cases" }, cases.map(function (x) { return x.el; }), aide), maj: maj };
  }

  function tete(ctx, surtitre, titre, position) {
    return h("div", { class: "fiche-tete" },
      h("p", { class: "surtitre", text: surtitre }),
      h("h2", { id: "fiche-titre", tabindex: "-1", class: titre.vide ? "vide" : null, text: titre.texte }),
      position ? h("p", { class: "position", text: position }) : null,
      h("button", { type: "button", class: "fermer", "aria-label": "Fermer la fiche", title: "Fermer (Échap)", onclick: ctx.fermer }, "×"));
  }

  function choixRadio(nom, valeurs, libelles, courant, legende, onChange) {
    var fs = h("fieldset", { class: "radios" }, h("legend", { text: legende }));
    valeurs.forEach(function (v) {
      var r = h("input", { type: "radio", name: nom, id: nom + "-" + v, value: v });
      r.checked = courant === v;
      r.addEventListener("change", function () { if (r.checked) onChange(v); });
      fs.appendChild(h("label", { class: "radio", for: nom + "-" + v }, r, h("span", { text: libelles[v] })));
    });
    fs.appendChild(h("button", { type: "button", class: "lien effacer", onclick: function () {
      fs.querySelectorAll("input").forEach(function (r) { r.checked = false; }); onChange(null);
    } }, "Effacer la réponse"));
    return fs;
  }

  /* ---------- fiche d’un point ---------- */
  function fichePoint(ctx, p) {
    var d = ctx.dossier, vue = ctx.vue;
    var manche = D.dansManche(p), arrete = D.arrete(d);
    var modifiable = vue === "avant" && !manche && !arrete;
    var src = D.sourcePoint(p);
    var surtitre = "Point porté par " + D.porteur(d, p) + " · " + (p.origine === "texte" ? "lu dans le texte" + (src ? ", " + D.section(src.section) : "") : "ajouté en séance") + (p.exemple ? " · exemple" : "");
    var position = vue !== "avant" ? (manche ? "Dans l’accord depuis le " + D.dateFr(p.accord.date) : "Hors accord : ce point n’est pas relu au bilan")
      : manche ? "Dans l’accord depuis le " + D.dateFr(p.accord.date)
      : "Dans la branche " + p.branche + (arrete ? ", hors accord" : "");
    var crit = p.champs.critere.valeur.trim();
    var t = tete(ctx, surtitre, { texte: crit || "Point à nommer", vide: !crit }, position);
    var h2 = t.querySelector("h2");

    var cases = null;
    function apresSaisie(changer) {
      ctx.modifier(function () {
        changer();
        if (p.accord.entreprise || p.accord.financeur) { p.accord.entreprise = false; p.accord.financeur = false; p.accord.date = null; }
      });
      var c = p.champs.critere.valeur.trim();
      h2.textContent = c || "Point à nommer";
      h2.classList.toggle("vide", !c);
      if (cases) cases.maj();
    }
    var champs = h("div", { class: "champs" + (vue !== "avant" ? " compacts" : "") },
      M.CHAMPS_POINT.map(function (k) { return blocChamp(ctx, p, k, modifiable, apresSaisie); }));

    var corps = [t, champs];
    if (vue === "avant" && !manche) {
      if (!arrete) {
        cases = blocCases(ctx, p, function () { return M.estComplet(p); }, 4, "p");
        corps.push(h("section", { class: "validation", "aria-label": "Validation du point" },
          h("p", { class: "phrase-accord", text: T.phraseAccord }), cases.el));
      } else corps.push(h("p", { class: "note", text: "L’accord est arrêté : ce point reste hors accord tant qu’il n’est pas rouvert." }));
      if (p.origine === "seance" && !arrete) corps.push(h("div", { class: "actions-fiche" },
        h("button", { type: "button", class: "btn discret", id: "supprimer", onclick: function () { ctx.supprimer(p); } }, "Supprimer ce point")));
    } else if (vue === "avant" && manche) {
      corps.push(h("section", { class: "validation fait", "aria-label": "Validation du point" },
        h("p", { class: "phrase-accord", text: T.phraseAccord }),
        h("ul", { class: "accords" },
          h("li", { text: "D’accord pour " + d.parties.entreprise }),
          h("li", { text: "D’accord pour " + d.parties.financeur })),
        h("p", { class: "aide", text: "Validé le " + D.dateFr(p.accord.date) + (arrete ? ". L’accord est arrêté depuis le " + D.dateFr(d.accord_arrete) + "." : ".") }),
        arrete ? null : h("button", { type: "button", class: "btn", id: "renvoyer", onclick: function () { ctx.renvoyer(p); } }, "Renvoyer dans sa branche")));
    } else if (manche) {
      var b = p.bilans[vue];
      var ta = h("textarea", { id: "b-observe", rows: 3 });
      ta.value = b.observe;
      ta.addEventListener("input", function () { grandir(ta); ctx.modifier(function () { b.observe = ta.value; }); });
      requestAnimationFrame(function () { grandir(ta); });
      corps.push(h("section", { class: "bilan", "aria-labelledby": "bilan-titre" },
        h("h3", { id: "bilan-titre", text: T.bilans[vue] }),
        h("div", { class: "champ" }, h("div", { class: "champ-tete" }, h("label", { for: "b-observe", class: "champ-lib", text: "Ce qui a été observé" })), ta,
          h("p", { class: "aide", text: "En face du niveau convenu" + NB + ": " + (p.champs.standard.valeur || "non écrit") })),
        choixRadio("atteint", M.ATTEINT, T.atteint, b.atteint, "Niveau atteint", function (v) { ctx.modifier(function () { b.atteint = v; }); })));
    }
    return corps;
  }

  /* ---------- fiche du pied ---------- */
  function fichePied(ctx) {
    var d = ctx.dossier, vue = ctx.vue, pied = d.pied;
    var ok = D.piedValide(d), arrete = D.arrete(d);
    var modifiable = vue === "avant" && !ok && !arrete;
    var position = ok ? "Fiche validée le " + D.dateFr(pied.accord.date) : "Fiche à valider";
    var t = tete(ctx, "La suite de l’accord, une fois pour tous les points", { texte: "La suite" }, position);
    var cases = null;
    function apresSaisie(changer) {
      ctx.modifier(function () {
        changer();
        if (pied.accord.entreprise || pied.accord.financeur) { pied.accord.entreprise = false; pied.accord.financeur = false; pied.accord.date = null; }
      });
      if (cases) cases.maj();
    }
    var corps = [t, h("div", { class: "champs" + (vue !== "avant" ? " compacts" : "") }, M.CHAMPS_PIED.map(function (k) { return blocChamp(ctx, pied, k, modifiable, apresSaisie); }))];
    if (vue === "avant") {
      if (!ok && !arrete) {
        cases = blocCases(ctx, pied, function () { return M.piedComplet(pied); }, 2, "pied");
        corps.push(h("section", { class: "validation", "aria-label": "Validation de la suite" }, cases.el));
      } else if (ok) {
        corps.push(h("section", { class: "validation fait", "aria-label": "Validation de la suite" },
          h("ul", { class: "accords" }, h("li", { text: "D’accord pour " + d.parties.entreprise }), h("li", { text: "D’accord pour " + d.parties.financeur })),
          arrete ? h("p", { class: "aide", text: "L’accord est arrêté depuis le " + D.dateFr(d.accord_arrete) + "." })
            : h("button", { type: "button", class: "btn", id: "rouvrir-pied", onclick: function () { ctx.renvoyer(pied); } }, "Rouvrir la fiche")));
      } else corps.push(h("p", { class: "note", text: "L’accord est arrêté sans que la suite ait été validée." }));
    } else {
      var b = pied.bilans[vue];
      var ta = h("textarea", { id: "b-suite", rows: 3 });
      ta.value = b.suite;
      ta.addEventListener("input", function () { grandir(ta); ctx.modifier(function () { b.suite = ta.value; }); });
      requestAnimationFrame(function () { grandir(ta); });
      corps.push(h("section", { class: "bilan", "aria-labelledby": "bilan-titre" },
        h("h3", { id: "bilan-titre", text: T.bilans[vue] }),
        choixRadio("valide", M.VALIDE, T.valide, b.valide, "Bilan validé", function (v) { ctx.modifier(function () { b.valide = v; }); }),
        h("div", { class: "champ" }, h("div", { class: "champ-tete" }, h("label", { for: "b-suite", class: "champ-lib", text: "Suite décidée" })), ta)));
    }
    return corps;
  }

  /* ---------- sans point ouvert : le dossier ---------- */
  function presentation(ctx) {
    var d = ctx.dossier;
    var aide = ctx.vue === "avant"
      ? (D.arrete(d) ? "L’accord est arrêté depuis le " + D.dateFr(d.accord_arrete) + ". Les bilans s’ouvrent par le sélecteur du haut." :
        "Ouvrez un point pour voir sa fiche. Quand ses quatre champs sont écrits et que les deux parties le valident, il descend dans l’accord.")
      : "Pour chaque point de l’accord, inscrivez ce qui a été observé en face du niveau convenu, puis, au pied, si le bilan est validé et ce qui s’ensuit.";
    return [
      h("div", { class: "fiche-tete" },
        h("p", { class: "surtitre", text: "Le dossier" }),
        h("h2", { id: "fiche-titre", tabindex: "-1", text: d.titre })),
      h("p", { class: "consigne", text: aide }),
      h("dl", { class: "infos" },
        h("dt", { text: "Les parties" }), h("dd", { text: D.cap(d.parties.entreprise) + " et " + d.parties.financeur }),
        h("dt", { text: d.textes.length > 1 ? "Les textes lus" : "Le texte lu" }),
        h("dd", null, h("ul", { class: "textes" }, d.textes.map(function (t) {
          return h("li", null, h("span", { class: "texte-titre", text: t.titre }), h("span", { class: "texte-ref", text: t.reference }),
            t.url ? h("a", { href: t.url, target: "_blank", rel: "noopener noreferrer", text: "Ouvrir le texte" }) : null);
        }))),
        h("dt", { text: "La lecture" }),
        h("dd", { text: d.lecture.validee ? "Validée par " + d.lecture.par + " le " + D.dateFr(d.lecture.date) : "À valider : les points et les phrases tirés du texte n’ont pas encore été relus." })),
      D.stockageOk ? null : h("p", { class: "alerte", text: "Ce navigateur n’enregistre pas le dossier. Exportez-le avant de fermer la page." }),
    ];
  }

  D.panneau = function (ctx) {
    var p = ctx.sel && ctx.sel !== "pied" ? D.point(ctx.dossier, ctx.sel) : null;
    var contenu = ctx.sel === "pied" ? fichePied(ctx) : p ? fichePoint(ctx, p) : presentation(ctx);
    return h("aside", { class: "panneau" + (ctx.sel ? " ouvert" : ""), id: "fiche", "aria-labelledby": "fiche-titre" }, contenu);
  };
})();
