let mapInstance = null;
let drawnItems = null;

// Open Map
document.getElementById("gisBtn").addEventListener("click", () => {
  document.getElementById("map").style.display = "block";

  if (!mapInstance) {
    mapInstance = L.map("map").setView([22.9734, 78.6569], 5);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "© OpenStreetMap contributors",
    }).addTo(mapInstance);

    // Initialize drawn items
    drawnItems = new L.FeatureGroup();
    mapInstance.addLayer(drawnItems);

    // Draw Control
    const drawControl = new L.Control.Draw({
      draw: { polygon: true, polyline: false, rectangle: false, circle: false, marker: false },
      edit: { featureGroup: drawnItems }
    });
    mapInstance.addControl(drawControl);

    // Polygon event
    mapInstance.on(L.Draw.Event.CREATED, function(event) {
      const layer = event.layer;
      drawnItems.addLayer(layer);

      const latlngs = layer.getLatLngs()[0];

      // Perimeter
      let perimeter = 0;
      for (let i = 0; i < latlngs.length; i++) {
        const nextIndex = (i + 1) % latlngs.length;
        perimeter += mapInstance.distance(latlngs[i], latlngs[nextIndex]);
      }

      // Area
      const area = L.GeometryUtil.geodesicArea(latlngs);

      // Show info in the floating box
      const infoBox = document.getElementById("polygon-info");
      document.getElementById("perimeter").innerText = `Perimeter: ${perimeter.toFixed(2)} m`;
      document.getElementById("area").innerText = `Area: ${area.toFixed(2)} m²`;
      infoBox.classList.remove("hidden");
    });

    // Load rainfall data
    fetch("india_rainfall.json")
      .then(res => res.json())
      .then(data => {
        data.forEach(d => {
          L.circleMarker([d.latitude, d.longitude], {
            radius: 6,
            color: "blue",
            fillColor: "rgba(135,206,250,0.6)",
            fillOpacity: 0.7,
          })
          .bindPopup(`<b>${d.district}, ${d.state}</b><br>Avg Rainfall: ${d.avg_rainfall_mm} mm`)
          .addTo(mapInstance);
        });
      });
  }
});

// Close Map
function closeMap() {
  document.getElementById("map").style.display = "none";
}

// Go to coordinates
document.getElementById("goBtn").addEventListener("click", () => {
  const lat = parseFloat(document.getElementById("lat").value);
  const lng = parseFloat(document.getElementById("lng").value);

  if (!isNaN(lat) && !isNaN(lng)) {
    L.marker([lat, lng]).addTo(mapInstance);
    mapInstance.setView([lat, lng], 15);
  } else {
    alert("Enter valid coordinates");
  }
});
