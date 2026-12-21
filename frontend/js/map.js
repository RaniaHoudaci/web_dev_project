// 1. Create the map

const map = L.map("map").setView([36.50, 3.0], 7);

// 2. Add OpenStreetMap

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19
}).addTo(map);

function normalizeWilayaName(name) {
    const normalized = name.trim().toUpperCase();

    if (normalized === "ALGIERS") {
        return "ALGER";
    }

    return normalized;
}


let fishingMarkers = [];

function showFishingAreas(wilayaId) {

    // Remove previous markers
    fishingMarkers.forEach(marker => map.removeLayer(marker));
    fishingMarkers = [];

    // Fetch fishing areas of selected wilaya
    fetch(`http://127.0.0.1:8000/api/locations/wilayas/${wilayaId}/fishing-areas`)
        .then(response => {
            if (!response.ok) {
                throw new Error("Could not fetch fishing areas");
            }

            return response.json();
        })
        .then(areas => {

            console.log("Fishing areas for wilaya:", areas);

            areas.forEach(area => {

                const marker = L.marker([
                    area.latitude,
                    area.longitude
                ]).addTo(map);

                marker.bindPopup(`
                    <strong>${area.name}</strong><br>
                    Type: ${area.zone_type}
                `);

                fishingMarkers.push(marker);
            });

        })
        .catch(error => {
            console.error("Fishing areas error:", error);
        });
}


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

        // Create a set of English wilaya names
        const wilayaNames = new Set(
            wilayas.map(wilaya =>
                normalizeWilayaName(wilaya.name_en)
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
                        normalizeWilayaName(feature.properties.nam)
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
                        normalizeWilayaName(item.name_en) ===
                        normalizeWilayaName(feature.properties.nam)
                    );

                    if (wilaya) {

                        // Show wilaya name on hover
                        layer.bindTooltip(
                            `${wilaya.name_en} - ${wilaya.name_ar}`,
                            {
                                sticky: true,
                                direction: "top"
                            }
                        );

                        // Highlight on mouse hover
                        layer.on("mouseover", function () {

                            this.setStyle({
                                color: "#142B49",
                                weight: 4,
                                fillColor: "#C5A15B",
                                fillOpacity: 0.55
                            });

                            this.bringToFront();
                        });

                        // Restore original style
                        layer.on("mouseout", function () {
                            coastalLayer.resetStyle(this);
                        });

                        // Zoom to wilaya on click
                        layer.on("click", function () {

                            map.fitBounds(this.getBounds(), {
                                padding: [30, 30]
                            });

                            showFishingAreas(wilaya.id);
                        });
                    }
                    
                }


                }).addTo(map);


                console.log(
                    "Wilayas connected to GeoJSON:",
                    coastalFeatures.length
                );

                // 6. Fetch fishing locations from database
                return fetch(
                    "http://127.0.0.1:8000/api/locations/fishing-areas"
                )

                    .then(response => {

                        if (!response.ok) {
                            throw new Error(
                                "Could not fetch fishing areas from API"
                            );
                        }

                        return response.json();
                    })

                    .then(areas => {

                        console.log(
                            "Fishing areas received:",
                            areas.length
                        );


                    
                        // 7. Display fishing locations on map
                        areas.forEach(area => {

                            const marker = L.marker([
                                area.latitude,
                                area.longitude
                            ]).addTo(map);


                            marker.bindPopup(`
                                <strong>${area.name}</strong><br>
                                Type: ${area.zone_type}
                            `);

                        });

                    });

            });

    })

    .catch(error => {

        console.error("Map data error:", error);

    });


