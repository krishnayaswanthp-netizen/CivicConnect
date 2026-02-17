app.admin = {
    mapInstance: null,

    init: () => {
        const navDash = document.getElementById('nav-dashboard');
        const navMap = document.getElementById('nav-map');
        const viewDash = document.getElementById('view-dashboard');
        const viewMap = document.getElementById('view-map');

        if (navDash && navMap && viewDash && viewMap) {
            navDash.addEventListener('click', () => {
                viewDash.style.display = 'grid';
                viewMap.style.display = 'none';
                navDash.classList.add('active');
                navMap.classList.remove('active');
            });

            navMap.addEventListener('click', () => {
                viewDash.style.display = 'none';
                viewMap.style.display = 'block';
                navMap.classList.add('active');
                navDash.classList.remove('active');
                setTimeout(() => app.admin.renderMap(app.state.issues), 100);
            });
        }
    },

    renderBoard: (issues) => {
        const colPending = document.getElementById('col-pending');
        const colProgress = document.getElementById('col-progress');
        const colResolved = document.getElementById('col-resolved');

        const statOpen = document.getElementById('stat-open');
        const statProgress = document.getElementById('stat-progress');
        const statResolved = document.getElementById('stat-resolved');

        if (!colPending || !colProgress || !colResolved) return;

        colPending.innerHTML = '';
        colProgress.innerHTML = '';
        colResolved.innerHTML = '';

        let counts = { Open: 0, InProgress: 0, Resolved: 0 };

        issues.forEach(issue => {
            const cardHTML = app.admin.createCard(issue);

            if (issue.status === 'Open') {
                colPending.innerHTML += cardHTML;
                counts.Open++;
            } else if (issue.status === 'InProgress') {
                colProgress.innerHTML += cardHTML;
                counts.InProgress++;
            } else if (issue.status === 'Resolved') {
                colResolved.innerHTML += cardHTML;
                counts.Resolved++;
            }
        });

        if (statOpen) statOpen.textContent = counts.Open;
        if (statProgress) statProgress.textContent = counts.InProgress;
        if (statResolved) statResolved.textContent = counts.Resolved;
    },

    createCard: (issue) => {
        const safeSector = escapeHTML(issue.sector || 'General');
        const safeUrgency = escapeHTML(issue.urgency || 'Unverified');
        const safeDescription = escapeHTML(issue.description || '');
        const safeAddress = escapeHTML(issue.address_text || 'No Location');

        let badgeStyle = 'background:rgba(255,255,255,0.1); color:#94a3b8; border:1px solid rgba(255,255,255,0.1);';

        if (issue.urgency === 'Critical Danger') {
            badgeStyle = 'background:rgba(239, 68, 68, 0.2); color:#f87171; border:1px solid rgba(239, 68, 68, 0.3);';
        }
        if (issue.urgency === 'Minor Nuisance') {
            badgeStyle = 'background:rgba(16, 185, 129, 0.2); color:#34d399; border:1px solid rgba(16, 185, 129, 0.3);';
        }

        let imgHTML = '';
        if (
            issue.image_url &&
            issue.image_url.length > 50 &&
            (issue.image_url.startsWith('data:image/') ||
                issue.image_url.startsWith('http://') ||
                issue.image_url.startsWith('https://'))
        ) {
            const safeImageUrl = escapeHTML(issue.image_url);
            imgHTML = `<div style="height:120px; background:url('${safeImageUrl}') center/cover; border-radius:8px; margin:10px 0;"></div>`;
        }

        return `
            <div style="background:#1e293b; padding:15px; border-radius:12px; margin-bottom:15px; border:1px solid #334155; transition:transform 0.2s;">
                <div style="display:flex; justify-content:space-between; margin-bottom:10px;">
                    <span style="background:rgba(255,255,255,0.05); padding:4px 8px; border-radius:6px; font-size:0.7rem; color:#94a3b8;">${safeSector}</span>
                    <span style="${badgeStyle} padding:4px 8px; border-radius:6px; font-size:0.7rem; font-weight:bold;">${safeUrgency}</span>
                </div>
                <div style="font-size:1rem; font-weight:bold; color:white;">#CIV-${issue.id}</div>
                ${imgHTML}
                <div style="color:#cbd5e1; font-size:0.9rem; margin-bottom:10px; line-height:1.4;">${safeDescription}</div>
                <div style="font-size:0.8rem; color:#64748b; display:flex; align-items:center; gap:5px; border-top:1px solid #334155; padding-top:10px;">
                    <i>[loc]</i> ${safeAddress}
                </div>
            </div>
        `;
    },

    renderMap: (issues) => {
        const mapEl = document.getElementById('admin-map');
        if (!mapEl) return;

        if (!app.admin.mapInstance) {
            app.admin.mapInstance = L.map('admin-map').setView([17.3850, 78.4867], 12);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(app.admin.mapInstance);
        }

        app.admin.mapInstance.invalidateSize();

        app.admin.mapInstance.eachLayer((layer) => {
            if (layer instanceof L.Marker) app.admin.mapInstance.removeLayer(layer);
        });

        issues.forEach(issue => {
            const lat = Number(issue.lat);
            const lng = Number(issue.lng);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
            if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return;

            L.marker([lat, lng])
                .addTo(app.admin.mapInstance)
                .bindPopup(`<b>#CIV-${issue.id}</b><br>${escapeHTML(issue.description || '')}`);
        });
    }
};
