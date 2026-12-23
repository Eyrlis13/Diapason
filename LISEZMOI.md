# Diapason

Diapason sert à une entreprise sociale et à son financeur à s’accorder, avant le service, sur ce qui tiendra lieu de réussite et pour qui. Les deux parties relisent ensuite cet accord aux bilans de mi-parcours et de fin.

L’outil prend la forme d’un diapason dessiné. La branche droite porte ce que le financeur demande, la branche gauche ce que l’entreprise propose. Un point sur lequel les deux parties s’accordent descend dans le manche ; le pied porte la suite, c’est-à-dire ce qui s’ensuit pour le financement.

Version 0 : application web statique, en français, sans serveur ni compte. Elle s’éprouve sur un seul texte, le cahier des charges national des équipes locales d’accompagnement sur les aides techniques (EqLAAT), fixé par le décret n° 2026-1066 du 17 novembre 2026.

## Lancer l’application

Deux façons, sans rien installer :

- ouvrir `index.html` dans un navigateur (double-clic) ;
- ou, depuis le dossier du dépôt, lancer le petit serveur puis ouvrir http://localhost:8080 :

```bash
./serve.sh
```

Le dossier de démonstration EqLAAT s’ouvre par défaut. Tout ce qui est saisi s’enregistre dans le navigateur (`localStorage`) à chaque modification. Aucune donnée ne quitte le navigateur : la seule requête externe charge les polices Space Grotesk et Inter.

## Se servir de Diapason en réunion

1. Ouvrir un point (clic, ou touche Entrée quand il a le focus). Sa fiche s’ouvre à droite : ce qu’on regarde, pour qui, ce qui le montre, le niveau attendu. Les champs fixés par le texte sont déjà remplis et ne se modifient pas ; la phrase du texte dont ils viennent est citée sous le champ.
2. Écrire ensemble les champs restants. Chaque partie peut ajouter un point dans sa branche (« Ajouter un point »).
3. Quand les quatre champs sont écrits, cocher « D’accord pour… » pour chacune des deux parties : le point descend dans le manche, avec la date du jour.
4. Remplir puis valider la fiche du pied (« La suite »), puis « Arrêter l’accord ». « Imprimer », puis « L’accord », donne la page à joindre à la convention.
5. À chaque bilan, choisir « Bilan de mi-parcours » ou « Bilan de fin » en haut de l’écran, puis inscrire, pour chaque point du manche, ce qui a été observé et le niveau atteint, et, au pied, si le bilan est validé et ce qui s’ensuit.

La touche Échap ferme une fiche ou un menu. Tout le parcours se fait au clavier.

## Importer, exporter, repartir du texte

Le menu « Dossier » propose :

- « Exporter le dossier » : télécharge le fichier JSON du dossier ouvert ;
- « Importer un dossier » : charge un fichier JSON depuis le disque, après avoir vérifié qu’il respecte le modèle de données. Le dossier ouvert est remplacé dans ce navigateur : exportez-le d’abord pour le garder ;
- « Repartir du texte » : remet le dossier dans l’état de la lecture des textes, après confirmation.

Une convention réelle ne va jamais dans le dépôt, ni dans un message de commit, ni dans un exemple. Rangez-la dans un dossier `dossiers_prives/` à la racine du dépôt : Git l’ignore. Elle se charge par « Importer un dossier » et reste dans le navigateur.

## Préparer le dossier d’un nouveau texte

L’application ne lit pas les textes. Un agent de code (Codex ou Claude Code) les lit en amont selon le protocole de la section « Lecture des textes » du cahier des charges, produit le fichier JSON du dossier et une note de lecture. Le dossier reste marqué « Lecture à valider » tant que la lecture n’a pas été relue ; une fois la relecture faite, renseigner dans le fichier :

```json
"lecture": { "validee": true, "par": "Prénom Nom", "date": "2027-01-15" }
```

Un point peut aussi porter des pistes, des propositions affichées sous un champ tant qu’il est vide, qu’un clic recopie dans le champ. Elles ne viennent pas du texte et se relisent avec lui :

```json
"pistes": { "indicateur": ["Nombre d’accompagnements individuels terminés dans l’année"] }
```

Pour le dossier de démonstration, régénérer ensuite sa copie chargeable :

```bash
node tools/build-data.js
```

## Vérifications

Aucune dépendance à installer pour les deux premières commandes (Node 18 ou plus) :

```bash
node tools/verifier-dossier.js
```

Vérifie `data/eqlaat.json` (modèle de données, copie chargeable à jour, et chaque phrase citée retrouvée mot pour mot dans le texte du décret déposé sous `docs/sources/`).

```bash
node tools/verifier-dossier.js dossiers_prives/mon-dossier.json
```

Vérifie n’importe quel autre dossier.

```bash
node tools/recette.js
```

Rejoue dans Chromium les vérifications de recette du cahier des charges (demande Playwright et les outils `pdftotext` et `pdfinfo` de Poppler pour le contrôle de l’impression). `CAPTURES=dossier` enregistre des captures d’écran.

## Publier sur GitHub Pages

Le site est fait de fichiers statiques à la racine : il se publie tel quel.

GitHub Pages publie un dépôt public avec un compte gratuit ; un dépôt privé demande un compte payant (Pro, Team ou Enterprise). Dans les deux cas, le site publié est visible de tous : il ne contient que le dossier de démonstration, et une convention importée reste dans le navigateur de qui l’importe.

1. Sur GitHub, ouvrir le dépôt, puis Settings, puis Pages.
2. Dans « Build and deployment », choisir « Deploy from a branch », la branche `main` et le dossier `/ (root)`, puis enregistrer.
3. Le site est en ligne après une ou deux minutes, à l’adresse que GitHub affiche sur cette page.

## Organisation

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page unique ; routes par ancre (`#/avant`, `#/mi-parcours`, `#/fin`, `#/imprimer/accord`) |
| `css/diapason.css` | Charte, mise en page, impression A4 |
| `js/modele.js` | Modèle de données et vérification d’un dossier, partagés par l’application et les outils |
| `js/core.js` | Textes de l’interface, enregistrement dans le navigateur, opérations sur le dossier |
| `js/figure.js` | Le diapason dessiné (tracé calculé) et les trois listes des écrans étroits |
| `js/fiche.js` | Le panneau : fiche d’un point, fiche du pied, présentation du dossier |
| `js/imprimer.js` | Les pages « L’accord » et « Le bilan » |
| `js/main.js` | État, routes, en-tête, import et export |
| `data/eqlaat.json` | Le dossier de démonstration |
| `data/eqlaat-data.js` | Sa copie chargeable sans serveur, générée par `tools/build-data.js` |
| `docs/NOTE_DE_LECTURE_EqLAAT.md` | La lecture du décret : passages lus, points créés, rubriques écartées, doutes |
| `docs/NOTE_DE_LIVRAISON.md` | Ce qui est livré, la recette, les questions à trancher |
| `docs/sources/` | Le texte du décret, extrait du PDF du Journal officiel |
| `docs/maquettes/A-le-diapason.png` | La planche de référence « A · Le diapason » |
| `docs/captures/` | Captures de l’application prises pendant la recette |
