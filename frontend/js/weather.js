const API_URL = "http://127.0.0.1:8000";

// ==================================
// SEAFINDER - WEATHER & MARINE DATA
// ==================================

Chart.defaults.font.family = "Patrick Hand";
Chart.defaults.font.size = 14;
Chart.defaults.color = "#2f4fa8";

// ==================================
// TEMPERATURE CHART
// ==================================

const temperatureChart = new Chart(
    document.getElementById("temperatureChart"),
    {
        type: "line",
        data: {
            labels: [],
            datasets: [{
                label: "Temperature (°C)",
                data: [],
                borderColor: "#2f4fa8",
                backgroundColor: "rgba(47, 79, 168, 0.15)",
                borderWidth: 3,
                pointBackgroundColor: "#2f4fa8",
                pointRadius: 5,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: {
                        precision: 1
                    },
                    title: {
                        display: true,
                        text: "Temperature (°C)"
                    }
                },
                x: {
                    grid: {
                        color: "#e1e5ee"
                    }
                }
            }
        }
    }
);

// ==================================
// WAVE HEIGHT CHART
// ==================================

const waveChart = new Chart(
    document.getElementById("waveChart"),
    {
        type: "bar",
        data: {
            labels: [],
            datasets: [{
                label: "Wave Height (m)",
                data: [],
                backgroundColor: "#2f4fa8",
                borderRadius: 5,
                barPercentage: 0.65
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "Wave Height (m)"
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    }
);

// ==================================
// FORECAST HOURS
// ==================================

function getCurrentIndex(times) {
    const now = Date.now();

    const index = times.findIndex(time =>
        new Date(time + "+01:00").getTime() >= now
    );

    return index >= 0 ? index : times.length;
}

function formatHour(time) {
    return new Date(time + "+01:00").toLocaleTimeString(
        "en-US",
        {
            hour: "numeric",
            timeZone: "Africa/Algiers"
        }
    );
}

// ==================================
// GET MARINE FORECAST
// ==================================

async function getMarineData(latitude, longitude, signal) {
    try {
        const response = await fetch(
            `https://marine-api.open-meteo.com/v1/marine?latitude=${latitude}&longitude=${longitude}&hourly=wave_height&forecast_days=2&timezone=Africa%2FAlgiers`,
            { signal }
        );

        if (!response.ok) {
            throw new Error("Marine API request failed");
        }

        const data = await response.json();

        if (signal.aborted) return;

        console.log("REAL MARINE DATA:", data);

        const waves = data.hourly.wave_height;
        const times = data.hourly.time;

        const currentIndex = getCurrentIndex(times);

        const chartWaves = waves.slice(
            currentIndex,
            currentIndex + 6
        );

        const chartTimes = times.slice(
            currentIndex,
            currentIndex + 6
        );

        waveChart.data.labels =
            chartTimes.map(formatHour);

        waveChart.data.datasets[0].data =
            chartWaves;

        waveChart.update();

    } catch (error) {
        if (error.name !== "AbortError") {
            console.error("Marine Data Error:", error);
        }
    }
}

// ==================================
// GET WEATHER FORECAST
// ==================================

async function getWeatherData(latitude, longitude, signal) {
    try {
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m&forecast_days=2&timezone=Africa%2FAlgiers`,
            { signal }
        );

        if (!response.ok) {
            throw new Error("Weather API request failed");
        }

        const data = await response.json();

        if (signal.aborted) return;

        console.log("REAL WEATHER DATA:", data);

        const times = data.hourly.time;
        const temperatures = data.hourly.temperature_2m;

        const currentIndex = getCurrentIndex(times);

        const chartTimes = times.slice(
            currentIndex,
            currentIndex + 12
        );

        const chartTemperatures = temperatures.slice(
            currentIndex,
            currentIndex + 12
        );

        const validTemperatures =
            chartTemperatures.filter(
                value => Number.isFinite(value)
            );

        if (validTemperatures.length > 0) {
            temperatureChart.options.scales.y.min =
                Math.floor(Math.min(...validTemperatures) - 2);

            temperatureChart.options.scales.y.max =
                Math.ceil(Math.max(...validTemperatures) + 2);
        }

        temperatureChart.data.labels =
            chartTimes.map(formatHour);

        temperatureChart.data.datasets[0].data =
            chartTemperatures;

        temperatureChart.update();

    } catch (error) {
        if (error.name !== "AbortError") {
            console.error("Weather Data Error:", error);
        }
    }
}

// ==================================
// BEACH INFORMATION
// ==================================

function updateBeachInformation(seaState) {
    const info = document.querySelector(".sea-info p");

    if (!info) return;

    if (seaState === "Calm") {
        info.textContent =
            "The sea is relatively calm today. Always check local beach safety instructions before swimming.";

    } else if (seaState === "Moderate") {
        info.textContent =
            "Moderate waves are expected. Be careful near the sea and follow local safety instructions.";

    } else if (seaState === "Rough") {
        info.textContent =
            "The sea is rough today. Avoid swimming and follow local safety warnings.";

    } else {
        info.textContent =
            "Sea conditions are unavailable. Check local safety instructions.";
    }
}

// ==================================
// LOAD SEAFINDER BACKEND DATA
// ==================================

let activeController = null;

async function loadSeaFinderData() {

    if (activeController) {
        activeController.abort();
    }

    activeController = new AbortController();
    const signal = activeController.signal;

    const zoneId =
        document.getElementById("zoneSelect").value;

    document.getElementById("seaTemperature").textContent =
        "-- °C";

    document.getElementById("windSpeed").textContent =
        "-- km/h";

    document.getElementById("waveHeight").textContent =
        "-- m";

    document.getElementById("seaCondition").textContent =
        "Loading...";

    document.getElementById("fishingScore").textContent =
        "-- / 100";

    updateBeachInformation(null);

    temperatureChart.data.labels = [];
    temperatureChart.data.datasets[0].data = [];
    temperatureChart.update();

    waveChart.data.labels = [];
    waveChart.data.datasets[0].data = [];
    waveChart.update();

    try {
        const response = await fetch(
            `${API_URL}/api/marine/${zoneId}`,
            { signal }
        );

        if (!response.ok) {
            throw new Error("SeaFinder API request failed");
        }

        const data = await response.json();

        if (signal.aborted) return;

        console.log("SEAFINDER BACKEND DATA:", data);

        document.getElementById("seaTemperature").textContent =
            (data.sea_surface_temperature ?? "--") + " °C";

        document.getElementById("windSpeed").textContent =
            (data.wind_speed ?? "--") + " km/h";

        document.getElementById("waveHeight").textContent =
            (data.wave_height ?? "--") + " m";

        document.getElementById("seaCondition").textContent =
            data.sea_state ?? "Unavailable";

        document.getElementById("fishingScore").textContent =
            (data.fishing_score ?? "--") + " / 100";

        updateBeachInformation(data.sea_state);

        // Coordinates of the selected marine zone

        const latitude = Number(data.latitude);
        const longitude = Number(data.longitude);

        if (
            data.latitude == null ||
            data.longitude == null ||
            !Number.isFinite(latitude) ||
            !Number.isFinite(longitude)
        ) {
            throw new Error("Invalid zone coordinates");
        }

        // Update both charts

        await Promise.all([
            getMarineData(latitude, longitude, signal),
            getWeatherData(latitude, longitude, signal)
        ]);

    } catch (error) {
        if (error.name !== "AbortError") {
            console.error("SeaFinder API Error:", error);

            document.getElementById("seaCondition").textContent =
                "Unavailable";
        }
    }
}

// ==================================
// START
// ==================================

document.getElementById("zoneSelect").addEventListener(
    "change",
    loadSeaFinderData
);

loadSeaFinderData();