USE seafinder;

-- 1. Tests UNIQUE constraint (Fails: Duplicate wilaya code '16')
INSERT INTO wilayas (code, name_ar, name_en, name_fr) 
VALUES ('16', 'الجزائر 2', 'Algiers 2', 'Alger 2');

-- 2. Tests UNIQUE constraint (Fails: 'Plage Sidi Fredj' already exists in Algiers wilaya_id=4)
INSERT INTO marine_zones (name, zone_type, latitude, longitude, wilaya_id) 
VALUES ('Plage Sidi Fredj', 'beach', 36.7642000, 2.8455000, 4);

-- 3. Tests ENUM constraint (Fails: 'river' is not an allowed zone_type)
INSERT INTO marine_zones (name, zone_type, latitude, longitude, wilaya_id) 
VALUES ('Oued Harrach', 'river', 36.7300000, 3.1300000, 4);

-- 4. Tests CHECK constraint (Fails: fishing_score 105 is outside 0-100)
UPDATE weather_cache SET fishing_score = 105 WHERE zone_id = 1;

-- 5. Tests FOREIGN KEY constraint (Fails: fish_id 99 does not exist)
INSERT INTO zone_fish (zone_id, fish_id, abundance_level, best_time_of_day) 
VALUES (1, 99, 'high', 'morning');