# Note de livraison : Diapason, version 0

21 décembre 2026.

## Ce qui est livré

- L’application, statique, à la racine du dépôt : `index.html`, `css/`, `js/`. Elle reprend le socle de PRISME-MYRIA (fichiers statiques, routes par ancre, données dans `data/`, scripts Node dans `tools/`) sans en reprendre le code.
- Le dossier de démonstration `data/eqlaat.json` et sa copie chargeable `data/eqlaat-data.js`.
- La note de lecture du décret : `docs/NOTE_DE_LECTURE_EqLAAT.md`, avec le texte extrait du PDF sous `docs/sources/`.
- Le script qui vérifie qu’un dossier respecte le modèle de données : `tools/verifier-dossier.js`. Le modèle lui-même est écrit une seule fois, dans `js/modele.js`, et sert aussi à l’application pour refuser un fichier importé non conforme.
- Le script de recette : `tools/recette.js`.
- Le `LISEZMOI.md` : lancer l’application, importer un dossier, publier sur GitHub Pages.
- La planche « A · Le diapason » du canevas « Maquette de Diapason », rendue en image : `docs/maquettes/A-le-diapason.png`.
- Six captures d’écran prises pendant la recette, dans `docs/captures/`. Les champs que la recette remplit y portent son texte de saisie, qui n’a aucune valeur de rédaction.

## Recette

`node tools/recette.js`, sur le dossier EqLAAT, dans Chromium : les douze vérifications du cahier des charges passent, ainsi que quatre vérifications ajoutées (animations coupées quand le système demande moins de mouvement, refus d’un fichier non conforme, passage aux trois listes sous 900 px sans défilement horizontal, aucune erreur JavaScript).

| Vérification | Comment elle est faite |
| --- | --- |
| Ouverture : textes à droite avec leur section, exemples et point laissé à gauche, manche vide | Comparaison de l’écran avec `data/eqlaat.json` |
| Fiche d’un point issu du texte : état de chaque champ, phrase source | Les phrases affichées sont comparées à celles du fichier |
| Cases inactives tant qu’un champ est vide | Attribut `disabled` des deux cases |
| Descente dans le manche, compteur et récapitulatif | Compteur de 10 à 9 (neuf points et le pied), récapitulatif « la personne accompagnée 1, le proche aidant 0, l’équipe 0, le territoire 0 » |
| « Renvoyer dans sa branche » | Retour à la même place dans la branche droite |
| « Au diapason » | Tous les points et le pied validés : texte affiché, ondes en couleur d’accent |
| Arrêt de l’accord, bilans indépendants | Réponses de mi-parcours inchangées après la saisie du bilan de fin |
| Export puis import dans un navigateur vierge | Le dossier enregistré après l’import a le même contenu que le fichier exporté, et le manche affiche les mêmes points |
| Page « L’accord » en A4 sans élément coupé | PDF A4 produit par Chromium ; chaque bloc commence et finit sur la même page (4 pages) |
| Parcours au clavier | De l’ouverture d’un point à la saisie d’un bilan, au clavier seul, focus visible |
| Aucune requête réseau avec des données du dossier | Toutes les requêtes enregistrées : le site et les polices, rien d’autre, aucun envoi |
| Aucun texte ni aucune donnée d’une convention réelle dans le dépôt | Fichiers suivis par Git ; `dossiers_prives/` exclu par `.gitignore` |

Chaque couple de couleurs texte et fond employé dépasse un contraste de 5,3 pour 1 ; les couleurs des titulaires sont toujours doublées du nom du titulaire, écrit sous le libellé du point.

## Questions à trancher

Ces règles n’étaient pas fixées par le cahier des charges ; j’ai dû en retenir une pour que l’application fonctionne, et chacune se change facilement.

1. Modifier un champ après qu’une seule des deux parties a coché sa case décoche cette case. J’ai considéré que l’accord d’une partie porte sur ce qui était écrit au moment où elle l’a donné.
2. Une fois l’accord arrêté, toute la vue « Avant le service » passe en lecture seule, branches comprises : on ne peut plus faire descendre un point ni en ajouter. Le cahier des charges dit seulement que l’arrêt fige le manche et le pied.
3. La fiche du pied n’a pas de phrase de validation, et le bouton qui la rouvre s’appelle « Rouvrir la fiche », avec confirmation. Le cahier des charges ne donne ni l’une ni l’autre.
4. Au bilan, le compteur « n points atteints sur m » ne compte que les « oui » ; les « en partie » sont donnés à part (« 2 points atteints sur 6, 1 en partie »).
5. « Repartir du texte » remet le dossier de démonstration exactement tel qu’il est livré. Pour un dossier importé, il garde les points lus dans un texte, vide ce que les parties ont écrit et retire les points ajoutés en séance.
6. Textes d’aide que le cahier des charges ne donne pas : sous « Pour qui », « Ceux pour qui le point vaut, personnes ou collectif » ; sous « Le bilan sera validé si… », « Qui apprécie le bilan, et selon quelle règle » ; sous « Alors… », « Ce qui s’ensuit pour le financement : une reconduction, un versement, un avenant ».
7. Un champ renvoyé ou laissé que les parties remplissent garde sa mention et sa phrase source, comme demandé ; j’ai ajouté à côté de la mention les mots « rempli en séance ».
8. Sous le libellé d’un point complet, encore dans sa branche, la petite ligne dit « à valider », puis « validé par l’ARS » (ou par l’entreprise) quand une seule case est cochée.
9. Dans le manche, les points suivent l’ordre du dossier, pas l’ordre dans lequel ils sont descendus.
10. Quand l’écran est étroit, le pas entre deux points dépasse 48 unités pour que les libellés restent lisibles, et les longueurs minimales des branches et du manche se réduisent d’autant ; à 1440 px de large, le dessin suit les mesures données.
11. Disposition reprise de la maquette, sur des points que le cahier des charges ne règle pas : titres des branches en capitales juste au-dessus des points, légendes sous la liste, grand compteur en couleur d’accent, pied de 36 unités en pointillé.
12. La page « Le bilan » n’a pas de lignes de signature.
13. Le vérificateur refuse les clés inconnues du modèle. Un fichier enrichi à la main d’un champ non prévu sera donc refusé à l’import.

Les doutes propres à la lecture du décret sont dans la note de lecture (sept points, dont l’état des indicateurs de p1 et p2 et le titulaire des « bénéficiaires »).

## Points restés ouverts

- La lecture du décret est faite mais pas validée : le bandeau « Lecture à valider » reste affiché jusqu’à la relecture.
- Le nom de l’ensemble des trois outils (Myria, Prisme, Diapason) n’est pas tranché ; rien dans l’application n’en dépend.
