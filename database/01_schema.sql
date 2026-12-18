CREATE DATABASE IF NOT EXISTS seafinder
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE seafinder;




-- 1. Wilayas Table
CREATE TABLE wilayas (
id INT AUTO_INCREMENT PRIMARY KEY ,
code VARCHAR(10) NOT NULL UNIQUE,
name_ar VARCHAR(100) NOT NULL,
name_en VARCHAR(100) NOT NULL,
name_fr VARCHAR(100) NOT NULL 
);


-- 2. Marine Zones Table
CREATE TABLE marine_zones (
id INT AUTO_INCREMENT PRIMARY KEY ,
name VARCHAR(150) NOT NULL,
zone_type ENUM('port' ,'beach' ,'rocky', 'open_sea', 'bay') NOT NULL,
latitude DECIMAL(10, 7) NOT NULL,
longitude DECIMAL(10, 7) NOT NULL,
wilaya_id INT NOT NULL,
CONSTRAINT fk_zone_wilaya FOREIGN KEY (wilaya_id) REFERENCES wilayas(id) ON DELETE CASCADE,
CONSTRAINT uq_wilaya_zone_name UNIQUE (wilaya_id, name)
);


-- 3. Weather Cache Table
CREATE TABLE weather_cache (
zone_id INT PRIMARY KEY ,
temp DECIMAL (4,1) NOT NULL,
wind_speed DECIMAL (5,2) NOT NULL,
wave_height DECIMAL (4,2) NOT NULL,
sea_state VARCHAR (50) NOT NULL,
fishing_score TINYINT UNSIGNED NOT NULL,
updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
CONSTRAINT fk_weather_zone FOREIGN KEY (zone_id) REFERENCES marine_zones(id) ON DELETE CASCADE,
CONSTRAINT chk_fishing_score CHECK (fishing_score BETWEEN 0 AND 100)
);
-- 4. Fish Species Table
CREATE TABLE fish_species(
id INT AUTO_INCREMENT PRIMARY KEY , 
name_en VARCHAR(100) NOT NULL,
name_ar VARCHAR(100) NOT NULL,
name_fr VARCHAR(100) NOT NULL,
image_url VARCHAR(255),
description TEXT,
is_protected BOOLEAN NOT NULL DEFAULT FALSE,
best_season VARCHAR (100)
);

-- 5. Zone-Fish Junction Table 
CREATE TABLE zone_fish(
zone_id INT NOT NULL,
fish_id INT NOT NULL,
abundance_level ENUM('low' , 'medium','high') NOT NULL,
best_time_of_day ENUM('morning', 'afternoon', 'evening', 'night', 'all_day') NOT NULL,
PRIMARY KEY (zone_id, fish_id),
INDEX idx_zonefish_fish (fish_id),
CONSTRAINT fk_zf_zone FOREIGN KEY (zone_id) REFERENCES marine_zones(id) ON DELETE CASCADE,
CONSTRAINT fk_zf_fish FOREIGN KEY (fish_id) REFERENCES fish_species(id) ON DELETE CASCADE
);



