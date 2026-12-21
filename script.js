
// ===============================
// PAGE NAVIGATION
// ===============================

function showPage(pageId) {

    const pages = ["home", "stations", "map", "features", "optimization"];

    pages.forEach(function(id) {

        const page = document.getElementById(id);

        if (page) {
            page.style.display = "none";
        }

    });

    const selectedPage = document.getElementById(pageId);

    if (selectedPage) {
        selectedPage.style.display = "block";
    }

    // Refresh map size when Map page is opened

    if (pageId === "map" && window.chargingMap) {
        setTimeout(function() {
            window.chargingMap.invalidateSize();
        }, 100);
    }

    window.scrollTo(0, 0);
}


// ===============================
// MAIN FUNCTION
// ===============================

document.addEventListener("DOMContentLoaded", function() {

    showPage("home");


    // ===============================
    // CHARGING STATION SEARCH
    // ===============================

    const searchInput = document.getElementById("searchStation");

    if (searchInput) {

        searchInput.addEventListener("input", function() {

            const searchValue = searchInput.value.toLowerCase();

            const stations = document.querySelectorAll(".station-card");

            stations.forEach(function(station) {

                const stationDetails = station.innerText.toLowerCase();

                station.style.display =
                    stationDetails.includes(searchValue) ? "block" : "none";

            });

        });

    }


    // ===============================
    // SMART DEMAND OPTIMIZATION
    // ===============================

    const stationCards = document.querySelectorAll(".station-card");

    const optimizationContainer =
        document.querySelector(".optimization-container");

    const recommendation =
        document.querySelector(".recommendation");

    let stationData = [];

    stationCards.forEach(function(card) {

        const details = card.innerText;

        const name = details.match(/EV Station \d+/);
        const location = details.match(/📍\s*(.+)/);
        const speed = details.match(/Speed:\s*(\d+)/);
        const points = details.match(/Available Points:\s*(\d+)/);
        const cost = details.match(/Cost:\s*₹(\d+)/);

        if (name && location && speed && points && cost) {

            stationData.push({

                name: name[0],
                location: location[1].trim(),
                speed: Number(speed[1]),
                points: Number(points[1]),
                cost: Number(cost[1])

            });

        }

    });


    if (optimizationContainer && recommendation) {

        optimizationContainer.innerHTML = "";

        stationData.forEach(function(station) {

            let demand;
            let demandClass;

            if (station.points === 0) {
                demand = "UNAVAILABLE";
                demandClass = "high-demand";

            } else if (station.points === 1) {
                demand = "HIGH";
                demandClass = "high-demand";

            } else if (station.points === 2) {
                demand = "MEDIUM";
                demandClass = "medium-demand";

            } else {
                demand = "LOW";
                demandClass = "low-demand";
            }

            const card = document.createElement("div");

            card.className = "optimization-card";

            card.innerHTML = `
                <h3>${station.name}</h3>
                <p>📍 ${station.location}</p>
                <p>⚡ Speed: ${station.speed} kW</p>
                <p>🔌 Available Points: ${station.points}</p>
                <p>💰 Cost: ₹${station.cost}/kWh</p>
                <p>Demand Level:</p>
                <span class="${demandClass}">${demand}</span>
            `;

            optimizationContainer.appendChild(card);

        });


        // Find the best available station

        const availableStations = stationData.filter(function(station) {
            return station.points > 0;
        });


        availableStations.sort(function(a, b) {

            if (b.points !== a.points) {
                return b.points - a.points;
            }

            if (b.speed !== a.speed) {
                return b.speed - a.speed;
            }

            return a.cost - b.cost;

        });


        // Display recommendation

        if (availableStations.length > 0) {

            const bestStation = availableStations[0];

            recommendation.innerHTML = `
                <h3>⭐ Recommended Station</h3>

                <h2>${bestStation.name} – ${bestStation.location}</h2>

                <p>⚡ Charging Speed: ${bestStation.speed} kW</p>

                <p>🔌 Available Points: ${bestStation.points}</p>

                <p>💰 Cost: ₹${bestStation.cost}/kWh</p>

                <p>
                    This station is recommended because it has
                    the highest available charging points,
                    with speed and cost used to break ties.
                </p>
            `;

        } else {

            recommendation.innerHTML = `
                <h3>⚠️ No Stations Available</h3>
                <p>Currently, no charging points are available.</p>
            `;

        }

    }


    // ===============================
    // INTERACTIVE CHARGING STATION MAP
    // ===============================

    const mapElement = document.getElementById("chargingMap");

    if (mapElement && typeof L !== "undefined") {

        // Create map centered on Hyderabad

        window.chargingMap = L.map("chargingMap").setView(
            [17.3850, 78.4867], 11
        );


        // ESRI MAP TILE PROVIDER

        L.tileLayer(
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
            {
                attribution: "Tiles &copy; Esri and its data providers",
                maxZoom: 18
            }
        ).addTo(window.chargingMap);


        // Sample project coordinates
        // These are not verified real charging stations

        const mapStations = [

            { name: "EV Station 1", location: "Gachibowli", speed: 60, points: 3, cost: 15, lat: 17.4401, lng: 78.3489 },

            { name: "EV Station 2", location: "Madhapur", speed: 30, points: 1, cost: 13, lat: 17.4483, lng: 78.3915 },

            { name: "EV Station 3", location: "Kukatpally", speed: 50, points: 0, cost: 14, lat: 17.4849, lng: 78.4138 },

            { name: "EV Station 4", location: "Hitech City", speed: 60, points: 2, cost: 16, lat: 17.4435, lng: 78.3772 },

            { name: "EV Station 5", location: "Kondapur", speed: 30, points: 0, cost: 14, lat: 17.4600, lng: 78.3560 },

            { name: "EV Station 6", location: "Miyapur", speed: 50, points: 4, cost: 13, lat: 17.4968, lng: 78.3590 },

            { name: "EV Station 7", location: "Banjara Hills", speed: 40, points: 2, cost: 15, lat: 17.4156, lng: 78.4347 },

            { name: "EV Station 8", location: "Jubilee Hills", speed: 60, points: 0, cost: 17, lat: 17.4326, lng: 78.4071 },

            { name: "EV Station 9", location: "Secunderabad", speed: 30, points: 3, cost: 12, lat: 17.4399, lng: 78.4983 },

            { name: "EV Station 10", location: "LB Nagar", speed: 50, points: 1, cost: 14, lat: 17.3457, lng: 78.5522 },

            { name: "EV Station 11", location: "Kukatpally", speed: 30, points: 2, cost: 13, lat: 17.4780, lng: 78.4180 },

            { name: "EV Station 12", location: "Uppal", speed: 60, points: 1, cost: 15, lat: 17.4010, lng: 78.5590 }

        ];


        // ===============================
        // COLOURED STATION MARKERS
        // ===============================

        mapStations.forEach(function(station) {

            // Green = Available
            // Red = Unavailable

            const markerColor = station.points > 0 ? "green" : "red";

            const marker = L.circleMarker(
                [station.lat, station.lng],
                {
                    radius: 10,
                    color: markerColor,
                    fillColor: markerColor,
                    fillOpacity: 0.9,
                    weight: 2
                }
            );

            marker.addTo(window.chargingMap);

            marker.bindPopup(`
                <h3>${station.name}</h3>

                <p>📍 ${station.location}</p>

                <p>⚡ Speed: ${station.speed} kW</p>

                <p>🔌 Available Points: ${station.points}</p>

                <p>💰 Cost: ₹${station.cost}/kWh</p>

                <p>
                    <b>Status: ${station.points > 0 ? "🟢 Available" : "🔴 Unavailable"}</b>
                </p>
            `);

        });

    } else if (mapElement) {

        console.error("Leaflet library was not loaded.");

    }

});


// ===============================
// EV CHARGING COST CALCULATOR
// ===============================

function calculateCost() {

    const stationSelect = document.getElementById("stationSelect");
    const unitsInput = document.getElementById("units");
    const costResult = document.getElementById("costResult");

    const price = Number(stationSelect.value);
    const units = Number(unitsInput.value);

    if (unitsInput.value.trim() === "" || !Number.isFinite(units) || units <= 0) {

        costResult.innerHTML =
            "<p style='color:red;'>Please enter valid charging units.</p>";

        return;
    }

    const totalCost = price * units;

    costResult.innerHTML = `
        <h3>⚡ Charging Cost Details</h3>
        <p>Charging Units: ${units} kWh</p>
        <p>Price per Unit: ₹${price}</p>
        <h2>Estimated Total Cost: ₹${totalCost.toFixed(2)}</h2>
    `;

}
