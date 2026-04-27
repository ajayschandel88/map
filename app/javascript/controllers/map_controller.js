// import { Controller } from "@hotwired/stimulus"

// export default class extends Controller {
//   static values = { lat: Number, lng: Number }

//   connect() {
//     // Check if coordinates exist
//     if (!this.latValue || !this.lngValue) return;

//     // Initialize the map on the element this controller is attached to
//     this.map = L.map(this.element).setView([this.latValue, this.lngValue], 13);

//     // Load OpenStreetMap tiles
//     L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
//       attribution: '© OpenStreetMap'
//     }).addTo(this.map);

//     // Add a marker at the coordinates
//     L.marker([this.latValue, this.lngValue]).addTo(this.map)
//       .bindPopup(`<b>${this.element.dataset.name}</b>`)
//       .openPopup();
//   }

//   disconnect() {
//     if (this.map) {
//       this.map.remove();
//     }
//   }
// }

// import { Controller } from "@hotwired/stimulus"

// export default class extends Controller {
//   static values = { 
//     lat: Number, 
//     lng: Number,
//     shopLat: Number, // Your fixed location
//     shopLng: Number 
//   }

//   connect() {
//     this.initMap()
//   }

//   initMap() {
//     // 1. Initialize Map
//     this.map = L.map(this.element).setView([this.latValue, this.lngValue], 13);

//     L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
//       attribution: '© OpenStreetMap'
//     }).addTo(this.map);

//     // 2. Add Routing Logic
//     // This will draw a line from Point A (Shop) to Point B (Customer)
//     L.Routing.control({
//       waypoints: [
//         L.latLng(this.shopLatValue, this.shopLngValue), // Start
//         L.latLng(this.latValue, this.lngValue)          // End
//       ],
//       lineOptions: {
//         styles: [{ color: 'blue', opacity: 0.6, weight: 6 }]
//       },
//       routeWhileDragging: true,
//       show: true // Set to false if you want to hide the text instructions
//     }).addTo(this.map);

//     // Fix for hidden map issues
//     setTimeout(() => { this.map.invalidateSize() }, 200);
//   }

//   disconnect() {
//     if (this.map) { this.map.remove() }
//   }
// }


import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["distance", "duration", "latInput", "lngInput"]
  static values = { 
    allPoints: Array,
    source: Object,
    target: Object 
  }

  connect() {
    this.initMap()
  }

  initMap() {
    const mapDiv = this.element.querySelector('#map-container') || this.element
    this.map = L.map(mapDiv).setView([23.7045, 76.0215], 16);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(this.map);

    // MODE: INDEX - Show all markers
    if (this.hasAllPointsValue) {
      this.allPointsValue.forEach(p => {
        L.marker([p.latitude, p.longitude])
          .addTo(this.map)
          .bindPopup(`<b>${p.name}</b><br>${p.address}`);
      });
    }

    // MODE: SHOW - Routing & Distance
    if (this.hasSourceValue && this.hasTargetValue) {
      const routing = L.Routing.control({
        waypoints: [
          L.latLng(this.sourceValue.lat, this.sourceValue.lng),
          L.latLng(this.targetValue.lat, this.targetValue.lng)
        ],
        lineOptions: { styles: [{ color: '#1a73e8', weight: 6 }] },
        addWaypoints: false,
        show: false
      }).addTo(this.map);

      routing.on('routesfound', (e) => {
        const summary = e.routes[0].summary;
        if (this.hasDistanceTarget) this.distanceTarget.innerText = (summary.totalDistance / 1000).toFixed(2) + " KM";
        if (this.hasDurationTarget) this.durationTarget.innerText = Math.round(summary.totalTime / 60) + " Mins";
      });
    }

    setTimeout(() => { this.map.invalidateSize() }, 400);
  }

  // FEATURE: Geolocation
  findMe(event) {
    event.preventDefault();
    const btn = event.currentTarget;
    btn.innerText = "Locating...";
    
    navigator.geolocation.getCurrentPosition((pos) => {
      this.latInputTarget.value = pos.coords.latitude.toFixed(6);
      this.lngInputTarget.value = pos.coords.longitude.toFixed(6);
      btn.innerText = "📍 Location Set";
    }, (err) => { alert(err.message); btn.innerText = "Try Again"; });
  }

  disconnect() {
    if (this.map) this.map.remove();
  }
}