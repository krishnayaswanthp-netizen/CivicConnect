app.data = {
    fetchRealData: () => {
        fetch('/api/issues')
            .then(res => res.json())
            .then(data => {
                app.state.issues = data;
                if (app.state.view === 'admin') app.admin.renderBoard(app.state.issues);
            })
            .catch(console.error);
    }
};
