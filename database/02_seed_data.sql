USE seafinder;

-- 1. WILAYAS (All 14 Algerian Coastal Wilayas)
INSERT INTO wilayas (code, name_ar, name_en, name_fr) VALUES
('06', 'بجاية', 'Bejaia', 'Béjaïa'),
('13', 'تلمسان', 'Tlemcen', 'Tlemcen'),
('15', 'تيزي وزو', 'Tizi Ouzou', 'Tizi Ouzou'),
('16', 'الجزائر', 'Algiers', 'Alger'),
('18', 'جيجل', 'Jijel', 'Jijel'),
('21', 'سكيكدة', 'Skikda', 'Skikda'),
('23', 'عنابة', 'Annaba', 'Annaba'),
('27', 'مستغانم', 'Mostaganem', 'Mostaganem'),
('31', 'وهران', 'Oran', 'Oran'),
('35', 'بومرداس', 'Boumerdes', 'Boumerdès'),
('36', 'الطارف', 'El Tarf', 'El Tarf'),
('42', 'تيبازة', 'Tipaza', 'Tipaza'),
('46', 'عين تموشنت', 'Ain Temouchent', 'Aïn Témouchent'),
('02', 'الشلف', 'Chlef', 'Chlef');

-- 2. MARINE ZONES (Real spots linked to the wilaya IDs above)
INSERT INTO marine_zones (name, zone_type, latitude, longitude, wilaya_id) VALUES
('Cap Carbon', 'rocky', 36.7758000, 5.1069000, 1),                      -- ID 1 (Béjaïa)
('Port de Ghazaouet', 'port', 35.1008000, -1.8583000, 2),               -- ID 2 (Tlemcen)
('Port d''Azeffoun', 'port', 36.8950000, 4.4194000, 3),                 -- ID 3 (Tizi Ouzou)
('Port d''Alger - La Pêcherie', 'port', 36.7858000, 3.0638000, 4),      -- ID 4 (Alger)
('Plage Sidi Fredj', 'beach', 36.7642000, 2.8455000, 4),                -- ID 5 (Alger)
('Îles Cavallo - El Aouana', 'open_sea', 36.7917000, 5.6083000, 5),     -- ID 6 (Jijel)
('Golfe de Stora', 'bay', 36.9056000, 6.8833000, 6),                    -- ID 7 (Skikda)
('Cap de Garde', 'rocky', 36.9681000, 7.7917000, 7),                    -- ID 8 (Annaba)
('Cap Falcon', 'rocky', 35.7725000, -0.7994000, 9),                     -- ID 9 (Oran)
('Baie de Tipaza', 'bay', 36.5944000, 2.4475000, 12);                   -- ID 10 (Tipaza)

-- 3. FISH SPECIES (image_url set to NULL until your team chooses the images)
INSERT INTO fish_species (name_en, name_ar, name_fr, image_url, description, is_protected, best_season) VALUES
('European Sardine', 'سردين', 'Sardine', NULL, 'Small pelagic fish abundant along the Algerian coast.', FALSE, 'Spring - Summer'),
('Gilt-head Bream', 'دوراد / قاجوج', 'Dorade Royale', NULL, 'Prized coastal fish found near rocky bottoms and ports.', FALSE, 'Autumn - Winter'),
('European Seabass', 'قاروص / لو', 'Loup de mer', NULL, 'Predatory fish active near beaches and rocky breakwaters.', FALSE, 'Winter - Spring'),
('Dusky Grouper', 'ميرو', 'Mérou brun', NULL, 'Large reef fish; vulnerable species subject to strict fishing regulations.', TRUE, 'Summer'),
('Red Mullet', 'تريليا / سلطان إبراهيم', 'Rouget de roche', NULL, 'Bottom-dwelling fish found over sandy and rocky seabeds.', FALSE, 'Spring - Autumn'),
('Common Pandora', 'باجو', 'Pageot commun', NULL, 'Popular Mediterranean sea bream living over sand and mud.', FALSE, 'Autumn - Spring');

-- 4. ZONE-FISH JUNCTION (Linking zones 1..10 with fish 1..6)
INSERT INTO zone_fish (zone_id, fish_id, abundance_level, best_time_of_day) VALUES
(1, 5, 'high', 'morning'),      -- Cap Carbon -> Rouget
(1, 2, 'medium', 'evening'),    -- Cap Carbon -> Dorade
(2, 1, 'high', 'morning'),      -- Port de Ghazaouet -> Sardine
(3, 6, 'medium', 'morning'),    -- Port d'Azeffoun -> Pageot
(4, 1, 'high', 'morning'),      -- Port d'Alger -> Sardine
(4, 2, 'medium', 'evening'),    -- Port d'Alger -> Dorade
(5, 3, 'medium', 'night'),      -- Sidi Fredj -> Loup de mer
(6, 4, 'low', 'all_day'),       -- Îles Cavallo -> Mérou (Protected!)
(7, 1, 'high', 'morning'),      -- Golfe de Stora -> Sardine
(8, 2, 'high', 'evening'),      -- Cap de Garde -> Dorade
(9, 2, 'high', 'morning'),      -- Cap Falcon -> Dorade
(9, 4, 'low', 'all_day'),       -- Cap Falcon -> Mérou (Protected!)
(10, 1, 'high', 'morning'),     -- Baie de Tipaza -> Sardine
(10, 2, 'medium', 'afternoon'); -- Baie de Tipaza -> Dorade

-- 5. WEATHER CACHE (Current weather data for zones 1..10)
INSERT INTO weather_cache (zone_id, temp, wind_speed, wave_height, sea_state, fishing_score) VALUES
(1, 17.8, 10.10, 0.45, 'Calm', 91),
(2, 19.5, 16.00, 0.95, 'Slight', 76),
(3, 18.0, 11.50, 0.50, 'Calm', 89),
(4, 18.5, 12.40, 0.60, 'Calm', 85),
(5, 19.0, 15.20, 0.90, 'Slight', 78),
(6, 17.5, 9.80, 0.40, 'Calm', 93),
(7, 18.2, 13.00, 0.65, 'Calm', 84),
(8, 18.7, 14.50, 0.80, 'Slight', 80),
(9, 20.2, 24.50, 1.80, 'Moderate', 52),
(10, 18.9, 14.00, 0.75, 'Slight', 82);


