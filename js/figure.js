/*
 * Le diapason : tracé calculé et points posés dessus (écrans larges), ou trois listes empilées (sous 900 px).
 * Repère de 1280 unités de large. Branche gauche à x = 580, branche droite à x = 700, manche à x = 640.
 * Les points se suivent tous les 48 unités ; le pas grandit quand l’écran rétrécit, pour que les libellés restent lisibles.
 */
(function () {
  var D = window.DIAPASON, M = D.M, h = D.h, s = D.s, T = D.T, NB = T.nb;

  /* ---------- textes d’un point ---------- */
  function sousLigne(ctx, p, dansManche) {
    var d = ctx.dossier, morceaux = [];
    var tit = p.champs.titulaire.valeur;
    morceaux.push(tit || "pour qui à préciser");
    if (ctx.vue !== "avant") {
      if (!dansManche) morceaux.push("hors accord");
      else {
        var a = p.bilans[ctx.vue].atteint;
        morceaux.push(a ? "atteint" + NB + ": " + T.atteint[a] : "niveau atteint à saisir");
      }
    } else if (!dansManche) {
      var n = M.nbEcrits(p);
      if (n < 4) morceaux.push(n + " sur 4");
      else if (p.accord.entreprise || p.accord.financeur) morceaux.push("validé par " + (p.accord.entreprise ? d.parties.entreprise : d.parties.financeur));
      else morceaux.push("à valider");
    }
    var src = D.sourcePoint(p);
    if (src) morceaux.push(D.section(src.section));
    if (p.exemple) morceaux.push("exemple");
    return morceaux.join(" · ");
  }
  function classeRond(ctx, p, dansManche) {
    if (ctx.vue === "avant") return dansManche ? "plein" : "creux";
    if (!dansManche) return "creux hors";
    var a = p.bilans[ctx.vue].atteint;
    return a === "oui" ? "plein" : a === "en_partie" ? "demi" : a === "non" ? "creux" : "gris";
  }

  function boutonPoint(ctx, p, dansManche) {
    var crit = p.champs.critere.valeur.trim();
    var coul = D.couleur(ctx.dossier, p.champs.titulaire.valeur) || "#F7F2EA";
    return h("button", {
      type: "button", class: "pt" + (ctx.sel === p.id ? " choisi" : ""), "data-id": p.id,
      "aria-controls": "fiche", "aria-current": ctx.sel === p.id ? "true" : null,
      title: (crit || "à nommer") + " · " + sousLigne(ctx, p, dansManche),
      onclick: function () { ctx.ouvrir(p.id); },
    },
      h("span", { class: "rond " + classeRond(ctx, p, dansManche), style: { "--c": coul }, "aria-hidden": "true" }),
      h("span", { class: "pt-txt" },
        h("span", { class: "pt-lib" + (crit ? "" : " vide"), text: crit || "à nommer" }),
        h("span", { class: "pt-sous", text: sousLigne(ctx, p, dansManche) })));
  }

  function boutonPied(ctx) {
    var d = ctx.dossier, pied = d.pied, ok = D.piedValide(d);
    var regle = pied.champs.validation.valeur.trim(), suite = pied.champs.consequence.valeur.trim();
    var sous;
    if (ctx.vue !== "avant") {
      var v = pied.bilans[ctx.vue].valide;
      sous = "bilan validé" + NB + ": " + (v ? T.valide[v] : "à saisir");
    } else if (ok) sous = "fiche validée le " + D.dateFr(pied.accord.date);
    else {
      var n = M.CHAMPS_PIED.filter(function (c) { return M.champEcrit(pied.champs[c]); }).length;
      sous = n < 2 ? n + " sur 2" : (pied.accord.entreprise || pied.accord.financeur) ? "validée par " + (pied.accord.entreprise ? d.parties.entreprise : d.parties.financeur) : "à valider";
    }
    return h("button", {
      type: "button", class: "pt pied" + (ctx.sel === "pied" ? " choisi" : ""), "data-id": "pied",
      "aria-controls": "fiche", "aria-current": ctx.sel === "pied" ? "true" : null,
      onclick: function () { ctx.ouvrir("pied"); },
    },
      h("span", { class: "rond-pied" + (ok ? " valide" : ""), "aria-hidden": "true" }),
      h("span", { class: "pt-txt" },
        h("span", { class: "pt-lib pied-titre", text: "La suite" }),
        h("span", { class: "pt-texte" + (regle || suite ? "" : " vide"), text: regle || suite ? (regle ? "Validé si " + regle : "Alors " + suite) : "La suite reste à écrire" }),
        h("span", { class: "pt-sous", text: sous })));
  }

  function boutonAjout(ctx, cote) {
    var partie = cote === "gauche" ? ctx.dossier.parties.entreprise : ctx.dossier.parties.financeur;
    return h("button", { type: "button", class: "ajout", "data-cote": cote, onclick: function () { ctx.ajouter(cote); } },
      h("span", { class: "ajout-signe", "aria-hidden": "true", text: "+" }),
      h("span", { text: "Ajouter un point" }),
      h("span", { class: "sr-only", text: " pour " + partie }));
  }

  /* ---------- compteur et récapitulatif par titulaire ---------- */
  D.compteur = function (ctx) {
    var d = ctx.dossier;
    if (ctx.vue === "avant") {
      var n = D.restants(d);
      if (n === 0) return h("p", { class: "compteur accorde" }, h("span", { class: "chiffre", text: "Au diapason" }));
      return h("p", { class: "compteur" }, h("span", { class: "chiffre", text: String(n) }), " " + (n > 1 ? "points restent à accorder" : "point reste à accorder"));
    }
    var m = D.manche(d), oui = m.filter(function (p) { return p.bilans[ctx.vue].atteint === "oui"; }).length;
    var partie = m.filter(function (p) { return p.bilans[ctx.vue].atteint === "en_partie"; }).length;
    var v = d.pied.bilans[ctx.vue].valide;
    return h("p", { class: "compteur" },
      h("span", { class: "chiffre", text: String(oui) }), " " + (oui > 1 ? "points atteints" : "point atteint") + " sur " + m.length,
      partie ? h("span", { class: "compteur-suite", text: ", " + partie + " en partie" }) : null,
      h("span", { class: "sr-only", text: "." }),
      h("span", { class: "compteur-etat", text: " Bilan validé" + NB + ": " + (v ? T.valide[v] : "à saisir") }));
  };
  D.recapitulatif = function (ctx) {
    var r = D.recap(ctx.dossier), el = h("p", { class: "recap" }, "L’accord compte pour" + NB + ": ");
    r.forEach(function (x, i) {
      el.appendChild(h("span", { class: "recap-item" },
        h("span", { class: "puce-mini", style: { "--c": D.couleur(ctx.dossier, x.titulaire) }, "aria-hidden": "true" }),
        x.titulaire + NB + x.n + (i < r.length - 1 ? "," : "")));
      if (i < r.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return el;
  };

  /* ---------- géométrie ----------
     Les positions sont en unités du repère ; e est l’échelle (pixels par unité). Les blocs de texte ont une taille en pixels :
     leur hauteur en unités vaut donc n / e. reglage.dy, reglage.dm et reglage.dt ajoutent de la place quand la mesure
     de la figure posée montre un chevauchement (voir D.chevauchement). */
  D.geometrie = function (largeur, nG, nD, nM, ajout, reglage) {
    var r = reglage || {};
    var e = largeur / 1280;
    var k = Math.max(48, (e < 0.62 ? 58 : 40) / e);                 /* pas entre deux points ; libellés sur deux lignes quand la figure est étroite */
    var dy = r.dy || 0;
    var y0 = 200 + dy;
    var nB = Math.max(nG, nD, Math.max(2, Math.round(4 * 48 / k)));  /* longueurs minimales du dessin de référence */
    var yb = y0 + (nB - 1) * k + 36;                                 /* bas des branches, début de la courbe */
    var legende = function (n) { return y0 + (Math.max(1, n + (ajout ? 1 : 0)) - 1) * k + 24 / e; };
    var hLeg = 40 / e;
    var legG = legende(nG), legD = legende(nD);
    var m0 = Math.max(yb + 58 + k, legD + hLeg + 30 / e) + (r.dm || 0);   /* premier point du manche */
    var yPied = m0 + Math.max(nM, Math.max(3, Math.round(6 * 48 / k))) * k + 18;
    return {
      e: e, k: k, dy: dy, y0: y0, yb: yb, m0: m0, yPied: yPied, legG: legG, legD: legD,
      titreManche: Math.max(yb + 60, legG + hLeg + 30 / e) + (r.dt || 0),
      H: yPied + Math.max(88, 44 / e),
    };
  };

  function trace(g) {
    var top = 168 + g.dy, yb = g.yb;
    return "M 562 " + top + " A 18 18 0 0 1 598 " + top + " V " + yb + " A 42 42 0 0 0 682 " + yb +
      " V " + top + " A 18 18 0 0 1 718 " + top + " V " + yb + " A 78 78 0 0 1 562 " + yb + " Z";
  }

  /* ---------- écran large : le diapason dessiné ---------- */
  D.figure = function (ctx, largeur, reglage) {
    var d = ctx.dossier;
    var G = D.branche(d, "gauche"), Dr = D.branche(d, "droite"), Ma = D.manche(d);
    var ajout = ctx.vue === "avant" && !D.arrete(d);
    var g = D.geometrie(largeur, G.length, Dr.length, Ma.length, ajout, reglage), e = g.e;
    var px = function (u) { return Math.round(u * e * 10) / 10 + "px"; };
    var borne = function (min, u, max) { return Math.max(min, Math.min(max, Math.round(u * e))) + "px"; };
    var accorde = ctx.vue === "avant" && D.restants(d) === 0;

    var svg = s("svg", { viewBox: "0 0 1280 " + Math.round(g.H), width: largeur, height: Math.round(g.H * e), class: "trace", "aria-hidden": "true", focusable: "false" },
      s("g", { class: "ondes" + (accorde ? " accordees" : ""), fill: "none", "stroke-width": "6", "stroke-linecap": "round" },
        s("path", { d: "M 567.9 " + (125.5 + g.dy) + " A 88 88 0 0 1 712.1 " + (125.5 + g.dy) }),
        s("path", { d: "M 549.9 " + (112.9 + g.dy) + " A 110 110 0 0 1 730.1 " + (112.9 + g.dy) }),
        s("path", { d: "M 531.9 " + (100.3 + g.dy) + " A 132 132 0 0 1 748.1 " + (100.3 + g.dy) })),
      s("g", { fill: "#3D1A32" },
        s("path", { d: trace(g) }),
        s("rect", { x: 622, y: g.yb + 50, width: 36, height: g.yPied - (g.yb + 50), rx: 18 })));

    function poser(el, x, y, sens, larg, cls) {
      return h("li", { class: "pose " + sens + (cls ? " " + cls : ""), style: { left: px(x), top: px(y), "--larg": px(larg) } }, el);
    }
    function zone(cote, titre, legende, liste, x, sens, larg, yLeg) {
      /* quand la figure est étroite, le titre monte jusqu’aux ondes : il s’en écarte vers l’extérieur */
      var ecart = g.y0 - 46 / e < g.dy + 130 ? 28 : 0;
      var bord = cote === "gauche" ? { right: px(1280 - 548 + ecart), width: px(500 - ecart) } : { left: px(732 + ecart), width: px(500 - ecart) };
      var ul = h("ul", { class: "points", "aria-labelledby": "titre-" + cote });
      liste.forEach(function (p, i) { ul.appendChild(poser(boutonPoint(ctx, p, false), x, g.y0 + i * g.k, sens, larg)); });
      if (ctx.vue !== "avant" && !liste.length) ul.appendChild(poser(h("p", { class: "pt-vide", text: "Aucun point hors accord" }), x, g.y0, sens, larg, "pose-vide"));
      var ajoutEl = ajout ? h("div", { class: "pose pose-ajout " + sens, style: { left: px(x), top: px(g.y0 + liste.length * g.k), "--larg": px(larg), "--ecart": px(36) } }, boutonAjout(ctx, cote)) : null;
      return h("section", { class: "zone " + cote, "aria-labelledby": "titre-" + cote },
        h("h2", { id: "titre-" + cote, class: "titre-branche " + sens, style: Object.assign({ top: px(g.y0 - 24 / e) }, bord), text: titre }),
        ul, ajoutEl,
        h("p", { class: "legende legende-branche " + sens, style: Object.assign({ top: px(yLeg) }, cote === "gauche" ? { right: px(1280 - 548), width: px(400) } : { left: px(732), width: px(400) }), text: legende }));
    }

    var gauche = zone("gauche", D.cap(d.parties.entreprise) + " propose", T.legendeGauche, G, 580, "vers-gauche", 500, g.legG);
    var droite = zone("droite", D.cap(d.parties.financeur) + " demande", T.legendeDroite, Dr, 700, "vers-droite", 520, g.legD);

    var ulM = h("ul", { class: "points", "aria-labelledby": "titre-manche" });
    Ma.forEach(function (p, i) { ulM.appendChild(poser(boutonPoint(ctx, p, true), 640, g.m0 + i * g.k, "vers-droite", 580)); });
    var manche = h("section", { class: "zone manche", "aria-labelledby": "titre-manche" },
      h("div", { class: "titre-manche", style: { right: px(1280 - 560), top: px(g.titreManche), width: px(520), "--taille-accord": borne(26, 44, 44), "--taille-chiffre": borne(40, 72, 72) } },
        h("h2", { id: "titre-manche", text: "L’accord" }),
        h("p", { class: "sous-titre", text: "ce qui comptera au bilan" }),
        D.compteur(ctx), D.recapitulatif(ctx)),
      ulM,
      h("div", { class: "pose vers-droite pose-pied", style: { left: px(640), top: px(g.yPied), "--larg": px(560), "--rond": borne(26, 36, 36) } }, boutonPied(ctx)));

    return h("div", {
      class: "fig" + (e < 0.62 ? " serree" : ""), id: "scene", tabindex: "-1", "data-echelle": e,
      style: { height: px(g.H), "--rond": borne(14, 20, 20), "--taille-lib": borne(14.5, 17, 17), "--taille-titre": borne(13, 15, 15) },
    },
      svg, h("p", { class: "sr-only", text: "Un diapason : à gauche ce que " + d.parties.entreprise + " propose, à droite ce que " + d.parties.financeur + " demande, en bas l’accord." }),
      gauche, droite, manche);
  };

  /* Une fois la figure posée, mesure les chevauchements que l’estimation des hauteurs de texte n’a pas évités :
     titres des branches sur le haut du dessin (dy), légende droite sur le manche (dm), légende gauche sur le titre du manche (dt).
     Rend les réglages à ajouter, en unités, ou null si tout tient. */
  D.chevauchement = function (fig) {
    var e = Number(fig.getAttribute("data-echelle")), haut = fig.getBoundingClientRect().top;
    var bas = function (sel) { var el = fig.querySelector(sel); return el ? el.getBoundingClientRect().bottom - haut : -Infinity; };
    var dessus = function (sel) { var el = fig.querySelector(sel); return el ? el.getBoundingClientRect().top - haut : Infinity; };
    var r = {
      dy: Math.max(0, 8 - Math.min(dessus(".titre-branche.vers-gauche"), dessus(".titre-branche.vers-droite"))),
      dm: Math.max(0, bas(".legende-branche.vers-droite") + 14 - dessus(".zone.manche .points > li:first-child")),
      dt: Math.max(0, bas(".legende-branche.vers-gauche") + 18 - dessus(".titre-manche")),
    };
    if (!(r.dy || r.dm || r.dt)) return null;
    return { dy: Math.ceil(r.dy / e), dm: Math.ceil(r.dm / e), dt: Math.ceil(r.dt / e) };
  };

  /* ---------- écran étroit : trois listes empilées ---------- */
  D.listes = function (ctx) {
    var d = ctx.dossier, ajout = ctx.vue === "avant" && !D.arrete(d);
    function liste(cote, titre, legende, pts) {
      var ul = h("ul", { class: "points-liste" }, pts.map(function (p) { return h("li", null, boutonPoint(ctx, p, false)); }));
      if (!pts.length) ul.appendChild(h("li", { class: "pt-vide", text: ctx.vue === "avant" ? "Aucun point dans cette branche" : "Aucun point hors accord" }));
      return h("section", { class: "liste " + cote, "aria-labelledby": "titre-" + cote },
        h("h2", { id: "titre-" + cote, class: "titre-branche", text: titre }), ul, ajout ? boutonAjout(ctx, cote) : null, h("p", { class: "legende", text: legende }));
    }
    var ma = D.manche(d);
    var ulM = h("ul", { class: "points-liste" }, ma.map(function (p) { return h("li", null, boutonPoint(ctx, p, true)); }));
    if (!ma.length) ulM.appendChild(h("li", { class: "pt-vide", text: "Aucun point accordé" }));
    return h("div", { class: "listes", id: "scene", tabindex: "-1" },
      liste("gauche", D.cap(d.parties.entreprise) + " propose", T.legendeGauche, D.branche(d, "gauche")),
      liste("droite", D.cap(d.parties.financeur) + " demande", T.legendeDroite, D.branche(d, "droite")),
      h("section", { class: "liste manche", "aria-labelledby": "titre-manche" },
        h("h2", { id: "titre-manche", text: "L’accord" }), h("p", { class: "sous-titre", text: "ce qui comptera au bilan" }),
        D.compteur(ctx), D.recapitulatif(ctx), ulM, h("div", { class: "pied-liste" }, boutonPied(ctx))));
  };
})();
