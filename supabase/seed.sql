-- =============================================================================
-- FermentLab — recettes officielles (author_id = null)
-- Nécessite les migrations 20261112000000_init.sql et 20261112010000_recipes_premium.sql.
-- Rejouable : remplace toutes les recettes officielles existantes.
--
-- Repères de sécurité utilisés dans ces recettes :
--  • Lactofermentation : 2 à 3 % de sel sur le poids des légumes (+ eau éventuelle),
--    légumes toujours sous la saumure.
--  • Kombucha : 10 % de kombucha mûr en ensemencement pour acidifier dès le départ ;
--    pH final visé ≤ 3,5.
--  • Bouteilles sous pression : uniquement des bouteilles prévues pour (bouchon mécanique
--    ou bière), jamais de verre décoratif.
-- =============================================================================

delete from public.recipes where author_id is null;

-- -----------------------------------------------------------------------------
-- GRATUITES
-- -----------------------------------------------------------------------------

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('kombucha-classique', 'Kombucha classique', 'La base de tout fermenteur : un thé sucré transformé en boisson acidulée et légèrement pétillante par un SCOBY.',
    'kombucha', 'boisson', 'debutant', false, 7, 12, '1 litre', 20, 25, 90, 20,
    array['Bocal en verre de 1,5 L (large ouverture)', 'Tissu fin ou essuie-tout + élastique', 'Casserole', 'Bouteilles à bouchon mécanique'], 10)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Eau filtrée ou de source","quantity":"1 L"},
    {"name":"Sucre blanc","quantity":"70 à 80 g"},
    {"name":"Thé noir ou vert (sans arôme)","quantity":"2 à 3 sachets ou 4 à 5 g en vrac"},
    {"name":"SCOBY","quantity":"1"},
    {"name":"Kombucha mûr non pasteurisé (starter)","quantity":"100 ml"}]'::jsonb,
  '[{"day":0,"title":"Infuser","body":"Portez 300 ml d’eau à frémissement, infusez le thé 5 à 10 min puis retirez-le. Dissolvez le sucre dans le thé chaud."},
    {"day":0,"title":"Refroidir (obligatoire)","body":"Ajoutez le reste de l’eau froide. Attendez que le liquide soit sous 30 °C : au-delà, la chaleur tue les levures et bactéries du SCOBY."},
    {"day":0,"title":"Ensemencer","body":"Versez dans le bocal, ajoutez les 100 ml de starter puis posez le SCOBY. Couvrez avec le tissu et l’élastique (l’air doit passer, pas les moucherons)."},
    {"day":1,"title":"Laisser fermenter","body":"Placez le bocal à l’abri de la lumière directe, entre 20 et 25 °C, sans le déplacer. Un nouveau voile translucide se forme en surface en quelques jours."},
    {"day":7,"title":"Goûter chaque jour","body":"À partir du 7e jour, prélevez un peu de liquide avec une paille propre. Quand l’équilibre sucré/acide vous plaît, c’est prêt (souvent entre J7 et J12)."},
    {"day":10,"title":"Embouteiller","body":"Gardez le SCOBY et 100 ml de kombucha pour la prochaine fournée. Filtrez le reste et mettez-le en bouteilles."},
    {"day":10,"title":"Seconde fermentation (optionnelle)","body":"Pour plus de bulles, fermez les bouteilles et laissez 2 à 3 jours à température ambiante, puis placez-les au réfrigérateur. Ouvrez-les au-dessus d’un évier."}]'::jsonb,
  '["Évitez le contact prolongé avec le métal (sauf inox) : utilisez verre, plastique alimentaire ou inox.",
    "Plus il fait chaud, plus ça va vite : à 25 °C comptez 7 jours, à 20 °C plutôt 12.",
    "Le nouveau SCOBY peut couler, flotter ou se former de travers : tout est normal."]'::jsonb,
  '[{"problem":"Filaments bruns qui pendent sous le SCOBY","cause":"Ce sont des levures, signe d’une culture active.","solution":"Rien à faire. Filtrez-les à l’embouteillage si vous préférez.","severity":"info"},
    {"problem":"Taches rondes, sèches et duveteuses (blanches, vertes, bleues ou noires)","cause":"Moisissure, souvent due à un starter trop faible ou à une température trop basse.","solution":"Jetez tout, SCOBY compris. Lavez le bocal à l’eau chaude et repartez avec un SCOBY sain et 10 % de starter.","severity":"danger"},
    {"problem":"Trop aigre, goût de vinaigre","cause":"Fermentation trop longue ou trop chaude.","solution":"Goûtez plus tôt la prochaine fois. Ce kombucha peut servir de starter ou de vinaigre.","severity":"info"},
    {"problem":"Pas assez pétillant","cause":"Le gaz s’échappe pendant la première fermentation, c’est normal.","solution":"Faites une seconde fermentation en bouteille fermée 2 à 3 jours avec un peu de sucre ou de fruit.","severity":"info"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('kefir-de-lait', 'Kéfir de lait', 'Un lait fermenté onctueux et acidulé, riche en ferments vivants, prêt en une journée.',
    'kefir_lait', 'laitier', 'debutant', false, 1, 1, '1 litre', 20, 22, 92, 5,
    array['Bocal en verre de 1,5 L', 'Passoire en plastique ou inox', 'Spatule'], 20)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Lait entier (pasteurisé ou cru)","quantity":"1 L"},
    {"name":"Grains de kéfir de lait","quantity":"30 à 50 g"}]'::jsonb,
  '[{"day":0,"title":"Mettre en route","body":"Placez les grains dans le bocal et versez le lait. Remplissez aux trois quarts maximum."},
    {"day":0,"title":"Couvrir","body":"Posez un couvercle sans le serrer, ou un tissu. Laissez à 20-22 °C, à l’abri de la lumière."},
    {"day":1,"title":"Surveiller","body":"Après 18 à 24 h, le lait est épaissi et sent légèrement acidulé. Un peu de petit-lait peut se séparer : c’est le signe qu’il est prêt."},
    {"day":1,"title":"Filtrer","body":"Versez dans la passoire et remuez doucement avec la spatule pour récupérer les grains. Le kéfir filtré se conserve 1 semaine au frais."},
    {"day":1,"title":"Relancer","body":"Remettez immédiatement les grains dans du lait frais, sans les rincer."}]'::jsonb,
  '["Les grains grossissent : retirez l’excédent pour garder environ 3 à 5 % du poids du lait.",
    "Pour une pause, placez les grains dans du lait frais au réfrigérateur (jusqu’à 1 semaine).",
    "Les laits UHT et demi-écrémés marchent, mais le lait entier donne un kéfir plus crémeux."]'::jsonb,
  '[{"problem":"Lait caillé avec beaucoup de petit-lait","cause":"Fermentation trop longue ou trop de grains.","solution":"Filtrez plus tôt ou retirez une partie des grains. Il reste consommable.","severity":"info"},
    {"problem":"Odeur de fromage fort ou de levure","cause":"Température trop élevée ou grains fatigués.","solution":"Rapprochez-vous de 20 °C et faites 2 ou 3 cycles courts de 12 h pour les rééquilibrer.","severity":"warning"},
    {"problem":"Taches colorées ou duvet en surface","cause":"Contamination par une moisissure.","solution":"Jetez le lait et les grains. Désinfectez le matériel.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('kefir-d-eau', 'Kéfir d’eau citron-figue', 'Une boisson fruitée et pétillante, sans lait ni thé, prête en 48 h.',
    'kefir_eau', 'boisson', 'debutant', false, 1, 2, '1 litre', 20, 25, 90, 10,
    array['Bocal en verre de 1,5 L', 'Passoire en plastique', 'Bouteille à bouchon mécanique'], 30)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Eau non chlorée","quantity":"1 L"},
    {"name":"Sucre (blanc ou de canne)","quantity":"40 à 60 g"},
    {"name":"Grains de kéfir de fruits","quantity":"40 à 60 g"},
    {"name":"Citron bio","quantity":"½ (en rondelle)"},
    {"name":"Figue sèche non soufrée","quantity":"1"}]'::jsonb,
  '[{"day":0,"title":"Dissoudre le sucre","body":"Dissolvez le sucre dans l’eau à température ambiante."},
    {"day":0,"title":"Tout mettre en bocal","body":"Ajoutez les grains, la figue et la rondelle de citron. Fermez sans serrer pour laisser le gaz s’échapper."},
    {"day":1,"title":"Fermenter","body":"Laissez 24 à 48 h entre 20 et 25 °C. Quand la figue remonte à la surface, c’est presque prêt."},
    {"day":2,"title":"Filtrer et embouteiller","body":"Retirez fruits et grains, filtrez et mettez en bouteille. Pour plus de bulles, laissez la bouteille fermée 12 à 24 h avant le réfrigérateur."},
    {"day":2,"title":"Relancer les grains","body":"Rincez les grains à l’eau et relancez une fournée tout de suite."}]'::jsonb,
  '["Une eau du robinet chlorée peut affaiblir les grains : laissez-la reposer une nuit à l’air libre.",
    "Le sucre de canne complet et la figue apportent les minéraux qui font grossir les grains."]'::jsonb,
  '[{"problem":"Grains qui fondent ou deviennent gluants","cause":"Manque de minéraux ou fermentation trop longue.","solution":"Ajoutez une pincée de bicarbonate ou du sucre complet, et filtrez à 24-36 h.","severity":"warning"},
    {"problem":"Pas de bulles","cause":"Bocal non hermétique ou grains en phase d’adaptation.","solution":"Faites une seconde fermentation en bouteille fermée. Les grains neufs mettent 2 à 3 cycles à s’activer.","severity":"info"},
    {"problem":"Voile blanc ou duvet en surface","cause":"Moisissure (fruit resté émergé trop longtemps).","solution":"Jetez la fournée et rincez abondamment les grains. Si le duvet touche les grains, jetez-les.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('kimchi-doux-debutant', 'Kimchi doux débutant', 'Une version simplifiée et peu piquante du kimchi, pour se lancer sans pâte de riz ni sauce poisson.',
    'kimchi', 'legume', 'debutant', false, 2, 7, '1 bocal de 1 L', 18, 22, 88, 45,
    array['Grand saladier', 'Gants', 'Bocal de 1 L avec couvercle'], 40)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Chou chinois (napa)","quantity":"1 kg"},
    {"name":"Sel non iodé","quantity":"25 g"},
    {"name":"Carotte","quantity":"1 (en julienne)"},
    {"name":"Pomme","quantity":"½ (râpée)"},
    {"name":"Ail","quantity":"3 gousses"},
    {"name":"Gingembre frais","quantity":"10 g"},
    {"name":"Gochugaru doux (piment coréen)","quantity":"1 à 2 c. à s."},
    {"name":"Oignon vert","quantity":"2 tiges"}]'::jsonb,
  '[{"day":0,"title":"Saler le chou","body":"Coupez le chou en morceaux de 3 cm, mélangez-le avec le sel et laissez dégorger 1 h 30 à 2 h en le retournant toutes les 30 min."},
    {"day":0,"title":"Égoutter sans rincer","body":"Égouttez le jus rendu sans rincer : le sel restant (environ 2,5 %) protège la fermentation. Goûtez : c’est salé comme une chips, c’est normal."},
    {"day":0,"title":"Préparer la pâte","body":"Mixez ou hachez finement ail, gingembre et pomme, puis mélangez avec le gochugaru."},
    {"day":0,"title":"Mélanger et tasser","body":"Avec des gants, mélangez chou, carotte, oignon vert et pâte. Tassez fort dans le bocal pour chasser l’air, en laissant 2 à 3 cm de vide en haut."},
    {"day":1,"title":"Fermenter à température ambiante","body":"Laissez 48 h entre 18 et 22 °C, couvercle posé sans serrer. Appuyez une fois par jour pour garder les légumes sous le jus."},
    {"day":2,"title":"Passer au frais","body":"Quand ça bulle et sent légèrement acide, fermez et mettez au réfrigérateur. Il continue de s’affiner pendant des semaines."}]'::jsonb,
  '["Le gochugaru n’est pas remplaçable par du piment de Cayenne, bien plus fort : allez-y doucement si vous changez.",
    "Posez le bocal sur une assiette : le jus peut déborder les premiers jours."]'::jsonb,
  '[{"problem":"Le jus déborde","cause":"Le gaz de fermentation fait remonter le liquide.","solution":"C’est bon signe. Laissez plus de vide en haut et appuyez sur les légumes chaque jour.","severity":"info"},
    {"problem":"Légumes hors du jus qui brunissent","cause":"Contact avec l’air.","solution":"Retirez la couche abîmée et tassez. Ajoutez un peu de saumure à 2 % si besoin.","severity":"warning"},
    {"problem":"Moisissure duveteuse en surface","cause":"Légumes restés à l’air trop longtemps.","solution":"Jetez le bocal entier : sur un mélange aussi humide, la moisissure ne se retire pas en sécurité.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('choucroute-simple', 'Choucroute simple', 'Deux ingrédients, du sel et de la patience : la lactofermentation dans sa forme la plus pure.',
    'choucroute', 'legume', 'debutant', false, 14, 28, '1 bocal de 1 L', 18, 22, 92, 30,
    array['Grand saladier', 'Balance', 'Bocal de 1 L avec joint', 'Poids de fermentation ou petit sac congélation rempli d’eau salée'], 50)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Chou blanc","quantity":"1 kg (paré)"},
    {"name":"Sel non iodé","quantity":"20 g (2 % du poids du chou)"},
    {"name":"Baies de genièvre ou carvi (optionnel)","quantity":"1 c. à c."}]'::jsonb,
  '[{"day":0,"title":"Émincer","body":"Retirez les feuilles abîmées et le trognon, gardez une belle feuille entière. Émincez finement le chou et pesez-le pour ajuster le sel à 2 %."},
    {"day":0,"title":"Masser","body":"Mélangez le chou et le sel, puis massez 5 à 10 min jusqu’à ce qu’il rende beaucoup de jus."},
    {"day":0,"title":"Tasser","body":"Tassez poignée par poignée dans le bocal jusqu’à ce que le jus recouvre le chou. Posez la feuille entière puis le poids par-dessus."},
    {"day":3,"title":"Surveiller","body":"Vérifiez que tout reste sous la saumure. Si le niveau baisse, ajoutez une saumure à 2 % (20 g de sel par litre d’eau)."},
    {"day":14,"title":"Goûter","body":"À partir de 2 semaines, goûtez. Plus vous attendez (jusqu’à 4 semaines et plus), plus elle sera acide et complexe."},
    {"day":28,"title":"Conserver","body":"Fermez et placez au réfrigérateur, où elle se garde plusieurs mois."}]'::jsonb,
  '["Utilisez un sel sans iode ni antiagglomérant : ils peuvent gêner la fermentation.",
    "Une température stable autour de 18-20 °C donne une choucroute plus croquante."]'::jsonb,
  '[{"problem":"Pas assez de jus après le massage","cause":"Chou peu frais ou pas assez massé.","solution":"Laissez reposer 30 min puis massez à nouveau, ou complétez avec une saumure à 2 %.","severity":"info"},
    {"problem":"Film blanc et plat en surface","cause":"Levure kahm, sans danger mais qui donne un goût.","solution":"Retirez-la à la cuillère et vérifiez que le chou est bien immergé.","severity":"warning"},
    {"problem":"Chou mou et visqueux","cause":"Trop chaud ou pas assez de sel.","solution":"Restez sous 22 °C et pesez votre sel. Si l’odeur est putride, jetez.","severity":"warning"},
    {"problem":"Moisissure colorée et duveteuse","cause":"Contact prolongé avec l’air.","solution":"Jetez le bocal.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('pickles-concombre', 'Pickles de concombre lactofermentés', 'Des cornichons croquants et acidulés, sans vinaigre, uniquement par la saumure.',
    'legumes_lactofermentes', 'legume', 'debutant', false, 3, 7, '1 bocal de 1 L', 18, 22, 85, 15,
    array['Bocal de 1 L', 'Poids de fermentation'], 60)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Petits concombres fermes","quantity":"500 à 600 g"},
    {"name":"Eau non chlorée","quantity":"500 ml"},
    {"name":"Sel non iodé","quantity":"18 à 20 g (saumure à 3,5-4 %)"},
    {"name":"Ail","quantity":"2 gousses"},
    {"name":"Aneth frais","quantity":"quelques brins"},
    {"name":"Graines de moutarde","quantity":"1 c. à c."},
    {"name":"Feuille de vigne, de chêne ou thé noir (tanins)","quantity":"1 feuille ou 1 sachet"}]'::jsonb,
  '[{"day":0,"title":"Préparer les concombres","body":"Lavez-les et coupez 2 mm de l’extrémité de la fleur (le bout opposé à la queue) : elle contient des enzymes qui ramollissent."},
    {"day":0,"title":"Faire la saumure","body":"Dissolvez le sel dans l’eau."},
    {"day":0,"title":"Remplir","body":"Placez la feuille riche en tanins, l’ail, l’aneth et la moutarde au fond, rangez les concombres serrés et couvrez de saumure. Lestez avec le poids."},
    {"day":3,"title":"Goûter","body":"La saumure se trouble et bulle : c’est normal. Goûtez à partir du 3e jour."},
    {"day":5,"title":"Au frais","body":"Quand ils sont acidulés à cœur, fermez et réfrigérez."}]'::jsonb,
  '["Choisissez des concombres très frais : un concombre ramolli ne redevient jamais croquant.",
    "Les tanins (feuille de vigne, de chêne, de cassis ou un sachet de thé noir) gardent le croquant."]'::jsonb,
  '[{"problem":"Saumure trouble et dépôt blanc au fond","cause":"Bactéries lactiques et levures mortes, parfaitement normales.","solution":"Rien à faire.","severity":"info"},
    {"problem":"Concombres creux ou mous","cause":"Concombres trop vieux, bout de fleur non retiré ou trop chaud.","solution":"Retirez le bout de fleur, ajoutez des tanins et restez sous 22 °C.","severity":"warning"},
    {"problem":"Moisissure duveteuse","cause":"Concombre sorti de la saumure.","solution":"Jetez le bocal.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('levain-de-seigle', 'Levain naturel de seigle', 'Créez votre levain en une semaine avec seulement de la farine et de l’eau.',
    'levain', 'autre', 'debutant', false, 5, 10, '≈ 200 g de levain actif', 22, 26, 85, 5,
    array['Bocal de 1 L', 'Balance', 'Spatule', 'Élastique pour repérer le niveau'], 70)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Farine de seigle T130 ou T170 (bio de préférence)","quantity":"50 g par jour"},
    {"name":"Eau tiède non chlorée","quantity":"50 g par jour"}]'::jsonb,
  '[{"day":0,"title":"Jour 1","body":"Mélangez 50 g de farine et 50 g d’eau dans le bocal. Couvrez sans fermer et laissez à 22-26 °C."},
    {"day":1,"title":"Jours 2 à 4 : rafraîchir","body":"Chaque jour, jetez la moitié du mélange et ajoutez 50 g de farine et 50 g d’eau. Mélangez bien."},
    {"day":3,"title":"Le faux départ","body":"Vers le 2e ou 3e jour, une grosse activité puis un calme brutal sont normaux : ce sont d’autres bactéries. Continuez les rafraîchis."},
    {"day":5,"title":"Jours 5 à 7 : stabiliser","body":"Le levain doit doubler de volume en 4 à 8 h après le rafraîchi et sentir le yaourt ou la pomme. Marquez le niveau avec l’élastique."},
    {"day":7,"title":"Prêt","body":"Quand il double régulièrement 2 jours de suite, il est prêt à panifier. Utilisez-le au moment où il est au plus haut."}]'::jsonb,
  '["Le seigle est la farine la plus facile pour démarrer : riche en nutriments et en micro-organismes.",
    "Une fois actif, gardez-le au réfrigérateur et rafraîchissez-le une fois par semaine."]'::jsonb,
  '[{"problem":"Liquide gris en surface (« hooch »)","cause":"Le levain a faim.","solution":"Versez-le ou mélangez-le, puis rafraîchissez plus souvent.","severity":"info"},
    {"problem":"Aucune activité après 5 jours","cause":"Pièce trop froide ou eau chlorée.","solution":"Placez-le près d’une source de chaleur douce (four éteint avec la lumière allumée) et utilisez de l’eau filtrée.","severity":"warning"},
    {"problem":"Taches orange, roses ou duveteuses","cause":"Contamination.","solution":"Jetez et recommencez dans un bocal propre.","severity":"danger"}]'::jsonb
from r;

-- -----------------------------------------------------------------------------
-- PREMIUM
-- -----------------------------------------------------------------------------

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('kombucha-seconde-fermentation-pro', 'Kombucha 2e fermentation pro : gingembre-citron', 'La méthode pour un kombucha ultra pétillant et maîtrisé, avec une bouteille témoin pour éviter les explosions.',
    'kombucha', 'boisson', 'intermediaire', true, 2, 4, '1 litre (2 bouteilles de 50 cl)', 20, 24, 94, 20,
    array['Bouteilles à bouchon mécanique de 50 cl (verre épais)', '1 petite bouteille en plastique (témoin)', 'Entonnoir', 'Râpe fine'], 110)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Kombucha de 1re fermentation, encore légèrement sucré","quantity":"1 L"},
    {"name":"Gingembre frais râpé","quantity":"15 à 20 g"},
    {"name":"Jus de citron frais","quantity":"30 ml"},
    {"name":"Sucre ou miel","quantity":"8 à 10 g (≈ 2 c. à c.)"}]'::jsonb,
  '[{"day":0,"title":"Choisir le bon moment","body":"Lancez la 2e fermentation quand le kombucha est encore un peu sucré (vers J7-J9). Un kombucha déjà très acide pétillera mal : il reste peu de sucre à transformer."},
    {"day":0,"title":"Préparer l’arôme","body":"Râpez finement le gingembre avec sa peau (s’il est bio) et pressez le citron. Plus le gingembre est fin, plus il libère de sucres et de levures sauvages."},
    {"day":0,"title":"Répartir","body":"Mettez dans chaque bouteille la moitié du gingembre, du citron et du sucre, puis complétez avec le kombucha filtré en laissant 2 à 3 cm de vide sous le bouchon."},
    {"day":0,"title":"Préparer la bouteille témoin","body":"Remplissez une petite bouteille en plastique avec le même mélange. Quand elle devient dure au toucher, vos bouteilles en verre sont à bonne pression."},
    {"day":1,"title":"Fermenter fermé","body":"Laissez à 20-24 °C, à l’abri de la lumière, dans un carton ou une caisse fermée par précaution."},
    {"day":2,"title":"Contrôler la pression","body":"Pressez la bouteille témoin matin et soir. Dès qu’elle ne cède plus sous le pouce (souvent 48 à 72 h), passez à l’étape suivante."},
    {"day":3,"title":"Bloquer au froid","body":"Placez toutes les bouteilles au réfrigérateur au moins 24 h : le froid ralentit les levures et fait mieux dissoudre le CO₂ dans le liquide."},
    {"day":4,"title":"Ouvrir et servir","body":"Ouvrez bien froid, au-dessus d’un évier, en tenant le bouchon. Filtrez le gingembre au service."}]'::jsonb,
  '["Une bouteille témoin en plastique est la façon la plus fiable de savoir quand mettre au froid sans ouvrir le verre.",
    "Pour des bulles plus fines, ajoutez une cuillère à café de kombucha « fond de bocal », riche en levures, dans chaque bouteille.",
    "Variante fruits rouges : 50 g de framboises écrasées par 500 ml, sans sucre ajouté.",
    "Variante hibiscus-gingembre : 2 g d’hibiscus séché par bouteille, filtré au service."]'::jsonb,
  '[{"problem":"Geyser à l’ouverture","cause":"Trop de pression : fermentation trop longue ou trop sucrée, ou bouteille ouverte tiède.","solution":"Réfrigérez 24 à 48 h avant d’ouvrir, et réduisez le sucre ou la durée la prochaine fois.","severity":"warning"},
    {"problem":"Bouteille témoin gonflée à bloc ou déformée","cause":"Pression excessive, risque d’éclatement du verre.","solution":"Mettez immédiatement les bouteilles au réfrigérateur et dégazez-les une par une, avec un torchon autour.","severity":"danger"},
    {"problem":"Toujours plat après 4 jours","cause":"Plus assez de sucre ou de levures, ou pièce trop froide.","solution":"Ajoutez 1 c. à c. de sucre et un peu de fond de bocal, et placez à 22-24 °C.","severity":"info"},
    {"problem":"Petit SCOBY qui se forme dans la bouteille","cause":"Les bactéries continuent leur travail, c’est normal.","solution":"Filtrez au service.","severity":"info"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('kimchi-baechu-authentique', 'Kimchi baechu authentique', 'Le kimchi traditionnel coréen au chou entier : saumurage précis, pâte de riz gluant, version classique et version vegan.',
    'kimchi', 'legume', 'avance', true, 2, 21, '≈ 2 L', 15, 20, 93, 120,
    array['Très grand bac ou bassine', 'Gants', 'Casserole', 'Mixeur', 'Bocal ou boîte à kimchi de 2,5 L'], 120)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Chou chinois (napa)","quantity":"1 entier de 2 à 2,5 kg"},
    {"name":"Gros sel de mer non iodé (saumure)","quantity":"150 g + 2 L d’eau"},
    {"name":"Gros sel (entre les feuilles)","quantity":"80 à 100 g"},
    {"name":"Farine de riz gluant","quantity":"2 c. à s."},
    {"name":"Eau (pâte de riz)","quantity":"250 ml"},
    {"name":"Gochugaru (piment coréen en flocons)","quantity":"60 à 80 g"},
    {"name":"Ail","quantity":"1 tête (≈ 10 gousses)"},
    {"name":"Gingembre","quantity":"20 g"},
    {"name":"Oignon","quantity":"½"},
    {"name":"Poire nashi ou pomme","quantity":"½"},
    {"name":"Sauce poisson","quantity":"3 c. à s."},
    {"name":"Crevettes salées (saeujeot), optionnel","quantity":"1 c. à s."},
    {"name":"Radis daikon","quantity":"200 g (julienne)"},
    {"name":"Oignons verts","quantity":"5 tiges"},
    {"name":"Version vegan : sauce soja + miso + bouillon de kombu","quantity":"2 c. à s. + 1 c. à s. + 100 ml (à la place de la sauce poisson et des crevettes)"}]'::jsonb,
  '[{"day":0,"title":"Fendre le chou","body":"Coupez le chou en deux dans la longueur en partant du pied, puis écartez à la main pour le fendre en quarts sans briser les feuilles. Entaillez le trognon sur 5 cm."},
    {"day":0,"title":"Saumure (≈ 7 %)","body":"Dissolvez 150 g de sel dans 2 L d’eau. Plongez les quarts de chou dans la saumure pour bien les mouiller, puis égouttez-les."},
    {"day":0,"title":"Saler entre les feuilles","body":"Saupoudrez du gros sel entre chaque feuille, surtout sur les côtes blanches épaisses. Rangez les quarts dans le bac, côté coupé vers le haut, et versez le reste de saumure."},
    {"day":0,"title":"Laisser saumurer 6 à 8 h","body":"Retournez les quarts toutes les 2 h. Le chou est prêt quand une côte blanche se plie sans casser. À 20 °C, comptez environ 6 h ; plus longtemps s’il fait frais."},
    {"day":0,"title":"Rincer et égoutter","body":"Rincez 3 fois à l’eau froide en ouvrant les feuilles, puis égouttez au moins 1 h, côté coupé vers le bas. Goûtez une côte : elle doit être salée mais agréable."},
    {"day":0,"title":"Pâte de riz","body":"Délayez la farine de riz gluant dans l’eau froide, puis chauffez en remuant jusqu’à obtenir une colle translucide (3 à 5 min). Laissez refroidir complètement : c’est la nourriture des bactéries lactiques."},
    {"day":0,"title":"Assaisonnement","body":"Mixez ail, gingembre, oignon et nashi. Mélangez avec la pâte de riz froide, le gochugaru et la sauce poisson (ou la version vegan). Laissez reposer 15 min que le piment s’hydrate, puis ajoutez daikon et oignons verts."},
    {"day":0,"title":"Garnir","body":"Avec des gants, étalez la pâte feuille par feuille, sans en mettre trop. Repliez chaque quart sur lui-même et rangez-les serrés dans le bocal. Pressez pour chasser l’air."},
    {"day":1,"title":"Fermenter selon la température","body":"À 18-20 °C : 1 à 2 jours. À 15 °C : 2 à 3 jours. Goûtez : dès qu’il est légèrement acidulé et pétillant, passez-le au frais."},
    {"day":3,"title":"Maturation au froid","body":"Au réfrigérateur (2-4 °C), il gagne en profondeur pendant 2 à 3 semaines. Le kimchi bien acide (« mugeunji ») est idéal pour les ragoûts et le riz sauté."}]'::jsonb,
  '["La pâte de riz donne la texture nappante et accélère le départ de la fermentation : ne la sautez pas.",
    "Gardez toujours le kimchi pressé sous son jus, avec la feuille extérieure posée dessus.",
    "Pour un kimchi de garde, fermentez plus frais (15 °C) et plus longtemps : les arômes sont plus complexes.",
    "Version vegan : le kombu et le miso apportent l’umami de la sauce poisson. Comptez 1 jour de fermentation de plus."]'::jsonb,
  '[{"problem":"Kimchi beaucoup trop salé","cause":"Saumurage trop long ou rinçage insuffisant.","solution":"Ajoutez du daikon frais en morceaux : il absorbe le sel. La prochaine fois, faites le test de la côte qui plie.","severity":"warning"},
    {"problem":"Kimchi fade, qui ne s’acidifie pas","cause":"Chou pas assez salé, pâte de riz oubliée ou trop froid.","solution":"Laissez un jour de plus à température ambiante avant de réfrigérer.","severity":"info"},
    {"problem":"Kimchi mou et pâteux","cause":"Fermentation trop chaude ou trop longue à température ambiante.","solution":"Passez au frais plus tôt. Il reste parfait cuisiné (jjigae, pancakes).","severity":"info"},
    {"problem":"Film blanc en surface","cause":"Levure kahm, liée au contact avec l’air.","solution":"Retirez-la, pressez le kimchi sous son jus et fermez bien.","severity":"warning"},
    {"problem":"Odeur putride ou moisissure duveteuse","cause":"Contamination.","solution":"Jetez. Un kimchi sain sent fort l’ail et l’acide, jamais le pourri.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('miso-blanc-rapide', 'Miso blanc rapide (shiro miso)', 'Un miso doux et sucré, riche en koji, prêt en 4 à 8 semaines au lieu de plusieurs mois.',
    'miso', 'autre', 'avance', true, 28, 56, '≈ 2 kg', 20, 25, 90, 90,
    array['Grande casserole ou autocuiseur', 'Presse-purée ou mixeur', 'Pot en grès ou boîte alimentaire de 3 L', 'Film alimentaire', 'Poids (≈ 20 % du poids du miso)'], 130)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Soja jaune sec","quantity":"500 g (≈ 1,1 kg une fois cuit)"},
    {"name":"Koji de riz","quantity":"1 kg"},
    {"name":"Sel de mer non iodé","quantity":"125 g (≈ 6 % du poids total), dont 20 g pour la surface"},
    {"name":"Eau de cuisson du soja","quantity":"100 à 150 ml"}]'::jsonb,
  '[{"day":-1,"title":"Tremper le soja","body":"Faites tremper le soja 18 h dans trois fois son volume d’eau. Il doit doubler de volume."},
    {"day":0,"title":"Cuire jusqu’à très tendre","body":"Cuisez 3 à 4 h à feu doux (ou 40 min en autocuiseur) jusqu’à ce qu’un grain s’écrase entre le pouce et l’auriculaire. Gardez de l’eau de cuisson."},
    {"day":0,"title":"Préparer le koji","body":"Émiettez le koji et mélangez-le avec 105 g de sel. Gardez 20 g de sel pour la surface."},
    {"day":0,"title":"Écraser et mélanger","body":"Écrasez le soja tiède (sous 40 °C pour ne pas tuer le koji). Mélangez avec le koji salé et ajustez avec l’eau de cuisson pour obtenir la texture d’une pâte à modeler."},
    {"day":0,"title":"Tasser sans bulles d’air","body":"Formez des boules et lancez-les au fond du pot pour chasser l’air. Lissez la surface."},
    {"day":0,"title":"Protéger","body":"Saupoudrez les 20 g de sel restants, couvrez de film au contact, puis posez le poids. Fermez et notez la date."},
    {"day":28,"title":"Premier contrôle","body":"Après 4 semaines à 20-25 °C, retirez le film et goûtez. Le miso blanc est doux, sucré et beige clair. Un liquide brun (tamari) en surface est normal et délicieux."},
    {"day":56,"title":"Conserver","body":"Dès qu’il vous plaît (4 à 8 semaines), mélangez-le et placez-le au réfrigérateur pour stopper son évolution."}]'::jsonb,
  '["Le ratio 2 pour 1 de koji pour le soja et 6 % de sel sont ce qui rend ce miso rapide et sucré. Un miso rouge utilise moins de koji, plus de sel, et fermente 1 à 3 ans.",
    "Désinfectez le pot et le film à l’alcool alimentaire ou à l’eau bouillante.",
    "Le koji se trouve en épicerie japonaise ou en ligne. Conservez-le au congélateur."]'::jsonb,
  '[{"problem":"Moisissure blanche ou verte sur la surface","cause":"Contact avec l’air, fréquent sur le miso.","solution":"Retirez 1 cm de surface autour de la moisissure : le miso en dessous, très salé, est protégé. Resalez la surface.","severity":"warning"},
    {"problem":"Taches roses, orange ou noires profondes","cause":"Contamination importante.","solution":"Jetez le pot.","severity":"danger"},
    {"problem":"Goût d’alcool marqué","cause":"Levures actives, température trop haute ou sel insuffisant.","solution":"Rapprochez-vous de 20 °C. Vérifiez le dosage de sel la prochaine fois.","severity":"info"},
    {"problem":"Miso sec et dur","cause":"Pas assez d’eau de cuisson.","solution":"Incorporez un peu d’eau bouillie refroidie et salée à 6 %.","severity":"info"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('tempeh-pois-chiches', 'Tempeh de pois chiches', 'Un tempeh sans soja, au goût de noisette, avec une incubation maîtrisée au degré près.',
    'tempeh', 'autre', 'avance', true, 1, 2, '≈ 900 g (3 blocs)', 30, 32, 88, 120,
    array['Incubateur, yaourtière ou four avec lampe', 'Thermomètre', 'Sacs congélation percés tous les 2 cm', 'Torchon propre'], 140)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Pois chiches secs","quantity":"500 g"},
    {"name":"Vinaigre de cidre","quantity":"2 c. à s."},
    {"name":"Ferments à tempeh (Rhizopus oligosporus)","quantity":"½ c. à c. (≈ 1 à 2 g, selon le fournisseur)"}]'::jsonb,
  '[{"day":-1,"title":"Tremper","body":"Faites tremper les pois chiches 12 à 18 h dans beaucoup d’eau."},
    {"day":0,"title":"Fendre et décortiquer","body":"Écrasez-les légèrement entre vos mains pour les fendre en deux et retirer un maximum de peaux : le mycélium ne traverse pas les peaux."},
    {"day":0,"title":"Cuire acidifié","body":"Cuisez 20 à 25 min avec le vinaigre : ils doivent rester légèrement fermes. Le vinaigre abaisse le pH et bloque les bactéries indésirables."},
    {"day":0,"title":"Sécher parfaitement","body":"Égouttez, étalez sur un torchon et séchez jusqu’à ce que la surface soit mate. L’humidité est la première cause d’échec."},
    {"day":0,"title":"Inoculer","body":"Sous 35 °C, saupoudrez les ferments et mélangez 1 min pour bien les répartir."},
    {"day":0,"title":"Mouler","body":"Répartissez dans les sacs percés sur 2 à 3 cm d’épaisseur, aplatissez bien."},
    {"day":0,"title":"Incuber à 30-32 °C","body":"Les 12 premières heures, maintenez 30-32 °C. Ensuite, la fermentation produit sa propre chaleur : surveillez qu’elle ne dépasse pas 35 °C, en entrouvrant l’incubateur si besoin."},
    {"day":1,"title":"Récolter","body":"Après 24 à 36 h, un mycélium blanc et dense lie les pois et le bloc se tient. Quelques points gris ou noirs près des trous sont normaux (sporulation)."},
    {"day":2,"title":"Stopper et conserver","body":"Réfrigérez aussitôt (5 jours) ou blanchissez 10 min à la vapeur puis congelez (3 mois)."}]'::jsonb,
  '["Un thermomètre placé au cœur d’un sac est le meilleur investissement pour réussir.",
    "Tranches de 1 cm, marinées puis poêlées : le tempeh de pois chiches est plus tendre que celui de soja.",
    "Ça marche aussi avec des lentilles corail décortiquées, plus rapides à préparer."]'::jsonb,
  '[{"problem":"Mycélium clairsemé, bloc qui s’effrite","cause":"Trop froid, pas assez de ferments ou légumes trop humides.","solution":"Vérifiez la température et séchez davantage. Prolongez de quelques heures si le mycélium progresse encore.","severity":"warning"},
    {"problem":"Odeur d’ammoniaque forte","cause":"Fermentation trop longue ou trop chaude.","solution":"Récoltez plus tôt et contrôlez la chaleur après la 12e heure.","severity":"warning"},
    {"problem":"Zones visqueuses, odeur aigre ou putride","cause":"Bactéries indésirables (humidité ou pH trop haut).","solution":"Jetez. Pensez au vinaigre et au séchage.","severity":"danger"},
    {"problem":"Taches noires sur tout le bloc","cause":"Sporulation avancée.","solution":"Comestible si l’odeur est bonne (champignon, noisette), mais récoltez plus tôt la prochaine fois.","severity":"info"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('levain-multi-farines-entretien', 'Levain multi-farines et entretien long terme', 'Un levain robuste qui mélange seigle, blé et épeautre, et la méthode pour le garder en forme des années.',
    'levain', 'autre', 'intermediaire', true, 7, 10, '≈ 300 g de levain + routine d’entretien', 22, 26, 95, 10,
    array['2 bocaux de 1 L', 'Balance au gramme', 'Élastique', 'Spatule'], 150)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Levain actif (ou démarrage au seigle)","quantity":"50 g"},
    {"name":"Farine de blé T80","quantity":"50 g par rafraîchi"},
    {"name":"Farine de seigle T130","quantity":"25 g par rafraîchi"},
    {"name":"Farine d’épeautre T110","quantity":"25 g par rafraîchi"},
    {"name":"Eau tiède non chlorée","quantity":"100 g par rafraîchi"}]'::jsonb,
  '[{"day":0,"title":"Préparer le mélange de farines","body":"Mélangez une réserve de farines dans les proportions 50 % T80, 25 % seigle, 25 % épeautre. Le seigle nourrit les micro-organismes, le blé donne la force, l’épeautre l’arôme."},
    {"day":0,"title":"Rafraîchi 1:2:2","body":"Mélangez 50 g de levain, 100 g de farines et 100 g d’eau. Marquez le niveau. À 24 °C, il doit doubler en 4 à 6 h."},
    {"day":1,"title":"Stabiliser 5 à 7 jours","body":"Répétez le rafraîchi 1:2:2 toutes les 12 h. Changez de bocal propre tous les 2 jours."},
    {"day":7,"title":"Repérer le pic","body":"Notez dans le journal le temps pour doubler et le moment où le dôme commence à s’affaisser : c’est le pic, le bon moment pour panifier."},
    {"day":7,"title":"Mode semaine : au froid","body":"Rafraîchissez en 1:5:5 (20 g de levain, 100 g de farines, 100 g d’eau), laissez 1 h à température ambiante, puis au réfrigérateur. Un rafraîchi par semaine suffit."},
    {"day":7,"title":"Réveil avant cuisson","body":"La veille de panifier, sortez le levain et faites 2 rafraîchis 1:2:2 à 8-12 h d’intervalle."},
    {"day":7,"title":"Sauvegarde de sécurité","body":"Étalez 2 c. à s. de levain actif en couche fine sur du papier cuisson, séchez 2 jours, émiettez et stockez au sec. Il se réactive en 3 à 4 jours."}]'::jsonb,
  '["Le ratio contrôle le tempo : 1:1:1 pique en 3-4 h, 1:5:5 en 10-12 h. Choisissez-le selon votre emploi du temps.",
    "Plus d’hydratation et de chaleur donnent un levain plus lactique (doux). Plus ferme et plus frais, il sera plus acétique (acide).",
    "Le test de flottaison n’est pas fiable avec le seigle : fiez-vous au doublement de volume."]'::jsonb,
  '[{"problem":"Odeur de dissolvant ou d’acétone","cause":"Le levain est affamé.","solution":"Rafraîchissez plus souvent ou à un ratio plus élevé (1:5:5) pendant 2 jours.","severity":"info"},
    {"problem":"Lève vite puis s’effondre","cause":"Trop chaud ou trop peu nourri.","solution":"Passez à 1:3:3 ou utilisez une eau plus fraîche.","severity":"info"},
    {"problem":"Pain dense malgré un levain actif","cause":"Levain utilisé avant ou trop après son pic.","solution":"Panifiez au pic, quand le dôme est au plus haut.","severity":"warning"},
    {"problem":"Taches roses ou orange","cause":"Contamination bactérienne.","solution":"Jetez et repartez de votre sauvegarde séchée.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('kombucha-continuous-brew', 'Kombucha en brassage continu', 'Une fontaine à kombucha qui produit en permanence : on tire, on remplit, et le kombucha est toujours prêt.',
    'kombucha', 'boisson', 'intermediaire', true, 10, 14, '1 à 2 L tous les 3 à 5 jours', 21, 26, 95, 30,
    array['Fontaine en verre ou grès de 5 à 8 L avec robinet en plastique alimentaire ou inox', 'Tissu fin + élastique', 'Grande casserole'], 160)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Eau filtrée (pour 5 L)","quantity":"4,5 L"},
    {"name":"Sucre blanc","quantity":"350 à 400 g (70 à 80 g/L)"},
    {"name":"Thé noir ou vert","quantity":"20 à 25 g"},
    {"name":"SCOBY","quantity":"1 gros ou 2"},
    {"name":"Kombucha mûr non pasteurisé","quantity":"500 ml (10 %)"},
    {"name":"Thé sucré de recharge","quantity":"Même recette : 75 g de sucre et 5 g de thé par litre"}]'::jsonb,
  '[{"day":0,"title":"Vérifier la fontaine","body":"Le robinet doit être en plastique alimentaire ou en inox, jamais en laiton ou en métal peint : l’acidité ronge le métal."},
    {"day":0,"title":"Premier brassin","body":"Préparez 4,5 L de thé sucré, laissez refroidir sous 30 °C, versez dans la fontaine avec le starter et le SCOBY. Couvrez avec le tissu."},
    {"day":10,"title":"Attendre la maturité","body":"La première fois, laissez fermenter 10 à 14 jours, jusqu’à ce que le kombucha soit bien acidulé (pH ≤ 3,5 si vous mesurez)."},
    {"day":14,"title":"Tirer","body":"Tirez 20 à 30 % du volume (1 à 1,5 L) par le robinet pour boire ou faire une seconde fermentation."},
    {"day":14,"title":"Recharger","body":"Versez la même quantité de thé sucré froid par le haut, doucement, sur le côté du SCOBY."},
    {"day":17,"title":"Rythme de croisière","body":"Le kombucha restant ensemence la recharge : il sera de nouveau prêt en 2 à 5 jours. Tirez et rechargez à ce rythme."},
    {"day":90,"title":"Entretien trimestriel","body":"Tous les 3 à 6 mois, videz la fontaine (gardez 10 % de kombucha et le meilleur SCOBY), retirez les vieilles couches et la levure accumulée, lavez à l’eau chaude, puis redémarrez."}]'::jsonb,
  '["Ne tirez jamais plus de 30 % d’un coup : le kombucha restant doit pouvoir acidifier la recharge immédiatement.",
    "Notez chaque tirage dans le journal : vous trouverez vite votre rythme idéal.",
    "Un tapis chauffant réglé à 24 °C stabilise le goût en hiver."]'::jsonb,
  '[{"problem":"Le robinet coule goutte à goutte ou se bouche","cause":"Dépôts de levure ou SCOBY qui se forme dans le robinet.","solution":"Démontez et nettoyez le robinet à chaque entretien. Un petit filtre côté intérieur aide.","severity":"info"},
    {"problem":"Kombucha de plus en plus acide","cause":"Tirages trop espacés ou pièce trop chaude.","solution":"Tirez plus souvent, ou rechargez avec un thé un peu plus sucré.","severity":"info"},
    {"problem":"Recharge qui reste sucrée","cause":"Tirage de plus de 30 % ou trop froid.","solution":"Tirez moins et réchauffez la pièce.","severity":"warning"},
    {"problem":"Moisissure sur le SCOBY","cause":"Recharge trop importante ou starter pas assez acide.","solution":"Jetez tout le contenu, désinfectez la fontaine et repartez de zéro.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('pickles-lacto-avances', 'Pickles lacto avancés : betterave et radis noir', 'Deux bocaux colorés aux épices, avec la gestion précise de la saumure selon le légume.',
    'legumes_lactofermentes', 'legume', 'intermediaire', true, 7, 21, '2 bocaux de 1 L', 18, 22, 92, 40,
    array['2 bocaux de 1 L à joint', '2 poids de fermentation', 'Balance', 'Mandoline (optionnel)'], 170)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Betteraves crues","quantity":"600 g"},
    {"name":"Radis noirs","quantity":"600 g"},
    {"name":"Eau non chlorée","quantity":"1 L (500 ml par bocal)"},
    {"name":"Sel non iodé","quantity":"2 % du poids légumes + eau (≈ 22 g par bocal)"},
    {"name":"Betterave : orange bio, clous de girofle, carvi","quantity":"2 zestes, 3 clous, 1 c. à c."},
    {"name":"Radis noir : ail, piment, graines de coriandre","quantity":"2 gousses, 1 petit piment, 1 c. à c."}]'::jsonb,
  '[{"day":0,"title":"Calculer le sel au gramme","body":"Pesez légumes et eau de chaque bocal, puis multipliez par 0,02. Exemple : 600 g de betterave + 500 g d’eau = 1 100 g, donc 22 g de sel. Cette méthode est plus fiable qu’un pourcentage de saumure seule."},
    {"day":0,"title":"Découper","body":"Betterave pelée en bâtonnets de 1 cm (des morceaux trop fins deviennent mous et très sucrés). Radis noir en demi-rondelles de 3 mm, peau gardée s’il est bio."},
    {"day":0,"title":"Assaisonner et remplir","body":"Épices au fond, légumes serrés, saumure jusqu’à recouvrir de 2 cm. Lestez avec le poids."},
    {"day":2,"title":"Dégazer","body":"Le radis noir dégage une forte odeur soufrée les premiers jours : c’est normal. Ouvrez 10 s par jour la première semaine."},
    {"day":7,"title":"Goûter le radis","body":"Le radis noir est souvent prêt en 7 à 10 jours : piquant adouci, acidulé."},
    {"day":14,"title":"Goûter la betterave","body":"La betterave, plus sucrée, demande 2 à 3 semaines pour perdre son goût terreux et devenir acidulée."},
    {"day":21,"title":"Au frais","body":"Réfrigérez dès que le goût vous plaît. Ils se gardent 6 mois."}]'::jsonb,
  '["La saumure rose de betterave est un kvass : buvez-la en petit verre ou utilisez-la pour lancer un autre bocal.",
    "Pour une betterave plus douce, montez le sel à 2,5 % : la fermentation sera plus lente et le sucre moins transformé en alcool.",
    "Une feuille de raifort ou de vigne garde le radis croquant."]'::jsonb,
  '[{"problem":"Saumure de betterave épaisse et filante","cause":"Phase visqueuse due à certaines bactéries, fréquente avec les légumes sucrés.","solution":"Patientez 1 à 2 semaines de plus : elle disparaît en général d’elle-même.","severity":"warning"},
    {"problem":"Odeur d’œuf pourri (radis)","cause":"Composés soufrés des crucifères, normaux.","solution":"Dégazez chaque jour. L’odeur s’atténue en 1 semaine.","severity":"info"},
    {"problem":"Goût alcoolisé (betterave)","cause":"Trop chaud ou trop peu de sel, les levures prennent le dessus.","solution":"Restez sous 20 °C et respectez les 2 %.","severity":"warning"},
    {"problem":"Moisissure colorée","cause":"Morceaux hors de la saumure.","solution":"Jetez le bocal.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('sauce-piquante-fermentee', 'Sauce piquante fermentée de fin d’été', 'La recette de saison quand les piments sont au marché : un mash fermenté puis mixé, plus rond et complexe qu’une sauce au vinaigre.',
    'legumes_lactofermentes', 'legume', 'intermediaire', true, 14, 30, '≈ 500 ml de sauce', 18, 24, 93, 30,
    array['Gants (obligatoire)', 'Bocal de 1 L', 'Poids de fermentation', 'Mixeur', 'Bouteilles stériles'], 180)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Piments frais (mélange doux et forts)","quantity":"500 g, équeutés"},
    {"name":"Poivron rouge","quantity":"1 (pour la douceur)"},
    {"name":"Ail","quantity":"4 gousses"},
    {"name":"Sel non iodé","quantity":"3 % du poids total (≈ 20 g pour 650 g)"},
    {"name":"Vinaigre de cidre (au mixage)","quantity":"50 à 100 ml"}]'::jsonb,
  '[{"day":0,"title":"Peser et saler","body":"Avec des gants, hachez grossièrement piments, poivron et ail. Pesez, puis ajoutez 3 % de sel. Ce taux plus élevé que pour les légumes protège ce mash très sucré."},
    {"day":0,"title":"Mettre en bocal","body":"Mélangez et tassez dans le bocal : le sel fait sortir le jus en 1 h. Lestez pour que tout soit immergé. Si besoin, complétez avec une saumure à 3 %."},
    {"day":3,"title":"Fermentation active","body":"Bulles et jus trouble apparaissent. Dégazez chaque jour la première semaine en ouvrant 10 s."},
    {"day":14,"title":"Goûter","body":"Après 2 semaines, le mash est acidulé et ses arômes de piment cru ont laissé place à des notes fruitées. Prolongez jusqu’à 4 semaines pour plus de complexité."},
    {"day":30,"title":"Mixer et stabiliser","body":"Mixez le mash avec un peu de sa saumure et le vinaigre jusqu’à la texture voulue. Le vinaigre baisse le pH et stabilise la sauce."},
    {"day":30,"title":"Embouteiller","body":"Filtrez pour une sauce lisse (gardez la pulpe en condiment), embouteillez et conservez au réfrigérateur 6 mois."}]'::jsonb,
  '["Ne touchez jamais vos yeux pendant la préparation, même avec des gants.",
    "Le mélange de piments fait la sauce : du jalapeño pour le fruit, quelques habaneros pour le feu.",
    "Pour une sauce de garde à température ambiante, il faut un pH sous 4,0 : mesurez-le avec des bandelettes."]'::jsonb,
  '[{"problem":"Film blanc en surface","cause":"Levure kahm, très fréquente sur les mash sucrés.","solution":"Retirez-la et lestez mieux. Un sac congélation rempli de saumure fait un excellent couvercle.","severity":"warning"},
    {"problem":"Sauce qui fermente encore en bouteille (bouchon qui gonfle)","cause":"Pas assez de vinaigre ou conservation hors du réfrigérateur.","solution":"Gardez-la au froid, ou ajoutez du vinaigre jusqu’à pH 4 et mixez de nouveau.","severity":"warning"},
    {"problem":"Moisissure duveteuse","cause":"Morceaux émergés.","solution":"Jetez le bocal.","severity":"danger"}]'::jsonb
from r;

with r as (
  insert into public.recipes (slug, title, description, category, family, difficulty, is_premium, duration_min_days, duration_max_days, yield, temp_min_c, temp_max_c, success_rate, prep_minutes, equipment, sort_order)
  values ('fromage-cajou-affine', 'Fromage végétal de cajou affiné (expert)', 'Un « camembert » de cajou à croûte fleurie : culture, moulage et affinage en cave, pour les plus patients.',
    'fromage_vegetal', 'laitier', 'avance', true, 14, 28, '2 petits fromages de 200 g', 10, 14, 80, 60,
    array['Mixeur puissant', 'Moules à fromage de 8 à 10 cm', 'Boîte d’affinage avec grille', 'Hygromètre', 'Vaporisateur'], 190)
  returning id
)
insert into public.recipe_contents (recipe_id, ingredients, steps, tips, troubleshooting)
select id,
  '[{"name":"Noix de cajou nature","quantity":"300 g"},
    {"name":"Rejuvelac ou eau non chlorée + 1 gélule de probiotiques","quantity":"60 à 80 ml"},
    {"name":"Sel fin","quantity":"6 g (≈ 1,5 %)"},
    {"name":"Penicillium candidum (ferment de croûte)","quantity":"1 pointe de couteau dans 50 ml d’eau"},
    {"name":"Geotrichum candidum (optionnel, facilite la croûte)","quantity":"1 pointe de couteau"}]'::jsonb,
  '[{"day":-1,"title":"Tremper","body":"Faites tremper les cajous 8 à 12 h, puis rincez-les."},
    {"day":0,"title":"Mixer","body":"Mixez avec le rejuvelac jusqu’à une crème très lisse et épaisse, sans grain. Ajoutez le liquide petit à petit."},
    {"day":0,"title":"Culture","body":"Couvrez et laissez 24 à 36 h à 22-24 °C. La pâte doit gonfler légèrement et prendre un goût acidulé, comme un fromage frais."},
    {"day":2,"title":"Saler et mouler","body":"Incorporez le sel, remplissez les moules garnis de papier cuisson et lissez. Mettez 12 h au réfrigérateur pour raffermir."},
    {"day":3,"title":"Ensemencer la croûte","body":"Démoulez, vaporisez finement la solution de Penicillium sur toutes les faces. Placez sur la grille de la boîte d’affinage."},
    {"day":3,"title":"Affiner","body":"10 à 14 °C, 85-90 % d’humidité. Ouvrez la boîte 1 min par jour pour renouveler l’air et essuyez la condensation du couvercle."},
    {"day":10,"title":"Duvet blanc","body":"Retournez les fromages tous les 2 jours. Un duvet blanc et uniforme apparaît entre J7 et J12."},
    {"day":21,"title":"Emballer et déguster","body":"Quand la croûte est complète, emballez dans du papier à fromage et gardez au réfrigérateur. Le cœur devient crémeux en 1 à 2 semaines de plus."}]'::jsonb,
  '["L’hygiène fait tout : stérilisez moules, grille et boîte à l’eau bouillante ou à l’alcool alimentaire.",
    "Ajoutez 1 c. à s. d’huile de coco désodorisée au mixage pour un cœur plus coulant.",
    "Notez température et humidité de la cave dans le journal à chaque contrôle : c’est la clé pour reproduire une réussite."]'::jsonb,
  '[{"problem":"Moisissures bleues, vertes ou noires sur la croûte","cause":"Contamination, souvent due à trop d’humidité ou à un matériel mal désinfecté.","solution":"Une tache isolée et minuscule se gratte avec un couteau imbibé de vinaigre. Si elle revient ou s’étend, jetez.","severity":"danger"},
    {"problem":"Croûte qui ne pousse pas","cause":"Cave trop sèche ou trop froide, ou ferments trop peu dosés.","solution":"Montez l’humidité à 90 % et vérifiez la température. Revaporisez légèrement.","severity":"warning"},
    {"problem":"Fromage qui coule ou s’affaisse","cause":"Pâte trop liquide au mixage.","solution":"Réduisez le liquide la prochaine fois, ou égouttez la pâte 12 h dans une étamine.","severity":"info"},
    {"problem":"Goût amer ou ammoniaqué","cause":"Affinage trop long ou trop chaud.","solution":"Emballez et passez au réfrigérateur plus tôt.","severity":"warning"}]'::jsonb
from r;
