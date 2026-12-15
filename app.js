const hydrate = () => {
    document.querySelectorAll('*').forEach(el => {
        const t = el.textContent;
        if(t.includes('{{')) {
            el.textContent = t.replace(/\{\{(\w+)\}\}/g, (_, k) => '[TBD]');
        }
    });
};
document.getElementById('lang-toggle').addEventListener('click', () => {
    const isAr = document.documentElement.dir === 'rtl';
    document.documentElement.dir = isAr ? 'ltr' : 'rtl';
    document.documentElement.lang = isAr ? 'en' : 'ar';
});
window.dataLayer = window.dataLayer || [];
document.querySelectorAll('[data-analytics]').forEach(el => {
    el.addEventListener('click', () => window.dataLayer.push({'event': el.dataset.analytics}));
});
window.addEventListener('load', hydrate);
