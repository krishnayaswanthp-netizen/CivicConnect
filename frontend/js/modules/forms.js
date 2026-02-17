app.forms = {
    handleSubmit: (event) => {
        event.preventDefault();

        const btn = event.target.querySelector('button[type="submit"]');
        if (!btn) return;

        const originalText = btn.innerHTML;
        btn.textContent = 'Processing...';
        btn.disabled = true;

        const fd = new FormData(event.target);
        const file = fd.get('image');

        const sendPayload = (base64) => {
            const payload = {
                sector: fd.get('sector'),
                description: fd.get('description'),
                duration: fd.get('duration'),
                address_text: fd.get('address_text'),
                lat: parseFloat(fd.get('lat')) || 0,
                lng: parseFloat(fd.get('lng')) || 0,
                reporter_name: fd.get('reporter_name'),
                reporter_email: fd.get('reporter_email'),
                reporter_phone: fd.get('reporter_phone'),
                region: fd.get('region'),
                image_url: base64 || ''
            };

            fetch('/api/report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            })
                .then(async (res) => {
                    const data = await res.json();
                    if (!res.ok) {
                        const detail = data?.detail || data?.message || 'Unable to submit report';
                        throw new Error(detail);
                    }
                    return data;
                })
                .then((data) => {
                    alert(`SUCCESS: ${data.message}`);
                    const preview = document.getElementById('preview-overlay');
                    if (preview) preview.remove();
                    event.target.reset();
                    app.router.go('landing');
                })
                .catch(err => {
                    console.error(err);
                    alert(`Submission failed: ${err.message || 'Error connecting to server'}`);
                })
                .finally(() => {
                    btn.innerHTML = originalText;
                    btn.disabled = false;
                });
        };

        if (file && file.size > 0) {
            const reader = new FileReader();
            reader.onloadend = () => sendPayload(reader.result);
            reader.readAsDataURL(file);
        } else {
            sendPayload('');
        }
    }
};
