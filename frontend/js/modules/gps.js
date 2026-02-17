app.gps = {
    locate: () => {
        const status = document.getElementById('location-status');
        if (!status) return;

        status.textContent = 'Locating...';
        if (!navigator.geolocation) return status.textContent = 'GPS not supported';

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                const { latitude, longitude } = pos.coords;
                app.map.updateMarker(latitude, longitude);
                status.textContent = `Locked: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            },
            () => status.textContent = 'Location failed.',
            { enableHighAccuracy: true }
        );
    },

    updateInputs: (lat, lng) => {
        const latInput = document.getElementById('latitude') || document.getElementById('lat');
        const lngInput = document.getElementById('longitude') || document.getElementById('lng');
        if (latInput) latInput.value = lat;
        if (lngInput) lngInput.value = lng;
    }
};
