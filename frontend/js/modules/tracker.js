app.tracker = {
    init: () => {
        const [track, close, search] = ['btn-track-open', 'btn-track-close', 'btn-track-search'].map(id => document.getElementById(id));
        const modal = document.getElementById('track-modal');

        if (track && modal) track.addEventListener('click', () => modal.style.display = 'flex');
        if (close && modal) close.addEventListener('click', () => modal.style.display = 'none');
        if (search) search.addEventListener('click', app.tracker.search);
    },

    search: () => {
        const idField = document.getElementById('track-id-input');
        const resultBox = document.getElementById('track-result');
        if (!idField || !resultBox) return;

        const idInput = idField.value.trim();
        if (!idInput) return;

        resultBox.innerHTML = '<p class="text-muted">Searching database...</p>';

        fetch('/api/issues')
            .then(res => res.json())
            .then(data => {
                const ticket = data.find(t => t.id == idInput);
                if (ticket) {
                    const colors = { 'Resolved': '#10b981', 'InProgress': '#f59e0b' };
                    const statusColor = colors[ticket.status] || '#94a3b8';
                    const safeStatus = escapeHTML((ticket.status || 'Open').toString());
                    resultBox.innerHTML = `
                        <div style="background:rgba(255,255,255,0.05); padding:20px; border-radius:12px; border-left:4px solid ${statusColor}; text-align:left;">
                            <h4 style="margin:0; color:white;">#CIV-${ticket.id}: ${escapeHTML(ticket.sector)}</h4>
                            <p class="text-muted" style="font-size:0.9rem; margin:5px 0;">${escapeHTML(ticket.address_text)}</p>
                            <div style="margin-top:10px; display:flex; justify-content:space-between; align-items:center;">
                                <span style="background:${statusColor}20; color:${statusColor}; padding:4px 10px; border-radius:4px; font-size:0.8rem; font-weight:bold;">${safeStatus.toUpperCase()}</span>
                                <small style="color:#666;">${ticket.duration}</small>
                            </div>
                            <p style="margin-top:15px; font-size:1rem; color:#e2e8f0;">"${escapeHTML(ticket.description)}"</p>
                        </div>`;
                } else {
                    resultBox.innerHTML = `<p style="color:#ef4444;">? Ticket #CIV-${escapeHTML(idInput)} not found.</p>`;
                }
            })
            .catch(() => {
                resultBox.innerHTML = '<p style="color:#ef4444;">Connection Error.</p>';
            });
    }
};
