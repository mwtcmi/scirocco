// 799 Motorsport site stats. No cookies and nothing about the visitor is stored: each event adds one to a daily
// total (page, event, label, where the visit came from, phone or computer) in the leaderboard Worker's database.
// Owner devices: open any page with ?me=1 once to leave that device out (?me=0 undoes it).
// Pages can send their own events with window.t799('event', 'label').
// GA4: set GA_ID to the Measurement ID (G-...) to also send page views and the same events to Google Analytics.
(function () {
  var API = 'https://scirocco799-leaderboard.mr-mikewhite.workers.dev/api/t', GA_ID = '';
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch (e) { } };
  var ss = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v) } catch (e) { } };
  var q = new URLSearchParams(location.search), me = q.get('me');
  if (me === '1') { ls('me799', '1'); ls('rt-me', '1') }
  if (me === '0') { ls('me799', null); ls('rt-me', null) }
  var off = ls('me799') || ls('rt-me') || navigator.webdriver || !/(^|\.)799motorsport\.com$/.test(location.hostname);
  var page = function (p) { return (p || '/').replace(/index\.html$/, '').replace(/\.html$/, '') || '/' };
  var device = (window.matchMedia && matchMedia('(pointer:coarse)').matches) ? 'mobile' : 'desktop';

  // Where this visit came from, decided on the first page and kept for the rest of the visit.
  var source = ss('src799');
  if (!source) {
    var tag = (q.get('src') || q.get('utm_source') || '').toLowerCase().replace(/[^\w.-]/g, '').slice(0, 30), host = '';
    tag = { ig: 'instagram', fb: 'facebook', yt: 'youtube' }[tag] || tag;
    try { host = document.referrer ? new URL(document.referrer).hostname.replace(/^(www|m|l|lm)\./, '') : '' } catch (e) { }
    source = tag || (!host ? 'direct' : /(^|\.)(799motorsport|scirocco799)\.com$/.test(host) ? 'direct'
      : /instagram/.test(host) ? 'instagram' : /facebook|fb\.com/.test(host) ? 'facebook' : /google\./.test(host) ? 'google'
      : /bing\./.test(host) ? 'bing' : /duckduckgo/.test(host) ? 'duckduckgo' : /youtube|youtu\.be/.test(host) ? 'youtube'
      : /reddit/.test(host) ? 'reddit' : /t\.co$|twitter|x\.com/.test(host) ? 'x' : host.slice(0, 30));
    ss('src799', source);
  }

  var send = function (e, label) {
    if (off) return;
    try {
      fetch(API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ e: e, p: page(location.pathname), l: String(label || '').slice(0, 100), s: source, d: device }) }).catch(function () { });
    } catch (x) { }
    if (GA_ID && e !== 'view' && window.gtag) gtag('event', e, { label: String(label || '') });
  };
  window.t799 = send;

  if (GA_ID && !off) {
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(g);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments) }; gtag('js', new Date()); gtag('config', GA_ID);
  }

  send('view');

  // Links: other sites, phone and email count as "out"; links within the site count as "click" with where they go.
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest && ev.target.closest('a[href],[data-track]');
    if (!el) return;
    if (el.hasAttribute('data-track')) return send('click', el.getAttribute('data-track'));
    var href = el.getAttribute('href') || '';
    if (/^tel:/i.test(href)) return send('out', 'phone');
    if (/^mailto:/i.test(href)) return send('out', 'email');
    if (/^(#|javascript:)/i.test(href)) return;
    try {
      var u = new URL(href, location.href);
      if (!/^https?:$/.test(u.protocol)) return;
      if (u.hostname === location.hostname || /(^|\.)(799motorsport|scirocco799)\.com$/.test(u.hostname)) send('click', page(u.pathname));
      else send('out', (u.hostname.replace(/^www\./, '') + u.pathname.split('/').slice(0, 2).join('/')).replace(/\/$/, ''));
    } catch (x) { }
  }, true);
})();
