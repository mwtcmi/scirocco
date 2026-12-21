// 799 Motorsport site stats. No cookies and nothing about the visitor is stored: each event adds one to a daily
// total (page, event, label, where the visit came from, phone or computer) in the leaderboard Worker's database.
// Owner devices: open any page with ?me=1 once to leave that device out (?me=0 undoes it).
// Pages can send their own events with window.t799('event', 'label').
// GA4: set GA_ID to the Measurement ID (G-...) to also send page views and the same events to Google Analytics.
(function () {
  var API = 'https://scirocco799-leaderboard.mr-mikewhite.workers.dev/api/t', GA_ID = 'G-X2Z5JZL866';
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

  // New or returning: a small marker on this device (not a cookie) remembers that it has visited before.
  var visitor = ss('vis799');
  if (!visitor) { visitor = ls('seen799') ? 'returning' : 'new'; ss('vis799', visitor); ls('seen799', '1') }

  var send = function (e, label) {
    if (off) return;
    try {
      fetch(API, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ e: e, p: page(location.pathname), l: String(label || '').slice(0, 100), s: source, d: device, r: visitor }) }).catch(function () { });
    } catch (x) { }
    if (GA_ID && e !== 'view' && window.gtag) gtag('event', e, { label: String(label || '') });
  };
  window.t799 = send;

  // Google Analytics with Consent Mode: no Google cookies until the visitor taps "Allow" on the cookie banner.
  // Before that (or after "No thanks") Google only gets cookieless pings. The 799 counter above needs no consent.
  var consent = ls('consent799');
  if (GA_ID && !off) {
    window.dataLayer = window.dataLayer || []; window.gtag = function () { dataLayer.push(arguments) };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: consent === 'yes' ? 'granted' : 'denied' });
    var g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(g);
    gtag('js', new Date()); gtag('config', GA_ID);
  }
  var setConsent = function (yes) {
    ls('consent799', yes ? 'yes' : 'no'); consent = yes ? 'yes' : 'no';
    if (window.gtag) gtag('consent', 'update', { analytics_storage: yes ? 'granted' : 'denied' });
    send('consent', consent);
    var b = document.getElementById('cookie799'); if (b) b.remove();
  };
  // Cookie banner: small card at the bottom. Not on the full-screen games. window.t799cookies() opens it again.
  var banner = function () {
    if (document.getElementById('cookie799') || !document.body) return;
    var st = document.createElement('style');
    st.textContent = '#cookie799{position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:520px;margin:0 auto;background:#0b0b0b;color:#ddd;border:1px solid #2b2b2b;border-left:3px solid #20C933;padding:16px 16px 14px;font:14px/1.5 Arial,Helvetica,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.6)}'
      + '#cookie799 b{display:block;color:#fff;font-size:11px;letter-spacing:.16em;text-transform:uppercase;margin-bottom:4px}#cookie799 p{margin:0 0 12px}#cookie799 a{color:#20C933}'
      + '#cookie799 .r{display:flex;gap:8px;flex-wrap:wrap}#cookie799 button{min-height:42px;padding:0 18px;font:900 11px Arial,Helvetica,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;border:1px solid #20C933}'
      + '#cookie799 .y{background:#20C933;color:#050505}#cookie799 .n{background:none;color:#fff;border-color:#555}';
    var d = document.createElement('div'); d.id = 'cookie799'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Cookies');
    d.innerHTML = '<b>Cookies</b><p>We\'d like to use Google Analytics cookies to see how the site is used. Our own visit counts work without them. <a href="/privacy#stats">Privacy</a></p><div class="r"><button type="button" class="y">Allow</button><button type="button" class="n">No thanks</button></div>';
    d.querySelector('.y').onclick = function () { setConsent(true) }; d.querySelector('.n').onclick = function () { setConsent(false) };
    document.head.appendChild(st); document.body.appendChild(d);
  };
  window.t799cookies = banner;
  if (GA_ID && !off && !consent && !/^\/(mountain-run|the-run)/.test(location.pathname)) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', banner); else banner();
  }

  // Pages that don't exist (404.html sets t799notfound): count where the broken link was, not a page view.
  if (window.t799notfound) {
    var from = '';
    try { from = document.referrer ? (function (u) { return u.hostname === location.hostname ? 'from ' + page(u.pathname) : 'from ' + u.hostname.replace(/^www\./, '') })(new URL(document.referrer)) : 'typed or bookmarked' } catch (x) { }
    send('notfound', from);
  } else send('view');

  // How far down the page people get (25/50/75/100%), on pages taller than the screen.
  var marks = [25, 50, 75, 100], hit = {};
  var onScroll = function () {
    var h = document.documentElement.scrollHeight - innerHeight;
    if (h < innerHeight * .3) return;
    var pct = (scrollY / h) * 100;
    marks.forEach(function (m) { if (!hit[m] && pct >= m - 2) { hit[m] = 1; send('scroll', String(m)) } });
  };
  addEventListener('scroll', function () { clearTimeout(onScroll.t); onScroll.t = setTimeout(onScroll, 250) }, { passive: true });

  // Time on page, in broad groups, sent once when the page is hidden or left.
  var t0 = Date.now(), timed = false;
  var leave = function () {
    if (timed || window.t799notfound) return; timed = true;
    var sec = (Date.now() - t0) / 1000;
    send('time', sec < 10 ? 'under 10s' : sec < 30 ? '10-30s' : sec < 60 ? '30s-1m' : sec < 180 ? '1-3m' : sec < 600 ? '3-10m' : '10m+');
  };
  addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave() });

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
