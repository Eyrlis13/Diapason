# Note de lecture : cahier des charges des EqLAAT

Lecture faite le 21 décembre 2026 pour produire `data/eqlaat.json`, selon le protocole de la section « Lecture des textes » du cahier des charges de Diapason. Elle reste à valider : tant que la relecture n’est pas faite, `lecture.validee` vaut `false` et l’application affiche « Lecture à valider ».

## Le texte lu

- Décret n° 2026-1066 du 17 novembre 2026 fixant le cahier des charges relatif aux équipes locales d’accompagnement sur les aides techniques, Journal officiel n° 271 du 20 novembre 2026, texte 23. Le cahier des charges est l’annexe du décret, qui devient l’annexe 3-13 du code de l’action sociale et des familles. Son titre exact : « Cahier des charges des équipes locales d’accompagnement aux aides techniques ».
- PDF lu : https://www.fhf.fr/sites/default/files/2026-11/joe_20261120_0271_0023.pdf (copie hébergée par la Fédération hospitalière de France), 4 pages, SHA-256 `092286a24736ed8beb1daaf5cdd8d04bb0136dd393100fe6723ef67533ac9480`.
- Le texte extrait du PDF est déposé sous `docs/sources/eqlaat-demo-cdc.txt`. Chaque phrase citée par le dossier a été découpée dans ce texte, sans être retapée, et `node tools/verifier-dossier.js` contrôle qu’elle s’y trouve mot pour mot (espaces et retours à la ligne mis à part). Dans les citations, j’ai retiré le tiret des items de liste et le point-virgule final ; le reste est inchangé.

## Passages lus

Tout le texte a été lu : les visas, les trois articles du décret et l’annexe entière.

| Passage | Ce qu’il contient | Ce qu’il donne au dossier |
| --- | --- | --- |
| Préambule de l’annexe | Missions des EqLAAT : accompagnement individuel des personnes âgées et des personnes handicapées ; actions de sensibilisation, d’information et de formation pour les personnes, leurs proches aidants et les professionnels intervenant à domicile | Source du titulaire de p1, à l’état `absent` |
| 1. Cadre juridique | Statut de centre de ressources, autorisation par le DGARS, territoire départemental ou infra-départemental | Rien : ce sont des conditions de fonctionnement |
| 2. Composition et garanties d’indépendance | Équipe pluridisciplinaire, indépendance commerciale, gratuité pour l’usager, actualisation des compétences | Rien : moyens humains et obligations |
| 3.1. Principes généraux d’intervention | Coordination avec les autres professionnels, données personnelles, libre choix, accessibilité de l’information | Rien : obligations de conduite, sans rubrique de compte rendu |
| 3.2. Information, sensibilisation et formation | Actions d’information et de sensibilisation (1°), actions de formation (2°), « mises en œuvre par l’EqLAAT en fonction des besoins identifiés sur son territoire […] en lien avec l’agence régionale de santé » | Le point p7, sur la branche gauche |
| 3.3. Accompagnement individuel | Public accompagné, saisine, contenu de l’accompagnement | Source du titulaire de p2 à p5 |
| 4. Ressources | Financement par l’ARS dans le cadre de l’objectif global de dépenses médico-sociales, financements complémentaires possibles, gratuité pour l’usager | Rien : aucun lien écrit entre le financement et le rapport |
| 5. Suivi et évaluation | Rapport d’activité annuel à l’ARS et ses rubriques ; indicateurs définis par la CNSA ; appréciation par l’ARS | Les points p1 à p6 et la fiche du pied |

## Points créés

Branche droite, ce que l’ARS demande : un point par élément distinct de la liste du rapport d’activité annuel (§ 5), que le texte introduit ainsi : « Elle transmet chaque année à l’ARS dont relève le département d’intervention de l’EqLAAT un rapport d’activité comportant notamment : ».

| Point | Ce qu’on regarde (`ecrit`, § 5) | Pour qui | Ce qui le montre | Le niveau attendu |
| --- | --- | --- | --- | --- |
| p1 | Volume et nature des actions d’information, de sensibilisation et de formation réalisées, et publics concernés | `absent`, avec la phrase du préambule qui nomme plusieurs publics | `renvoye` (indicateurs de la CNSA) | `absent` |
| p2 | Nombre d’accompagnements individuels réalisés, et publics concernés | `ecrit` : la personne accompagnée (§ 3.3) | `renvoye` | `absent` |
| p3 | Délais de réalisation des accompagnements | `ecrit` : la personne accompagnée (§ 3.3) | `renvoye` | `absent` |
| p4 | Aides techniques et adaptations du logement préconisées | `ecrit` : la personne accompagnée (§ 3.3) | `renvoye` | `absent` |
| p5 | Usage effectif des aides techniques | `ecrit` : la personne accompagnée (§ 3.3) | `renvoye` | `absent` |
| p6 | Satisfaction des bénéficiaires | `absent` | `renvoye` | `absent` |

Phrases citées :

- p1 : « le volume et la nature des actions d’information, de sensibilisation et de formation réalisées et les publics concernés » ;
- p2 : « le nombre d’accompagnements individuels réalisés et les publics concernés » ;
- p3 : « des données relatives aux délais de réalisation des accompagnements » ;
- p4, p5 et p6 : « les données relatives aux aides techniques et aux adaptations du logement préconisées, incluant les informations sur l’usage effectif des aides techniques et sur la satisfaction des bénéficiaires » ;
- titulaire de p2 à p5 (§ 3.3) : « L’EqLAAT accompagne individuellement les personnes âgées et les personnes handicapées présentant des besoins en matière d’aides techniques, d’adaptation du logement ou de ces deux domaines. » ;
- titulaire de p1 (préambule) : « Elles contribuent également à des actions de sensibilisation, d’information et de formation à destination des personnes concernées, de leurs proches aidants et des professionnels intervenant à domicile. » ;
- indicateur de p1 à p6 (§ 5) : « Des indicateurs, définis par la CNSA, servent de référence pour le suivi de l’activité des équipes et l’analyse de leurs résultats. »

Aucune cible, aucun seuil ni aucun niveau attendu ne s’attache aux rubriques du rapport : le standard de chaque point est à l’état `absent`, sans source.

Branche gauche, ce que l’entreprise propose :

- p7, issu du texte : le critère est à l’état `laisse` (§ 3.2), sur la phrase « Ces actions sont mises en œuvre par l’EqLAAT en fonction des besoins identifiés sur son territoire et des publics concernés, en lien avec l’agence régionale de santé dont relève son territoire d’intervention. » Les trois autres champs sont `absent`. Le point s’affiche « à nommer » jusqu’à ce que les parties écrivent ce que les actions visent.
- e1 et e2, les deux exemples demandés par le cahier des charges (`exemple: true`, origine `seance`) : « La personne a repris son activité », pour la personne accompagnée, et « L’aidant n’a plus à faire le geste », pour le proche aidant. Seuls leur critère et leur titulaire sont remplis.

## Pistes pour « Ce qui le montre »

Les pistes ne viennent pas du texte. Le décret renvoie les indicateurs à la CNSA sans les donner ; celles-ci sont des propositions de ma main, rangées dans le dossier sous `pistes.indicateur` et affichées sous le champ tant qu’il est vide. Un clic en recopie une dans le champ, où les parties l’ajustent. Elles demandent la même relecture que les points, et les indicateurs de la CNSA, une fois trouvés, devraient les remplacer [réf. à trouver].

| Point | Pistes |
| --- | --- |
| p1 | Nombre d’actions réalisées dans l’année, par nature : information, sensibilisation, formation ; nombre de participants, selon le public : personnes, proches aidants, professionnels ; nombre de professionnels du territoire formés dans l’année |
| p2 | Nombre d’accompagnements individuels terminés dans l’année ; répartition des personnes accompagnées entre personnes âgées et personnes handicapées ; origine des demandes : la personne, un proche aidant, un professionnel |
| p3 | Délai médian entre la demande et la visite sur le lieu de vie, en jours ; délai médian entre la demande et la remise des préconisations écrites ; nombre de demandes en attente en fin d’année |
| p4 | Nombre de préconisations écrites, par type : aide technique, adaptation du logement ; part des aides techniques préconisées après un essai en situation réelle ; part des préconisations dont le financement a été obtenu |
| p5 | Part des aides techniques acquises encore utilisées lors du suivi ; usage déclaré par la personne ou son aidant, recueilli au suivi ; nombre de suivis d’utilisation réalisés après la prise en main |
| p6 | Satisfaction exprimée dans un questionnaire remis en fin d’accompagnement ; taux de réponse à ce questionnaire ; nombre de réclamations reçues dans l’année |
| e1 | Reprise de l’activité, déclarée par la personne lors du suivi ; constat de l’ergothérapeute à la visite de suivi |
| e2 | Geste encore fait ou non par l’aidant, déclaré lors du suivi ; temps d’aide quotidien déclaré par l’aidant, avant puis après |

Plusieurs pistes s’appuient sur ce que le § 3.3 décrit de l’accompagnement : la saisine par la personne, ses proches aidants ou un professionnel (origine des demandes), la visite sur le lieu de vie (premier délai de p3), la formalisation écrite des préconisations (p3, p4), les essais en situation réelle (p4), le suivi de l’utilisation (p5). Le § 3.3 n’en fait pas des données à transmettre ; c’est moi qui les propose comme telles. p7 n’a pas de pistes : son critère reste à nommer.

## La fiche du pied

- Le bilan sera validé si… : `absent`, avec la phrase du § 5 : « Au regard de ces indicateurs, l’ARS apprécie l’adéquation de l’activité des équipes aux besoins identifiés sur son territoire et aux priorités qu’elle a définies en matière d’accompagnement des personnes âgées et des personnes handicapées. » Le texte dit qui apprécie et au regard de quoi, sans dire à quelle condition l’activité est jugée adéquate ; les priorités de l’ARS n’y sont pas définies.
- Alors… : `absent`, sans source. Le § 4 dit que l’ARS finance le dispositif dans la limite d’une enveloppe répartie par la CNSA ; aucun passage ne rattache ce financement au rapport d’activité ni à son appréciation.

## Rubriques et passages écartés

- La dernière rubrique du rapport, « les moyens humains, matériels et financiers mobilisés pour l’exercice de ces missions » (§ 5) : elle porte sur les moyens et ne donne pas de point, comme le veut le protocole.
- Les obligations du § 5 qui ne sont pas des rubriques du rapport : « L’EqLAAT assure le recueil et la transmission des données nécessaires au suivi et à l’évaluation du dispositif au niveau national » et « Elle participe aux actions nationales d’information et de partage d’expérience organisées par la CNSA ».
- Les §§ 1, 2, 3.1 et 4, qui fixent des conditions de fonctionnement, des moyens et des obligations de conduite sans rien demander en compte rendu.

## Écarts avec le premier relevé du cahier des charges

1. Le sommaire placé en tête de l’annexe ne suit pas la numérotation du corps du texte. Il annonce « 3.1. Information, sensibilisation et formation » et « 3.2. Accompagnement individuel », alors que le corps porte 3.1 Principes généraux d’intervention, 3.2 Information, sensibilisation et formation, 3.3 Accompagnement individuel. Les sections du dossier suivent le corps du texte, comme le plan donné par le cahier des charges de Diapason.
2. Le relevé comptait six rubriques ; le texte en donne cinq, dont une qui en contient trois. L’usage effectif et la satisfaction figurent à l’intérieur de la rubrique sur les aides et adaptations préconisées (« incluant les informations sur… »). J’en ai fait trois points (p4, p5, p6), parce que ce sont trois éléments dont l’ARS demande compte, mais les trois citent la même phrase.
3. Le relevé donnait pour titulaire « la personne accompagnée » à toutes les rubriques de l’accompagnement individuel. Je l’ai écrit pour p2 à p5 et laissé à l’état `absent` pour p6 (voir doute 3).

## Doutes à trancher

1. Indicateur de p1 et p2. La rubrique nomme la donnée demandée, « le volume et la nature » pour p1 et « le nombre » pour p2, et le moment de son relevé, le rapport annuel. Ces deux champs pourraient donc être à l’état `ecrit`. Je les ai mis à l’état `renvoye`, comme le relevé, parce que le § 5 désigne les indicateurs de la CNSA comme référence et que ces indicateurs ne sont pas joints au texte ; en `renvoye`, les parties peuvent écrire l’indicateur en séance. À l’état `ecrit`, le champ serait figé sur la formulation du décret.
2. Titulaire de p1. Les actions d’information, de sensibilisation et de formation visent plusieurs publics à la fois (les personnes, leurs proches aidants, les professionnels intervenant à domicile), et « les professionnels intervenant à domicile » ne figurent pas parmi les options du dossier : l’option « l’équipe » désigne, je crois, l’équipe de l’EqLAAT elle-même. Conformément au protocole, je n’ai pas choisi. Faut-il une option « les professionnels », ou un point par public ?
3. Titulaire de p6. Le texte parle de « la satisfaction des bénéficiaires » sans dire qui ils sont. Une aide technique peut bénéficier au proche aidant autant qu’à la personne (c’est le sens de l’exemple « L’aidant n’a plus à faire le geste »). Je n’ai pas choisi.
4. Titulaire de p5. Pour l’usage effectif, j’ai suivi le relevé et le § 3.3, qui prévoit « un suivi de son utilisation » dans l’accompagnement de la personne. Le même argument que pour p6 vaut pourtant : certaines aides sont utilisées par l’aidant. À confirmer.
5. État du champ « Le bilan sera validé si… ». Je l’ai laissé `absent`, comme le relevé. On pourrait aussi le tenir pour `renvoye` : l’appréciation de l’ARS se fait au regard d’indicateurs définis par la CNSA et de priorités qu’elle a définies ailleurs, deux documents qui n’ont pas été lus.
6. Le seul seuil du texte est au § 3.3 : l’évaluation globale de la situation se fait « avec au moins une visite sur le lieu de vie ». Il porte sur le contenu de l’accompagnement et ne s’attache à aucune rubrique du rapport ; je ne l’ai pas utilisé comme standard.
7. p7 ne laisse à l’entreprise que le critère (ce que visent les actions). La même phrase la laisse aussi juger des « publics concernés » ; je n’en ai pas fait un titulaire `laisse`, faute d’une option unique.
