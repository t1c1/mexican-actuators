// Only count an opted-in public page. Never use query strings, input values or referrers.
(() => {
    const tag = document.currentScript;
    if(location.pathname!=='/')return;
    const id = tag.dataset.ga;
    if (location.origin !== 'https://' + tag.dataset.site || !/^G-[A-Z0-9]+$/.test(id)) return;
    if (navigator.globalPrivacyControl || ['yes', '1'].includes(navigator.doNotTrack)) return;
    if (document.querySelector('[data-visit-choice]')) return;
    const key = 'optional-analytics-v1';
    let enabled = false;
    try { enabled = localStorage.getItem(key) === 'yes'; } catch {}
    const panel = document.createElement('aside');
    panel.dataset.visitChoice = '';
    panel.setAttribute('aria-label', 'Optional analytics');
    panel.style.cssText = 'display:block;position:static;text-align:center;padding:14px;font:14px/1.5 system-ui;color:#243641;background:#f4f6f7;overflow-wrap:anywhere';
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.style.cssText = 'display:inline-block;width:auto;height:auto;background:transparent;color:inherit;border:0;cursor:pointer;text-decoration:underline;font:inherit;padding:6px';
    panel.append('Optional Google Analytics uses cookies to count visits. ', choice);
    document.body.append(panel);
    function render() {
        choice.textContent = enabled ? 'Turn off analytics' : 'Allow analytics';
    }
    function start() {
        if (document.getElementById('optional-ga')) return;
        window['ga-disable-' + id] = false;
        window.dataLayer = window.dataLayer || [];
        function gtag() { window.dataLayer.push(arguments); }
        gtag('consent', 'default', {analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
        gtag('js', new Date());
        gtag('config', id, {
            page_location: location.origin + (location.pathname === '/play.html' ? '/play.html' : '/'),
            page_referrer: '', page_title: location.hostname, allow_google_signals: false,
            allow_ad_personalization_signals: false, cookie_domain: location.hostname
        });
        const script = document.createElement('script');
        script.id = 'optional-ga';
        script.async = true;
        script.referrerPolicy = 'no-referrer';
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.append(script);
    }
    choice.onclick = () => {
        enabled = !enabled;
        try { localStorage.setItem(key, enabled ? 'yes' : 'no'); } catch {}
        render();
        if (enabled) { window['ga-disable-' + id] = false; start(); }
        else {
            window['ga-disable-' + id] = true;
            for (const name of ['_ga', '_ga_' + id.slice(2)]) {
                document.cookie = name + '=;Max-Age=0;Path=/;Domain=' + location.hostname;
                document.cookie = name + '=;Max-Age=0;Path=/';
            }
        }
    };
    render();
    if (enabled) { window['ga-disable-' + id] = false; start(); }
})();
