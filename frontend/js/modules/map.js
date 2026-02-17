app.map = {
    instance: null,
    marker: null,

    init: () => {
        const mapEl = document.getElementById('map');
        if (!mapEl) return;

        app.map.instance = L.map('map').setView([17.3850, 78.4867], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(app.map.instance);
        app.map.instance.on('click', (e) => app.map.updateMarker(e.latlng.lat, e.latlng.lng));
    },

    updateMarker: (lat, lng) => {
        const { instance, marker } = app.map;
        if (!instance) return;

        if (marker) marker.setLatLng([lat, lng]);
        else {
            app.map.marker = L.marker([lat, lng], { draggable: true }).addTo(instance);
            app.map.marker.on('dragend', () => {
                const pos = app.map.marker.getLatLng();
                app.map.updateMarker(pos.lat, pos.lng);
            });
        }

        instance.setView([lat, lng], 16);
        app.gps.updateInputs(lat, lng);

        fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`)
            .then(res => res.json())
            .then(data => {
                const searchInput = document.getElementById('search-input');
                if (searchInput && data.display_name) searchInput.value = data.display_name;
            })
            .catch(err => console.error('Address lookup failed:', err));
    }
};
