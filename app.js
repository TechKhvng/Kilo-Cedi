/* KiloCedi 1.2.1. Plain JavaScript (var and functions) for older phones. */
var VER = '1.2.1', PFX = 'kilocedi-', SFX = '-v1';
function K(n) { return PFX + n + SFX; }
function ld(n, d) { try { var s = localStorage.getItem(K(n)); return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function sv(n, v) {
  try { localStorage.setItem(K(n), JSON.stringify(v)); return true; }
  catch (e) { alert('Storage is full or blocked, so this change may not be saved. Free some space or try another browser.'); return false; }
}
function arr(x) { return Array.isArray(x) ? x : []; }
var vehicles = arr(ld('vehicles', [])), earnings = arr(ld('earnings', [])), fuel = arr(ld('fuel', [])), expenses = arr(ld('expenses', []));
var cfg = ld('settings', null);
if (!cfg || typeof cfg !== 'object') cfg = {};
cfg.dv = 1; cfg.cur = cfg.cur || 'GH\u20b5'; cfg.per = cfg.per || 'today'; cfg.hide = !!cfg.hide;
var route = 'home', typed = [];
var FT = { petrol: 'Petrol', diesel: 'Diesel', lpg: 'LPG', other: 'Other' };
/* Pick-list only: brands and models a driver can choose from, or add their own. Nothing depends on it. */
var CARS = 'Toyota:Corolla,Camry,Yaris,Vitz,RAV4,Avensis,Premio,Allion,Prius,Passo,Corolla Axio,Hilux,Land Cruiser,Hiace;Hyundai:Elantra,Accent,i10,i20,i30,Sonata,Tucson,Santa Fe,Creta,Verna;Kia:Rio,Picanto,Cerato,Optima,Sportage,Sorento,Soul;Honda:Civic,Accord,Fit,City,CR-V,HR-V,Jazz;Nissan:Sunny,Almera,Altima,Micra,Versa,Qashqai,X-Trail,Juke,Note,Tiida;Suzuki:Swift,Alto,Dzire,Ciaz,Vitara,Celerio,Ertiga;Ford:Focus,Fiesta,Fusion,Escape,Edge,Ranger,Explorer;Mercedes-Benz:C-Class,E-Class,A-Class,GLA,ML;Volkswagen:Golf,Polo,Jetta,Passat,Tiguan;Mazda:Mazda 3,Mazda 6,Demio,CX-5;Mitsubishi:Lancer,Outlander,ASX,L200;Peugeot:206,207,301,307,308,508;Renault:Logan,Sandero,Clio,Duster,Megane;Chevrolet:Spark,Aveo,Cruze,Optra,Malibu;BMW:3 Series,5 Series,X3,X5;Audi:A3,A4,A6,Q5;Lexus:ES,RX,IS;Opel:Astra,Corsa,Vectra;Daewoo:Matiz,Lanos;Chery:QQ,Tiggo;Geely:Emgrand,CK;Skoda:Octavia,Fabia;Isuzu:D-Max';
var custom = ld('custom', null), CM = {}, SG = {}, autoName = '';
if (!custom || typeof custom !== 'object') custom = {};
custom.b = arr(custom.b); custom.c = arr(custom.c); custom.m = custom.m && typeof custom.m === 'object' ? custom.m : {};
CARS.split(';').forEach(function (x) { var q = x.split(':'); CM[q[0]] = q[1].split(','); });
function az(l) { return l.sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }); }
function brands() { return az(Object.keys(CM).concat(custom.b)); }
function models(b) { return az((CM[b] || []).concat(arr(custom.m[b]))); }
var DCAT = ['Oil and filters', 'Tyres', 'Brakes', 'Battery', 'Repairs', 'Parts', 'Servicing', 'Car wash', 'Parking and tolls', 'Fines', 'Other'];
function cats() { return DCAT.concat(custom.c); }

function $(i) { return document.getElementById(i); }
function $v(i) { return $(i).value; }
function p2(n) { return n < 10 ? '0' + n : '' + n; }
function ymd(d) { return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
function today() { return ymd(new Date()); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function c2(n) { var s = n < 0 ? -1 : 1; return s * Math.round(Math.abs(n) * 100 + 1e-7) / 100; }
function num(v) { var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function M(n) { return cfg.cur + ' ' + c2(Math.abs(n)).toFixed(2); }
function sg(n) { return (n < 0 ? '\u2212 ' : '+ ') + M(n); }
function byDate(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : (a.id < b.id ? 1 : -1); }

function act() {
  var l = vehicles.filter(function (v) { return !v.arch; });
  var a = l.filter(function (v) { return v.id === cfg.active; })[0] || l[0] || null;
  if (a && cfg.active !== a.id) { cfg.active = a.id; sv('settings', cfg); }
  return a;
}
function mine(list, a) { return list.filter(function (r) { return r.v === a.id; }); }

function rng() {
  var n = new Date(), t = ymd(n), y = n.getFullYear(), m = n.getMonth(), d = n.getDate();
  if (cfg.per === 'today') return [t, t];
  if (cfg.per === 'week') { var w = (n.getDay() + 6) % 7; return [ymd(new Date(y, m, d - w)), ymd(new Date(y, m, d - w + 6))]; }
  if (cfg.per === 'month') return [ymd(new Date(y, m, 1)), ymd(new Date(y, m + 1, 0))];
  var f = cfg.from || t, e = cfg.to || f;
  return f <= e ? [f, e] : [e, f];
}

/* Highest odometer reading of this vehicle before a date (so same-day readings never block or distort it) (or its starting odometer). */
function prevOdo(a, d) {
  var m = a.odo0 || 0;
  mine(fuel, a).concat(mine(earnings, a), mine(expenses, a)).forEach(function (r) { if (r.odo != null && r.date < d && r.odo > m) m = r.odo; });
  return m;
}

/* Fuel economy: only between consecutive full fill-ups that both have litres and an odometer reading. */
function eco(a) {
  var L = mine(fuel, a).slice().sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : (x.odo || 0) - (y.odo || 0); });
  var last = null, part = 0, bad = false, km = 0, li = 0;
  L.forEach(function (f) {
    var ok = f.full && f.litres && f.odo != null;
    if (ok) {
      if (last && !bad && f.odo > last.odo) { km += f.odo - last.odo; li += part + f.litres; }
      last = f; part = 0; bad = false;
    } else if (f.full) { last = null; part = 0; bad = false; }
    else if (last) { if (f.litres) part += f.litres; else bad = true; }
  });
  return li > 0 && km > 0 ? { kpl: km / li, l100: 100 * li / km } : null;
}

function stats(a, f, t) {
  var net = 0, hrs = 0, km = 0, cost = 0;
  mine(earnings, a).forEach(function (e) { if (e.date >= f && e.date <= t) { net += e.net; hrs += e.hours || 0; km += e.km || 0; } });
  mine(fuel, a).forEach(function (x) { if (x.date >= f && x.date <= t) cost += x.total; });
  mine(expenses, a).forEach(function (x) { if (x.date >= f && x.date <= t) cost += x.amount; });
  net = c2(net); cost = c2(cost);
  var p = c2(net - cost);
  return { net: net, cost: cost, profit: p, km: c2(km), hrs: c2(hrs), cpk: km > 0 ? cost / km : null, pph: hrs > 0 ? p / hrs : null };
}

/* ---------- views ---------- */
function card(t, v, c, w) { return '<div class="card' + (w ? ' wide' : '') + '"><div class="lbl">' + t + '</div><div class="val ' + (c || '') + '">' + v + '</div></div>'; }
function sb(p, l) { return '<button class="' + (cfg.per === p ? 'on' : '') + '" onclick="setP(\'' + p + '\')">' + l + '</button>'; }
function fld(l, i) { return '<label class="f"><span>' + l + '</span>' + i + '</label>'; }
function inp(id, m, x) { return '<input type="text" id="' + id + '" inputmode="' + (m || 'decimal') + '" autocomplete="off"' + (x || '') + '>'; }

function vHome(a) {
  var r = rng(), s = stats(a, r[0], r[1]), e = eco(a);
  var h = '<div class="seg">' + sb('today', 'Today') + sb('week', 'This week') + sb('month', 'This month') + sb('custom', 'Pick dates') + '</div>';
  if (cfg.per === 'custom') h += '<div class="row"><label class="f"><span>From</span><input type="date" id="df" value="' + r[0] + '" onchange="setR()"></label><label class="f"><span>To</span><input type="date" id="dt" value="' + r[1] + '" onchange="setR()"></label></div>';
  else h += '<div class="sub">' + r[0] + (r[0] === r[1] ? '' : ' to ' + r[1]) + '</div>';
  h += '<div class="qa"><button class="big" onclick="go(\'fForm\')">+ Fuel</button><button class="big" onclick="go(\'eForm\')">+ Earnings</button><button class="big" onclick="go(\'xForm\')">+ Expense</button></div>';
  h += '<div class="grid">' +
    card('Net profit', sg(s.profit), (s.profit < 0 ? 'out' : 'in') + ' amt', 1) +
    card('Net earnings', '+ ' + M(s.net), 'in amt') + card('Running costs', '\u2212 ' + M(s.cost), 'out') +
    card('Km driven', s.km ? s.km + ' km' : '\u2014') + card('Hours online', s.hrs ? s.hrs + ' h' : '\u2014') +
    card('Cost per km', s.cpk == null ? '\u2014' : M(s.cpk)) + card('Profit per hour', s.pph == null ? '\u2014' : sg(s.pph), 'amt') +
    card('Fuel economy (all fill-ups)', e ? c2(e.kpl) + ' km/L \u00b7 ' + c2(e.l100) + ' L/100 km' : 'Not enough data yet', '', 1) + '</div>';
  if (!mine(earnings, a).length && !mine(fuel, a).length) h += '<p class="empty">Nothing recorded for ' + esc(a.name) + ' yet. Add your first earnings, fuel or expense above.</p>';
  return h;
}
function vEarn(a) {
  var L = mine(earnings, a).sort(byDate).slice(0, 80);
  var h = '<h1>Earnings</h1><button class="big" onclick="go(\'eForm\')">+ Add earnings</button>';
  if (!L.length) return h + '<p class="empty">No earnings yet. Tap the button above to add your first day.</p>';
  return h + L.map(function (e) {
    return '<div class="item"><div><b>' + e.date + '</b> \u00b7 ' + (e.src === 'own' ? 'Own clients' : 'Ride-hailing app') +
      '<div class="sub">' + (e.km ? e.km + ' km ' : '') + (e.hours ? '\u00b7 ' + e.hours + ' h ' : '') + (e.note ? '\u00b7 ' + esc(e.note) : '') + '</div></div>' +
      '<div class="in amt"><b>+ ' + M(e.net) + '</b></div><button class="x" aria-label="Delete entry" onclick="del(\'earnings\',\'' + e.id + '\')">\u2715</button></div>';
  }).join('');
}
function vEForm() {
  return '<h1>Add earnings</h1><div>' +
    fld('Date', '<input type="date" id="fd" value="' + today() + '">') +
    fld('Source', '<select id="fs"><option value="app">Ride-hailing app</option><option value="own">Own clients</option></select>') +
    '<label class="chk"><input type="checkbox" id="fq" onchange="qm()"> Quick mode: enter only the net amount</label>' +
    '<div id="full">' + fld('Total fares (' + cfg.cur + ')', inp('ffa')) + fld('Commission and fees (optional)', inp('ffe')) + fld('Tips (optional)', inp('fti')) + '</div>' +
    '<div id="quick" hidden>' + fld('Net amount received (' + cfg.cur + ')', inp('fn')) + '</div>' +
    fld('Hours online (optional)', inp('fh')) + fld('Number of trips (optional)', inp('ftr', 'numeric')) +
    fld('Km driven (optional)', inp('fk')) + fld('Odometer at end of day (optional)', inp('fo', 'numeric')) +
    fld('Note (optional)', '<input type="text" id="fnote" maxlength="120">') +
    '<p class="note">If a day has more than one entry, enter hours and km on one of them only. If you leave km empty, it is worked out from the odometer.</p>' +
    '<button class="big" onclick="saveE()">Save</button><button class="ghost" onclick="go(\'earn\')">Cancel</button></div>';
}
function vFuel(a) {
  var L = mine(fuel, a).sort(byDate).slice(0, 80), e = eco(a);
  var h = '<h1>Fuel</h1><button class="big" onclick="go(\'fForm\')">+ Add fuel</button>';
  h += '<div class="card eco"><div class="lbl">Fuel economy</div><div class="val">' + (e ? c2(e.kpl) + ' km/L \u00b7 ' + c2(e.l100) + ' L/100 km' : 'Not enough data yet') + '</div>' +
    (e ? '' : '<div class="sub">Needs two full-tank fill-ups with litres and odometer.</div>') + '</div>';
  if (!L.length) return h + '<p class="empty">No fuel entries yet.</p>';
  return h + L.map(function (f) {
    return '<div class="item"><div><b>' + f.date + '</b>' + (f.full ? ' <span class="tag">Full</span>' : '') +
      '<div class="sub">' + (f.litres ? f.litres + ' L ' : 'Cost only ') + (f.price ? '\u00b7 ' + cfg.cur + ' ' + f.price + '/L ' : '') + (f.odo != null ? '\u00b7 ' + f.odo + ' km ' : '') + (f.station ? '\u00b7 ' + esc(f.station) : '') + '</div></div>' +
      '<div class="out"><b>\u2212 ' + M(f.total) + '</b></div><button class="x" aria-label="Delete entry" onclick="del(\'fuel\',\'' + f.id + '\')">\u2715</button></div>';
  }).join('');
}
function vFForm(a) {
  var lp = mine(fuel, a).sort(byDate).filter(function (f) { return f.price; })[0];
  typed = lp ? ['p'] : [];
  return '<h1>Add fuel</h1><div>' +
    fld('Date', '<input type="date" id="fd" value="' + today() + '">') +
    fld('Litres', inp('fl', 'decimal', ' oninput="fc(\'l\')"')) +
    fld('Price per litre (' + cfg.cur + ')', inp('fp', 'decimal', ' oninput="fc(\'p\')"' + (lp ? ' value="' + lp.price + '"' : ''))) +
    fld('Total cost (' + cfg.cur + ')', inp('ft', 'decimal', ' oninput="fc(\'t\')"')) +
    '<p class="note">Enter any two of litres, price and total, and the third is worked out. You can also save just the total cost.</p>' +
    fld('Odometer (optional)', inp('fo', 'numeric')) +
    '<label class="chk"><input type="checkbox" id="ffull"> Full tank</label>' +
    fld('Station (optional)', '<input type="text" id="fst" maxlength="60">') + fld('Note (optional)', '<input type="text" id="fnote" maxlength="120">') +
    '<button class="big" onclick="saveF()">Save</button><button class="ghost" onclick="go(\'fuel\')">Cancel</button></div>';
}
function vVeh(a) {
  var h = '<h1>Vehicles</h1><p class="sub">One vehicle is active at a time. Each keeps its own odometer, fuel and earnings.</p>';
  vehicles.forEach(function (v) {
    var on = a && v.id === a.id;
    h += '<div class="item"><div><b>' + esc(v.name) + '</b> ' + (on ? '<span class="tag">Active</span>' : '') + (v.arch ? '<span class="tag">Archived</span>' : '') +
      '<div class="sub">' + (v.brand ? esc(v.brand + (v.model ? ' ' + v.model : '')) + ' \u00b7 ' : '') + FT[v.fuel] + ' \u00b7 starts at ' + v.odo0 + ' km</div></div>' +
      (v.arch ? '<button class="sm" onclick="vAct(\'' + v.id + '\',\'r\')">Restore</button><button class="sm" onclick="vAct(\'' + v.id + '\',\'d\')">Delete</button>'
        : (on ? '' : '<button class="sm" onclick="useV(\'' + v.id + '\')">Use</button>') + '<button class="sm" onclick="vAct(\'' + v.id + '\',\'a\')">Archive</button>') + '</div>';
  });
  return h + '<button class="big" onclick="go(\'vForm\')">+ Add vehicle</button>';
}
function vVForm() {
  var first = !vehicles.length;
  autoName = '';
  return '<h1>' + (first ? 'Add your vehicle' : 'Add vehicle') + '</h1>' +
    (first ? '<p>Tell KiloCedi about your vehicle to begin. You can add more vehicles later.</p>' : '') +
    '<label class="f"><span>Vehicle brand (type to search)</span><input type="text" id="vb" autocomplete="off" oninput="sug(\'b\')" onfocus="sug(\'b\')" placeholder="For example Toyota"></label><div id="sb"></div>' +
    '<label class="f"><span>Vehicle model (type to search)</span><input type="text" id="vm" autocomplete="off" oninput="sug(\'m\')" onfocus="sug(\'m\')" placeholder="For example Corolla"></label><div id="sm"></div>' +
    fld('Vehicle name (shown at the top of the app)', '<input type="text" id="vn" maxlength="40" autocomplete="off" placeholder="For example Toyota Corolla">') +
    fld('Fuel type', '<select id="vf"><option value="petrol">Petrol</option><option value="diesel">Diesel</option><option value="lpg">LPG</option><option value="other">Other</option></select>') +
    fld('Starting odometer (km)', inp('vo', 'numeric')) +
    '<button class="big" onclick="saveV()">Save vehicle</button>' + (first ? '' : '<button class="ghost" onclick="go(\'veh\')">Cancel</button>');
}
/* Type-to-search lists for brand (b) and model (m), with "add new" when there is no match. */
function sug(k) {
  var inp = $(k === 'b' ? 'vb' : 'vm'), box = $(k === 'b' ? 'sb' : 'sm'), q = inp.value.trim(), ql = q.toLowerCase(), ex = false;
  if (k === 'm' && !$v('vb').trim()) { box.innerHTML = '<p class="note">Choose a brand first.</p>'; return; }
  var all = k === 'b' ? brands() : models($v('vb').trim());
  SG[k] = all.filter(function (x) { if (x.toLowerCase() === ql) ex = true; return x.toLowerCase().indexOf(ql) > -1; }).slice(0, 8);
  var h = SG[k].map(function (x, i) { return '<button type="button" class="opt" onclick="pick(\'' + k + '\',' + i + ')">' + esc(x) + '</button>'; }).join('');
  if (q && !ex) h += '<button type="button" class="opt add" onclick="pick(\'' + k + '\',-1)">+ Add new ' + (k === 'b' ? 'brand' : 'model') + ' \u201c' + esc(q) + '\u201d</button>';
  box.innerHTML = h;
}
function pick(k, i) {
  var inp = $(k === 'b' ? 'vb' : 'vm'), v = i < 0 ? inp.value.trim() : SG[k][i];
  if (k === 'b' && v.toLowerCase() !== inp.value.trim().toLowerCase()) $('vm').value = '';
  inp.value = v; $(k === 'b' ? 'sb' : 'sm').innerHTML = '';
  var nm = ($v('vb') + ' ' + $v('vm')).trim();
  if (!$v('vn') || $v('vn') === autoName) { $('vn').value = nm; autoName = nm; }
  if (k === 'b') sug('m');
}
function vAbout() {
  return '<h1>KiloCedi</h1><p class="sub">Version ' + VER + '</p><p><b>Know what every kilometre costs you.</b></p>' +
    '<p>KiloCedi is a simple tracker for ride-hailing drivers. It shows what your vehicle really costs to run, and what you take home after fuel.</p>' +
    '<h2>What you can do</h2><ul><li>Record earnings from the ride-hailing app or from your own clients.</li><li>Record every fuel fill-up and see your fuel economy.</li><li>Record repairs, parts, car wash, parking and other costs.</li><li>See your profit, cost per km and profit per hour for any day, week or month.</li><li>Keep several vehicles and switch between them.</li></ul>' +
    '<h2>Your data</h2><p>Everything stays on this phone, in this browser. There is no account, no tracking, and nothing is sent anywhere. The app works offline. Clearing your browser data, or using Reset everything, erases it.</p>' +
    '<h2>Coming next</h2><p>Fixed costs, service reminders, reports, backup and restore, and a PIN lock.</p>';
}
function vSet() {
  return '<h1>Settings</h1><button class="ghost" onclick="tour(0)">Take the tour again</button>' +
    '<h2>Start over</h2><p class="note">Erases every vehicle, earnings entry and fuel entry saved by KiloCedi on this phone, and sets the app back to how it was on first install. Other apps are not touched.</p>' +
    '<button class="big danger" onclick="resetAll()">Reset everything</button>' +
    '<p class="note">More settings (PIN lock, backup and restore) arrive in later versions.</p>';
}
function vExp(a) {
  var L = mine(expenses, a).sort(byDate).slice(0, 80);
  var h = '<h1>Expenses</h1><p class="sub">Repairs, parts, car wash, parking and other costs of running this vehicle.</p><button class="big" onclick="go(\'xForm\')">+ Add expense</button>';
  if (!L.length) return h + '<p class="empty">No expenses yet. Tap the button above to add one.</p>';
  return h + L.map(function (x) {
    return '<div class="item"><div><b>' + x.date + '</b> \u00b7 ' + esc(x.cat) + '<div class="sub">' + (x.shop ? esc(x.shop) + ' ' : '') + (x.odo != null ? '\u00b7 ' + x.odo + ' km ' : '') + (x.note ? '\u00b7 ' + esc(x.note) : '') + '</div></div>' +
      '<div class="out"><b>\u2212 ' + M(x.amount) + '</b></div><button class="x" aria-label="Delete entry" onclick="del(\'expenses\',\'' + x.id + '\')">\u2715</button></div>';
  }).join('');
}
function vXForm() {
  return '<h1>Add expense</h1><div>' + fld('Date', '<input type="date" id="fd" value="' + today() + '">') +
    fld('Category', '<select id="xc" onchange="xn()">' + cats().map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '<option value="__new">+ Add new category</option></select>') +
    '<div id="xnw" hidden>' + fld('New category name', '<input type="text" id="xnn" maxlength="30">') + '</div>' +
    fld('Amount (' + cfg.cur + ')', inp('xa')) + fld('Odometer (optional)', inp('fo', 'numeric')) +
    fld('Workshop or shop (optional)', '<input type="text" id="fst" maxlength="60">') + fld('Note (optional)', '<input type="text" id="fnote" maxlength="120">') +
    '<button class="big" onclick="saveX()">Save</button><button class="ghost" onclick="go(\'exp\')">Cancel</button></div>';
}
function xn() { $('xnw').hidden = $v('xc') !== '__new'; }
function saveX() {
  var a = act(), d = $v('fd'), amt = num($v('xa')), c = $v('xc'), od = num($v('fo'));
  if (!d) return alert('Choose a date.');
  if (amt == null || amt <= 0) return alert('Enter the amount.');
  if (c === '__new') {
    c = $v('xnn').trim();
    if (!c) return alert('Enter a name for the new category.');
    var ex = cats().filter(function (x) { return x.toLowerCase() === c.toLowerCase(); })[0];
    if (ex) c = ex; else { custom.c.push(c); sv('custom', custom); }
  }
  if (od != null && !odoOk(a, d, od)) return;
  expenses.push({ id: uid(), v: a.id, date: d, amount: c2(amt), cat: c, odo: od, shop: $v('fst'), note: $v('fnote') });
  sv('expenses', expenses); go('exp');
}
function vMore() {
  function r(t, p) { return '<button class="ml" onclick="go(\'' + p + '\')"><span>' + t + '</span><span>\u203a</span></button>'; }
  return '<h1>More</h1>' + r('Vehicles', 'veh') + r('Settings', 'set') + r('About', 'about');
}
var VIEWS = { home: vHome, earn: vEarn, eForm: vEForm, fuel: vFuel, fForm: vFForm, veh: vVeh, vForm: vVForm, about: vAbout, set: vSet, exp: vExp, xForm: vXForm, more: vMore };

function render() {
  var a = act();
  if (!a && route !== 'vForm') route = 'vForm';
  $('vehBtn').textContent = a ? a.name + ' \u25be' : 'KiloCedi';
  document.body.className = (cfg.hide ? 'hide ' : '') + (a ? '' : 'nobar');
  var tb = TAB[route] || 'more';
  ['home', 'earn', 'fuel', 'exp', 'more'].forEach(function (i) { $('b-' + i).className = i === tb ? 'on' : ''; });
  $('view').innerHTML = VIEWS[route](a);
  window.scrollTo(0, 0);
}
var TAB = { home: 'home', earn: 'earn', eForm: 'earn', fuel: 'fuel', fForm: 'fuel', exp: 'exp', xForm: 'exp' };
/* Fallback parent of each page, used only when the app has no record of where you came from. */
var UP = { eForm: 'earn', fForm: 'fuel', xForm: 'exp', vForm: 'veh', earn: 'home', fuel: 'home', exp: 'home', more: 'home', veh: 'home', set: 'home', about: 'home' };
/* Pages you came from, newest last. Back returns to the last one, so Settings opened from More goes back to More,
   and Vehicles opened from Home goes back to Home. The five bottom-bar tabs start a fresh trail, and forms are never kept in it. */
var trail = [], TABS = { home: 1, earn: 1, fuel: 1, exp: 1, more: 1 }, FORMS = { eForm: 1, fForm: 1, xForm: 1, vForm: 1 };
function up() {
  if (route === 'vForm' && !vehicles.length) return null;
  return trail.length ? trail.pop() : UP[route] || null;
}
function go(r) {
  if (TABS[r]) trail = [];
  else {
    if (route !== r && !FORMS[route]) trail.push(route);
    while (trail.length && trail[trail.length - 1] === r) trail.pop();
  }
  route = r;
  try { history.replaceState({ k: 1 }, '', '#' + r); } catch (e) {}
  render();
}
function hideAmt() { cfg.hide = !cfg.hide; sv('settings', cfg); render(); }
function setP(p) { cfg.per = p; sv('settings', cfg); render(); }
function setR() { cfg.from = $v('df'); cfg.to = $v('dt'); sv('settings', cfg); render(); }
function qm() { var q = $('fq').checked; $('full').hidden = q; $('quick').hidden = !q; }
function useV(id) { cfg.active = id; sv('settings', cfg); go('home'); }

/* Enter any two of litres (l), price (p), total (t): the third is calculated. */
function fc(n) {
  var i = typed.indexOf(n);
  if (i > -1) typed.splice(i, 1);
  typed.push(n);
  if (typed.length > 2) typed.shift();
  if (typed.length < 2) return;
  var l = num($v('fl')), p = num($v('fp')), t = num($v('ft')), o = typed.indexOf('l') < 0 ? 'l' : typed.indexOf('p') < 0 ? 'p' : 't';
  if (o === 't' && l != null && p != null) $('ft').value = c2(l * p).toFixed(2);
  else if (o === 'p' && l && t != null) $('fp').value = c2(t / l).toFixed(2);
  else if (o === 'l' && p && t != null) $('fl').value = (Math.round(t / p * 100) / 100).toFixed(2);
}

/* ---------- saving ---------- */
function odoOk(a, d, od) {
  var pv = prevOdo(a, d);
  return od >= pv || confirm('This odometer reading (' + od + ') is lower than an earlier one (' + pv + '). Save it anyway?');
}
function saveE() {
  var a = act(), d = $v('fd'), q = $('fq').checked, fa = num($v('ffa')), fe = num($v('ffe')) || 0, ti = num($v('fti')) || 0, net;
  if (!d) return alert('Choose a date.');
  if (q) { net = num($v('fn')); if (net == null) return alert('Enter the net amount you received.'); }
  else { if (fa == null) return alert('Enter the total fares.'); net = fa - fe + ti; }
  var km = num($v('fk')), od = num($v('fo'));
  if (od != null) {
    var pv = prevOdo(a, d);
    if (!odoOk(a, d, od)) return;
    if (km == null && od >= pv) km = od - pv;
  }
  earnings.push({ id: uid(), v: a.id, date: d, src: $v('fs'), quick: q, fares: q ? null : fa, fees: q ? null : fe, tips: q ? null : ti,
    net: c2(net), hours: num($v('fh')), trips: num($v('ftr')), km: km, odo: od, note: $v('fnote') });
  sv('earnings', earnings); go('earn', 1);
}
function saveF() {
  var a = act(), d = $v('fd'), l = num($v('fl')), p = num($v('fp')), t = num($v('ft')), od = num($v('fo'));
  if (!d) return alert('Choose a date.');
  if (t == null && l && p) t = c2(l * p);
  if (l == null && t && p) l = Math.round(t / p * 100) / 100;
  if (p == null && l && t) p = c2(t / l);
  if (t == null || t <= 0) return alert('Enter the total cost, or the litres and the price per litre.');
  if (od != null && !odoOk(a, d, od)) return;
  fuel.push({ id: uid(), v: a.id, date: d, litres: l, price: p, total: c2(t), odo: od, full: $('ffull').checked, station: $v('fst'), note: $v('fnote') });
  sv('fuel', fuel); go('fuel', 1);
}
function saveV() {
  var b = $v('vb').trim(), m = b ? $v('vm').trim() : '', n = $v('vn').trim() || (b + ' ' + m).trim(), o = num($v('vo'));
  if (!n) return alert('Enter the vehicle name, or choose a brand and model.');
  if (b) {
    var bi = brands().filter(function (x) { return x.toLowerCase() === b.toLowerCase(); })[0];
    if (bi) b = bi; else custom.b.push(b);
    if (m) {
      var mi = models(b).filter(function (x) { return x.toLowerCase() === m.toLowerCase(); })[0];
      if (mi) m = mi; else { custom.m[b] = arr(custom.m[b]); custom.m[b].push(m); }
    }
    sv('custom', custom);
  }
  var v = { id: uid(), name: n, brand: b, model: m, fuel: $v('vf'), odo0: o == null ? 0 : o, arch: false };
  vehicles.push(v); cfg.active = v.id; sv('vehicles', vehicles); sv('settings', cfg); go('home', 1);
}
function del(n, id) {
  if (!confirm('Delete this entry?')) return;
  if (n === 'earnings') { earnings = earnings.filter(function (r) { return r.id !== id; }); sv('earnings', earnings); }
  else if (n === 'fuel') { fuel = fuel.filter(function (r) { return r.id !== id; }); sv('fuel', fuel); }
  else { expenses = expenses.filter(function (r) { return r.id !== id; }); sv('expenses', expenses); }
  render();
}
function vAct(id, k) {
  var v = vehicles.filter(function (x) { return x.id === id; })[0];
  if (!v) return;
  if (k === 'a') {
    if (vehicles.filter(function (x) { return !x.arch; }).length < 2) return alert('You need at least one active vehicle.');
    v.arch = true;
  } else if (k === 'r') v.arch = false;
  else if (k === 'd') {
    if (!confirm('Delete ' + v.name + ' and all its records for good?') || !confirm('Really delete? This cannot be undone.')) return;
    vehicles = vehicles.filter(function (x) { return x.id !== id; });
    earnings = earnings.filter(function (r) { return r.v !== id; }); fuel = fuel.filter(function (r) { return r.v !== id; }); expenses = expenses.filter(function (r) { return r.v !== id; });
    sv('earnings', earnings); sv('fuel', fuel); sv('expenses', expenses);
  }
  sv('vehicles', vehicles); render();
}

/* ---------- start over and tour ---------- */
function resetAll() {
  if (!confirm('Erase ALL KiloCedi data on this phone (vehicles, earnings and fuel)? Other apps are not touched.')) return;
  if (!confirm('Last check: this cannot be undone. Erase everything and start over?')) return;
  try {
    var ks = [], i, k;
    for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k && k.indexOf(PFX) === 0) ks.push(k); }
    ks.forEach(function (x) { localStorage.removeItem(x); });
  } catch (e) {}
  vehicles = []; earnings = []; fuel = []; expenses = []; custom = { b: [], m: {}, c: [] };
  cfg = { dv: 1, cur: 'GH\u20b5', per: 'today', hide: false };
  go('home', 1); tour(0);
}
var TOUR = [
  ['Welcome to KiloCedi', 'Know what every kilometre costs you. This short tour shows you around and takes under a minute.'],
  ['Your vehicle', 'Start by adding your vehicle. Choose its brand and model, or type your own. Its name stays at the top of every screen. Tap the name to switch vehicles or add more.'],
  ['The bottom bar', 'Use the bar at the bottom to move around: Home, Earnings, Fuel, Expenses, and More for vehicles, settings and about.'],
  ['Add earnings', 'In Earnings, record money from the ride-hailing app or from your own clients. In quick mode you only type the net amount.'],
  ['Add fuel and expenses', 'Record each fill-up in Fuel: enter any two of litres, price and total, and the third is worked out. Tick Full tank and add your odometer to see your fuel economy. Use Expenses for repairs, parts, car wash, parking and more.'],
  ['Home', 'Home shows your profit, cost per km and profit per hour for today, this week, this month, or any dates you pick. Tap the eye at the top right to blur your amounts.'],
  ['All set', 'You can take this tour again any time from Settings. Safe driving!']
];
function tour(i) {
  var t = $('tour'), n = TOUR.length;
  if (i < 0) return;
  if (i >= n) { t.hidden = true; t.innerHTML = ''; cfg.tour = 1; sv('settings', cfg); return; }
  t.hidden = false;
  t.innerHTML = '<div class="tc" role="dialog" aria-modal="true"><div class="sub">Step ' + (i + 1) + ' of ' + n + '</div><h2>' + TOUR[i][0] + '</h2><p>' + TOUR[i][1] + '</p>' +
    '<button class="big" onclick="tour(' + (i + 1) + ')">' + (i === n - 1 ? 'Done' : 'Next') + '</button>' +
    (i ? '<button class="ghost" onclick="tour(' + (i - 1) + ')">Back</button>' : '') +
    (i < n - 1 ? '<button class="ghost" onclick="tour(' + n + ')">Skip tour</button>' : '') + '</div>';
}

/* Back button: Home closes the app; any other page goes to Home (a form goes to its list first). */
try {
  if (!(history.state && history.state.k === 1)) { history.replaceState({ k: 0 }, '', '#home'); history.pushState({ k: 1 }, '', '#home'); }
} catch (e) {}
window.addEventListener('popstate', function (e) {
  if (!e.state || e.state.k === 1) return;
  var open = !$('tour').hidden, p = open ? route : up();
  if (open) tour(TOUR.length);
  if (p) { try { history.pushState({ k: 1 }, '', '#' + p); } catch (x) {} route = p; render(); }
  else { try { history.back(); } catch (x) {} }
});
render();
if (!cfg.tour) tour(0);
if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js'); });
