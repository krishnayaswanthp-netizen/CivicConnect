const escapeHTML = (str) => {
    return str ? str.replace(/[&<>'"]/g,
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag])
    ) : "";
};

const app = {
    state: { issues: [], view: 'landing', gps: { lat: null, lng: null } },

    init: () => {
        ['router', 'map', 'search', 'wizard', 'tracker', 'admin'].forEach(m => {
            if (app[m] && typeof app[m].init === 'function') app[m].init();
        });

        const locateBtn = document.getElementById('btn-locate');
        if (locateBtn) locateBtn.addEventListener('click', (e) => { e.preventDefault(); app.gps.locate(); });

        const form = document.getElementById('wizard-form');
        if (form) form.addEventListener('submit', app.forms.handleSubmit);

        const fileInput = document.querySelector('input[type="file"]');
        if (fileInput) {
            const uploadBox = fileInput.parentElement;

            fileInput.addEventListener('change', function () {
                const file = this.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        let preview = document.getElementById('preview-overlay');
                        if (!preview) {
                            preview = document.createElement('div');
                            preview.id = 'preview-overlay';
                            preview.className = 'file-preview-overlay';
                            preview.style.backgroundImage = `url(${evt.target.result})`;
                            preview.style.backgroundSize = 'cover';
                            preview.style.backgroundPosition = 'center';
                            preview.style.borderRadius = '16px';
                            preview.style.position = 'absolute';
                            preview.style.top = '0';
                            preview.style.left = '0';
                            preview.style.width = '100%';
                            preview.style.height = '100%';

                            const removeHint = document.createElement('div');
                            removeHint.innerHTML = `?? ${file.name}`;
                            removeHint.style.position = 'absolute';
                            removeHint.style.bottom = '0';
                            removeHint.style.width = '100%';
                            removeHint.style.background = 'rgba(0,0,0,0.6)';
                            removeHint.style.color = 'white';
                            removeHint.style.textAlign = 'center';
                            removeHint.style.padding = '8px';
                            removeHint.style.fontSize = '12px';
                            preview.appendChild(removeHint);

                            preview.addEventListener('click', () => fileInput.click());
                            uploadBox.appendChild(preview);
                        } else {
                            preview.style.backgroundImage = `url(${evt.target.result})`;
                            preview.querySelector('div').innerHTML = `?? ${file.name}`;
                        }
                    };
                    reader.readAsDataURL(file);
                }
            });
        }

        app.data.fetchRealData();
    }
};

window.app = app;
