// 799 Paddock store: the cart shared by /paddock and every category and product page.
// Product facts come from window.PADDOCK (written by scripts/build-store.mjs from store/catalog.json).
// Every sellable thing is a variant with its own SKU; cart lines are {sku, qty}.
// Prices and stock come live from the store Worker, which is also what checkout charges.
(function(){
// Live site uses the live store; preview links (*.pages.dev) and local copies use the test store (Stripe test mode).
var API=/(^|\.)(799motorsport|scirocco799)\.com$/.test(location.hostname)?'https://scirocco799-store.mr-mikewhite.workers.dev':'https://scirocco799-store-test.mr-mikewhite.workers.dev';
var P=window.PADDOCK||{products:{},fallback:{}},PRODUCTS=P.products||{},IDS=Object.keys(PRODUCTS),BYSKU={};
IDS.forEach(function(id){PRODUCTS[id].variants.forEach(function(v){BYSKU[v.sku]={id:id,v:v}})});
var data={catalog:P.fallback||{},shipping:{ship:{cents:2500},pickup:{cents:0},table:{cents:0},event:{cents:0}},stock:{},events:[]},online=false;
var KEY='scirocco799-cart-v3',OLD='scirocco799-cart-v2',TRACK='scirocco799-track';
var q=new URLSearchParams(location.search),via=q.get('via'),want=q.get('color'),wantSku=q.get('sku');
// The option picked for each product (?color= or ?sku= picks it on arrival).
var sel={};IDS.forEach(function(id){var p=PRODUCTS[id],bySku=wantSku&&p.variants.filter(function(v){return v.sku===wantSku})[0];
 sel[id]=bySku?bySku.name:want&&p.variants.some(function(v){return v.name===want})?want:(p.default||p.variants[0].name)});
var cart=null;try{cart=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
if(!Array.isArray(cart)){cart=[];try{(JSON.parse(localStorage.getItem(OLD)||'[]')||[]).forEach(function(l){var p=PRODUCTS[l.product];if(!p||!(l.qty>0))return;
 var v=p.variants.length>1?p.variants.filter(function(x){return x.name===l.color})[0]:p.variants[0];if(v)cart.push({sku:v.sku,qty:l.qty})});localStorage.removeItem(OLD)}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(cart))}catch(e){}}
function $(id){return document.getElementById(id)}
function all(s){return [].slice.call(document.querySelectorAll(s))}
function attr(name,id){return '['+name+'="'+id+'"]'}
function money(c){return '$'+(c/100).toFixed(2)}
function price(id){var c=data.catalog[id];return c&&c.cents}
// Configurator products ("Option"): each option has its own price and can be Coming Soon on its own.
function picker(id){return !!PRODUCTS[id].options}
function liveVariant(id,sku){var c=data.catalog[id];return c&&c.variants?c.variants.filter(function(x){return x.sku===sku})[0]:null}
function skuPrice(sku){var h=BYSKU[sku];if(!h)return 0;var lv=liveVariant(h.id,sku);return lv&&lv.cents!=null?lv.cents:picker(h.id)?h.v.cents||0:price(h.id)||0}
function variant(id){var p=PRODUCTS[id];return p.variants.filter(function(v){return v.name===sel[id]})[0]||p.variants[0]}
function multi(id){return PRODUCTS[id].variants.length>1}
function have(sku){return online?(data.stock[sku]||0):0}
function inCart(sku){return cart.reduce(function(s,l){return s+(l.sku===sku?l.qty:0)},0)}
// A set (v.includes) has no stock of its own: it uses one of each part, so parts and sets share the same count.
function parts(sku){var h=BYSKU[sku];return h&&h.v.includes?h.v.includes:[sku]}
function used(sku){return cart.reduce(function(s,l){return s+(parts(l.sku).indexOf(sku)>=0?l.qty:0)},0)}
function left(sku){var h=BYSKU[sku];if(h&&h.v.includes)return online?Math.min.apply(null,h.v.includes.map(function(k){return (data.stock[k]||0)-used(k)})):0;return have(sku)-used(sku)}
function sellable(id){return online&&!!data.catalog[id]&&(!picker(id)||!!liveVariant(id,variant(id).sku))}
function count(){return cart.reduce(function(s,l){return s+l.qty},0)}
function lineLabel(l){var h=BYSKU[l.sku];return h?(h.v.title||PRODUCTS[h.id].short+(multi(h.id)?', '+h.v.name:''))+(PRODUCTS[h.id].preorder?' (preorder)':''):l.sku}
// Stock wording: never "0 in stock" (when it's out, the button says so and the notify box shows).
function stockText(onHand,rest){return onHand<1?'':rest<1?'All in your cart':rest===1?'Only 1 left':rest+' in stock'}
// The chosen way to get the order: 'ship', 'pickup', 'table', or 'event:<id>' (paddock pickup at an event).
function getChoice(){var v=(document.querySelector('input[name=get]:checked')||{}).value||'pickup',m=/^event:(.+)$/.exec(v);return m?{fulfillment:'event',eventId:m[1]}:{fulfillment:v}}
function openEvents(){return (data.events||[]).filter(function(e){return e.open})}
function shortDate(d){var p=d.split('-'),M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];return M[+p[1]-1]+' '+(+p[2])}
// Paddock pickup choices in the cart, one per event still taking orders, and the "Order ahead" line above the store.
function drawEvents(){var box=$('get-events');if(!box)return;var was=getChoice(),evs=openEvents();box.innerHTML='';
 evs.forEach(function(e){var l=document.createElement('label');l.innerHTML='<input type="radio" name="get"> <span><strong></strong><small></small></span>';var i=l.querySelector('input');i.value='event:'+e.id;i.onchange=draw;
  l.querySelector('strong').textContent='Pick up in the paddock, free';l.querySelector('small').textContent=e.name+', '+e.dates+(e.place?' · '+e.place:'')+'. Order by '+shortDate(e.orderBy)+'.';
  if(was.fulfillment==='event'&&was.eventId===e.id)i.checked=true;box.appendChild(l)});
 if(was.fulfillment==='event'&&!document.querySelector('input[name=get]:checked'))document.querySelector('input[name=get][value=pickup]').checked=true;
 var line=$('event-line'),n=$('store-note');if(!line&&n&&evs.length){line=document.createElement('p');line.id='event-line';line.className='store-note event-line';n.parentNode.insertBefore(line,n)}
 if(line){line.hidden=!evs.length;if(evs.length)line.textContent='Order ahead, pick up in the 799 paddock: '+evs[0].name+', '+evs[0].dates+(evs[0].place?' ('+evs[0].place+')':'')+'.'}}
// One product's options, photo, part numbers, price, stock line, button and "notify me" box.
function pickTo(id,i,val){var p=PRODUCTS[id],cur=variant(id).opts.slice();cur[i]=val;
 var hit=p.variants.filter(function(x){return x.opts.join('|')===cur.join('|')})[0]||p.variants.filter(function(x){return x.opts[i]===val})[0];if(hit){sel[id]=hit.name;draw()}}
// "pick": "many" (the MVRK ratchet grid): any mix of single options at once; an exact match for a set gets the set price.
function bySku(id,sku){return PRODUCTS[id].variants.filter(function(x){return x.sku===sku})[0]}
var gsel={};IDS.forEach(function(id){if(PRODUCTS[id].pick==='many'){var v=wantSku&&bySku(id,wantSku);gsel[id]=v?(v.includes?v.includes.slice():[v.sku]):[]}}); // starts empty unless ?sku= picks one
function gridSet(id){var pick=gsel[id].slice().sort().join(' ');return pick.indexOf(' ')<0?null:PRODUCTS[id].variants.filter(function(x){return x.includes&&x.includes.slice().sort().join(' ')===pick})[0]||null}
function gridLines(id){var st=gridSet(id);return st?[st.sku]:gsel[id].slice()}
function drawThumbs(id,v){all(attr('data-thumbs',id)).forEach(function(box){var shown=0,first=null;[].slice.call(box.querySelectorAll('[data-thumb]')).forEach(function(t){var on=!t.dataset.for||t.dataset.for.split(' ').some(function(k){return (v.shows||[v.sku]).indexOf(k)>=0});t.hidden=!on;if(on){shown++;if(!first)first=t}});
 if(box.dataset.keep){box.hidden=false;box.style.visibility=shown<2?'hidden':''}else box.hidden=shown<2;if(box.dataset.sku!==v.sku){box.dataset.sku=v.sku;[].slice.call(box.querySelectorAll('[data-thumb]')).forEach(function(t){t.setAttribute('aria-pressed',t===first)})}})}
// The photo area as a lineup of every ratchet to scale (same-scale cut-outs, "cut" + "inches"), grouped by the second
// option (Fixed, Flex). Nothing picked: all of them as light silhouettes under "Tap to build your set". Two or more
// picked: the picked ones in full chrome, the rest as silhouettes, so the picture builds as you pick. One picked: that
// ratchet's own photo. Each row can be tapped like the grid. A thumbnail click shows that photo instead.
var lineupOff={};
function toggleSku(id,sku){var i=gsel[id].indexOf(sku);if(i>=0)gsel[id].splice(i,1);else gsel[id].push(sku);if(gsel[id].length)sel[id]=bySku(id,gsel[id][gsel[id].length-1]).name;lineupOff[id]=false;draw()}
all('[data-pick-sku]').forEach(function(a){a.onclick=function(e){var id=a.getAttribute('data-pick-for'),sku=a.getAttribute('data-pick-sku');
 if(ksel[id]){e.preventDefault();if(ksel[id].indexOf(sku)<0&&!isRail(id,sku))kitTap(id,sku);var c=document.querySelector('.kit [data-kit-sku="'+sku+'"]');if(c)c.scrollIntoView({behavior:'smooth',block:'center'});return}
 if(!gsel[id]||!bySku(id,sku))return;e.preventDefault();if(gsel[id].indexOf(sku)<0)toggleSku(id,sku);var g=document.querySelector('[data-grid="'+id+'"]');if(g)g.scrollIntoView({behavior:'smooth',block:'center'})}}); // Part numbers table: tap a SKU to add it to the set
// Structured data for Google: swap the build-time availability for live stock once the catalog loads.
function liveLd(){all('script[type="application/ld+json"]').forEach(function(el){try{var d=JSON.parse(el.textContent),hit=false;(d.hasVariant||[d]).forEach(function(x){if(x.offers&&x.sku){var h=BYSKU[x.sku],pre=h&&PRODUCTS[h.id].preorder;x.offers.availability='https://schema.org/'+(have(x.sku)>0?(pre?'PreOrder':'InStock'):'OutOfStock');hit=true}});if(hit)el.textContent=JSON.stringify(d)}catch(e){}})}
function drawLineup(id){var p=PRODUCTS[id],pick=gsel[id];all(attr('data-lineup',id)).forEach(function(box){
 var vs=p.variants.filter(function(x){return x.cut}),n=vs.filter(function(x){return pick.indexOf(x.sku)>=0}).length;
 box.hidden=lineupOff[id]||!(n===0||n>=2);if(box.hidden)return;
 if(!box.dataset.built){box.dataset.built='1';var max=Math.max.apply(null,vs.map(function(x){return x.inches})),groups={},order=[];
  vs.forEach(function(x){var g=x.opts[1];if(!groups[g]){groups[g]=[];order.push(g)}groups[g].push(x)});
  var cap=document.createElement('div');cap.className='lu-cap';cap.textContent='Tap to build your set';box.appendChild(cap);
  order.forEach(function(g){var h=document.createElement('div');h.className='lu-head';h.textContent=g;box.appendChild(h);
   groups[g].sort(function(a,b){return a.inches-b.inches}).forEach(function(x){var r=document.createElement('button');r.type='button';r.className='lu-row';r.dataset.sku=x.sku;r.setAttribute('aria-label',x.name);
    var im=document.createElement('img');im.src=x.cut;im.alt='';im.style.width=(x.inches/max*82)+'%';var t=document.createElement('span');t.textContent=x.inches+'"';
    r.appendChild(im);r.appendChild(t);r.onclick=function(){toggleSku(id,x.sku)};box.appendChild(r)})})}
 box.classList.toggle('empty',n===0);
 [].slice.call(box.querySelectorAll('.lu-row')).forEach(function(r){var on=pick.indexOf(r.dataset.sku)>=0;r.classList.toggle('on',on);r.setAttribute('aria-pressed',on)})})}
function drawGrid(id){var p=PRODUCTS[id],pick=gsel[id],st=gridSet(id),v=st&&bySku(id,st.sku).img&&bySku(id,st.sku).shows[0]===st.sku?bySku(id,st.sku):variant(id),lines=gridLines(id),cat=online&&!!data.catalog[id];
 all(attr('data-cell',id)).forEach(function(b){var sku=b.dataset.sku,out=online&&have(sku)<1,soon=online&&cat&&!liveVariant(id,sku);b.setAttribute('aria-pressed',pick.indexOf(sku)>=0);b.classList.toggle('out',out||soon);
  if(!b.onclick)b.onclick=function(){toggleSku(id,sku)}});
 all(attr('data-quick',id)).forEach(function(b){var k=b.dataset.skus;b.setAttribute('aria-pressed',!!k&&pick.slice().sort().join(' ')===k.split(' ').sort().join(' '));
  if(!b.onclick)b.onclick=function(){lineupOff[id]=false;gsel[id]=k?k.split(' '):[];if(gsel[id].length)sel[id]=bySku(id,gsel[id][gsel[id].length-1]).name;draw()}});
 if(v.img)all(attr('data-variant-img',id)).forEach(function(img){if(img.dataset.sku!==v.sku){img.dataset.sku=v.sku;img.src=v.img.src;if(v.img.srcset)img.srcset=v.img.srcset;img.alt=v.img.alt}});
 drawThumbs(id,v);if(!pick.length)all(attr('data-thumbs',id)).forEach(function(t){t.style.visibility='hidden'});drawLineup(id);
 var total=lines.reduce(function(t,k){return t+skuPrice(k)},0),n=pick.length;
 all(attr('data-price',id)).forEach(function(e){e.textContent=n?money(total):'\u00a0';e.style.visibility=n?'':'hidden'});
 all(attr('data-grid-count',id)).forEach(function(e){e.textContent=n?n+' picked':''});
 all(attr('data-grid-sum',id)).forEach(function(e){var q=all(attr('data-quick',id)).filter(function(b){return b.dataset.skus&&b.dataset.skus.split(' ').sort().join(' ')===pick.slice().sort().join(' ')})[0];e.textContent=q?q.dataset.label+': '+pick.map(function(k){return bySku(id,k)}).sort(function(a,b){return parseFloat(a.size)-parseFloat(b.size)}).map(function(x){return x.size}).join(', ')+'.':n===1?pick[0]+' · '+bySku(id,pick[0]).name.replace(/, /g,' · ').replace(/\b(Flex|Fixed)\b/g,function(w){return w.toLowerCase()}):n?'Picked: '+pick.join(', ')+'.':'Tap the ratchets you want.'});
 all(attr('data-variant-ids',id)).forEach(function(e){e.textContent=n?'SKU '+(st?st.sku:pick.join(' · ')):''});
 var bad=pick.filter(function(k){return !cat||!liveVariant(id,k)}),outs=pick.filter(function(k){return online&&have(k)<1}),rest=Math.min.apply(null,lines.map(function(k){return left(k)}).concat([99]));
 all(attr('data-stock',id)).forEach(function(e){e.textContent=n&&online&&!outs.length?(rest<1?'All in your cart':rest<3?'Only '+rest+' left':''):''});
 all('.add'+attr('data-add',id)).forEach(function(b){var ok=online&&n&&!bad.length&&!outs.length&&rest>0;b.disabled=!ok;
  b.textContent=!n?'Build your set':bad.length&&online?'Coming Soon':!online?'Coming Soon':outs.length?(outs.length===n?'Out of stock':bySku(id,outs[0]).name+' is out of stock'):rest<1?'All in your cart':n>1?'Add '+n+' to cart':'Add to cart'});
 all('form'+attr('data-notify',id)).forEach(function(f){var k=outs[0],show=!!k&&cat;f.hidden=!show;if(k&&f.dataset.sku!==k){f.dataset.sku=k;f.querySelector('.notify-msg').textContent='';var l=f.querySelector('label');if(l)l.textContent='Get an email when '+k+' is back in stock.'}})}
// "pick": "kit" (the 799 Paddock Kit): tap any mix of parts, section by section. Every part is its own SKU and its own cart
// line; a section's "rail" (the 16-clip socket rail) comes automatically with its parts. "also" brings in another product's
// SKUs (the MVRK ratchets). An out-of-stock part can't be picked: tapping it opens "email me when it's back" for it.
// A section with "rails" (Sockets): the buyer picks the rail (type and color); Magrails also need 3/8" pegs, one pack per
// "per" sockets, added automatically. The rail and pegs come with the sockets, never on their own.
var KIT={},ksel={},knotify={},rsel={};
IDS.forEach(function(id){var p=PRODUCTS[id];if(p.pick!=='kit')return;var groupOf={},rails={};rsel[id]={};
 p.kit.groups.forEach(function(g){(g.also||[]).forEach(function(k){groupOf[k]=g.name});if(g.rails){rails[g.name]=g.rails;rsel[id][g.name]=wantSku&&g.rails.choices.indexOf(wantSku)>=0?wantSku:g.rails.default}});
 p.variants.forEach(function(v){groupOf[v.sku]=v.group});KIT[id]={groupOf:groupOf,rails:rails};
 ksel[id]=wantSku&&groupOf[wantSku]&&!isRail(id,wantSku)?[wantSku]:[]});
function isRail(id,sku){var r=KIT[id].rails;return Object.keys(r).some(function(g){return r[g].choices.indexOf(sku)>=0||(r[g].pegs&&r[g].pegs.sku===sku)})}
function railOf(id,g){return KIT[id].rails[g]?rsel[id][g]:null}
// How many packs of pegs the chosen rail needs for n sockets (0 for the clip rail, which has its own clips).
function pegPacks(id,g,n){var r=KIT[id].rails[g],h=BYSKU[rsel[id][g]];return r&&r.pegs&&h&&/^Magrail/.test(h.v.railType||'')&&n?Math.ceil(n/r.pegs.per):0}
function kitName(sku){var h=BYSKU[sku];return h?(h.v.title||PRODUCTS[h.id].name+', '+h.v.name):sku}
function kitShort(sku){var h=BYSKU[sku];return h?h.v.board||(h.v.usa&&h.v.chip?'MVRK '+h.v.chip:h.v.chip||h.v.opts&&h.v.opts[1]+' '+h.v.size||h.v.name):sku}
function kitGroupPicks(id,g){return ksel[id].filter(function(k){return KIT[id].groupOf[k]===g})}
function kitLines(id){var out=ksel[id].slice(),r=KIT[id].rails;Object.keys(r).forEach(function(g){var n=kitGroupPicks(id,g).length;if(!n)return;out.push(rsel[id][g]);for(var i=0;i<pegPacks(id,g,n);i++)out.push(r[g].pegs.sku)});return out}
// What the chosen rail still lacks for one more socket in section g: the rail itself or its pegs (null if it's fine).
function railShort(id,g){var r=KIT[id].rails[g];if(!r)return null;var rail=rsel[id][g],n=kitGroupPicks(id,g).length;if(left(rail)<1)return rail;var packs=pegPacks(id,g,n+1);return packs&&left(r.pegs.sku)<packs?r.pegs.sku:null}
// Can this part be picked now? Online, for sale, in stock beyond what's in the cart; a part that comes on a rail needs the rail too.
function kitOk(id,sku){var h=BYSKU[sku];if(!online||!h||!data.catalog[h.id]||(picker(h.id)&&!liveVariant(h.id,sku)))return false;if(left(sku)<1)return false;
 var g=KIT[id].groupOf[sku];return isRail(id,sku)||!railShort(id,g)}
function kitTap(id,sku){var i=ksel[id].indexOf(sku);if(i>=0){ksel[id].splice(i,1);draw();return}
 if(online&&!kitOk(id,sku)){var k=have(sku)<1?sku:railShort(id,KIT[id].groupOf[sku]);knotify[id]=k&&have(k)<1?k:null;draw();return}
 var one=BYSKU[sku].v.oneOf;if(one)ksel[id]=ksel[id].filter(function(k){var h=BYSKU[k];return !(h&&h.v.oneOf===one)}); // "pick one sheet"
 ksel[id].push(sku);knotify[id]=null;draw()}
function sameSet(a,b){return a.length===b.length&&a.slice().sort().join(' ')===b.slice().sort().join(' ')}
function kitQuick(id,skus,group,addon){var want=skus.filter(function(k){return !online||kitOk(id,k)});
 if(addon){var has=want.length&&want.every(function(k){return ksel[id].indexOf(k)>=0});ksel[id]=has?ksel[id].filter(function(k){return want.indexOf(k)<0}):ksel[id].concat(want.filter(function(k){return ksel[id].indexOf(k)<0&&!isRail(id,k)}))}
 else if(group){var cur=kitGroupPicks(id,group),rest=ksel[id].filter(function(k){return KIT[id].groupOf[k]!==group});ksel[id]=sameSet(cur,want)&&want.length?rest:rest.concat(want)}
 else ksel[id]=want.filter(function(k){return !isRail(id,k)});knotify[id]=null;draw()}
// Socket outside diameters (mm) for the kit board, by size, so the rail looks like a real rail.
var OD={8:17,10:17,12:18.5,13:19,14:20,15:21,16:22,17:23.5,18:24.5,19:26};
function drawKitboard(id){var p=PRODUCTS[id];all(attr('data-kitboard',id)).forEach(function(box){
 if(!box.dataset.built){box.dataset.built='1';var html='<div class="kb-cap">'+(p.kit.title||'Your paddock kit')+'</div>';
  p.kit.groups.forEach(function(g){if(g.rails){var rows={},order=[];p.variants.forEach(function(v){if(v.group===g.name&&!isRail(id,v.sku)){if(!rows[v.row]){rows[v.row]=[];order.push(v.row)}rows[v.row].push(v)}});
    html+='<div class="kb-rail" data-kb-group="'+g.name+'"><div class="kb-rail-head">'+g.name+' <span data-kb-railname></span></div>';
    order.forEach(function(r){html+='<div class="kb-rail-row"><span class="kb-row-name">'+r+'</span><div class="kb-clips">'+rows[r].map(function(v){var mm=parseFloat(v.chip),d=Math.round((OD[mm]||20)/26*100);
     return '<button type="button" class="kb-clip" data-kb-sku="'+v.sku+'" aria-label="'+v.title.replace(/"/g,'&quot;')+'"><span class="kb-sock" style="width:'+d+'%"><b>'+mm+'</b></span></button>'}).join('')+'</div></div>'});
    html+='</div>'}
   else html+='<div class="kb-line" data-kb-group="'+g.name+'"><span class="kb-box"></span><span class="kb-name">'+g.name+'</span><span class="kb-picks" data-kb-picks></span></div>'});
  html+='<div class="kb-foot"><span data-kb-n></span><strong data-kb-total></strong></div>';box.innerHTML=html;
  [].slice.call(box.querySelectorAll('[data-kb-sku]')).forEach(function(b){b.onclick=function(){kitTap(id,b.dataset.kbSku)}})}
 var lines=kitLines(id);box.classList.toggle('empty',!ksel[id].length);
 [].slice.call(box.querySelectorAll('[data-kb-sku]')).forEach(function(b){var on=ksel[id].indexOf(b.dataset.kbSku)>=0;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
 [].slice.call(box.querySelectorAll('.kb-line')).forEach(function(l){var picks=kitGroupPicks(id,l.dataset.kbGroup);l.classList.toggle('on',!!picks.length);l.querySelector('[data-kb-picks]').textContent=picks.length?picks.map(kitShort).join(' · '):'—'});
 [].slice.call(box.querySelectorAll('.kb-rail')).forEach(function(r){var g=r.dataset.kbGroup,h=BYSKU[railOf(id,g)],n=kitGroupPicks(id,g).length;r.classList.toggle('on',!!n);
  r.querySelector('[data-kb-railname]').textContent=(h?h.v.name+': ':'')+(n?n+' of 16':'tap to fill it');[].slice.call(r.querySelectorAll('.kb-clips')).forEach(function(c){c.style.background=h&&h.v.hex||''});r.classList.toggle('dark',!!h&&/Black|Blue|Purple|Red|Green/.test(h.v.color||'')&&/^Magrail/.test(h.v.railType||''))});
 var t=lines.reduce(function(s,k){return s+skuPrice(k)},0);box.querySelector('[data-kb-n]').textContent=lines.length?lines.length+(lines.length===1?' piece':' pieces'):'Tap the parts you want';
 box.querySelector('[data-kb-total]').textContent=lines.length?money(t):''})}
function drawKit(id){var p=PRODUCTS[id],lines=kitLines(id),n=lines.length,total=lines.reduce(function(s,k){return s+skuPrice(k)},0);
 all('.kit[data-kit="'+id+'"] [data-kit-sku]').forEach(function(b){var sku=b.dataset.kitSku,on=ksel[id].indexOf(sku)>=0,ok=!online||kitOk(id,sku);b.setAttribute('aria-pressed',on);b.classList.toggle('out',online&&!on&&!ok);
  b.title=online&&!on&&!ok?(have(sku)<1?'Out of stock: tap to get an email when it\'s back':left(sku)<1?'All in your cart':'Out of stock'):'';if(!b.onclick)b.onclick=function(){kitTap(id,sku)}});
 all('[data-kit-quick="'+id+'"]').forEach(function(b){var fs=b.closest('[data-kit-group]'),g=fs&&fs.dataset.kitGroup,k=b.dataset.skus?b.dataset.skus.split(' '):[],want=k.filter(function(x){return !online||kitOk(id,x)||ksel[id].indexOf(x)>=0}).filter(function(x){return !isRail(id,x)});
  var add=!!b.dataset.addon,addOn=function(){var x=[];all('[data-kit-quick="'+id+'"][data-addon]').forEach(function(a){var s=a.dataset.skus.split(' ');if(s.every(function(q){return ksel[id].indexOf(q)>=0}))x=x.concat(s)});return x};
  b.setAttribute('aria-pressed',!k.length||!want.length?false:add?want.every(function(x){return ksel[id].indexOf(x)>=0}):g?sameSet(kitGroupPicks(id,g),want):(function(){var extra=addOn().filter(function(x){return want.indexOf(x)<0});return sameSet(ksel[id].filter(function(x){return extra.indexOf(x)<0}),want)})());if(!b.onclick)b.onclick=function(){kitQuick(id,k,g,add)}});
 all('.kit[data-kit="'+id+'"] [data-kit-group]').forEach(function(fs){var c=fs.querySelector('[data-kit-count]'),m=kitGroupPicks(id,fs.dataset.kitGroup).length;if(c)c.textContent=m?m+' picked':''});
 all('.kit[data-kit="'+id+'"] [data-kit-rails]').forEach(function(box){var g=box.dataset.kitRails,cur=BYSKU[rsel[id][g]],type=cur.v.railType,n=kitGroupPicks(id,g).length,packs=pegPacks(id,g,n),cfg=KIT[id].rails[g];
  [].slice.call(box.querySelectorAll('[data-kit-railtype]')).forEach(function(b){b.setAttribute('aria-pressed',b.dataset.kitRailtype===type);if(!b.onclick)b.onclick=function(){var t=b.dataset.kitRailtype;if(t===BYSKU[rsel[id][g]].v.railType)return;
    var col=BYSKU[rsel[id][g]].v.color,same=cfg.choices.filter(function(k){return BYSKU[k].v.railType===t&&BYSKU[k].v.color===col})[0],first=cfg.choices.filter(function(k){return BYSKU[k].v.railType===t})[0];rsel[id][g]=same||first;knotify[id]=null;draw()}});
  var row=box.querySelector('.kit-color-row');row.hidden=!/^Magrail/.test(type);
  [].slice.call(box.querySelectorAll('[data-kit-railsku]')).forEach(function(b){var k=b.dataset.kitRailsku;b.hidden=b.dataset.type!==type;b.setAttribute('aria-pressed',k===rsel[id][g]);b.classList.toggle('out',online&&have(k)<1);
   if(!b.onclick)b.onclick=function(){rsel[id][g]=k;knotify[id]=online&&have(k)<1?k:null;draw()}});
  var cn=box.querySelector('[data-kit-colorname]');if(cn)cn.textContent=cur.v.color||'';
  var r=box.querySelector('[data-kit-rail]'),out=online&&have(cur.v.sku)<1;r.classList.toggle('on',!!n);r.classList.toggle('out',out);
  r.textContent=out?'The '+cur.v.name+' is out of stock right now. Pick another rail or color.':(n?'Your '+n+(n===1?' socket goes':' sockets go')+' on the '+cur.v.name+', '+money(skuPrice(cur.v.sku)):'Your sockets come on the '+cur.v.name+', '+money(skuPrice(cur.v.sku)))+(packs?', with '+packs+(packs===1?' pack':' packs')+' of 3/8" pegs ('+money(skuPrice(cfg.pegs.sku))+' each)':/^Magrail/.test(type)?', plus 3/8" pegs':'')+(out?'':'.')});
 all(attr('data-kit-n',id)).forEach(function(e){e.textContent=n?'· '+n+(n===1?' piece':' pieces'):''});
 all(attr('data-kit-total',id)).forEach(function(e){e.textContent=n?money(total):''});
 all(attr('data-kit-sum',id)).forEach(function(e){e.textContent=(p.preorder?'Preorder · '+p.preorder.ships+'. ':'')+(n?'Each piece is its own line in your cart.':'Tap the parts you want, or start with the '+((p.kit.quick&&p.kit.quick[0]&&p.kit.quick[0].label)||'shortcuts').replace(/^The /,'').replace(/^./,function(c){return c.toLowerCase()})+'.')});
 all(attr('data-price',id)).forEach(function(e){e.textContent=n?money(total):' ';e.style.visibility=n?'':'hidden'});
 all(attr('data-variant-ids',id)).forEach(function(e){e.textContent=n?n+' SKUs':''});
 all(attr('data-stock',id)).forEach(function(e){e.textContent=''});
 var stuck=Object.keys(KIT[id].rails).filter(function(g){var c=kitGroupPicks(id,g).length,r=KIT[id].rails[g],pk=pegPacks(id,g,c);return c&&(left(rsel[id][g])<1||(pk&&left(r.pegs.sku)<pk))}); // sockets never ship without their rail
 var pre=p.preorder;all('.add'+attr('data-add',id)).forEach(function(b){b.disabled=!online||!n||stuck.length>0;b.textContent=!online?'Store offline':!n?'Build your kit':stuck.length?'Pick a rail that\'s in stock':(pre?'Preorder ':'Add ')+n+(pre?'':' to cart')});
 all('form'+attr('data-notify',id)).forEach(function(f){var k=knotify[id];f.hidden=!k;if(k&&f.dataset.sku!==k){f.dataset.sku=k;f.querySelector('.notify-msg').textContent='';var l=f.querySelector('label');if(l)l.textContent='The '+kitName(k)+' is out of stock. Get an email when it\'s back.'}});
 drawKitboard(id)}
function drawProduct(id){if(PRODUCTS[id].pick==='kit'){drawKit(id);return}if(PRODUCTS[id].pick==='many'){drawGrid(id);return}var p=PRODUCTS[id],v=variant(id),av=sellable(id),rest=left(v.sku);
 if(v.opts){all(attr('data-pick',id)).forEach(function(b){var i=+b.dataset.opt;b.setAttribute('aria-pressed',v.opts[i]===b.dataset.val);if(!b.onclick)b.onclick=function(){pickTo(id,i,b.dataset.val)}});
  all(attr('data-pick-name',id)).forEach(function(e){e.textContent=v.opts[+e.dataset.opt]+(+e.dataset.opt===v.opts.length-1&&v.size?', '+v.size:'')});
  all(attr('data-thumbs',id)).forEach(function(box){var shown=0,first=null;[].slice.call(box.querySelectorAll('[data-thumb]')).forEach(function(t){var on=!t.dataset.for||t.dataset.for.split(' ').some(function(k){return (v.shows||[v.sku]).indexOf(k)>=0});t.hidden=!on;if(on){shown++;if(!first)first=t}});
   if(box.dataset.keep){box.hidden=false;box.style.visibility=shown<2?'hidden':''}else box.hidden=shown<2;if(box.dataset.sku!==v.sku){box.dataset.sku=v.sku;[].slice.call(box.querySelectorAll('[data-thumb]')).forEach(function(t){t.setAttribute('aria-pressed',t===first)})}})}
 all(attr('data-options',id)).forEach(function(box){box.innerHTML='';p.variants.forEach(function(x){var b=document.createElement('button');b.type='button';b.className='sw'+(online&&have(x.sku)<1?' out':'');b.style.background=x.hex||'#777';b.title=x.name;
  b.setAttribute('aria-label',x.name+(online&&have(x.sku)<1?' (out of stock)':''));b.setAttribute('aria-pressed',sel[id]===x.name);b.onclick=function(){sel[id]=x.name;draw()};box.appendChild(b)})});
 all(attr('data-option-name',id)).forEach(function(e){e.textContent=v.name});
 all(attr('data-variant-ids',id)).forEach(function(e){e.textContent=v.sku?'SKU '+v.sku+(v.upc?' · UPC '+v.upc:''):''});
 if(v.img)all(attr('data-variant-img',id)).forEach(function(img){if(img.dataset.sku!==v.sku){img.dataset.sku=v.sku;img.src=v.img.src;if(v.img.srcset)img.srcset=v.img.srcset;img.alt=v.img.alt}});
 all(attr('data-variant-link',id)).forEach(function(a){if(!a.dataset.base)a.dataset.base=a.getAttribute('href');a.href=a.dataset.base+(picker(id)?'?sku='+encodeURIComponent(v.sku):multi(id)?'?color='+encodeURIComponent(v.name):'')});
 all(attr('data-price',id)).forEach(function(e){var c=picker(id)?skuPrice(v.sku):price(id);if(c)e.textContent=money(c)});
 // "preorder": made to order. Stock in Pitwall is the number of preorder spots; the page says when it ships.
 var pre=p.preorder;
 all(attr('data-stock',id)).forEach(function(e){e.textContent=av?(pre?(have(v.sku)>0?'Preorder · '+pre.ships:'Preorders are full'):stockText(have(v.sku),rest)):''});
 all('.add'+attr('data-add',id)).forEach(function(b){b.disabled=!av||rest<1;b.textContent=!online&&!picker(id)?'Store offline':!av?'Coming Soon':have(v.sku)<1?(pre?'Preorders full':'Out of stock'):rest<1?'All in your cart':pre?'Preorder':'Add to cart'});
 all('form'+attr('data-notify',id)).forEach(function(f){var show=av&&have(v.sku)<1&&!v.includes;f.hidden=!show;if(f.dataset.sku!==v.sku){f.dataset.sku=v.sku;f.querySelector('.notify-msg').textContent='';var l=f.querySelector('label');if(l&&pre)l.textContent='Get an email when preorders open again.'}})}
// Free shipping: the order ships free only when every item in the cart is marked free shipping.
function freeShip(id){var c=data.catalog[id];return c&&c.freeShipping!==undefined?!!c.freeShipping:!!(PRODUCTS[id]&&PRODUCTS[id].freeShipping)}
function draw(){
 IDS.forEach(drawProduct);
 var free=cart.filter(function(l){var h=BYSKU[l.sku];return h&&freeShip(h.id)}).length,allFree=cart.length>0&&free===cart.length,flat=(data.shipping.ship||{cents:2500}).cents;
 var n=count(),sub=cart.reduce(function(s,l){return s+l.qty*skuPrice(l.sku)},0),get=getChoice().fulfillment,shipC=get==='ship'&&allFree?0:(data.shipping[get]||{cents:0}).cents;
 $('ship-label').textContent=allFree?'Ship to me, free':'Ship to me, '+money(flat)+' flat';
 if($('ship-note'))$('ship-note').textContent='Lower 48. Address on the next screen.'+(free&&!allFree?' Ships free when every item in the cart has free shipping.':'');
 $('cart-count').textContent=n;$('cart-total').textContent=money(sub);$('cart-sub').textContent=money(sub+(n?shipC:0));$('sum-label').textContent=get==='ship'&&n?'Total with shipping':'Total';
 var ul=$('cart-lines');ul.innerHTML='';if(!cart.length)ul.innerHTML='<li class="empty-cart">Your cart is empty.</li>';
 cart.forEach(function(l,i){var h=BYSKU[l.sku],li=document.createElement('li');li.innerHTML='<strong></strong><span class="q"><button type="button" aria-label="Remove one">&minus;</button><span>'+l.qty+'</span><button type="button" aria-label="Add one">+</button></span><small></small>';
  li.querySelector('strong').textContent=lineLabel(l);li.querySelector('small').textContent=money(skuPrice(l.sku)*l.qty);
  var bs=li.querySelectorAll('button');bs[0].onclick=function(){l.qty--;if(!l.qty)cart.splice(i,1);save();draw()};bs[1].disabled=left(l.sku)<1;bs[1].onclick=function(){l.qty++;save();draw()};ul.appendChild(li)});
 // "Goes with your order": single-option products from the same categories as the cart, in stock and not in the cart yet.
 var cats={};cart.forEach(function(l){var h=BYSKU[l.sku];if(h)cats[PRODUCTS[h.id].cat]=1});
 var offers=IDS.filter(function(id){var v=PRODUCTS[id].variants[0];return !multi(id)&&cats[PRODUCTS[id].cat]&&sellable(id)&&left(v.sku)>0&&!inCart(v.sku)});
 var ub=$('upsell-btns');ub.innerHTML='';offers.forEach(function(id){var b=document.createElement('button');b.type='button';b.setAttribute('data-add',id);b.textContent='+ '+PRODUCTS[id].short+' '+money(price(id));ub.appendChild(b)});
 $('upsell').hidden=!offers.length;
 $('checkout').disabled=!cart.length||!online;
 var emp=$('cart-empty');if(emp){emp.hidden=!cart.length;if(!cart.length){emp.dataset.armed='';emp.textContent='Empty cart'}}
 align();
}
// Lines up titles, part numbers, descriptions and fact lists across each row of cards.
function align(){var parts=['h3','.idline','.desc','.facts'],items=all('.store-grid .item');
 items.forEach(function(it){parts.forEach(function(s){var e=it.querySelector(s);if(e)e.style.minHeight=''})});
 var rows={};items.forEach(function(it){var k=Math.round(it.getBoundingClientRect().top+scrollY);(rows[k]=rows[k]||[]).push(it)});
 Object.keys(rows).forEach(function(k){var row=rows[k];if(row.length<2)return;parts.forEach(function(s){var els=row.map(function(it){return it.querySelector(s)}).filter(Boolean),h=Math.max.apply(null,els.map(function(e){return e.getBoundingClientRect().height}));els.forEach(function(e){e.style.minHeight=h+'px'})})})}
window.addEventListener('resize',align);
function add(id){if(!PRODUCTS[id])return;(PRODUCTS[id].pick==='kit'?kitLines(id).filter(function(k){return left(k)>0}):PRODUCTS[id].pick==='many'?gridLines(id):[variant(id).sku]).forEach(function(sku){var l=cart.filter(function(x){return x.sku===sku})[0];if(l)l.qty++;else cart.push({sku:sku,qty:1})});save();draw();open()}
function open(){$('cart').hidden=false;$('cart-shade').hidden=false;$('cart-close').focus()}
function close(){$('cart').hidden=true;$('cart-shade').hidden=true;$('cart-btn').focus()}
function note(t){var n=$('store-note');if(!n)return;n.textContent=t;n.hidden=!t}
document.addEventListener('click',function(e){var a=e.target.closest('[data-add]');if(a&&!a.disabled)add(a.getAttribute('data-add'))});
all('input[name=get]').forEach(function(r){r.onchange=draw});
// "Empty cart": two taps, so a big kit isn't lost to one slip.
if($('cart-empty'))$('cart-empty').onclick=function(){var b=this;if(b.dataset.armed){cart=[];save();b.dataset.armed='';draw();return}
 b.dataset.armed='1';b.textContent='Tap again to empty';setTimeout(function(){if(b.dataset.armed){b.dataset.armed='';b.textContent='Empty cart'}},4000)};
$('cart-btn').onclick=open;$('cart-close').onclick=close;$('cart-shade').onclick=close;document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!$('cart').hidden)close()});
$('checkout').onclick=function(){var b=this;b.disabled=true;b.textContent='Opening secure checkout…';$('cart-error').hidden=true;
 fetch(API+'/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.assign(getChoice(),{items:cart.map(function(l){return{sku:l.sku,qty:l.qty}}),returnPath:location.pathname}))})
 .then(function(r){return r.json().then(function(j){return{r:r,j:j}})}).then(function(x){if(x.j.url){location.href=x.j.url;return}if(x.j.stock)data.stock=x.j.stock;throw new Error(x.j.error||'Checkout is unavailable.')})
 .catch(function(e){$('cart-error').textContent=e.message||'Checkout is unavailable. Please try again.';$('cart-error').hidden=false;b.textContent='Checkout';draw()})};
// "Email me when it's back"
all('form[data-notify]').forEach(function(f){f.onsubmit=function(e){e.preventDefault();var i=f.querySelector('input[type=email]'),m=f.querySelector('.notify-msg'),b=f.querySelector('button');
 if(!i.value||!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim())){m.textContent='Please enter a valid email address.';i.focus();return}
 b.disabled=true;fetch(API+'/api/notify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sku:f.dataset.sku,email:i.value.trim(),website:f.querySelector('.hp').value})})
 .then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||'Please try again.')})})
 .then(function(){m.textContent="Got it. We'll email you once when it's back.";i.value=''}).catch(function(err){m.textContent=err.message||'Please try again.'}).then(function(){b.disabled=false})}});
// Track mode (QR code at the 799 table): offer "take it now" and preselect it, on every store page this visit.
var track=q.get('at')==='track'||via==='table';try{if(track)sessionStorage.setItem(TRACK,'1');else track=sessionStorage.getItem(TRACK)==='1'}catch(e){}
if(track){$('get-table').style.display='';document.querySelector('input[name=get][value=table]').checked=true}
if(q.get('order')==='success'){cart=[];save();var ref=q.get('ref')||'',num=/^cs_[A-Za-z0-9_]{8,}$/.test(ref)?' Order 799-'+ref.slice(-8).toUpperCase()+'.':'';
 note(via==='table'?'Paid! Show this screen at the 799 table to collect your gear.'+num:via==='event'?"Thanks! Your order is in. Stripe has emailed your receipt. Your gear will be waiting in the 799 paddock at the event, and we'll email you where to find us."+num:(via==='pickup'?"Thanks! Your order is in. Stripe has emailed your receipt, and we'll email you to set a pickup time.":"Thanks! Your order is in. Stripe has emailed your receipt, and we'll email tracking when it ships.")+num);
 setTimeout(function(){var n=$('store-note');if(n)n.scrollIntoView({block:'center'})},50)}
else if(q.get('order')==='cancelled')note('Checkout was cancelled. Your cart is saved.');
draw();
fetch(API+'/api/catalog').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){if(!j.catalog||typeof j.catalog!=='object'||!j.stock)throw 0;data=j;online=true;liveLd();
 cart=cart.filter(function(l){var h=BYSKU[l.sku];return h&&!!data.catalog[h.id]&&(!picker(h.id)||!!liveVariant(h.id,l.sku))&&l.qty>0});save();drawEvents();draw()})
 .catch(function(){note('The store is offline right now. Please check back soon.');draw()});
// Product page photo thumbnails.
all('[data-thumb]').forEach(function(t){t.onclick=function(){var m=$('main-photo');if(!m)return;IDS.forEach(function(id){if(PRODUCTS[id].pick==='many'){lineupOff[id]=true;drawLineup(id)}});m.src=t.dataset.thumb;m.removeAttribute('srcset');m.alt=t.dataset.alt||m.alt;all('[data-thumb]').forEach(function(x){x.setAttribute('aria-pressed',x===t)})}});
})();
