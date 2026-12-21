// The Pitwall page: one self-contained screen with four tabs. Served only after the Access sign-in check.
export const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Pitwall | 799 Motorsport</title>
<style>
:root{--black:#050505;--panel:#121212;--line:#363636;--copy:#cfcfcf;--green:#20C933;--red:#ff6b6b}
*{box-sizing:border-box}body{margin:0;background:var(--black);color:#fff;font-family:Arial,Helvetica,sans-serif}
.wrap{width:min(1180px,calc(100% - 32px));margin:auto}
header{border-bottom:1px solid #292929;padding:20px 0}.top{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}
.brand{font-size:17px;font-weight:900;letter-spacing:.08em;text-transform:uppercase}.brand span{color:var(--green)}
.who{color:#888;font-size:12px}.badge{display:inline-block;margin-left:10px;padding:4px 8px;border:1px solid var(--green);color:var(--green);font-size:10px;font-weight:900;letter-spacing:.15em;text-transform:uppercase}
.badge.test{border-color:#f2d600;color:#f2d600}
nav{display:flex;gap:8px;margin:22px 0 26px;flex-wrap:wrap}
nav button{min-height:44px;padding:0 18px;border:1px solid var(--line);background:none;color:#fff;font-size:11px;font-weight:900;letter-spacing:.15em;text-transform:uppercase;cursor:pointer}
nav button[aria-selected=true]{border-color:var(--green);color:var(--green)}
h1{margin:0 0 6px;font-size:40px;line-height:.95;letter-spacing:-.03em;text-transform:uppercase}
.kicker{color:var(--green);font-size:11px;font-weight:900;letter-spacing:.22em;text-transform:uppercase;margin-bottom:10px}
p.help{color:#999;font-size:14px;line-height:1.5;margin:6px 0 22px;max-width:760px}
.card{border:1px solid var(--line);background:var(--panel);padding:18px;margin-bottom:12px}
table{width:100%;border-collapse:collapse;font-size:14px}th,td{text-align:left;padding:10px 10px 10px 0;border-top:1px solid var(--line);vertical-align:middle}
th{color:#999;font-size:10px;letter-spacing:.14em;text-transform:uppercase;border-top:0}
.scroll{overflow-x:auto}
input,textarea,select{width:100%;min-height:44px;padding:10px 12px;border:1px solid #444;background:#0b0b0b;color:#fff;font:inherit;font-size:15px}
textarea{min-height:90px}input[type=checkbox]{width:22px;min-height:22px;accent-color:var(--green)}
label.f{display:block;font-size:10px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#aaa;margin-bottom:6px}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.grid .wide{grid-column:span 2}.grid .full{grid-column:1/-1}
button.go,button.alt{min-height:44px;padding:0 18px;border:0;background:var(--green);color:#050505;font-size:11px;font-weight:900;letter-spacing:.15em;text-transform:uppercase;cursor:pointer}
button.alt{background:none;border:1px solid #555;color:#fff}button:disabled{opacity:.4;cursor:not-allowed}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.right{margin-left:auto}
.muted{color:#888;font-size:12px}.ok{color:var(--green)}.bad{color:var(--red)}
.msg{min-height:22px;margin:10px 0;font-size:14px}
.pill{display:inline-block;padding:3px 8px;border:1px solid #555;font-size:10px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:#ccc}
.pill.on{border-color:var(--green);color:var(--green)}.pill.ref{border-color:var(--red);color:var(--red)}.pill.done{border-color:#555;color:#777}
td input.num{width:110px}
.sub{margin-top:56px;padding-top:40px;border-top:1px solid #292929}.h2{margin:0 0 6px;font-size:30px;line-height:.95;letter-spacing:-.02em;text-transform:uppercase}
.savebar{position:sticky;top:0;z-index:5;background:var(--black);padding:12px 0;margin-bottom:6px}
.stock th.n,.stock td.n{text-align:right}.stock td.n{width:120px}.stock input.num{width:112px;text-align:right;font-weight:400;letter-spacing:0}input.num{-moz-appearance:textfield;appearance:textfield}input.num::-webkit-inner-spin-button,input.num::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.pf{display:flex;flex-direction:column;gap:6px}.pf label.f{margin:0}.money{position:relative;display:block}.money:before{content:'$';position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#888;font-size:15px;pointer-events:none}.stock .money input.num{padding-left:26px}.prices{gap:14px;align-items:flex-end}.lbl2{display:block;font-size:10px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:#aaa}.freebox{display:flex;align-items:center;gap:10px;width:112px;box-sizing:border-box;min-height:44px;padding:0 14px;border:1px solid #444;background:#0b0b0b;font-size:15px;cursor:pointer}.margins{margin:-2px 0 12px;font-size:13px;color:#bbb;text-align:right}@media(max-width:700px){.margins{text-align:left}}.margins b{color:#fff}.margins .warn{color:#ff6b5b;font-weight:700}.optprice td{border-top:0;padding-top:0;padding-bottom:16px}.optprice .prices{justify-content:flex-start;align-items:flex-end;gap:10px}.margins .link{background:none;border:0;padding:0;font:inherit;color:var(--green);text-decoration:underline;cursor:pointer}.prices .pf input.num{width:104px}.freebox.changed{border-color:var(--green);box-shadow:0 0 0 1px var(--green)}.stock input.changed{border-color:var(--green);box-shadow:0 0 0 1px var(--green)}
.stock .sku{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:13px;color:#bbb}.flag{display:inline-block;min-width:44px;padding:3px 8px;font-size:10px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;text-align:center}
.flag.out{border:1px solid var(--red);color:var(--red)}.flag.low{border:1px solid #f2d600;color:#f2d600}.flag.ok{border:1px solid #444;color:#777}.wait{color:var(--green);font-weight:700}
.stock table{table-layout:fixed;min-width:640px}.stock col.c1{width:26%}.stock col.c2{width:20%}.stock col.c3{width:16%}.stock col.c4{width:10%}.stock col.c5{width:10%}.stock col.c6{width:18%}.stock th.n,.stock td.n{padding-right:24px}
.stock h3{margin:0 0 10px;font-size:16px;text-transform:uppercase;letter-spacing:.02em}
.sec{border:1px solid var(--line);background:#0b0b0b;margin-bottom:12px}.sec summary{display:flex;align-items:center;gap:12px;padding:16px 18px;cursor:pointer;list-style:none;font-size:13px;font-weight:900;letter-spacing:.12em;text-transform:uppercase}.sec summary::-webkit-details-marker{display:none}.sec summary b{margin-left:auto;color:var(--green);font-size:12px;letter-spacing:.06em}.sec summary:after{content:'+';color:#888;font-size:20px;line-height:1;width:14px;text-align:center}.sec[open] summary:after{content:'−'}.sec .two{padding:0 12px 0}.sec .two .card{min-height:0}
.vpop .maplibregl-popup-content{background:#0b0b0b;color:#ddd;border:1px solid #2b2b2b;border-left:3px solid var(--green);font:13px/1.4 Arial,Helvetica,sans-serif;padding:8px 12px}.vpop .maplibregl-popup-tip{display:none}.vpop b{color:#fff}#vmap .maplibregl-ctrl-attrib{font-size:10px}#vmap .maplibregl-ctrl-group{background:#111;border:1px solid #333}#vmap .maplibregl-ctrl-group button+button{border-top:1px solid #333}#vmap .maplibregl-ctrl-icon{filter:invert(1)}
.tiles{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:12px}.tile{border:1px solid var(--line);background:var(--panel);padding:18px}
.tile .big{display:block;margin:8px 0 4px;font-size:34px;font-weight:900;letter-spacing:-.02em}.tile .sub2{color:#999;font-size:13px}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}.two .card{margin:0 0 12px;min-height:170px}
.stat{display:flex;justify-content:space-between;padding:8px 0;border-top:1px solid var(--line);font-size:14px}.stat:first-of-type{border-top:0}.stat b{font-size:16px}
.clist tbody tr{cursor:pointer}.clist tbody tr:hover td{background:#161616}.clist td.n,.clist th.n{text-align:right;padding-right:18px}
a.btnlink{display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border:1px solid #555;color:#fff;font-size:11px;font-weight:900;letter-spacing:.15em;text-transform:uppercase;text-decoration:none}
.detail h2{margin:0 0 4px;font-size:24px}.dl{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:16px 0}.dl div{font-size:14px;line-height:1.5}.dl b{display:block;color:#999;font-size:10px;letter-spacing:.14em;text-transform:uppercase;margin-bottom:4px}
button.danger{min-height:44px;padding:0 18px;border:1px solid var(--red);background:none;color:var(--red);font-size:11px;font-weight:900;letter-spacing:.15em;text-transform:uppercase;cursor:pointer}
@media(max-width:800px){.tiles{grid-template-columns:1fr 1fr}.two,.dl{grid-template-columns:1fr}}
.cgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:12px}.cgrid .card{margin:0}.cgrid .card b,.card .lbl{display:block;color:#999;font-size:10px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;margin-bottom:8px}.cgrid .card div{font-size:14px;line-height:1.55}.cgrid .big2{font-size:24px;font-weight:900}
.items td.n,.items th.n{text-align:right}.items tfoot td{border-top:0;padding-top:6px;padding-bottom:6px}.items tfoot tr:first-child td{border-top:1px solid var(--line);padding-top:14px}.items tfoot .grand td{font-size:16px;font-weight:900;color:#fff}
.shp{border:1px solid var(--line);padding:14px;margin:0 0 10px}.trk{display:flex;flex-wrap:wrap;gap:6px 16px;margin:8px 0}.trk a{color:var(--green);font-weight:700;text-decoration:none}.trk span{font-weight:700}
.shform{border:1px solid var(--green);padding:16px;margin-top:14px}.shform select{min-height:44px;min-width:180px}.shform .sq{width:84px}.trow{margin:0 0 8px;align-items:center}.row .linkish{margin-bottom:0;min-height:34px;padding:0 6px}.shp .row{align-items:center}.todo{margin:14px 0;font-size:14px}.todo b{color:#999;font-size:10px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;margin-right:8px}.trow input{flex:1;max-width:360px;min-height:44px}button.sm{min-height:34px;padding:0 14px;font-size:11px}
.dz{display:flex;gap:16px;align-items:center;justify-content:space-between;border-color:#4a2222}.dz p{margin:0;color:#999;font-size:13px;line-height:1.5;max-width:640px}
@media(max-width:800px){.cgrid{grid-template-columns:1fr}.dz{flex-direction:column;align-items:flex-start}}
.orow{cursor:pointer}.orow:hover td{background:#161616}.olink{color:#fff;text-decoration:none}.olink:hover strong{color:var(--green)}
.linkish{background:none;border:0;padding:0;margin-bottom:10px;color:var(--green);font-size:11px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;cursor:pointer}
.policy{color:#aaa;font-size:13px;line-height:1.5;white-space:pre-wrap}
@media(max-width:800px){.grid{grid-template-columns:1fr 1fr}.grid .wide{grid-column:1/-1}h1{font-size:32px}}
</style>
</head>
<body>
<header><div class="wrap top"><div class="brand">799 <span>Pitwall</span><span class="badge" id="store">{{STORE}}</span></div><div class="who" id="who"></div></div></header>
<main class="wrap">
<nav role="tablist">
<button role="tab" data-tab="dash" aria-selected="true">Dashboard</button>
<button role="tab" data-tab="orders" aria-selected="false">Orders</button>
<button role="tab" data-tab="products" aria-selected="false">Products</button>
<button role="tab" data-tab="customers" aria-selected="false">Customers</button>
<button role="tab" data-tab="stats" aria-selected="false">Site stats</button>
</nav>
<p class="msg" id="msg" role="status"></p>

<section data-panel="dash">
<div class="kicker">Paddock Store</div><h1>Dashboard</h1>
<p class="help" id="dash-when"></p>
<div class="tiles" id="dash-sales"></div>
<div class="two">
<div class="card"><div class="kicker">Next event</div><div id="dash-event"></div></div>
<div class="card"><div class="row"><div class="kicker">Customers</div><button class="linkish right" type="button" data-go="customers">Open customers →</button></div><div id="dash-cust"></div></div>
</div>
<div class="two">
<div class="card"><div class="row"><div class="kicker">Stock to watch</div><button class="linkish right" type="button" data-go="products">Open products →</button></div><div id="dash-stock"></div></div>
<div class="card"><div class="kicker">Top sellers · last 30 days</div><div id="dash-top"></div></div>
</div>
</section>

<section data-panel="stats" hidden>
<div class="kicker">799motorsport.com</div><h1>Site stats</h1>
<p class="help">Counted on the website with no cookies: visits, clicks, the store, Rev Tunes and Mountain Run. Devices opened once with ?me=1 (like your phone) are left out. Times are by UTC day.</p>
<div class="row" style="gap:8px;margin-bottom:12px"><button class="alt" type="button" data-days="7">7 days</button><button class="alt" type="button" data-days="30">30 days</button><button class="alt" type="button" data-days="90">90 days</button></div>
<div id="stats"></div>
</section>
<section data-panel="customers" hidden>
<div id="cust-list">
<div class="kicker">Paddock Store</div><h1>Customers</h1>
<p class="help">Everyone who has ordered, asked to be notified, signed up for 799 News or been added here, one record per email. "799 News" shows who gets news emails; it stays in step with Resend, including unsubscribes.</p>
<div class="row" style="margin-bottom:16px"><input id="cust-q" type="search" placeholder="Search name, business, email or phone" aria-label="Search customers" style="max-width:420px"><button class="go" type="button" id="cust-new">+ Add customer</button><a class="alt btnlink" href="/api/customers.csv" download>Export CSV</a></div>
<form class="card" id="cust-form" hidden>
<div class="grid">
<div class="wide"><label class="f" for="n-first">First name</label><input id="n-first" maxlength="60" autocomplete="off"></div>
<div class="wide"><label class="f" for="n-last">Last name</label><input id="n-last" maxlength="60" autocomplete="off"></div>
<div class="wide"><label class="f" for="n-email">Email</label><input id="n-email" type="email" required maxlength="254" autocomplete="off"></div>
<div class="wide"><label class="f" for="n-phone">Phone</label><input id="n-phone" type="tel" maxlength="40" autocomplete="off"></div>
<div class="full"><label class="f" for="n-biz">Business <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:400">(optional)</span></label><input id="n-biz" maxlength="120" autocomplete="off" placeholder="Race team, shop or company"></div>
<div class="full"><label class="f" for="n-notes">Notes</label><input id="n-notes" maxlength="2000" placeholder="Met at Empire, interested in the pump"></div>
<div class="full"><label class="row" style="min-height:44px"><input type="checkbox" id="n-news"> They asked to get 799 News</label></div>
</div>
<div class="row" style="margin-top:14px"><button class="go" type="submit">Add customer</button><button class="alt" type="button" id="cust-cancel">Cancel</button></div>
</form>
<div class="scroll"><table class="clist"><colgroup><col style="width:22%"><col style="width:26%"><col style="width:14%"><col style="width:8%"><col style="width:10%"><col style="width:10%"><col style="width:10%"></colgroup>
<thead><tr><th>Name</th><th>Email</th><th>Phone</th><th class="n">Orders</th><th class="n">Spent</th><th>799 News</th><th>Last order</th></tr></thead><tbody id="customers"></tbody></table></div>
</div>
<div id="cust-page" hidden></div>
</section>

<section data-panel="orders" hidden>
<div id="ord-list">
<div class="kicker">Paddock Store</div><h1>Orders</h1>
<p class="help">Newest first. Click an order for its details, and mark it done there once it's handed over or shipped.</p>
<div class="row" style="margin-bottom:14px"><label class="row muted"><input type="checkbox" id="show-done"> Show done orders</label></div>
<div id="orders"></div>
</div>
<div id="ord-page" hidden></div>
</section>

<section data-panel="orders" class="sub">
<div class="kicker">Order emails</div><h2 class="h2">Copies</h2>
<p class="help">Everyone listed gets a blind copy of every order confirmation (customers never see these addresses). Leave the list empty for no copies.</p>
<div class="card"><div id="copies"></div>
<div class="row" style="margin-top:12px"><button class="alt" type="button" id="copy-add">+ Add address</button><button class="go" type="button" id="copy-save">Save</button><span class="muted" id="copy-note"></span></div></div>
</section>

<section data-panel="orders" class="sub">
<div class="kicker">Paddock pickup</div><h2 class="h2">Events</h2>
<p class="help">Events that are on and not over yet show "Order ahead, pick up in the 799 paddock" on the store, and buyers can choose paddock pickup until the order-by date. "Where to find 799" goes only in the buyer's order email.</p>
<form class="card" id="event-form">
<div class="grid">
<div class="wide"><label class="f" for="e-name">Event name</label><input id="e-name" required maxlength="80" placeholder="Empire Hill Climb"></div>
<div class="wide"><label class="f" for="e-place">Place</label><input id="e-place" maxlength="80" placeholder="Empire, MI"></div>
<div><label class="f" for="e-starts">First day</label><input id="e-starts" type="date" required></div>
<div><label class="f" for="e-ends">Last day</label><input id="e-ends" type="date" required></div>
<div><label class="f" for="e-orderby">Order by</label><input id="e-orderby" type="date" required></div>
<div><label class="f" for="e-active">On</label><label class="row" style="min-height:44px"><input type="checkbox" id="e-active" checked> Show on store</label></div>
<div class="full"><label class="f" for="e-where">Where to find 799</label><input id="e-where" maxlength="200" placeholder="Paddock row B, look for the green Scirocco"></div>
</div>
<div class="row" style="margin-top:14px"><button class="go" type="submit" id="e-save">Add event</button><button class="alt" type="button" id="e-cancel" hidden>Cancel edit</button></div>
</form>
<div class="scroll"><table><thead><tr><th>Event</th><th>Dates</th><th>Order by</th><th>Orders</th><th>Status</th><th></th></tr></thead><tbody id="events"></tbody></table></div>
</section>

<section data-panel="products" hidden>
<div class="kicker">Paddock Store</div><h1>Products</h1>
<p class="help">Cost, MAP, list price, site price and stock for everything in the store. Cost is private: it saves right away to the store database and never shows on the website. Stock saves right away; anyone waiting for an item gets one "It's back" email when you bring it above 0. Price changes update the store pages, Google's product info and checkout together about 2 minutes later, and are recorded in GitHub with your email.</p>
<div class="row savebar"><button class="go" id="p-save" disabled>Save changes</button><button class="alt" id="p-reset" disabled>Undo</button><span class="muted" id="p-note"></span></div>
<div id="products"></div>
</section>
</main>
<script>
(function(){
var $=function(id){return document.getElementById(id)},esc=function(v){var d=document.createElement('div');d.textContent=v==null?'':String(v);return d.innerHTML};
var money=function(c){return '$'+(Number(c||0)/100).toFixed(2)},dollars=function(n){return '$'+Number(n||0).toFixed(2)};
var M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function day(d){if(!d)return '';var p=d.split('-');return M[+p[1]-1]+' '+(+p[2])+', '+p[0]}
function when(ms){if(!ms)return '—';var d=new Date(ms);return d.toLocaleDateString('en-US',{month:'short',day:'numeric'})+' '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})}
function msg(t,bad){var m=$('msg');m.textContent=t||'';m.className='msg '+(bad?'bad':'ok')}
function api(path,opt){opt=opt||{};return fetch('/api'+path,{method:opt.method||'GET',headers:opt.body?{'Content-Type':'application/json'}:{},body:opt.body?JSON.stringify(opt.body):undefined,credentials:'same-origin'})
 .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||('Error '+r.status));return j})})}
function fail(e){msg(e.message||'Something went wrong.',true)}
// Tabs
var loaders={dash:loadDash,orders:function(){loadOrders();loadCopies();loadEvents()},products:loadProducts,customers:loadCustomers,stats:function(){loadStats(statDays)}};
document.querySelectorAll('nav button').forEach(function(b){b.onclick=function(){show(b.dataset.tab)}});
document.querySelectorAll('[data-go]').forEach(function(b){b.onclick=function(){show(b.dataset.go);scrollTo(0,0)}});
function show(tab){document.querySelectorAll('nav button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===tab)});
 document.querySelectorAll('[data-panel]').forEach(function(p){p.hidden=p.dataset.panel!==tab});msg('');if(tab==='customers')custList();if(tab==='orders')ordList();try{history.replaceState(null,'','#'+tab)}catch(e){}loaders[tab]()}
api('/me').then(function(me){$('who').textContent=me.email;if(/test/i.test(me.store))$('store').className='badge test'}).catch(function(){});

// Site stats
var statDays=7,openSecs=['visitors'];try{var _o=localStorage.getItem('pwSecs');if(_o!==null)openSecs=_o.split(',')}catch(e){}
document.querySelectorAll('[data-days]').forEach(function(b){b.onclick=function(){loadStats(+b.dataset.days)}});
function loadStats(days){statDays=days;document.querySelectorAll('[data-days]').forEach(function(b){b.setAttribute('aria-pressed',+b.dataset.days===days);b.style.borderColor=+b.dataset.days===days?'var(--green)':''});
 $('stats').innerHTML='<p class="muted">Loading…</p>';
 Promise.all([api('/stats?days='+days),geo?Promise.resolve(geo):api('/geo').then(function(g){geo=g;return g}).catch(function(){return null})]).then(function(a){var d=a[0];
  if(d.off){$('stats').innerHTML='<p class="muted">Site stats are only on the live Pitwall.</p>';return}
  var T=d.totals,n=function(k){return T[k]||0},fmt=function(v){return Number(v||0).toLocaleString('en-US')};
  var tile=function(k,big,sub){return '<div class="tile"><div class="kicker">'+k+'</div><span class="big">'+big+'</span><span class="sub2">'+sub+'</span></div>'};
  var list=function(title,rows,empty,valKey){return '<div class="card"><div class="kicker">'+title+'</div>'+(rows&&rows.length?rows.map(function(r){return '<div class="stat"><span>'+esc(r.k||'(none)')+'</span><b>'+fmt(r[valKey||'n'])+'</b></div>'}).join(''):'<p class="muted" style="margin:6px 0 0">'+(empty||'Nothing yet.')+'</p>')+'</div>'};
  var stats=function(title,pairs){return '<div class="card"><div class="kicker">'+title+'</div>'+pairs.map(function(p){return '<div class="stat"><span>'+p[0]+'</span><b>'+fmt(p[1])+'</b></div>'}).join('')+'</div>'};
  var max=Math.max.apply(null,d.perDay.map(function(r){return r.n}).concat([1]));
  var bars='<div class="card"><div class="kicker">Page views per day</div>'+(d.perDay.length?'<div style="display:flex;align-items:flex-end;gap:3px;height:120px;margin-top:10px">'+d.perDay.map(function(r){return '<div title="'+esc(r.k)+': '+r.n+'" style="flex:1;background:var(--green);min-height:2px;height:'+Math.round(r.n/max*100)+'%"></div>'}).join('')+'</div><div class="row muted" style="font-size:12px;margin-top:6px"><span>'+esc(d.perDay[0].k)+'</span><span class="right">'+esc(d.perDay[d.perDay.length-1].k)+'</span></div>':'<p class="muted">No visits counted yet.</p>')+'</div>';
  var order=function(rows,keys){return keys.map(function(k){var r=rows.filter(function(x){return x.k===k})[0];return r||null}).filter(Boolean)};
  var dn;try{dn=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
  var flag=function(c){return /^[A-Z]{2}$/.test(c)&&c!=='XX'?String.fromCodePoint.apply(null,c.split('').map(function(x){return 127397+x.charCodeAt(0)})):'🌐'};
  var cname=function(c){return c==='XX'?'Unknown':(dn&&dn.of(c))||c};
  var views={};d.pages.forEach(function(r){views[r.k]=r.n});
  var scrollRows=d.pages.slice(0,8).map(function(pg){var at=function(m){var r=d.scroll.filter(function(x){return x.k===pg.k&&x.l===m})[0];return r?r.n:0};
   return {k:pg.k,n:pg.n?Math.round(at('50')/pg.n*100)+'% half · '+Math.round(at('100')/pg.n*100)+'% bottom':'—'}}).filter(function(r){return d.scroll.some(function(x){return x.k===r.k})});
  var textList=function(title,rows,empty){return '<div class="card"><div class="kicker">'+title+'</div>'+(rows.length?rows.map(function(r){return '<div class="stat"><span>'+esc(r.k)+'</span><b>'+esc(r.n)+'</b></div>'}).join(''):'<p class="muted" style="margin:6px 0 0">'+(empty||'Nothing yet.')+'</p>')+'</div>'};
  var usTotal=d.states.reduce(function(a,r){return a+r.n},0),world=d.countries.reduce(function(a,r){return a+r.n},0);
  var sec=function(id,title,head,body){return '<details class="sec" data-sec="'+id+'"'+(openSecs.indexOf(id)>-1?' open':'')+'><summary><span>'+title+'</span><b>'+head+'</b></summary><div class="two">'+body+'</div></details>'};
  $('stats').innerHTML='<div class="tiles">'+tile('Page views',fmt(n('view')),'since '+d.since)+tile('Rev Tunes videos',fmt(n('rt_made')),fmt(n('rt_share'))+' shared · '+fmt(n('rt_save'))+' saved')+
   tile('Store',fmt(n('purchase'))+(n('purchase')===1?' order':' orders'),fmt(n('add_to_cart'))+' add to cart · '+fmt(n('begin_checkout'))+' checkouts')+tile('Mountain Run',fmt(n('mr_start'))+(n('mr_start')===1?' race':' races'),fmt(n('mr_finish'))+' finished')+'</div>'+bars+
   sec('visitors','Visitors',fmt(n('view'))+' views',list('Top pages',d.pages)+list('Where visitors came from',d.sources)+list('Phone vs computer',d.devices.map(function(r){return {k:r.k==='mobile'?'Phone':'Computer',n:r.n}}))+list('New vs returning visits',d.visitors.filter(function(r){return r.k!=='unknown'}).map(function(r){return {k:r.k==='new'?'First visit':'Came back',n:r.n}}))+list('Phone or computer system',d.os)+list('Browser',d.browsers))+
   sec('where','Where visitors are',fmt(d.countries.length)+(d.countries.length===1?' country':' countries')+' · '+fmt(d.states.length)+' states','<div class="card" style="grid-column:1/-1"><div class="row"><div class="kicker">Visits by place · '+fmt(world)+'</div><span class="right muted" style="font-size:12px">Pinch or scroll to zoom · tap for counts</span></div><div id="vmap" style="height:420px;margin-top:10px;background:#0a0a0a;border:1px solid #222"></div></div>'+list('Top cities',d.cities.slice(0,12).map(function(c){return {k:c.name+(c.region?', '+c.region:'')+(c.country!=='US'?' '+flag(c.country):''),n:c.n}}))+list('Top states',d.states.slice(0,12).map(function(r){return {k:stateName(r.k),n:r.n}}))+list('Countries',d.countries.slice(0,15).map(function(r){return {k:flag(r.k)+' '+cname(r.k),n:r.n}})))+
   sec('engage','Engagement',d.time.length?fmt(d.time.reduce(function(a,r){return a+r.n},0))+' timed visits':'—',textList('How far people scroll',scrollRows,'Not enough scrolling yet.')+list('Time on page',order(d.time,['under 10s','10-30s','30s-1m','1-3m','3-10m','10m+'])))+
   sec('clicks','Clicks',fmt(n('click')+n('out'))+' taps',list('Links to other sites',d.out)+list('Clicks inside the site (page → where)',d.clicks))+
   sec('revtunes','Rev Tunes',fmt(n('rt_made'))+' videos',stats('Steps',[['Videos picked',n('rt_file')],['Engine found',n('rt_ready')],['Videos made',n('rt_made')],['Saved',n('rt_save')],['Shared',n('rt_share')],['"Send to a friend" taps',n('share_link')],['Errors',n('rt_error')]])+list('Songs made',d.songs)+list('Errors',d.errors,'No errors.')+list('Videos picked (type, size)',d.files)+list('Clip length',order(d.rtClip,['under 30s','30s-1m','1-3m','3-10m','10m+']))+list('Time to make a video',order(d.rtTime,['under 30s','30s-1m','1-2m','2-5m','5m+'])))+
   sec('store','Store',fmt(n('purchase'))+(n('purchase')===1?' order':' orders'),stats('Steps',[['Added to cart',n('add_to_cart')],['Checkouts started',n('begin_checkout')],['Orders',n('purchase')],['Back-in-stock requests',n('notify')]])+list('Products added to cart',d.added))+
   sec('game','Mountain Run & sign-ups',fmt(n('mr_start'))+' races · '+fmt(n('signup'))+' sign-ups','<div class="card"><div class="kicker">Mountain Run by hill (started / finished)</div>'+(d.races.length?d.races.map(function(r){return '<div class="stat"><span>'+esc(r.k)+'</span><b>'+fmt(r.starts)+' / '+fmt(r.finishes)+'</b></div>'}).join(''):'<p class="muted" style="margin:6px 0 0">Nothing yet.</p>')+'</div>'+list('799 News sign-ups by page',d.signups))+
   sec('broken','Broken links',fmt(n('notfound'))+(n('notfound')===1?' miss':' misses'),list('Pages not found (where the link was)',d.notfound,'No broken links hit.'));
  drawMap(d);
  document.querySelectorAll('details.sec').forEach(function(x){x.ontoggle=function(){openSecs=[].map.call(document.querySelectorAll('details.sec[open]'),function(y){return y.dataset.sec});try{localStorage.setItem('pwSecs',openSecs.join(','))}catch(e){}}});
 }).catch(fail)}

// Visits map: MapLibre (open source) on OpenFreeMap's dark tiles, with countries and US states shaded by visits
// and a glowing dot per city. Falls back to a plain dark background if the tiles can't load.
var geo=null,vmap=null,mlLoading=null;
function stateName(k){var f=geo&&geo.states.features.filter(function(x){return x.properties.code===k})[0];return f?f.properties.name:k}
function loadML(){if(window.maplibregl)return Promise.resolve();if(mlLoading)return mlLoading;
 mlLoading=new Promise(function(ok,no){var c=document.createElement('link');c.rel='stylesheet';c.href='https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl.css';c.integrity='sha384-uTttxo/aOKbdE5RlD/SPzSDoDmNvGlUYPjONi2MN/b7c9HPSvW07OIuyP7uL6jxK';c.crossOrigin='anonymous';document.head.appendChild(c);
  var j=document.createElement('script');j.src='https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.2/dist/maplibre-gl.js';j.integrity='sha384-X6kbdejl82fAIaiA17OIV7LfhWyT6rQvwuUjE6h1+vcrMM+DMjVkzy6lgHDrNksF';j.crossOrigin='anonymous';j.onload=ok;j.onerror=no;document.head.appendChild(j)});return mlLoading}
function drawMap(d){var el=$('vmap');if(!el)return;if(!geo){el.innerHTML='<p class="muted" style="padding:14px">Map unavailable.</p>';return}
 if(vmap){try{vmap.remove()}catch(e){}vmap=null}
 var cv={},sv={},cmax=1,smax=1;d.countries.forEach(function(r){cv[r.k]=r.n;if(r.k!=='US')cmax=Math.max(cmax,r.n)});d.states.forEach(function(r){sv[r.k]=r.n;smax=Math.max(smax,r.n)});
 var withN=function(fc,vals){return {type:'FeatureCollection',features:fc.features.map(function(f){return {type:'Feature',geometry:f.geometry,properties:{code:f.properties.code,name:f.properties.name,n:vals[f.properties.code]||0}}})}};
 cv.US=0;var countries=withN(geo.countries,cv),states=withN(geo.states,sv),cmaxC=d.cities.reduce(function(a,c){return Math.max(a,c.n)},1);
 var cities={type:'FeatureCollection',features:d.cities.map(function(c){return {type:'Feature',geometry:{type:'Point',coordinates:[c.lon,c.lat]},properties:{name:c.name+(c.region?', '+c.region:''),n:c.n,r:Math.sqrt(c.n/cmaxC)}}})};
 var shade=function(max){return ['case',['==',['get','n'],0],'rgba(0,0,0,0)',['interpolate',['linear'],['sqrt',['/',['get','n'],max]],0,'rgba(32,201,51,0.18)',1,'rgba(32,201,51,0.75)']]};
 var blank={version:8,glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',sources:{},layers:[{id:'bg',type:'background',paint:{'background-color':'#0a0a0a'}}]};
 var addLayers=function(m){
  m.addSource('vc',{type:'geojson',data:countries});m.addSource('vs',{type:'geojson',data:states});m.addSource('vp',{type:'geojson',data:cities});
  if(!m.getLayer('bg')){}
  m.addLayer({id:'c-fill',type:'fill',source:'vc',paint:{'fill-color':shade(Math.max(cmax,smax))}});
  m.addLayer({id:'c-line',type:'line',source:'vc',paint:{'line-color':'#2a2a2a','line-width':.6}});
  m.addLayer({id:'s-fill',type:'fill',source:'vs',paint:{'fill-color':shade(smax)}});
  m.addLayer({id:'s-line',type:'line',source:'vs',paint:{'line-color':'#3a3a3a','line-width':.6}});
  m.addLayer({id:'p-glow',type:'circle',source:'vp',paint:{'circle-color':'#20C933','circle-opacity':.35,'circle-blur':.9,'circle-radius':['interpolate',['linear'],['zoom'],2,['+',6,['*',18,['get','r']]],8,['+',14,['*',40,['get','r']]]]}});
  m.addLayer({id:'p-dot',type:'circle',source:'vp',paint:{'circle-color':'#7CFF8A','circle-stroke-color':'#0a0a0a','circle-stroke-width':1,'circle-radius':['interpolate',['linear'],['zoom'],2,['+',2,['*',5,['get','r']]],8,['+',4,['*',10,['get','r']]]]}});
  var tip=function(e,label){var f=e.features&&e.features[0];if(!f)return;new maplibregl.Popup({closeButton:false,className:'vpop'}).setLngLat(e.lngLat).setHTML('<b>'+esc(f.properties.name)+'</b><br>'+fmtN(f.properties.n)+' visit'+(f.properties.n==1?'':'s')).addTo(m)};
  m.on('click',function(e){var hit=m.queryRenderedFeatures(e.point,{layers:['p-dot','p-glow']});if(hit.length)return tip({features:hit,lngLat:e.lngLat});
   hit=m.queryRenderedFeatures(e.point,{layers:['s-fill','c-fill']});if(hit.length)tip({features:hit,lngLat:e.lngLat})});
 };
 loadML().then(function(){
  var started=false,m;
  var make=function(style){if(m){try{m.remove()}catch(e){}}
   m=vmap=new maplibregl.Map({container:el,style:style,center:[-95,39],zoom:el.clientWidth<500?1.9:3,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false});
   m.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-right');m.touchZoomRotate.disableRotation();
   m.on('load',function(){started=true;addLayers(m)});return m};
  make('https://tiles.openfreemap.org/styles/dark');
  var fallback=setTimeout(function(){if(!started)make(blank)},6000);
  m.on('error',function(e){if(!started){clearTimeout(fallback);started=true;make(blank)}});
 }).catch(function(){el.innerHTML='<p class="muted" style="padding:14px">The map engine couldn’t load. The lists below have the same numbers.</p>'})}
function fmtN(v){return Number(v||0).toLocaleString('en-US')}

// Orders
var orders=[];
// Refunds come from Stripe. A fully refunded order counts as finished; a partial refund shows how much went back.
function statusPill(o){var ship=o.how==='ship';return o.status==='partial'?'<span class="pill on">Partly shipped</span>':o.status==='done'?'<span class="pill done">'+(ship?'Shipped':'Done')+'</span>':'<span class="pill on">Open</span>'}
function fullRefund(o){return o.refunded>0&&o.refunded>=o.total}
function refundPill(o){return fullRefund(o)?'<span class="pill ref">Refunded</span>':o.refunded>0?'<span class="pill ref">'+money(o.refunded)+' refunded</span>':''}
function totalCell(o){return fullRefund(o)?'<s class="muted" style="font-size:inherit">'+money(o.total)+'</s>':money(o.total)}
function loadOrders(){api('/orders').then(function(j){orders=j.orders;drawOrders()}).catch(fail)}
$('show-done').onchange=drawOrders;
function drawOrders(){var all=$('show-done').checked,list=orders.filter(function(o){return all||(o.status!=='done'&&!fullRefund(o))});
 if(!list.length){$('orders').innerHTML='<p class="muted">No '+(all?'':'open ')+'orders.</p>';return}
 var units=function(o){var n=0;o.lines.forEach(function(l){n+=parseInt(l,10)||1});return n};
 $('orders').innerHTML='<div class="scroll"><table class="clist"><colgroup><col style="width:15%"><col style="width:14%"><col style="width:20%"><col style="width:23%"><col style="width:8%"><col style="width:10%"><col style="width:10%"></colgroup>'+
  '<thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Delivery</th><th class="n">Items</th><th class="n">Total</th><th>Status</th></tr></thead><tbody>'+
  list.map(function(o){var how=o.how==='event'?'Paddock pickup · '+esc(o.event||'event'):esc(DELIVERY[o.how]||o.how),n=units(o);
   return '<tr data-open-order="'+esc(o.id)+'"><td><strong>'+o.number+'</strong>'+(o.live?'':' <span class="pill">Test</span>')+'</td><td class="muted">'+when(o.created)+'</td><td>'+(esc(o.name)||esc(o.email)||'<span class="muted">—</span>')+'</td>'+
    '<td>'+how+'</td><td class="n">'+n+'</td><td class="n">'+totalCell(o)+'</td><td>'+(fullRefund(o)?refundPill(o):statusPill(o)+(o.refunded?' '+refundPill(o):''))+'</td></tr>'}).join('')+'</tbody></table></div>';
 document.querySelectorAll('#orders [data-open-order]').forEach(function(r){r.onclick=function(){openOrder(r.dataset.openOrder)}})}

// Dashboard
var HOW={ship:'Ship',pickup:'Traverse City pickup',event:'Paddock pickup',table:'Table sale'};
var HOWN={ship:['to ship','to ship'],pickup:['Traverse City pickup','Traverse City pickups'],event:['paddock pickup','paddock pickups'],table:['table sale','table sales']};
function howCount(k,n){var w=HOWN[k];return n+' '+(w?w[n===1?0:1]:k)}
function loadDash(){$('dash-when').textContent='Updated '+new Date().toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})+'. Sales include tax and shipping.';
 api('/dashboard').then(function(d){var tile=function(k,big,sub){return '<div class="tile"><div class="kicker">'+k+'</div><span class="big">'+big+'</span><span class="sub2">'+sub+'</span></div>'};
  var o=function(n){return n+(n===1?' order':' orders')};
  $('dash-sales').innerHTML=tile('Today',money(d.sales.today.cents),o(d.sales.today.orders))+tile('This week',money(d.sales.week.cents),o(d.sales.week.orders))+tile('This month',money(d.sales.month.cents),o(d.sales.month.orders))+
   tile('To hand over or ship',String(d.open.total),Object.keys(d.open.by).map(function(k){return howCount(k,d.open.by[k])}).join(' · ')||'All caught up');
  var e=d.nextEvent;$('dash-event').innerHTML=e?'<h2 style="margin:6px 0 4px;font-size:22px">'+esc(e.name)+'</h2><p class="muted" style="margin:0 0 12px">'+day(e.starts)+(e.ends!==e.starts?' – '+day(e.ends):'')+(e.place?' · '+esc(e.place):'')+'</p>'+
   '<div class="stat"><span>Paddock pickup orders</span><b>'+e.orders+'</b></div><div class="stat"><span>Order-ahead cutoff</span><b>'+(e.open?(e.daysToCutoff===0?'Today':e.daysToCutoff+(e.daysToCutoff===1?' day':' days')):'Closed')+'</b></div>':'<p class="muted">No upcoming events. Add one under Orders → Events.</p>';
  var c=d.customers;$('dash-cust').innerHTML='<div class="stat"><span>Customers</span><b>'+c.total+'</b></div><div class="stat"><span>New this month</span><b>'+c.month+'</b></div><div class="stat"><span>Have ordered</span><b>'+c.buyers+'</b></div><div class="stat"><span>On 799 News</span><b>'+c.optIn+'</b></div><div class="stat"><span>Site sign-ups this month</span><b>'+c.signups+'</b></div>';
  $('dash-stock').innerHTML=d.stock.length?d.stock.map(function(i){return '<div class="stat"><span>'+esc(i.label)+(i.waiting?' <span class="wait">· '+i.waiting+' waiting</span>':'')+'</span>'+flag(i.qty).replace('>Out<','>Out<').replace('<span class="flag','<span style="margin-left:10px" class="flag')+'</div>'}).join(''):'<p class="muted">Everything is stocked.</p>';
  $('dash-top').innerHTML=d.top.length?d.top.map(function(t){return '<div class="stat"><span>'+esc(t.name)+'</span><b>'+t.units+'</b></div>'}).join(''):'<p class="muted">No sales in the last 30 days yet.</p>'}).catch(fail)}

// Customers
var custTimer=null,custOpen=null;
$('cust-q').oninput=function(){clearTimeout(custTimer);custTimer=setTimeout(loadCustomers,250)};
$('cust-new').onclick=function(){$('cust-form').hidden=false;$('n-first').focus()};
$('cust-cancel').onclick=function(){$('cust-form').reset();$('cust-form').hidden=true};
$('cust-form').onsubmit=function(e){e.preventDefault();var news=$('n-news').checked;api('/customers',{method:'POST',body:{email:$('n-email').value,firstName:$('n-first').value,lastName:$('n-last').value,business:$('n-biz').value,phone:$('n-phone').value,notes:$('n-notes').value,news:news}})
 .then(function(r){msg('Customer added.'+(news?(r.synced?' Added to 799 News in Resend.':' They will be added to 799 News in Resend within the hour.'):''));$('cust-form').reset();$('cust-form').hidden=true;loadCustomers();openCustomer(r.id)})
 .catch(fail)};
var MK={opt_in:'<span class="pill on">Subscribed</span>',opt_out:'<span class="pill">Unsubscribed</span>',unknown:'<span class="muted">Not asked yet</span>'};
function loadCustomers(){api('/customers?q='+encodeURIComponent($('cust-q').value.trim())).then(function(j){
 $('customers').innerHTML=j.customers.length?j.customers.map(function(c){return '<tr data-cust="'+c.id+'"><td>'+(esc(c.name)||'<span class="muted">—</span>')+(c.business?'<br><span class="muted">'+esc(c.business)+'</span>':'')+'</td><td>'+esc(c.email)+'</td><td>'+(c.phone?esc(phoneText(c.phone)):'<span class="muted">—</span>')+'</td><td class="n">'+c.orders_count+'</td><td class="n">'+money(c.total_spent)+'</td><td>'+MK[c.marketing]+'</td><td class="muted">'+(c.last_order_at?when(c.last_order_at):(c.source==='notify'?'Asked to be notified':'—'))+'</td></tr>'}).join(''):'<tr><td colspan="7" class="muted">No customers yet.</td></tr>';
 document.querySelectorAll('[data-cust]').forEach(function(r){r.onclick=function(){openCustomer(Number(r.dataset.cust))}})}).catch(fail)}
function addr(a){if(!a||!a.address)return '<span class="muted">—</span>';var x=a.address;return [a.name,x.line1,x.line2,[x.city,x.state].filter(Boolean).join(', ')+' '+(x.postal_code||'')].filter(function(v){return v&&String(v).trim()}).map(esc).join('<br>')}
function panelOnly(tab){document.querySelectorAll('nav button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.tab===tab)});document.querySelectorAll('[data-panel]').forEach(function(p){p.hidden=p.dataset.panel!==tab});msg('')}
// Shipments on a ship order: a list of boxes sent (carrier, tracking links, items, emailed or not) and a form to add or fix one.
// Saving a new shipment emails the customer unless the box is unticked; status follows (Partly shipped, then Shipped).
function itemLabel(i){return i.name+(i.variant?' ('+i.variant+')':'')}
function drawShipments(o,full){var left=o.items.reduce(function(n,i){return n+i.remaining},0);
 var list=o.shipments.map(function(sh,k){return '<div class="shp"><div class="row"><strong>Shipment '+(k+1)+'</strong><span class="muted">'+esc(sh.carrierName)+' · '+day(sh.created)+'</span><span class="right muted">'+(sh.emailed?'Emailed '+day(sh.emailed):'Not emailed')+'</span></div>'+
  '<div class="trk">'+sh.tracking.map(function(tk){return tk.url?'<a href="'+esc(tk.url)+'" target="_blank" rel="noopener">'+esc(tk.number)+' →</a>':'<span>'+esc(tk.number)+'</span>'}).join('')+'</div>'+
  '<div class="muted">'+sh.items.map(function(x){return x.qty+' × '+esc(itemLabel(x))}).join(' · ')+'</div>'+
  '<div class="row" style="margin-top:10px"><button class="alt sm" type="button" data-ship-edit="'+k+'">Edit</button><button class="linkish" type="button" data-ship-del="'+sh.id+'">Remove</button></div></div>'}).join('');
 var todo=o.items.filter(function(i){return i.remaining>0}).map(function(i){return i.remaining+' × '+esc(itemLabel(i))}).join(' · ');
 $('ship-card').innerHTML='<span class="lbl">Shipments</span>'+(list||'<p class="muted" style="margin:0 0 12px">Nothing shipped yet.</p>')+
  (left?'<p class="todo"><b>Still to ship</b>'+todo+'</p>'+(full?'':'<button class="go" type="button" id="ship-add">Add shipment</button>'):'<p class="muted" style="margin:12px 0 0">Everything in this order has shipped.</p>')+'<div id="ship-form"></div>';
 if($('ship-add'))$('ship-add').onclick=function(){shipForm(o,null)};
 document.querySelectorAll('[data-ship-edit]').forEach(function(b){b.onclick=function(){shipForm(o,o.shipments[Number(b.dataset.shipEdit)])}});
 document.querySelectorAll('[data-ship-del]').forEach(function(b){b.onclick=function(){if(!confirm('Remove this shipment? The customer is not emailed.'))return;
  api('/orders/'+encodeURIComponent(o.id)+'/shipments/'+b.dataset.shipDel,{method:'DELETE'}).then(function(){msg('Shipment removed.');openOrder(o.id,false)}).catch(fail)}})}
function shipForm(o,sh){var mine={};if(sh)sh.items.forEach(function(x){mine[x.i]=x.qty});
 var rows=o.items.map(function(it,i){var room=it.remaining+(mine[i]||0);if(!room)return '';var v=sh?(mine[i]||0):it.remaining;
  return '<tr><td>'+esc(itemLabel(it))+'<br><span class="muted">'+esc(it.sku)+'</span></td><td class="n"><input class="num sq" type="number" min="0" max="'+room+'" step="1" data-i="'+i+'" value="'+v+'" aria-label="How many '+esc(it.name)+'"></td><td class="muted">of '+room+'</td></tr>'}).join('');
 var code=sh?(sh.carrier.indexOf('other:')===0?'other':sh.carrier):'usps',other=sh&&sh.carrier.indexOf('other:')===0?sh.carrier.slice(6):'';
 var tracks=sh?sh.tracking.map(function(tk){return tk.number}):[''];
 $('ship-form').innerHTML='<div class="shform"><span class="lbl">'+(sh?'Edit shipment':'New shipment')+'</span>'+
  '<div class="row"><div class="pf"><label class="f" for="sh-carrier">Carrier</label><select id="sh-carrier">'+o.carriers.map(function(c){return '<option value="'+c.code+'">'+esc(c.name)+'</option>'}).join('')+'<option value="other">Other</option></select></div>'+
  '<div class="pf" id="sh-other-wrap"><label class="f" for="sh-other">Carrier name</label><input id="sh-other" maxlength="40" value="'+esc(other)+'"></div></div>'+
  '<label class="f" style="margin-top:14px">Tracking numbers <span class="muted" style="text-transform:none;letter-spacing:0;font-weight:400">(one per box)</span></label><div id="sh-tracks"></div>'+
  '<button class="linkish" type="button" id="sh-more">+ Another tracking number</button>'+
  '<label class="f" style="margin-top:14px">In this box</label><div class="scroll"><table class="items"><tbody>'+rows+'</tbody></table></div>'+
  '<label class="row" style="margin:14px 0"><input type="checkbox" id="sh-email"'+(sh?'':' checked')+'> '+(sh?'Email the customer the updated tracking':'Email the customer the tracking')+'</label>'+
  '<div class="row"><button class="go" type="button" id="sh-save">Save shipment</button><button class="alt" type="button" id="sh-cancel">Cancel</button></div></div>';
 $('sh-carrier').value=code;var oth=function(){$('sh-other-wrap').style.display=$('sh-carrier').value==='other'?'':'none'};oth();$('sh-carrier').onchange=oth;
 var addTrack=function(v){var d=document.createElement('div');d.className='row trow';d.innerHTML='<input class="sh-track" maxlength="40" autocomplete="off" spellcheck="false" placeholder="Tracking number"><button class="linkish" type="button" aria-label="Remove this tracking number">Remove</button>';
  d.querySelector('input').value=v||'';d.querySelector('button').onclick=function(){if(document.querySelectorAll('.sh-track').length>1)d.remove();else d.querySelector('input').value=''};$('sh-tracks').appendChild(d);return d};
 tracks.forEach(function(v){addTrack(v)});$('sh-more').onclick=function(){addTrack('').querySelector('input').focus()};
 $('sh-cancel').onclick=function(){$('ship-form').innerHTML='';if($('ship-add'))$('ship-add').hidden=false};if($('ship-add'))$('ship-add').hidden=true;
 $('sh-save').onclick=function(){var b=this;b.disabled=true;
  var body={carrier:$('sh-carrier').value,carrierName:$('sh-other').value,tracking:[].map.call(document.querySelectorAll('.sh-track'),function(i){return i.value}),
   items:[].map.call(document.querySelectorAll('.sq'),function(i){return {i:Number(i.dataset.i),q:Number(i.value)}}).filter(function(x){return x.q>0}),email:$('sh-email').checked};
  api('/orders/'+encodeURIComponent(o.id)+'/shipments'+(sh?'/'+sh.id:''),{method:sh?'PUT':'POST',body:body}).then(function(r){
   msg('Shipment saved'+(r.emailed===true?' and the customer emailed':r.emailed===false?'. The email did not send; the customer may have no email address':'')+'.'+(r.status==='done'?' Order shipped in full.':''));openOrder(o.id,false)})
  .catch(function(e){b.disabled=false;fail(e)})};
 $('ship-form').scrollIntoView({block:'nearest'})}
// One order on its own page (#orders/<id>). The Copies and Events sections hide while it's open.
function ordSubs(on){document.querySelectorAll('section.sub[data-panel="orders"]').forEach(function(x){x.style.display=on?'':'none'})}
function ordList(){$('ord-page').hidden=true;$('ord-page').innerHTML='';$('ord-list').hidden=false;ordSubs(true)}
function ordBack(){ordList();try{history.pushState(null,'','#orders')}catch(e){}loaders.orders()}
function openOrder(id,push){if(push!==false){try{history.pushState(null,'','#orders/'+encodeURIComponent(id))}catch(e){}}
 if($('ord-list').closest('[data-panel]').hidden)panelOnly('orders');
 api('/orders/'+encodeURIComponent(id)).then(function(j){var o=j.order,t=o.totals,ev=o.event,cu=o.customer;
 var full=t.refunded>0&&t.refunded>=t.total;
 var when2=new Date(o.created).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'});
 var delivery=o.how==='event'?'<b>Paddock pickup</b><div>'+esc(ev?ev.name:'Event')+(ev&&ev.starts?'<br>'+esc(ev.starts===ev.ends?ev.starts:ev.starts+' to '+ev.ends):'')+(ev&&ev.place?'<br>'+esc(ev.place):'')+'</div>'
  :o.how==='ship'?'<b>Ship to</b><div>'+addr(o.shipTo)+'</div>':o.how==='table'?'<b>Delivery</b><div>Paid and collected at the 799 table</div>':'<b>Traverse City pickup</b><div>Downtown Traverse City, by appointment</div>';
 var rows=o.items.map(function(i){return '<tr><td>'+esc(i.name)+(i.variant?'<br><span class="muted">'+esc(i.variant)+'</span>':'')+'</td><td class="sku">'+esc(i.sku)+'</td><td class="n">'+i.qty+'</td><td class="n">'+(i.unit===null?'<span class="muted">—</span>':money(i.unit))+'</td><td class="n">'+(i.line===null?'<span class="muted">—</span>':money(i.line))+'</td></tr>'}).join('');
 var sum=function(label,v,cls){return v===null||v===undefined?'':'<tr'+(cls?' class="'+cls+'"':'')+'><td colspan="4" class="n">'+label+'</td><td class="n">'+v+'</td></tr>'};
 var foot=sum('Subtotal',t.subtotal===null?null:money(t.subtotal))+sum('Shipping',t.shipping===null?null:(t.shipping?money(t.shipping):'Free'))+sum('Tax',t.tax===null?null:money(t.tax))+(t.discount?sum('Discount','−'+money(t.discount)):'')+
  sum('Total',full?'<s>'+money(t.total)+'</s>':money(t.total),'grand')+(t.refunded?sum('Refunded','−'+money(t.refunded))+sum('Kept',money(t.total-t.refunded),'grand'):'');
 var timeline=['Placed '+day(o.created)+' at '+when2];if(o.status==='done'&&o.handled)timeline.push('Marked done '+day(o.handled));if(o.refundedAt)timeline.push((full?'Refunded ':money(t.refunded)+' refunded ')+day(o.refundedAt));
 $('ord-list').hidden=true;ordSubs(false);$('ord-page').hidden=false;
 $('ord-page').innerHTML='<div class="row" style="align-items:flex-end"><div><div class="kicker">Order</div><h1>'+o.number+'</h1></div><button class="alt right" type="button" id="ord-back">← All orders</button></div>'+
  '<p class="help">'+timeline.map(esc).join(' · ')+' '+(full?'':statusPill(o)+' ')+refundPill({refunded:t.refunded,total:t.total})+(o.live?'':' <span class="pill">Test</span>')+'</p>'+
  '<div class="cgrid"><div class="card"><b>Customer</b><div>'+(cu.id?'<a style="color:#fff" href="#customers/'+cu.id+'" id="ord-cust">'+(esc(cu.name)||esc(cu.email))+' →</a>':(esc(cu.name)||'<span class="muted">Details deleted</span>'))+(cu.business?'<br>'+esc(cu.business):'')+
   (cu.email?'<br><a style="color:#20C933" href="mailto:'+esc(cu.email)+'">'+esc(cu.email)+'</a>':'')+(cu.phone?'<br><a style="color:#20C933" href="tel:'+esc(cu.phone)+'">'+esc(phoneText(cu.phone))+'</a>':'')+'</div></div>'+
  '<div class="card">'+delivery+'</div><div class="card"><b>Billing</b><div>'+addr(o.billing)+'</div></div></div>'+
  '<div class="card"><span class="lbl">Items</span><div class="scroll"><table class="items"><thead><tr><th>Item</th><th>SKU</th><th class="n">Qty</th><th class="n">Price</th><th class="n">Total</th></tr></thead><tbody>'+rows+'</tbody><tfoot>'+foot+'</tfoot></table></div></div>'+
  (o.how==='ship'?'<div class="card" id="ship-card"></div>':'')+
  '<div class="card"><div class="row">'+(full||(o.how==='ship'&&o.shipments.length)?'':'<button class="'+(o.status==='done'?'alt':o.how==='ship'?'alt':'go')+'" type="button" id="ord-status">'+(o.status==='done'?'Reopen':o.how==='ship'?'Mark done without tracking':'Mark done')+'</button>')+(o.stripe?'<a class="alt btnlink" href="'+esc(o.stripe)+'" target="_blank" rel="noopener">Open in Stripe →</a><span class="muted">Refunds and receipts are handled in Stripe.</span>':'<span class="muted">No Stripe payment is linked to this order.</span>')+'</div></div>';
 $('ord-back').onclick=ordBack;
 if(o.how==='ship')drawShipments(o,full);
 if($('ord-cust'))$('ord-cust').onclick=function(e){e.preventDefault();openCustomer(cu.id)};
 if($('ord-status'))$('ord-status').onclick=function(){var b=this,next=o.status==='done'?'new':'done';b.disabled=true;api('/orders/'+encodeURIComponent(o.id),{method:'PUT',body:{status:next}}).then(function(){msg(o.number+(next==='done'?' marked done.':' reopened.'));openOrder(o.id,false)}).catch(function(e){b.disabled=false;fail(e)})};
 window.scrollTo(0,0)}).catch(fail)}
// US numbers read as (231) 709-5546; anything else is shown as Stripe stored it.
function phoneText(p){var d=String(p||'').replace(/[^0-9]/g,'');if(d.length===11&&d.charAt(0)==='1')d=d.slice(1);return d.length===10?'('+d.slice(0,3)+') '+d.slice(3,6)+'-'+d.slice(6):p}
function custList(){$('cust-page').hidden=true;$('cust-page').innerHTML='';$('cust-list').hidden=false;custOpen=null}
function custBack(){custList();try{history.pushState(null,'','#customers')}catch(e){}loadCustomers()}
var JOINED={online:'Joined through an online order',event:'Joined through a paddock pickup order',table:'Joined through a sale at the 799 table',notify:'Joined through a back-in-stock request',signup:'Joined through a 799 News sign-up',pitwall:'Added in Pitwall'};
function day(ms){return ms?new Date(ms).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}):'—'}
// Where the current 799 News setting came from, in plain words.
function newsWhy(src){src=String(src||'');if(src==='checkout')return 'Chose at checkout';if(src==='site sign-up (confirmed)')return 'Signed up on the site and confirmed';
 if(src==='notify request (default)')return 'Joined with a back-in-stock request';if(src.indexOf('unsubscribed')===0)return 'Unsubscribed from a 799 News email';
 if(src.indexOf('in person')===0)return 'Asked in person';if(src.indexOf('pitwall')===0)return 'Changed in Pitwall';return src}
var DELIVERY={ship:'Shipping',pickup:'Traverse City pickup',table:'Paid at the 799 table'};
function openCustomer(id,push){custOpen=id;if($('cust-list').closest('[data-panel]').hidden)panelOnly('customers');if(push!==false){try{history.pushState(null,'','#customers/'+id)}catch(e){}}
 api('/customers/'+id).then(function(j){var c=j.customer;
 $('cust-list').hidden=true;$('cust-page').hidden=false;
 $('cust-page').innerHTML='<div class="row" style="align-items:flex-end"><div><div class="kicker">Customer</div><h1>'+(esc(c.name)||esc(c.email))+'</h1></div>'+
  '<button class="alt right" type="button" id="cust-back">← All customers</button></div>'+
  '<p class="help">'+(c.business?'<strong style="color:#fff">'+esc(c.business)+'</strong> · ':'')+'Customer since '+day(c.created_at)+' · '+esc(JOINED[c.source]||c.source)+'</p>'+
  '<div class="cgrid"><div class="card"><b>Contact</b><div><a style="color:#20C933" href="mailto:'+esc(c.email)+'">'+esc(c.email)+'</a>'+(c.phone?'<br><a style="color:#20C933" href="tel:'+esc(c.phone)+'">'+esc(phoneText(c.phone))+'</a>':'')+'</div></div>'+
  '<div class="card"><b>Shipping</b><div>'+addr(c.shipping)+'</div></div><div class="card"><b>Billing</b><div>'+addr(c.billing)+'</div></div></div>'+
  '<div class="cgrid"><div class="card"><b>Orders</b><div><span class="big2">'+c.orders_count+'</span> '+(c.orders_count===1?'order':'orders')+' · '+money(c.total_spent)+' total</div></div>'+
  '<div class="card"><b>Waiting for restock</b><div>'+(j.waiting.length?j.waiting.map(esc).join('<br>'):'<span class="muted">Nothing</span>')+'</div></div>'+
  '<div class="card"><b>799 News</b><select id="cust-mk"><option value="opt_in">Subscribed</option><option value="opt_out">Unsubscribed</option><option value="unknown">Not asked yet</option></select><div class="muted" id="cust-mk-why" style="margin-top:6px">'+(c.marketing_source?esc(newsWhy(c.marketing_source))+' · '+day(c.marketing_at):'')+'</div></div></div>'+
  '<div class="card"><label class="f" for="cust-notes">Notes</label><textarea id="cust-notes" maxlength="2000"></textarea><div class="row" style="margin-top:10px"><button class="go" type="button" id="cust-save">Save notes</button></div></div>'+
  '<div class="card"><span class="lbl">Order history</span>'+(j.orders.length?'<div class="scroll"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Delivery</th><th class="n">Total</th><th>Status</th></tr></thead><tbody>'+j.orders.map(function(o){return '<tr class="orow" data-open-order="'+esc(o.id)+'"><td><strong>'+o.number+'</strong></td><td class="muted">'+when(o.created)+'</td><td>'+o.lines.map(esc).join('<br>')+'</td><td>'+(o.how==='event'?'Paddock pickup · '+esc(o.event||''):esc(DELIVERY[o.how]||o.how))+'</td><td class="n">'+totalCell(o)+'</td><td>'+(fullRefund(o)?refundPill(o):statusPill(o)+(o.refunded?' '+refundPill(o):''))+'</td></tr>'}).join('')+'</tbody></table></div>':'<p class="muted" style="margin:0">No orders yet.</p>')+'</div>'+
  '<div class="card dz" style="margin-top:40px"><p><b style="color:#fff">Delete customer data.</b> Use this when someone asks you to erase their information. It removes this record, their back-in-stock requests and their 799 News subscription. Their orders stay in your records without a name, email, phone or address. Stripe keeps its own payment records.</p><button class="danger" type="button" id="cust-del">Delete customer data</button></div>';
 $('cust-mk').value=c.marketing;$('cust-notes').value=c.notes||'';
 $('cust-back').onclick=custBack;
 document.querySelectorAll('#cust-page [data-open-order]').forEach(function(r){r.onclick=function(){openOrder(r.dataset.openOrder)}});
 $('cust-save').onclick=function(){api('/customers/'+id,{method:'PUT',body:{notes:$('cust-notes').value}}).then(function(){msg('Notes saved.')}).catch(fail)};
 // 799 News saves the moment it changes, and syncs to Resend.
 $('cust-mk').onchange=function(){var sel=this,v=sel.value;sel.disabled=true;api('/customers/'+id,{method:'PUT',body:{marketing:v}}).then(function(r){sel.disabled=false;c.marketing=v;
  $('cust-mk-why').textContent='Changed in Pitwall · '+day(Date.now());msg('799 News '+(v==='opt_in'?'subscribed':v==='opt_out'?'unsubscribed':'set to not asked yet')+(r.synced===false?'. Resend will catch up within the hour.':r.synced?' and updated in Resend.':'.'))})
  .catch(function(e){sel.disabled=false;sel.value=c.marketing;fail(e)})};
 $('cust-del').onclick=function(){if(!confirm('Delete '+(c.name||c.email)+'’s personal details? Orders stay for your records, without name, email, phone or address. This cannot be undone.'))return;
  api('/customers/'+id,{method:'DELETE'}).then(function(r){custBack();msg('Customer data deleted.'+(r.news===false?' Resend did not answer: remove '+c.email+' from 799 News in Resend by hand.':''))}).catch(fail)};
 window.scrollTo(0,0)}).catch(fail)}

// Order email copies
function copyRow(v){var d=document.createElement('div');d.className='row';d.style.marginBottom='8px';d.innerHTML='<input type="email" maxlength="254" placeholder="name@example.com" aria-label="Copy to" style="flex:1;max-width:460px"><button class="alt" type="button" aria-label="Remove">Remove</button>';
 d.querySelector('input').value=v||'';d.querySelector('button').onclick=function(){d.remove()};return d}
function loadCopies(){api('/settings').then(function(j){var box=$('copies');box.innerHTML='';j.orderCopies.forEach(function(e){box.appendChild(copyRow(e))});
 if(!j.orderCopies.length)box.innerHTML='<p class="muted" id="copy-none">No copies are sent.</p>';$('copy-note').textContent=j.by?'Last changed '+when(j.updated)+' by '+j.by:''}).catch(fail)}
$('copy-add').onclick=function(){var n=$('copy-none');if(n)n.remove();var r=copyRow('');$('copies').appendChild(r);r.querySelector('input').focus()};
$('copy-save').onclick=function(){var list=[].slice.call(document.querySelectorAll('#copies input')).map(function(i){return i.value.trim()}).filter(Boolean),b=this;b.disabled=true;
 api('/settings',{method:'PUT',body:{orderCopies:list}}).then(function(j){msg(j.orderCopies.length?'Order copies go to '+j.orderCopies.join(', ')+'.':'Order copies are off.');loadCopies()}).catch(fail).then(function(){b.disabled=false})};

// Events
var events=[],editing=null;
function loadEvents(){api('/events').then(function(j){events=j.events;drawEvents()}).catch(fail)}
function today(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function drawEvents(){var t=today();
 $('events').innerHTML=events.length?events.map(function(e){var over=e.ends<t,open=e.active&&!over&&t<=e.order_by;
  return '<tr><td><strong>'+esc(e.name)+'</strong><br><span class="muted">'+esc(e.place)+'</span>'+(e.where_to_find?'<br><span class="muted">Find us: '+esc(e.where_to_find)+'</span>':'')+'</td><td>'+day(e.starts)+(e.ends!==e.starts?' – '+day(e.ends):'')+'</td><td>'+day(e.order_by)+'</td><td>'+e.orders+'</td>'+
  '<td><span class="pill '+(open?'on':'')+'">'+(!e.active?'Off':over?'Over':open?'Taking orders':'Orders closed')+'</span></td>'+
  '<td class="row"><button class="alt" data-edit="'+esc(e.id)+'">Edit</button>'+(e.orders?'':'<button class="alt" data-del="'+esc(e.id)+'">Delete</button>')+'</td></tr>'}).join(''):'<tr><td colspan="6" class="muted">No events yet. Add one above.</td></tr>';
 document.querySelectorAll('[data-edit]').forEach(function(b){b.onclick=function(){var e=events.find(function(x){return x.id===b.dataset.edit});editing=e.id;
  $('e-name').value=e.name;$('e-place').value=e.place;$('e-starts').value=e.starts;$('e-ends').value=e.ends;$('e-orderby').value=e.order_by;$('e-where').value=e.where_to_find;$('e-active').checked=!!e.active;
  $('e-save').textContent='Save changes';$('e-cancel').hidden=false;$('e-name').focus()}});
 document.querySelectorAll('[data-del]').forEach(function(b){b.onclick=function(){if(!confirm('Delete this event?'))return;api('/events/'+encodeURIComponent(b.dataset.del),{method:'DELETE'}).then(function(){msg('Event deleted.');loadEvents()}).catch(fail)}})}
function resetEvent(){editing=null;$('event-form').reset();$('e-active').checked=true;$('e-save').textContent='Add event';$('e-cancel').hidden=true}
$('e-cancel').onclick=resetEvent;
$('e-starts').onchange=function(){if(!$('e-ends').value||$('e-ends').value<$('e-starts').value)$('e-ends').value=$('e-starts').value;if(!$('e-orderby').value){var d=new Date($('e-starts').value+'T12:00:00');d.setDate(d.getDate()-3);$('e-orderby').value=d.toISOString().slice(0,10)}};
$('event-form').onsubmit=function(ev){ev.preventDefault();var b={name:$('e-name').value,place:$('e-place').value,starts:$('e-starts').value,ends:$('e-ends').value,orderBy:$('e-orderby').value,whereToFind:$('e-where').value,active:$('e-active').checked};
 $('e-save').disabled=true;api(editing?'/events/'+encodeURIComponent(editing):'/events',{method:editing?'PUT':'POST',body:b}).then(function(){msg(editing?'Event saved.':'Event added.');resetEvent();loadEvents()}).catch(fail).then(function(){$('e-save').disabled=false})};

// Products: one card per product with price, MAP and a row per SKU for stock. One save for everything.
var P0={stock:{},price:{},map:{},list:{},cost:{},free:{}},pPolicy={};
function flag(q){return q<1?'<span class="flag out">Out</span>':q<2?'<span class="flag low">Low</span>':'<span class="flag ok">OK</span>'}
function cents2(v){return v==null||v===''?'':Number(v).toFixed(2)}
// One money field on a product card: data-<kind>="<cart>". Cost is private (saved in the database, not on the site).
function mf(kind,id,label,v,off,min){return '<div class="pf"><label class="f" for="'+kind+'-'+esc(id)+'">'+label+'</label><span class="money"><input class="num" id="'+kind+'-'+esc(id)+'" type="number" min="'+(min||'0.01')+'" step="0.01" inputmode="decimal" data-'+kind+'="'+esc(id)+'" value="'+cents2(v)+'"'+(off?' disabled':'')+'></span></div>'}
// The line under the price fields: what you keep at the site price, at MAP and at list, and a warning below MAP.
// House rule: the site price is the list price rounded up to the next .99 ($149.35 -> $149.99). Changing List sets it;
// a different site price (a sale) is allowed and shows a button to go back to the rule price.
function rulePrice(list){return (Math.floor(Number(list))+0.99).toFixed(2)}
function pct(price,cost){return Math.round((price-cost)/price*100)+'%'}
function margins(){document.querySelectorAll('#products [data-margin]').forEach(function(el){var id=el.dataset.margin,v=function(k){var i=document.getElementById(k+'-'+id);return i&&i.value!==''?Number(i.value):NaN};
 var cost=v('cost'),price=v('price'),map=v('map'),list=v('list'),out=[];
 if(price>0&&map>0&&price<map)out.push('<span class="warn">Site price is below MAP</span>');
 if(cost>=0&&price>0){out.unshift('Margin at site price <b>$'+(price-cost).toFixed(2)+' ('+pct(price,cost)+')</b>');if(map>0)out.push('at MAP '+pct(map,cost));if(list>0)out.push('at list '+pct(list,cost))}
 else if(price>0)out.unshift('<span class="muted">Add your cost to see margins.</span>');
 if(list>0){var r=rulePrice(list);out.push(Number(r)===price?'<span class="muted">site price = list rounded up to .99</span>':'<button type="button" class="link" data-rule="'+esc(id)+'">Use rule price $'+r+'</button>')}
 el.innerHTML=out.join(' · ');var b=el.querySelector('[data-rule]');if(b)b.onclick=function(){var i=document.getElementById('price-'+id);i.value=rulePrice(v('list'));pDirty()}})}
function loadProducts(){$('products').innerHTML='<p class="muted">Loading…</p>';$('p-note').textContent='';
 Promise.all([api('/stock'),api('/products').catch(function(e){return {error:e.message}})]).then(function(r){var st=r[0],pr=r[1],byCart={},brands={};
  (pr.products||[]).forEach(function(p){byCart[p.cart]=p});(pr.brands||[]).forEach(function(b){brands[b.name]=b.policy});pPolicy=brands;
  if(pr.error)$('p-note').textContent='Prices are read-only right now: '+pr.error;
  if(!st.email&&st.groups.some(function(g){return g.items.some(function(i){return i.waiting})}))$('p-note').textContent+=(pr.error?' ':'')+'Back-in-stock email is not connected yet, so requests will wait.';
  P0={stock:{},price:{},map:{},list:{},cost:{},free:{}};var order=[],groups={};
  st.groups.forEach(function(g){var p=byCart[g.product]||{},brand=p.brand||'Products';if(!groups[brand]){groups[brand]=[];order.push(brand)}groups[brand].push({g:g,p:p})});
  $('products').innerHTML=order.map(function(brand){return '<h2 class="h2" style="margin:26px 0 12px">'+esc(brand)+'</h2>'+groups[brand].map(function(x){var g=x.g,p=x.p,live=g.status==='live';
   var opts=p.variants||null,vby={};if(opts)opts.forEach(function(v){var id=g.product+'/'+v.sku;vby[v.sku]=v;P0.price[id]=cents2(v.price);P0.map[id]=cents2(v.map);P0.list[id]=cents2(v.list);P0.cost[id]=cents2(v.cost)});
   else{P0.price[g.product]=cents2(p.price);P0.map[g.product]=cents2(p.map);P0.list[g.product]=cents2(p.list);P0.cost[g.product]=cents2(p.cost)}P0.free[g.product]=!!p.freeShipping;
   return '<div class="card stock"><div class="row" style="align-items:flex-end;margin-bottom:12px"><h3 style="margin:0">'+esc(g.name)+(live?'':' <span class="pill">'+(g.status==='retired'?'Retired':'Coming Soon')+'</span>')+'</h3>'+
    '<div class="row right prices">'+(opts?'':mf('cost',g.product,'Cost',p.cost,pr.error,'0')+mf('map',g.product,'MAP',p.map,pr.error)+mf('list',g.product,'List',p.list,pr.error)+mf('price',g.product,'Site price',p.price,pr.error))+
    '<div class="pf"><span class="f lbl2">Shipping</span><label class="freebox"><input type="checkbox" data-free="'+esc(g.product)+'"'+(p.freeShipping?' checked':'')+(pr.error?' disabled':'')+'> Free</label></div></div></div>'+
    (opts?(opts.length?'<p class="muted" style="margin:0 0 10px">Each option has its own price. Coming Soon options show on the site but cannot be bought yet.</p>':''):'<div class="margins" data-margin="'+esc(g.product)+'"></div>')+'<div class="scroll"><table><colgroup><col class="c1"><col class="c2"><col class="c3"><col class="c4"><col class="c5"><col class="c6"></colgroup><thead><tr><th>'+(opts?'Option':g.items.length>1?'Color':'Option')+'</th><th>SKU</th><th class="n">On hand</th><th></th><th class="n">Waiting</th><th>Last changed</th></tr></thead><tbody>'+
    g.items.map(function(i){if(i.includes){var q=Math.min.apply(null,i.includes.map(function(k){var x=g.items.filter(function(y){return y.sku===k})[0];return x?x.qty:0}));
     return '<tr><td>'+esc(i.variant)+'</td><td class="sku">'+esc(i.sku)+'<br><span class="muted">Set: '+esc(i.includes.join(' + '))+'</span></td><td class="n muted">'+q+'</td><td>'+flag(q)+'</td><td class="n"><span class="muted">—</span></td><td class="muted">From its parts</td></tr>'+
      (opts&&vby[i.sku]?(function(v,id){return '<tr class="optprice"><td colspan="6"><div class="row prices">'+mf('cost',id,'Cost',v.cost,pr.error,'0')+mf('map',id,'MAP',v.map,pr.error)+mf('list',id,'List',v.list,pr.error)+mf('price',id,'Site price',v.price,pr.error)+'</div><div class="margins" data-margin="'+esc(id)+'"></div></td></tr>'})(vby[i.sku],g.product+'/'+i.sku):'')}
     P0.stock[i.sku]=i.qty;return '<tr><td>'+esc(i.variant||'—')+'</td><td class="sku">'+esc(i.sku)+'</td><td class="n"><input class="num" type="number" min="0" max="9999" step="1" inputmode="numeric" value="'+i.qty+'" data-sku="'+esc(i.sku)+'" aria-label="'+esc(i.label)+' on hand"></td><td data-flag="'+esc(i.sku)+'">'+flag(i.qty)+'</td>'+
     '<td class="n">'+(i.waiting?'<span class="wait">'+i.waiting+'</span>':'<span class="muted">0</span>')+'</td><td class="muted">'+when(i.updated_at)+'</td></tr>'+
     (opts&&vby[i.sku]?(function(v,id){return '<tr class="optprice"><td colspan="6"><div class="row prices">'+(v.status==='live'?'':'<span class="pill">Coming Soon</span>')+mf('cost',id,'Cost',v.cost,pr.error,'0')+mf('map',id,'MAP',v.map,pr.error)+mf('list',id,'List',v.list,pr.error)+mf('price',id,'Site price',v.price,pr.error)+'</div><div class="margins" data-margin="'+esc(id)+'"></div></td></tr>'})(vby[i.sku],g.product+'/'+i.sku):'')}).join('')+'</tbody></table></div></div>'}).join('')+
   (brand!=='Products'&&!pr.error?'<div class="card"><label class="f" for="pol-'+esc(brand)+'">'+esc(brand)+' MAP policy</label><textarea data-policy="'+esc(brand)+'" id="pol-'+esc(brand)+'" maxlength="1000">'+esc(brands[brand]||'')+'</textarea></div>':'')}).join('');
  document.querySelectorAll('#products input,#products textarea').forEach(function(i){i.oninput=pDirty;i.onchange=pDirty});
  document.querySelectorAll('#products input[data-list]').forEach(function(i){i.oninput=function(){var p=document.getElementById('price-'+i.dataset.list);if(p&&!p.disabled&&i.value!==''&&Number(i.value)>0)p.value=rulePrice(i.value);pDirty()}});pDirty()}).catch(fail)}
function pChanges(){var c={stock:[],prices:{},policy:[]};
 document.querySelectorAll('#products input[data-sku]').forEach(function(i){var v=i.value===''?NaN:Number(i.value);if(v!==P0.stock[i.dataset.sku])c.stock.push({sku:i.dataset.sku,qty:v,el:i})});
 document.querySelectorAll('#products input[data-price],#products input[data-map],#products input[data-list],#products input[data-cost]').forEach(function(i){var k=['price','map','list','cost'].filter(function(x){return i.dataset[x]!==undefined})[0],id=i.dataset[k],v=i.value.trim()===''?'':cents2(i.value);
  if(v!==P0[k][id]){(c.prices[id]=c.prices[id]||{})[k]=v;c.prices[id].els=(c.prices[id].els||[]).concat(i)}});
 document.querySelectorAll('#products input[data-free]').forEach(function(i){var id=i.dataset.free;if(i.checked!==P0.free[id]){(c.prices[id]=c.prices[id]||{}).freeShipping=i.checked;c.prices[id].els=(c.prices[id].els||[]).concat(i.parentNode)}});
 document.querySelectorAll('#products textarea[data-policy]').forEach(function(t){if(t.value!==(pPolicy[t.dataset.policy]||''))c.policy.push({brand:t.dataset.policy,policy:t.value,el:t})});return c}
function pCount(c){return c.stock.length+Object.keys(c.prices).length+c.policy.length}
function pDirty(){margins();var c=pChanges(),n=pCount(c);document.querySelectorAll('#products .changed').forEach(function(e){e.classList.remove('changed')});
 c.stock.forEach(function(x){x.el.classList.add('changed');var f=document.querySelector('[data-flag="'+CSS.escape(x.sku)+'"]');if(f&&Number.isInteger(x.qty))f.innerHTML=flag(x.qty)});
 Object.keys(c.prices).forEach(function(k){c.prices[k].els.forEach(function(e){e.classList.add('changed')})});c.policy.forEach(function(x){x.el.classList.add('changed')});
 $('p-save').disabled=!n;$('p-reset').disabled=!n;$('p-save').textContent=n?'Save '+n+(n===1?' change':' changes'):'Save changes'}
$('p-reset').onclick=loadProducts;
$('p-save').onclick=function(){var c=pChanges(),b=this,bad=c.stock.filter(function(x){return !Number.isInteger(x.qty)||x.qty<0||x.qty>9999});
 if(bad.length){msg('Stock counts must be whole numbers from 0 to 9999.',true);bad[0].el.focus();return}
 b.disabled=true;b.textContent='Saving…';var notes=[],errors=[];
 var steps=Promise.resolve();
 if(c.stock.length)steps=steps.then(function(){return api('/stock',{method:'PUT',body:{changes:c.stock.map(function(x){return{sku:x.sku,qty:x.qty}})}}).then(function(r){notes.push('Stock saved.'+(r.notified?' Sent '+r.notified+' back-in-stock email'+(r.notified===1?'':'s')+'.':'')+(r.held?' '+r.held+' waiting (email not connected yet).':''))}).catch(function(e){errors.push(e.message)})});
 Object.keys(c.prices).forEach(function(id){steps=steps.then(function(){var x=c.prices[id],body={};if(x.price!==undefined)body.price=x.price;if(x.map!==undefined)body.map=x.map;if(x.list!==undefined)body.list=x.list;if(x.cost!==undefined)body.cost=x.cost;if(x.freeShipping!==undefined)body.freeShipping=x.freeShipping;
  return api('/products/'+encodeURIComponent(id),{method:'PUT',body:body}).then(function(r){if(!r.unchanged)notes.push(Object.keys(body).length===1&&body.cost!==undefined?'Cost saved.':'Saved; the store updates in about 2 minutes.')}).catch(function(e){errors.push(e.message)})})});
 c.policy.forEach(function(x){steps=steps.then(function(){return api('/brands/'+encodeURIComponent(x.brand),{method:'PUT',body:{policy:x.policy}}).then(function(){notes.push(x.brand+' MAP policy saved.')}).catch(function(e){errors.push(e.message)})})});
 steps.then(function(){msg(errors.length?errors.join(' '):[...new Set(notes)].join(' '),!!errors.length);loadProducts()})};

// Addresses: #dash, #orders, #products, #customers and #customers/<id> (a customer's own page; the back button works).
function route(){var h=(location.hash||'').slice(1),p=h.split('/');
 if(p[0]==='orders'&&p.length===2&&p[1]){openOrder(decodeURIComponent(p[1]),false);return}
 var m=p[0]==='customers'&&p.length===2&&p[1]!==''&&String(Number(p[1]))===p[1]?[h,p[1]]:null;
 if(m){openCustomer(Number(m[1]),false);return}
 show(loaders[h]?h:'dash')}
window.addEventListener('popstate',route);route();
})();
</script>
</body>
</html>`;
