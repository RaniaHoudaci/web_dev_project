
// 1. Create the map
const map = L.map("map").setView([36.50, 3.0], 7);

// 2. Add OpenStreetMap
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);


// 3. Fetch coastal wilayas from FastAPI
fetch("http://127.0.0.1:8000/api/locations/wilayas")
    .then(response => {
        if (!response.ok) {
            throw new Error("Could not fetch wilayas from API");
        }
        return response.json();
    })
    .then(wilayas => {

        console.log("Wilayas received from API:", wilayas.length);

        // Create a set of wilaya names
        const wilayaNames = new Set(
            wilayas.map(wilaya =>
                wilaya.name.trim().toUpperCase()
            )
        );

        // 4. Load GeoJSON data
        return fetch("assets/wilayas.geojson")
            .then(response => {
                if (!response.ok) {
                    throw new Error("Could not load GeoJSON file");
                }
                return response.json();
            })
            .then(data => {

                // Select coastal wilayas using API names
                const coastalFeatures = data.features.filter(feature =>
                    wilayaNames.has(
                        feature.properties.nam.trim().toUpperCase()
                    )
                );

                console.log(
                    "Coastal wilayas found:",
                    coastalFeatures.length
                );

                // 5. Draw coastal wilayas
                const coastalLayer = L.geoJSON(coastalFeatures, {

                    style: {
                        color: "#2f4fa8",
                        weight: 2,
                        fillColor: "#6da5e8",
                        fillOpacity: 0.25
                    },

                    onEachFeature: (feature, layer) => {

                        const wilaya = wilayas.find(item =>
                            item.name.trim().toUpperCase() ===
                            feature.properties.nam.trim().toUpperCase()
                        );

                        if (wilaya) {
                            layer.bindTooltip(
                                `${wilaya.name} - ${wilaya.name_ar}`
                            );
                        }
                    }

                }).addTo(map);

                console.log(
                    "Wilayas connected to GeoJSON:",
                    coastalFeatures.length
                );

            });
    })
    .catch(error => {
        console.error("Map data error:", error);
    });
