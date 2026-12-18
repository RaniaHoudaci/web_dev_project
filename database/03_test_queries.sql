USE seafinder;

-- 1. Check exact row counts (Expected: 14, 10, 6, 14, 10)
SELECT 'wilayas' AS table_name, COUNT(*) AS total FROM wilayas
UNION ALL
SELECT 'marine_zones', COUNT(*) FROM marine_zones
UNION ALL
SELECT 'fish_species', COUNT(*) FROM fish_species
UNION ALL
SELECT 'zone_fish', COUNT(*) FROM zone_fish
UNION ALL
SELECT 'weather_cache', COUNT(*) FROM weather_cache;

-- 2. Check for orphan/broken links (All 4 must return 0 rows)
SELECT z.* FROM marine_zones z LEFT JOIN wilayas w ON z.wilaya_id = w.id WHERE w.id IS NULL;
SELECT zf.* FROM zone_fish zf LEFT JOIN marine_zones z ON zf.zone_id = z.id WHERE z.id IS NULL;
SELECT zf.* FROM zone_fish zf LEFT JOIN fish_species f ON zf.fish_id = f.id WHERE f.id IS NULL;
SELECT z.id, z.name FROM marine_zones z LEFT JOIN weather_cache wc ON z.id = wc.zone_id WHERE wc.zone_id IS NULL;

-- 3. Check for duplicates & invalid GPS/scores (All 4 must return 0 rows)
SELECT code, COUNT(*) FROM wilayas GROUP BY code HAVING COUNT(*) > 1;
SELECT wilaya_id, name, COUNT(*) FROM marine_zones GROUP BY wilaya_id, name HAVING COUNT(*) > 1;
SELECT * FROM marine_zones WHERE latitude NOT BETWEEN -90 AND 90 OR longitude NOT BETWEEN -180 AND 180;
SELECT * FROM weather_cache WHERE fishing_score NOT BETWEEN 0 AND 100;

-- 4. Test full JOIN query (Returns 14 rows combining wilaya + zone + fish + weather)
SELECT
    w.name_en AS wilaya,
    z.name AS zone,
    z.zone_type,
    f.name_en AS fish,
    f.is_protected,
    zf.abundance_level,
    zf.best_time_of_day,
    wc.temp,
    wc.wind_speed,
    wc.wave_height,
    wc.sea_state,
    wc.fishing_score
FROM marine_zones z
JOIN wilayas w ON z.wilaya_id = w.id
LEFT JOIN zone_fish zf ON z.id = zf.zone_id
LEFT JOIN fish_species f ON zf.fish_id = f.id
LEFT JOIN weather_cache wc ON z.id = wc.zone_id
ORDER BY w.code, z.id;