app.wizard = {
    currentStep: 1,
    totalSteps: 6,

    init: () => {
        if (!document.getElementById('wizard-form')) return;

        app.wizard.showStep(1);
        const prev = document.getElementById('prev-btn');
        const next = document.getElementById('next-btn');

        if (prev) prev.addEventListener('click', () => app.wizard.changeStep(-1));
        if (next) next.addEventListener('click', () => app.wizard.changeStep(1));
    },

    changeStep: (n) => {
        if (n === 1 && !app.wizard.validateStep(app.wizard.currentStep)) return;
        app.wizard.showStep(app.wizard.currentStep + n);
    },

    showStep: (n) => {
        if (n < 1 || n > app.wizard.totalSteps) return;

        app.wizard.currentStep = n;
        document.querySelectorAll('.wizard-step').forEach(el => el.classList.add('hidden-step'));

        const currentStepEl = document.getElementById(`step-${n}`);
        if (currentStepEl) currentStepEl.classList.remove('hidden-step');

        const progressBar = document.getElementById('progress-bar');
        if (progressBar) progressBar.style.width = `${(n / app.wizard.totalSteps) * 100}%`;

        const [prevBtn, nextBtn, submitBtn] = ['prev-btn', 'next-btn', 'submit-btn'].map(id => document.getElementById(id));
        if (prevBtn) prevBtn.style.visibility = (n === 1) ? 'hidden' : 'visible';

        if (n === app.wizard.totalSteps) {
            if (nextBtn) nextBtn.classList.add('hidden-step');
            if (submitBtn) submitBtn.classList.remove('hidden-step');
            app.wizard.populateReview();
        } else {
            if (nextBtn) nextBtn.classList.remove('hidden-step');
            if (submitBtn) submitBtn.classList.add('hidden-step');
            if (nextBtn) nextBtn.textContent = (n === 5) ? 'Review Details' : 'Next Step';
        }

        if (n === 4) setTimeout(() => { if (app.map.instance) app.map.instance.invalidateSize(); }, 200);
    },

    validateStep: (step) => {
        const stepEl = document.getElementById(`step-${step}`);
        if (!stepEl) return true;

        const inputs = stepEl.querySelectorAll('input[required], textarea[required], select[required]');
        let valid = true;

        inputs.forEach(input => {
            if (!input.value.trim()) {
                input.style.borderColor = '#ef4444';
                valid = false;
            } else {
                input.style.borderColor = 'rgba(255,255,255,0.1)';
            }
        });

        if (!valid) alert('Please fill in all required fields.');
        return valid;
    },

    populateReview: () => {
        const form = document.getElementById('wizard-form');
        if (!form) return;

        const fd = new FormData(form);
        [['sector', 'review-sector'], ['description', 'review-desc'], ['duration', 'review-duration'], ['address_text', 'review-loc']]
            .forEach(([key, id]) => {
                const el = document.getElementById(id);
                if (el) el.textContent = fd.get(key);
            });

        const nameEl = document.getElementById('review-name');
        if (nameEl) nameEl.textContent = `${fd.get('reporter_name')} (${fd.get('region')})`;
    }
};
