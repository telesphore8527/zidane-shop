-- Facultatif : quelques chaussures d'exemple pour tester le site avant de saisir les vraies.
-- Les photos d'exemple sont des illustrations incluses dans le site (dossier img/samples).
-- Pour les retirer ensuite : delete from products where images @> '[{"fileId": "sample"}]';

insert into products (name, category, description, price_retail, price_wholesale, wholesale_min, sizes, colors, images) values
('Basket Aéro blanche', 'Baskets', 'Légère, semelle souple, facile à assortir. Pour tous les jours.', 15000, 12000, 6, '[39,40,41,42,43,44,45]', '["Blanc et vert"]', '[{"url":"/img/samples/baskets-blanc.svg","fileId":"sample"}]'),
('Mocassin cuir marron', 'Classiques', 'Cuir souple, finition soignée. Se porte du bureau aux sorties.', 22000, 18000, 4, '[40,41,42,43,44,45]', '["Marron"]', '[{"url":"/img/samples/classique-marron.svg","fileId":"sample"}]'),
('Sandale Savane verte', 'Sandales', 'Trois brides ajustables, semelle confortable pour la chaleur.', 8000, 6000, 12, '[36,37,38,39,40,41,42,43,44]', '["Vert"]', '[{"url":"/img/samples/sandale-vert.svg","fileId":"sample"}]'),
('Basket enfant Éclair bleue', 'Enfants', 'Facile à enfiler, semelle antidérapante.', 10000, 7500, 10, '[26,27,28,29,30,31,32,33,34,35]', '["Bleu"]', '[{"url":"/img/samples/enfant-bleu.svg","fileId":"sample"}]');
