app.router = {
    init: () => {
        const currentView = document.body?.dataset?.view;
        if (currentView) {
            app.state.view = currentView;
            return;
        }

        const existing = ['landing', 'report', 'admin'].find(v => document.getElementById(`${v}-page`));
        if (existing) {
            app.state.view = existing;
            return;
        }

        app.router.go('landing');
    },

    go: (viewId) => {
        document.querySelectorAll('.section-view').forEach(el => el.classList.add('hidden-section'));
        const target = document.getElementById(`${viewId}-page`);
        if (target) {
            target.classList.remove('hidden-section');
            app.state.view = viewId;
        } else {
            const pathMap = { landing: 'landing.html', report: 'report.html', admin: 'admin.html' };
            if (pathMap[viewId]) window.location.href = pathMap[viewId];
        }

        if (viewId === 'report') setTimeout(() => { if (app.map.instance) app.map.instance.invalidateSize(); }, 200);
        if (viewId === 'admin') app.data.fetchRealData();
    }
};
