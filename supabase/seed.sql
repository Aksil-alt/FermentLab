-- Recettes officielles de départ (author_id = null).
insert into public.recipes
  (title, summary, category, difficulty, prep_minutes, duration_days, temp_min_c, temp_max_c, equipment, ingredients, steps, is_premium)
values
(
  'Kombucha classique au thé noir',
  'La recette de base pour une première fermentation équilibrée, légèrement acidulée.',
  'kombucha', 'facile', 20, 10, 22, 26,
  array['Bocal en verre 3 L', 'Tissu propre', 'Élastique', 'Bouteilles à bouchon mécanique'],
  '[{"name":"Eau filtrée","quantity":"2,5 L"},{"name":"Thé noir","quantity":"8 g"},{"name":"Sucre blanc","quantity":"200 g"},{"name":"SCOBY","quantity":"1"},{"name":"Kombucha de la culture précédente","quantity":"250 ml"}]',
  '[{"day":0,"title":"Préparer le thé","body":"Infuser le thé 10 min dans 1 L d''eau chaude, retirer, dissoudre le sucre puis compléter avec l''eau froide."},{"day":0,"title":"Ensemencer","body":"Quand le thé est à température ambiante, ajouter le kombucha de départ et le SCOBY. Couvrir avec le tissu."},{"day":7,"title":"Goûter","body":"Prélever avec une paille propre. Si l''équilibre sucré/acide vous plaît, passer à la mise en bouteille."},{"day":10,"title":"Mise en bouteille","body":"Garder 250 ml pour la prochaine fournée, embouteiller le reste (seconde fermentation optionnelle 2-3 jours)."}]',
  false
),
(
  'Kéfir de fruits citron-figue',
  'Une boisson pétillante prête en 48 h, idéale pour débuter.',
  'kefir_eau', 'facile', 10, 2, 20, 25,
  array['Bocal en verre 1,5 L', 'Passoire en plastique', 'Bouteille à bouchon mécanique'],
  '[{"name":"Eau","quantity":"1 L"},{"name":"Grains de kéfir de fruits","quantity":"4 c. à s."},{"name":"Sucre de canne","quantity":"50 g"},{"name":"Figue sèche","quantity":"1"},{"name":"Citron bio","quantity":"½ rondelle"}]',
  '[{"day":0,"title":"Mélanger","body":"Dissoudre le sucre dans l''eau, ajouter les grains, la figue et le citron. Fermer sans serrer."},{"day":2,"title":"Filtrer","body":"Quand la figue remonte à la surface, filtrer et mettre en bouteille. Rincer les grains à l''eau."}]',
  false
),
(
  'Kimchi napa express',
  'Kimchi traditionnel au chou chinois, piment coréen et nashi.',
  'kimchi', 'moyen', 60, 5, 18, 22,
  array['Grand saladier', 'Gants', 'Bocal 2 L avec joint'],
  '[{"name":"Chou chinois","quantity":"1,5 kg"},{"name":"Gros sel","quantity":"100 g"},{"name":"Gochugaru","quantity":"40 g"},{"name":"Ail","quantity":"6 gousses"},{"name":"Gingembre","quantity":"20 g"},{"name":"Nashi ou pomme","quantity":"1"},{"name":"Cébettes","quantity":"4"},{"name":"Sauce poisson ou miso","quantity":"2 c. à s."}]',
  '[{"day":0,"title":"Saler le chou","body":"Couper le chou, le saler et laisser dégorger 2 h en le retournant. Rincer 3 fois et égoutter."},{"day":0,"title":"Pâte pimentée","body":"Mixer ail, gingembre, nashi et sauce, puis ajouter le gochugaru."},{"day":0,"title":"Mettre en bocal","body":"Masser le chou avec la pâte, tasser dans le bocal en chassant l''air, laisser 3 cm de vide."},{"day":2,"title":"Dégazer","body":"Appuyer chaque jour pour garder les légumes sous la saumure."},{"day":5,"title":"Au frais","body":"Goûter : s''il est assez acidulé, placer au réfrigérateur."}]',
  false
),
(
  'Levain naturel de seigle',
  'Créer son levain en une semaine avec seulement farine et eau.',
  'levain', 'facile', 5, 7, 22, 26,
  array['Bocal 1 L', 'Balance', 'Spatule'],
  '[{"name":"Farine de seigle T130","quantity":"50 g / jour"},{"name":"Eau tiède non chlorée","quantity":"50 g / jour"}]',
  '[{"day":0,"title":"Jour 1","body":"Mélanger 50 g de farine et 50 g d''eau. Couvrir sans fermer."},{"day":1,"title":"Rafraîchis","body":"Chaque jour, retirer la moitié et ajouter 50 g de farine + 50 g d''eau."},{"day":7,"title":"Prêt","body":"Le levain double de volume en 4 à 6 h après rafraîchi : il est prêt à panifier."}]',
  false
),
(
  'Tempeh de pois chiches',
  'Un tempeh maison sans soja, à l''incubation maîtrisée.',
  'tempeh', 'difficile', 90, 2, 30, 32,
  array['Incubateur ou four avec lampe', 'Sacs perforés', 'Thermomètre'],
  '[{"name":"Pois chiches secs","quantity":"500 g"},{"name":"Vinaigre de cidre","quantity":"2 c. à s."},{"name":"Spores Rhizopus","quantity":"1 c. à c."}]',
  '[{"day":0,"title":"Décortiquer et cuire","body":"Tremper 12 h, fendre et décortiquer, cuire 20 min avec le vinaigre, sécher parfaitement."},{"day":0,"title":"Inoculer","body":"À 35 °C maximum, mélanger les spores, répartir dans les sacs perforés."},{"day":1,"title":"Incuber","body":"30-32 °C pendant 24 à 36 h. Surveiller : la fermentation produit sa propre chaleur."},{"day":2,"title":"Récolter","body":"Le tempeh est prêt quand un mycélium blanc et compact lie les pois. Des points noirs près des trous sont normaux."}]',
  true
),
(
  'Fromage végétal de cajou affiné',
  'Un « camembert » de cajou à croûte fleurie, pour les patients.',
  'fromage_vegetal', 'difficile', 45, 21, 10, 14,
  array['Mixeur puissant', 'Moules à fromage', 'Cave ou boîte d''affinage'],
  '[{"name":"Noix de cajou","quantity":"300 g"},{"name":"Rejuvelac ou probiotiques","quantity":"60 ml"},{"name":"Sel","quantity":"1 c. à c."},{"name":"Penicillium candidum","quantity":"1 pincée"}]',
  '[{"day":0,"title":"Mixer","body":"Tremper les noix 8 h, mixer avec le rejuvelac jusqu''à obtenir une crème lisse."},{"day":1,"title":"Cultiver","body":"Laisser fermenter 24-36 h à température ambiante, puis saler et mouler."},{"day":3,"title":"Ensemencer la croûte","body":"Vaporiser le Penicillium candidum et placer en cave à 12 °C, 85 % d''humidité."},{"day":21,"title":"Déguster","body":"Retourner tous les 2 jours. Prêt quand la croûte est blanche et uniforme."}]',
  true
);
