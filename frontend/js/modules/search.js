app.search = {
    timeout: null,

    init: () => {
        const input = document.getElementById('search-input');
        const btn = document.getElementById('btn-search');
        let list = document.getElementById('suggestions-list');

        if (!list && input) {
            list = document.createElement('div');
            list.id = 'suggestions-list';
            list.style.display = 'none';
            list.style.position = 'absolute';
            list.style.top = '100%';
            list.style.left = '0';
            list.style.width = '100%';
            list.style.zIndex = '1000';

            input.parentNode.style.position = 'relative';
            input.parentNode.appendChild(list);
        }

        if (input) {
            input.addEventListener('input', (e) => {
                clearTimeout(app.search.timeout);
                app.search.timeout = setTimeout(() => app.search.suggest(e.target.value), 300);
            });

            document.addEventListener('click', (e) => {
                if (e.target !== input && list) list.style.display = 'none';
            });

            if (btn) btn.addEventListener('click', () => app.search.run(input.value));
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    app.search.run(input.value);
                    if (list) list.style.display = 'none';
                }
            });
        }
    },

    suggest: (query) => {
        const list = document.getElementById('suggestions-list');
        if (!list) return;
        if (!query || query.length < 3) return list.style.display = 'none';

        fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`)
            .then(res => res.json())
            .then(data => {
                list.innerHTML = '';
                if (data.features?.length > 0) {
                    list.style.display = 'block';
                    data.features.forEach(item => {
                        const div = document.createElement('div');
                        const label = [item.properties.name, item.properties.city, item.properties.state, item.properties.country]
                            .filter(Boolean).join(', ');

                        div.textContent = label;
                        div.addEventListener('click', () => {
                            app.map.updateMarker(item.geometry.coordinates[1], item.geometry.coordinates[0]);
                            document.getElementById('search-input').value = label;
                            list.style.display = 'none';
                        });
                        list.appendChild(div);
                    });
                } else {
                    list.style.display = 'none';
                }
            })
            .catch(console.error);
    },

    run: (query) => {
        if (!query) return;
        fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}`)
            .then(res => res.json())
            .then(data => {
                if (data?.length > 0) app.map.updateMarker(parseFloat(data[0].lat), parseFloat(data[0].lon));
            });
    }
};
