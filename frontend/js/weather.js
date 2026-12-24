const API_URL = "http://127.0.0.1:8000";
/* ==================================
   SEAFINDER - WEATHER CHARTS
================================== */

// Font settings
Chart.defaults.font.family = "Patrick Hand";
Chart.defaults.font.size = 14;
Chart.defaults.color = "#2f4fa8";

// Time labels
const hours = [
    "8 AM",
    "10 AM",
    "12 PM",
    "2 PM",
    "4 PM",
    "6 PM"
];

// ==================================
// TEMPERATURE CHART
// ==================================

const temperatureCanvas =
    document.getElementById("temperatureChart");
let temperatureChart;
temperatureChart = new Chart(temperatureCanvas, {
    type: "line",

    data: {
        labels: ["Current"],

        datasets: [{
            label: "Temperature (°C)",

            data: [],

            borderColor: "#2f4fa8",
            backgroundColor: "rgba(47, 79, 168, 0.15)",

            borderWidth: 3,

            pointBackgroundColor: "#2f4fa8",
            pointBorderColor: "#2f4fa8",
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
});


// ==================================
// WAVE HEIGHT CHART
// ==================================

const waveCanvas =
    document.getElementById("waveChart");

let waveChart = new Chart(waveCanvas, {
    type: "bar",

    data: {
        labels: hours,

        datasets: [{
            label: "Wave Height (m)",

            data: [0.3, 0.4, 0.5, 0.6, 0.5, 0.4],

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
                min: 0,
                max: 0.8,

                ticks: {
                    stepSize: 0.2
                },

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
});
// ==================================
// FETCH REAL MARINE DATA
// ==================================

async function getMarineData() {
    try {
        const response = await fetch(
            "https://marine-api.open-meteo.com/v1/marine?latitude=36.791664&longitude=2.4583435&hourly=wave_height,sea_surface_temperature&forecast_days=1&timezone=auto"
        );

        if (!response.ok) {
            throw new Error("Marine API request failed");
        }

        const data = await response.json();

        console.log("REAL MARINE DATA:", data);

        const waves = data.hourly.wave_height;
        const temperatures = data.hourly.sea_surface_temperature;
        const times = data.hourly.time;

        const validWave = waves.find(value => value !== null);
        const validTemp = temperatures.find(value => value !== null);

        if (validTemp !== undefined) {
            document.getElementById("seaTemperature").textContent =
                validTemp + " °C";
        }

        if (validWave !== undefined) {
            document.getElementById("waveHeight").textContent =
                validWave + " m";

            let condition = "Calm";

            if (validWave >= 1 && validWave < 2) {
                condition = "Moderate";
            } else if (validWave >= 2) {
                condition = "Rough";
            }

            document.getElementById("seaCondition").textContent =
                condition;
        }

        const chartWaves = waves.slice(0, 6);
        const chartTimes = times.slice(0, 6);

        waveChart.data.labels = chartTimes.map(time =>
            new Date(time).toLocaleTimeString("en-US", {
                hour: "numeric"
            })
        );

        waveChart.data.datasets[0].data = chartWaves;
        waveChart.update();

    } catch (error) {
        console.error("Marine Data Error:", error);
    }
}

getMarineData();
async function getWeatherData() {
    try {
        const response = await fetch(
            "https://api.open-meteo.com/v1/forecast?latitude=36.791664&longitude=2.4583435&current=wind_speed_10m&hourly=temperature_2m&forecast_days=1&timezone=auto"
        );

        if (!response.ok) {
            throw new Error("Weather API request failed");
        }

        const weatherData = await response.json();

        // Wind speed
        document.getElementById("windSpeed").textContent =
            weatherData.current.wind_speed_10m + " km/h";

        // Temperature chart
     const currentHour = 0;

const temperatures = weatherData.hourly.temperature_2m.slice(
    currentHour,
    currentHour + 12
);

const times = weatherData.hourly.time.slice(
    currentHour,
    currentHour + 12
);

// Adjust chart scale to show temperature changes clearly
temperatureChart.options.scales.y.min =
    Math.floor(Math.min(...temperatures) - 2);

temperatureChart.options.scales.y.max =
    Math.ceil(Math.max(...temperatures) + 2);

        temperatureChart.data.labels = times.map(time =>
            new Date(time).toLocaleTimeString("en-US", {
                hour: "numeric"
            })
        );
    
        temperatureChart.data.datasets[0].data = temperatures;
        temperatureChart.update();

        console.log("REAL WEATHER DATA:", weatherData);

    } catch (error) {
        console.error("Weather Data Error:", error);
    }
}

getWeatherData();