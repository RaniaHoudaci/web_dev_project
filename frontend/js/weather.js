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

new Chart(temperatureCanvas, {

    type: "line",

    data: {
        labels: ["Current"],

        datasets: [{
            label: "Temperature (°C)",

            data: [15.7],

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
               
               min: 0,
               max: 20,

                ticks: {
                    stepSize: 2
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

new Chart(waveCanvas, {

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
    console.log("MARINE FUNCTION STARTED");
    try {
        const response = await fetch(
            `${API_URL}/api/marine/conditions?latitude=36.791664&longitude=2.4583435`
        );

        if (!response.ok) {
            throw new Error("Marine API request failed");
        }

        const marineData = await response.json();

        console.log("REAL MARINE DATA:", marineData);

        // Get marine values
        const current = marineData.current;

        // Display sea temperature
        document.getElementById("seaTemperature").textContent =
            current.sea_surface_temperature + " °C";

        // Display sea condition
        document.getElementById("seaCondition").textContent =
            marineData.sea_state;

        // Display wave height
        document.getElementById("waveHeight").textContent =
            current.wave_height + " m";

    } catch (error) {
        console.error("Marine Data Error:", error);
    }
}

getMarineData();
