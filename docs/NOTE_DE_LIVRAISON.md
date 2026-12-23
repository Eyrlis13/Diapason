# Note de livraison : Diapason, version 0

21 décembre 2026.

## Révision du 23 décembre 2026 : épuration et pistes

L’écran ne garde que ce qui sert pendant la séance : les libellés, les ronds, le compteur et la fiche ouverte.

Ce qui a quitté l’écran :

- la petite ligne sous chaque libellé (titulaire, « 2 sur 4 », section, « exemple ») et sous « La suite ». Elle reste dans l’infobulle du point et dans ce que lisent les lecteurs d’écran ;
- les deux légendes des branches ;
- la consigne du panneau. Sans point ouvert, le panneau ne présente plus que le texte lu, avec le lien pour l’ouvrir ;
- les étiquettes « À écrire » et « Écrit en séance », et la mention « rempli en séance ». Seules restent les étiquettes qui disent ce que le texte fixe : écrit, renvoyé, laissé. La page imprimée suit la même règle ;
- les aides sous les champs, qui s’affichent désormais dans la zone de saisie tant qu’elle est vide ; le décompte des champs écrits sous les cases ; la ligne « Dans la branche droite » ; le titre du texte sous chaque citation, réduit à la section quand le dossier ne compte qu’un texte ;
- la mention « Aucun point hors accord » dans les branches, au bilan.

Ce qui s’ajoute : des pistes sous « Ce qui le montre », tant que le champ est vide. Un clic en recopie une dans le champ, où on l’ajuste. Elles sont rangées dans le dossier, sous une clé facultative `pistes` que le modèle accepte désormais ; celles du dossier EqLAAT sont présentées dans la note de lecture.

Cinq points de cette révision s’écartent du cahier des charges. Le premier est tranché ; les quatre autres demandent ta confirmation :

1. Le titulaire n’est plus écrit sous le libellé. À l’écran, seule la couleur du rond le porte, ce que le cahier des charges écartait pour qu’une personne qui distingue mal les couleurs puisse le lire. Il reste dans la fiche, l’infobulle et le nom lu du point. Tranché le 23 décembre 2026 : la couleur seule est gardée, sans forme de rond propre à chaque titulaire.
2. La section ne s’affiche plus sous chaque point issu du texte ; on la trouve dans la fiche et l’infobulle. La recette la cherche désormais dans l’infobulle et le nom lu du point.
3. Un point incomplet n’affiche plus le nombre de champs écrits.
4. Les légendes des branches, que le cahier des charges donnait mot pour mot, sont retirées.
5. Les aides, que le cahier des charges plaçait sous chaque champ, s’affichent dans le champ vide ; celle de « Pour qui » disparaît.

## Ce qui est livré

- L’application, statique, à la racine du dépôt : `index.html`, `css/`, `js/`. Elle reprend le socle de PRISME-MYRIA (fichiers statiques, routes par ancre, données dans `data/`, scripts Node dans `tools/`) sans en reprendre le code.
- Le dossier de démonstration `data/eqlaat.json` et sa copie chargeable `data/eqlaat-data.js`.
- La note de lecture du décret : `docs/NOTE_DE_LECTURE_EqLAAT.md`, avec le texte extrait du PDF sous `docs/sources/`.
- Le script qui vérifie qu’un dossier respecte le modèle de données : `tools/verifier-dossier.js`. Le modèle lui-même est écrit une seule fois, dans `js/modele.js`, et sert aussi à l’application pour refuser un fichier importé non conforme.
- Le script de recette : `tools/recette.js`.
- Le `LISEZMOI.md` : lancer l’application, importer un dossier, publier sur GitHub Pages.
- La planche « A · Le diapason » du canevas « Maquette de Diapason », rendue en image : `docs/maquettes/A-le-diapason.png`.
- Six captures d’écran prises pendant la recette, dans `docs/captures/`, refaites après la révision. Les champs que la recette remplit y portent son texte de saisie, qui n’a aucune valeur de rédaction.

## Recette

`node tools/recette.js`, sur le dossier EqLAAT, dans Chromium : les douze vérifications du cahier des charges passent, ainsi que cinq vérifications ajoutées (pistes recopiées d’un clic, animations coupées quand le système demande moins de mouvement, refus d’un fichier non conforme, passage aux trois listes sous 900 px sans défilement horizontal, aucune erreur JavaScript).

| Vérification | Comment elle est faite |
| --- | --- |
| Ouverture : textes à droite avec leur section, exemples et point laissé à gauche, manche vide | Comparaison de l’écran avec `data/eqlaat.json` ; la section est cherchée dans l’infobulle et le nom lu de chaque point |
| Fiche d’un point issu du texte : étiquette des champs que le texte fixe, phrase source | Étiquettes et phrases affichées comparées à celles du fichier |
| Pistes de « Ce qui le montre » | Les pistes affichées sont celles du dossier ; un clic recopie la deuxième dans le champ et dans le dossier enregistré, puis les pistes s’effacent |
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

Chaque couple de couleurs texte et fond employé dépasse un contraste de 5,3 pour 1. Depuis la révision, le nom du titulaire n’est plus écrit sous le libellé (premier écart ci-dessus).

## Questions à trancher

Ces règles n’étaient pas fixées par le cahier des charges ; j’ai dû en retenir une pour que l’application fonctionne, et chacune se change facilement.

1. Modifier un champ après qu’une seule des deux parties a coché sa case décoche cette case. J’ai considéré que l’accord d’une partie porte sur ce qui était écrit au moment où elle l’a donné.
2. Une fois l’accord arrêté, toute la vue « Avant le service » passe en lecture seule, branches comprises : on ne peut plus faire descendre un point ni en ajouter. Le cahier des charges dit seulement que l’arrêt fige le manche et le pied.
3. La fiche du pied n’a pas de phrase de validation, et le bouton qui la rouvre s’appelle « Rouvrir la fiche », avec confirmation. Le cahier des charges ne donne ni l’une ni l’autre.
4. Au bilan, le compteur « n points atteints sur m » ne compte que les « oui » ; les « en partie » sont donnés à part (« 2 points atteints sur 6, 1 en partie »).
5. « Repartir du texte » remet le dossier de démonstration exactement tel qu’il est livré. Pour un dossier importé, il garde les points lus dans un texte, vide ce que les parties ont écrit et retire les points ajoutés en séance.
6. Textes d’aide que le cahier des charges ne donne pas, affichés dans le champ vide : pour « Le bilan sera validé si… », « Qui apprécie le bilan, et selon quelle règle » ; pour « Alors… », « Ce qui s’ensuit pour le financement : une reconduction, un versement, un avenant ».
7. Dans le manche, les points suivent l’ordre du dossier, pas l’ordre dans lequel ils sont descendus.
8. Quand l’écran est étroit, le pas entre deux points dépasse 48 unités pour que les libellés restent lisibles, et les longueurs minimales des branches et du manche se réduisent d’autant ; à 1440 px de large, le dessin suit les mesures données.
9. Disposition reprise de la maquette, sur des points que le cahier des charges ne règle pas : titres des branches en capitales juste au-dessus des points, grand compteur en couleur d’accent, pied de 36 unités en pointillé.
10. La page « Le bilan » n’a pas de lignes de signature.
11. Le vérificateur refuse les clés inconnues du modèle. Un fichier enrichi à la main d’un champ non prévu sera donc refusé à l’import.

Les doutes propres à la lecture du décret sont dans la note de lecture (sept points, dont l’état des indicateurs de p1 et p2 et le titulaire des « bénéficiaires »).

## Points restés ouverts

- La lecture du décret est faite mais pas validée : le bandeau « Lecture à valider » reste affiché jusqu’à la relecture.
- Le nom de l’ensemble des trois outils (Myria, Prisme, Diapason) n’est pas tranché ; rien dans l’application n’en dépend.
