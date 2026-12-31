
const API_BASE = "http://127.0.0.1:8000/api";

// Fallback preview data if weather API is unreachable of offline 
const PREVIEW_WEATHER = {
  temp: 18.0,
  wind_speed: 14.0,
  wave_height: 0.8,
  sea_state: "Calm",
  fishing_score: 82
};

// Placeholder until work pushes routers/fish.py or when its offline 
const PREVIEW_FISH = [
  { id: 1, name_en: "European Sardine", abundance_level: "high", best_time_of_day: "morning" },
  { id: 2, name_en: "Gilt-head Bream", abundance_level: "medium", best_time_of_day: "afternoon" },
  { id: 3, name_en: "European Seabass", abundance_level: "low", best_time_of_day: "night" }
];

// Turn fishing_score into the banner color & text (matches style.css colors)
function getFishingStatus(score) {
  if (score >= 70) {
    return {
      title: "Great day to fish",
      desc: "Calm wind and good sea state.",
      bg: "var(--good)"
    };
  }
  if (score >= 40) {
    return {
      title: "Caution: moderate conditions",
      desc: "Check wind and wave height before going out.",
      bg: "var(--warn)"
    };
  }
  return {
    title: "Not recommended",
    desc: "Strong wind or rough sea conditions.",
    bg: "var(--bad)"
  };
}

// Convert Open-Meteo WMO weather_code into a readable condition
function weatherCodeToText(code) {
  if (code === 0) return "Clear sky";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy";
  if (code <= 67) return "Rainy";
  if (code <= 77) return "Snowy";
  if (code <= 82) return "Showers";
  if (code >= 95) return "Thunderstorm";
  return "Calm";
}

// Simple fishing score estimate from live wind speed for when its offline
function scoreFromWind(windSpeed) {
  if (windSpeed <= 18) return 85;
  if (windSpeed <= 30) return 55;
  return 25;
}

// 1. Locations - LIVE from MySQL
async function fetchLocation(search, zoneId) {
  // Case A: Opened from the Map (?zone_id=...)
  if (zoneId) {
    const res = await fetch(`${API_BASE}/locations/fishing-areas`);
    if (!res.ok) return null;
    const areas = await res.json();
    const zone = areas.find(a => String(a.id) === String(zoneId));
    if (!zone) return null;

    return {
      title: zone.name,
      subtitle: `Type: ${zone.zone_type} • Lat ${zone.latitude}, Lon ${zone.longitude}`,
      zoneId: zone.id,
      lat: zone.latitude,
      lon: zone.longitude
    };
  }

  // Case B: Opened from Search (?search=Oran)
  const query = (search || "Tipaza").trim();
  const res = await fetch(`${API_BASE}/locations/wilayas/search?name=${encodeURIComponent(query)}`);
  if (!res.ok) return null;
  const results = await res.json();
  if (results.length === 0) return null;

  const wilaya = results[0];

  const areaRes = await fetch(`${API_BASE}/locations/wilayas/${wilaya.id}/fishing-areas`);
  const areas = areaRes.ok ? await areaRes.json() : [];

  if (areas.length > 0) {
    const first = areas[0];
    return {
      title: `${wilaya.name_en} — ${first.name}`,
      subtitle: `${wilaya.name_ar} • ${first.zone_type} • Lat ${first.latitude}, Lon ${first.longitude}`,
      zoneId: first.id,
      lat: first.latitude,
      lon: first.longitude
    };
  }

  // Safe fallback when a wilaya has no marine zones yet (no "undefined")
  const subtitle = wilaya.code
    ? `${wilaya.name_ar} • Code ${wilaya.code}`
    : wilaya.name_ar;

  return {
    title: wilaya.name_en,
    subtitle: subtitle,
    zoneId: null,
    lat: null,
    lon: null
  };
}

// 2. Weather -LIVE from Open-Meteo via FastAPI!
async function fetchWeather(lat, lon) {
  if (lat == null || lon == null) return PREVIEW_WEATHER;

  try {
    const res = await fetch(`${API_BASE}/weather?lat=${lat}&lon=${lon}`);
    if (!res.ok) return PREVIEW_WEATHER;
    const data = await res.json();

    const windSpeed = data.windSpeed ?? 0;
    return {
      temp: data.temperature,
      wind_speed: windSpeed,
      wind_direction: data.windDirection || "",
      humidity: data.humidity,
      sea_state: weatherCodeToText(data.weatherCode),
      fishing_score: scoreFromWind(windSpeed)
    };
  } catch (err) {
    console.warn("Weather API unavailable, using preview:", err);
    return PREVIEW_WEATHER;
  }
}

// 3. Fish - Swap body with fetch() when ready
async function fetchFish(zoneId) {
  if (!zoneId) return PREVIEW_FISH;

  try {
    const res = await fetch(`${API_BASE}/zones/${zoneId}/fish`);
    if (!res.ok) return PREVIEW_FISH;
    const rows = await res.json();

    if (!rows.length) return [];

    // Backend returns { fish: {...}, abundance, season }
    return rows.map(row => ({
      id: row.fish.id,
      name_en: row.fish.name_en,
      abundance_level: row.abundance,
      best_time_of_day: row.fish.best_time
    }));
  } catch (err) {
    console.warn("Fish API unavailable, using preview:", err);
    return PREVIEW_FISH;
  }
}


// 3. Marine- LIVE wave height, sea state & fishing score
async function fetchMarine(zoneId) {
  if (!zoneId) return null;

  try {
    const res = await fetch(`${API_BASE}/marine/${zoneId}`);
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn("Marine API unavailable, falling back to weather score:", err);
    return null;
  }
}

// heart core of the dashboared

async function loadDashboard() {
  const params = new URLSearchParams(window.location.search);
  const search = params.get("search");
  const zoneId = params.get("zone_id");

  let activeZoneId = zoneId || 1;
  let lat = null;
  let lon = null;

  try {
    const location = await fetchLocation(search, zoneId);
    if (location) {
      document.getElementById("zone-name").textContent = location.title;
      document.getElementById("zone-subtitle").textContent = location.subtitle;
      if (location.zoneId) activeZoneId = location.zoneId;
      lat = location.lat;
      lon = location.lon;
    } else {
      document.getElementById("zone-name").textContent = search || "Not found";
      document.getElementById("zone-subtitle").textContent = "Location not found in API.";
    }
  } catch (err) {
    console.error("Failed to fetch from FastAPI:", err);
    document.getElementById("zone-name").textContent = search || "Offline";
    document.getElementById("zone-subtitle").textContent = "Could not reach backend.";
  }

  

const [weather, marine, fishList] = await Promise.all([
    fetchWeather(lat, lon),
    fetchMarine(activeZoneId),
    fetchFish(activeZoneId)
  ]);







  // Prefer live marine score & sea state when available
  const fishingScore = marine?.fishing_score ?? weather.fishing_score;
  const seaState = marine?.sea_state ?? weather.sea_state;
  const windSpeed = marine?.wind_speed ?? weather.wind_speed;

  const status = getFishingStatus(fishingScore);
  const windText = weather.wind_direction
    ? `${windSpeed} km/h ${weather.wind_direction}`
    : `${windSpeed} km/h`;

  document.getElementById("status-banner").style.background = status.bg;
  document.getElementById("status-title").textContent = status.title;
  document.getElementById("status-desc").textContent = marine?.wave_height != null
    ? `${status.desc} Wave height: ${marine.wave_height} m.`
    : status.desc;
  document.getElementById("weather-condition").textContent = seaState;
  document.getElementById("weather-temp").textContent = `${weather.temp}°C`;
  document.getElementById("weather-wind").textContent = windText;





  document.getElementById("species-list").innerHTML = fishList.length
    ? fishList
        .map(f => `<li><a class="chip" href="fishing.html?fish_id=${f.id}">${f.name_en}</a></li>`)
        .join("")
    : `<li>No fish data available for this zone yet.</li>`;



}

loadDashboard();