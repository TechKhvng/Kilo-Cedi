/* KiloCedi 1.11.0. Plain JavaScript (var and functions) for older phones. */
var VER = '1.11.0', PFX = 'kilocedi-', SFX = '-v1';
function K(n) { return PFX + n + SFX; }
function ld(n, d) { try { var s = localStorage.getItem(K(n)); return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function sv(n, v) {
  try { localStorage.setItem(K(n), JSON.stringify(v)); return true; }
  catch (e) { alert('Storage is full or blocked, so this change may not be saved. Free some space or try another browser.'); return false; }
}
function arr(x) { return Array.isArray(x) ? x : []; }
function cfgDef() { cfg.dv = 1; cfg.cur = cfg.cur || 'GH\u20b5'; cfg.per = cfg.per || 'today'; cfg.hide = !!cfg.hide; cfg.fx = cfg.fx !== false; cfg.soon = cfg.soon || 10; cfg.sd = cfg.sd || 30; cfg.tgd = +cfg.tgd > 0 ? +cfg.tgd : 0; cfg.tgw = +cfg.tgw > 0 ? +cfg.tgw : 0; cfg.tgm = +cfg.tgm > 0 ? +cfg.tgm : 0; cfg.mg = cfg.mg >= 0 && cfg.mg <= 500 ? +cfg.mg : 30; }
var vehicles = arr(ld('vehicles', [])), earnings = arr(ld('earnings', [])), fuel = arr(ld('fuel', [])), expenses = arr(ld('expenses', [])), fixed = arr(ld('fixed', [])), rems = arr(ld('reminders', []));
var cfg = ld('settings', null);
if (!cfg || typeof cfg !== 'object') cfg = {};
cfgDef();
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
var DCAT = ['Oil and filters', 'Tyres', 'Brakes', 'Battery', 'Repairs', 'Parts', 'Servicing', 'Insurance', 'Roadworthy', 'Car wash', 'Parking and tolls', 'Fines', 'Other'];
function cats() { var l = DCAT.slice(); custom.c.forEach(function (c) { if (l.indexOf(c) < 0) l.push(c); }); return l; }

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
function prevOdo(a, d, skip) {
  var m = a.odo0 || 0;
  mine(fuel, a).concat(mine(earnings, a), mine(expenses, a)).forEach(function (r) { if (r.id !== skip && r.odo != null && r.date < d && r.odo > m) m = r.odo; });
  return m;
}

var ES = [], fpre = false, shd = null, DK = {};
/* Fuel economy: only between consecutive full fill-ups that both have litres and an odometer reading. */
function eco(a) {
  var L = mine(fuel, a).slice().sort(function (x, y) { return x.date < y.date ? -1 : x.date > y.date ? 1 : (x.odo || 0) - (y.odo || 0); });
  var last = null, part = 0, bad = false, km = 0, li = 0; ES = [];
  L.forEach(function (f) {
    var ok = f.full && f.litres && f.odo != null;
    if (ok) {
      if (last && !bad && f.odo > last.odo) { km += f.odo - last.odo; li += part + f.litres; ES.push({ d: f.date, kpl: (f.odo - last.odo) / (part + f.litres) }); }
      last = f; part = 0; bad = false;
    } else if (f.full) { last = null; part = 0; bad = false; }
    else if (last) { if (f.litres) part += f.litres; else bad = true; }
  });
  return li > 0 && km > 0 ? { kpl: km / li, l100: 100 * li / km } : null;
}

function stats(a, f, t) {
  var net = 0, hrs = 0, km = 0, cost = 0, tr = 0, tn = 0;
  mine(earnings, a).forEach(function (e) { if (e.date >= f && e.date <= t) { net += e.net; hrs += e.hours || 0; km += e.km || 0; if (e.trips > 0) { tr += e.trips; tn += e.net; } } });
  mine(fuel, a).forEach(function (x) { if (x.date >= f && x.date <= t) cost += x.total; });
  mine(expenses, a).forEach(function (x) { if (x.date >= f && x.date <= t) cost += x.amount; });
  net = c2(net); var fx = cfg.fx ? fxCost(a, f, t) : 0; cost = c2(cost + fx);
  var p = c2(net - cost);
  return { net: net, cost: cost, fx: fx, profit: p, km: c2(km), hrs: c2(hrs), cpk: km > 0 ? cost / km : null, pph: hrs > 0 ? p / hrs : null, tr: tr, ept: tr > 0 ? tn / tr : null };
}

/* ---------- editing and history ---------- */
var ed = null, hm = { earn: '', fuel: '', exp: '' };
var EDF = { earnings: 'eForm', fuel: 'fForm', expenses: 'xForm', veh: 'vForm', fixed: 'fxForm' };
function edit(n, id) { ed = { n: n, id: id, r: EDF[n] }; go(EDF[n]); }
function edRec(n, L) { return ed && ed.n === n ? L.filter(function (x) { return x.id === ed.id; })[0] || null : null; }
function vl(x) { return x == null || x === '' ? '' : ' value="' + esc(x) + '"'; }
function upd(r, o) { for (var k in o) if (hop(o, k)) r[k] = o[k]; }
function fbt(e, sv2, back) { return '<button class="big" onclick="' + sv2 + '()">' + (e ? 'Save changes' : 'Save') + '</button><button class="ghost" onclick="go(\'' + back + '\')">Cancel</button></div>'; }
function hmSet(k, v) { hm[k] = v; render(1); }
/* A list shows the latest 80 entries, or every entry of the month you pick, with how many and their total. */
function hist(k, L, f) {
  var ms = [], sel = hm[k], rows, t = 0, h = '';
  L.forEach(function (r) { var m = r.date.slice(0, 7); if (ms.indexOf(m) < 0) ms.push(m); });
  if (ms.indexOf(sel) < 0) sel = hm[k] = '';
  rows = sel ? L.filter(function (r) { return r.date.slice(0, 7) === sel; }) : L.slice(0, 80);
  rows.forEach(function (r) { t += f(r); });
  if (ms.length > 1 || L.length > 80) h = '<label class="f"><span>Show</span><select onchange="hmSet(\'' + k + '\',this.value)"><option value="">' + (L.length > 80 ? 'Latest 80 entries' : 'All entries') + '</option>' +
    ms.map(function (m) { return '<option value="' + m + '"' + (m === sel ? ' selected' : '') + '>' + MON[+m.slice(5) - 1] + ' ' + m.slice(0, 4) + '</option>'; }).join('') + '</select></label>';
  return { rows: rows, bar: h + '<p class="sub">' + rows.length + (rows.length === 1 ? ' entry' : ' entries') + ' \u00b7 total <span class="amt">' + M(t) + '</span></p>' };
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
  h += shHome(a);
  h += bkNudge();
  h += remHome(a);
  h += '<div class="grid">' +
    card('Net profit', sg(s.profit), (s.profit < 0 ? 'out' : 'in') + ' amt', 1) +
    card('Net earnings', '+ ' + M(s.net), 'in amt') + card('Running costs', '\u2212 ' + M(s.cost), 'out') +
    card('Km driven', s.km ? s.km + ' km' : '\u2014') + card('Hours online', s.hrs ? s.hrs + ' h' : '\u2014') +
    card('Cost per km', s.cpk == null ? '\u2014' : M(s.cpk)) + card('Profit per hour', s.pph == null ? '\u2014' : sg(s.pph), 'amt') +
    card('Trips', s.tr ? '' + s.tr : '\u2014') + card('Earnings per trip', s.ept == null ? '\u2014' : M(s.ept), 'amt') +
    card('Fuel economy (all fill-ups)', e ? c2(e.kpl) + ' km/L \u00b7 ' + c2(e.l100) + ' L/100 km' : 'Not enough data yet', '', 1) + '</div>';
  h += tgHome(s);
  h += '<label class="chk"><input type="checkbox"' + (cfg.fx ? ' checked' : '') + ' onchange="fxSw(this.checked)"> Include fixed costs in profit' + (cfg.fx && s.fx ? ' (' + M(s.fx) + ' in this period)' : '') + '</label>';
  if (!mine(earnings, a).length && !mine(fuel, a).length) h += '<p class="empty">Nothing recorded for ' + esc(a.name) + ' yet. Add your first earnings, fuel or expense above.</p>';
  h += '<button class="ghost" onclick="go(\'rep\')">See reports and trends</button>';
  return h;
}
function vEarn(a) {
  var L = mine(earnings, a).sort(byDate), h = '<h1>Earnings</h1><button class="big" onclick="go(\'eForm\')">+ Add earnings</button>', H;
  if (!L.length) return h + '<p class="empty">No earnings yet. Tap the button above to add your first day.</p>';
  H = hist('earn', L, function (e) { return e.net; });
  return h + H.bar + '<p class="note">Tap an entry to edit it.</p>' + H.rows.map(function (e) {
    return '<div class="item"><button class="ed" aria-label="Edit entry of ' + e.date + '" onclick="edit(\'earnings\',\'' + e.id + '\')"><b>' + e.date + '</b> \u00b7 ' + (e.src === 'own' ? 'Own clients' : 'Ride-hailing app') +
      '<span class="sub">' + (e.km ? e.km + ' km ' : '') + (e.hours ? '\u00b7 ' + e.hours + ' h ' : '') + (e.trips ? '\u00b7 ' + e.trips + (e.trips === 1 ? ' trip ' : ' trips ') : '') + (e.note ? '\u00b7 ' + esc(e.note) : '') + '</span></button>' +
      '<div class="in amt"><b>+ ' + M(e.net) + '</b></div><button class="x" aria-label="Delete entry" onclick="del(\'earnings\',\'' + e.id + '\')">\u2715</button></div>';
  }).join('');
}
function vEForm(a) {
  var e = edRec('earnings', mine(earnings, a)), q = !!(e && e.quick), s = !e && shd ? shd : null;
  return '<h1>' + (e ? 'Edit earnings' : 'Add earnings') + '</h1><div>' +
    fld('Date', '<input type="date" id="fd" value="' + (e ? e.date : s ? s.date : today()) + '">') +
    fld('Source', '<select id="fs"><option value="app">Ride-hailing app</option><option value="own"' + (e && e.src === 'own' ? ' selected' : '') + '>Own clients</option></select>') +
    '<label class="chk"><input type="checkbox" id="fq" onchange="qm()"' + (q ? ' checked' : '') + '> Quick mode: enter only the net amount</label>' +
    '<div id="full"' + (q ? ' hidden' : '') + '>' + fld('Total fares (' + cfg.cur + ')', inp('ffa', 0, vl(e && !q ? e.fares : ''))) + fld('Commission and fees (optional)', inp('ffe', 0, vl(e && !q ? e.fees || '' : ''))) + fld('Tips (optional)', inp('fti', 0, vl(e && !q ? e.tips || '' : ''))) + '</div>' +
    '<div id="quick"' + (q ? '' : ' hidden') + '>' + fld('Net amount received (' + cfg.cur + ')', inp('fn', 0, vl(e && q ? e.net : ''))) + '</div>' +
    fld('Hours online (optional)', inp('fh', 0, vl(e ? e.hours : s && s.hours))) + fld('Number of trips (optional)', inp('ftr', 'numeric', vl(e && e.trips))) +
    fld('Km driven (optional)', inp('fk', 0, vl(e ? (!e.ka ? e.km : '') : s && s.km))) + fld('Odometer at end of day (optional)', inp('fo', 'numeric', vl(e ? e.odo : s && s.odo))) +
    fld('Note (optional)', '<input type="text" id="fnote" maxlength="120"' + vl(e && e.note) + '>') +
    '<p class="note">If a day has more than one entry, enter hours and km on one of them only. If you leave km empty, it is worked out from the odometer.</p>' + fbt(e, 'saveE', 'earn');
}
function vFuel(a) {
  var L = mine(fuel, a).sort(byDate), e = eco(a), H, h = '<h1>Fuel</h1><button class="big" onclick="go(\'fForm\')">+ Add fuel</button>';
  h += '<div class="card eco"><div class="lbl">Fuel economy</div><div class="val">' + (e ? c2(e.kpl) + ' km/L \u00b7 ' + c2(e.l100) + ' L/100 km' : 'Not enough data yet') + '</div>' +
    (e ? '' : '<div class="sub">Needs two full-tank fill-ups with litres and odometer.</div>') + '</div>' + ecoTrend();
  if (!L.length) return h + '<p class="empty">No fuel entries yet.</p>';
  H = hist('fuel', L, function (f) { return f.total; });
  return h + H.bar + '<p class="note">Tap an entry to edit it.</p>' + H.rows.map(function (f) {
    return '<div class="item"><button class="ed" aria-label="Edit entry of ' + f.date + '" onclick="edit(\'fuel\',\'' + f.id + '\')"><b>' + f.date + '</b>' + (f.full ? ' <span class="tag">Full</span>' : '') +
      '<span class="sub">' + (f.litres ? f.litres + ' L ' : 'Cost only ') + (f.price ? '\u00b7 ' + cfg.cur + ' ' + f.price + '/L ' : '') + (f.odo != null ? '\u00b7 ' + f.odo + ' km ' : '') + (f.station ? '\u00b7 ' + esc(f.station) : '') + '</span></button>' +
      '<div class="out"><b>\u2212 ' + M(f.total) + '</b></div><button class="x" aria-label="Delete entry" onclick="del(\'fuel\',\'' + f.id + '\')">\u2715</button></div>';
  }).join('');
}
function vFForm(a) {
  var f = edRec('fuel', mine(fuel, a)), lp = mine(fuel, a).sort(byDate).filter(function (x) { return x.price; })[0];
  typed = !f && lp ? ['p'] : []; fpre = !f && !!lp;
  return '<h1>' + (f ? 'Edit fuel' : 'Add fuel') + '</h1><div>' +
    fld('Date', '<input type="date" id="fd" value="' + (f ? f.date : today()) + '">') +
    fld('Litres', inp('fl', 'decimal', ' oninput="fc(\'l\')"' + vl(f && f.litres))) +
    fld('Price per litre (' + cfg.cur + ')', inp('fp', 'decimal', ' oninput="fc(\'p\')"' + (f ? vl(f.price) : lp ? ' value="' + lp.price + '"' : ''))) +
    fld('Total cost (' + cfg.cur + ')', inp('ft', 'decimal', ' oninput="fc(\'t\')"' + vl(f && f.total))) +
    '<p class="note">' + (f ? 'If you change one of these, check the other two still add up.' : 'Enter any two of litres, price and total, and the third is worked out. To save just the total cost, leave litres empty: the price shown is from last time and is ignored then.') + '</p>' +
    fld('Odometer (optional)', inp('fo', 'numeric', vl(f && f.odo))) +
    '<label class="chk"><input type="checkbox" id="ffull"' + (f && f.full ? ' checked' : '') + '> Full tank</label>' +
    fld('Station (optional)', '<input type="text" id="fst" maxlength="60"' + vl(f && f.station) + '>') + fld('Note (optional)', '<input type="text" id="fnote" maxlength="120"' + vl(f && f.note) + '>') +
    fbt(f, 'saveF', 'fuel');
}
function vVeh(a) {
  var h = '<h1>Vehicles</h1><p class="sub">One vehicle is active at a time. Each keeps its own odometer, fuel and earnings. Tap a vehicle to edit it.</p>';
  vehicles.forEach(function (v) {
    var on = a && v.id === a.id;
    h += '<div class="item"><button class="ed" aria-label="Edit ' + esc(v.name) + '" onclick="edit(\'veh\',\'' + v.id + '\')"><b>' + esc(v.name) + '</b> ' + (on ? '<span class="tag">Active</span>' : '') + (v.arch ? '<span class="tag">Archived</span>' : '') +
      '<span class="sub">' + (v.brand ? esc(v.brand + (v.model ? ' ' + v.model : '')) + ' \u00b7 ' : '') + FT[v.fuel] + ' \u00b7 starts at ' + v.odo0 + ' km</span></button>' +
      (v.arch ? '<button class="sm" onclick="vAct(\'' + v.id + '\',\'r\')">Restore</button><button class="sm" onclick="vAct(\'' + v.id + '\',\'d\')">Delete</button>'
        : (on ? '' : '<button class="sm" onclick="useV(\'' + v.id + '\')">Use</button>') + '<button class="sm" onclick="vAct(\'' + v.id + '\',\'a\')">Archive</button>') + '</div>';
  });
  return h + '<button class="big" onclick="go(\'vForm\')">+ Add vehicle</button>';
}
function vVForm() {
  var first = !vehicles.length, r = edRec('veh', vehicles);
  autoName = '';
  return '<h1>' + (r ? 'Edit vehicle' : first ? 'Add your vehicle' : 'Add vehicle') + '</h1>' +
    (first ? '<p>Tell KiloCedi about your vehicle to begin. You can add more vehicles later.</p>' : '') +
    '<label class="f"><span>Vehicle brand (type to search)</span><input type="text" id="vb" autocomplete="off" oninput="sug(\'b\')" onfocus="sug(\'b\')" placeholder="For example Toyota"' + vl(r && r.brand) + '></label><div id="sb"></div>' +
    '<label class="f"><span>Vehicle model (type to search)</span><input type="text" id="vm" autocomplete="off" oninput="sug(\'m\')" onfocus="sug(\'m\')" placeholder="For example Corolla"' + vl(r && r.model) + '></label><div id="sm"></div>' +
    fld('Vehicle name (shown at the top of the app)', '<input type="text" id="vn" maxlength="40" autocomplete="off" placeholder="For example Toyota Corolla"' + vl(r && r.name) + '>') +
    fld('Fuel type', '<select id="vf">' + Object.keys(FT).map(function (k) { return '<option value="' + k + '"' + (r && r.fuel === k ? ' selected' : '') + '>' + FT[k] + '</option>'; }).join('') + '</select>') +
    fld('Starting odometer (km)', inp('vo', 'numeric', vl(r && r.odo0))) +
    '<button class="big" onclick="saveV()">' + (r ? 'Save changes' : 'Save vehicle') + '</button>' + (first ? '<p class="note">Already use KiloCedi on another phone? Restore your backup file instead.</p>' + rsBtn() : '<button class="ghost" onclick="go(\'veh\')">Cancel</button>');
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
    '<h2>What you can do</h2><ul><li>Record earnings from the ride-hailing app or from your own clients.</li><li>Record every fuel fill-up and see your fuel economy.</li><li>Record repairs, parts, car wash, parking and other costs.</li><li>See your profit, cost per km and profit per hour for any day, week or month.</li><li>Add fixed costs such as phone data, and spread insurance and roadworthy renewals over their period, so your profit is fair.</li><li>Set service reminders, and expiry reminders for insurance and roadworthy, and see what is due.</li><li>See weekly and monthly reports, where your money goes, and download them as a spreadsheet.</li><li>Fix a mistake by tapping an entry to edit it, and look back at any month.</li><li>Keep several vehicles and switch between them.</li><li>Back up your data to a file and restore it later, even on a new phone.</li><li>Lock the app with a PIN so nobody else can see your earnings.</li><li>Work out a fair price for trips outside the app, set profit targets, and watch your fuel economy by fill-up.</li><li>Import past records from a spreadsheet (CSV).</li><li>Start and end a shift, and KiloCedi fills in your hours online and km.</li></ul>' +
    '<h2>Your data</h2><p>Everything stays on this phone, in this browser. There is no account, no tracking, and nothing is sent anywhere. The app works offline. Clearing your browser data, or using Reset everything, erases it, so download a backup now and then (More, then Settings).</p>';
}
function vSet() {
  return '<h1>Settings</h1><button class="ghost" onclick="tour(0)">Take the tour again</button>' +
    '<h2>Service reminders</h2>' + fld('Show \u201cdue soon\u201d when this much of the interval is left (%)', inp('sset', 'numeric', ' value="' + cfg.soon + '" onchange="setSoon()"')) + fld('Warn me this many days before insurance or roadworthy expires', inp('ssd', 'numeric', ' value="' + cfg.sd + '" onchange="setSd()"')) +
    '<p class="note">Reminders show when you open the app. A web app cannot wake your phone while it is closed.</p>' +
    tgSet() + bkHtml() + pinHtml() + '<h2>Start over</h2><p class="note">Erases every vehicle, earnings, fuel, expense, fixed cost and reminder saved by KiloCedi on this phone, and sets the app back to how it was on first install. Other apps are not touched.</p>' +
    '<button class="big danger" onclick="resetAll()">Reset everything</button>';
}
function vExp(a) {
  var L = mine(expenses, a).sort(byDate), H;
  var h = '<h1>Expenses</h1><p class="sub">Repairs, parts, car wash, parking and other costs of running this vehicle.</p><button class="big" onclick="go(\'xForm\')">+ Add expense</button>' + (custom.c.length ? '<button class="ghost" onclick="go(\'cats\')">My categories</button>' : '');
  if (!L.length) return h + '<p class="empty">No expenses yet. Tap the button above to add one.</p>';
  H = hist('exp', L, function (x) { return x.amount; });
  return h + H.bar + '<p class="note">Tap an entry to edit it.</p>' + H.rows.map(function (x) {
    return '<div class="item"><button class="ed" aria-label="Edit entry of ' + x.date + '" onclick="edit(\'expenses\',\'' + x.id + '\')"><b>' + x.date + '</b> \u00b7 ' + esc(x.cat) + '<span class="sub">' + (x.shop ? esc(x.shop) + ' ' : '') + (x.odo != null ? '\u00b7 ' + x.odo + ' km ' : '') + (x.note ? '\u00b7 ' + esc(x.note) : '') + '</span></button>' +
      '<div class="out"><b>\u2212 ' + M(x.amount) + '</b></div><button class="x" aria-label="Delete entry" onclick="del(\'expenses\',\'' + x.id + '\')">\u2715</button></div>';
  }).join('');
}
function vXForm(a) {
  var x = edRec('expenses', mine(expenses, a)), cl = cats();
  if (x && cl.indexOf(x.cat) < 0) cl = cl.concat([x.cat]);
  return '<h1>' + (x ? 'Edit expense' : 'Add expense') + '</h1><div>' + fld('Date', '<input type="date" id="fd" value="' + (x ? x.date : today()) + '">') +
    fld('Category', '<select id="xc" onchange="xn()">' + cl.map(function (c) { return '<option' + (x && x.cat === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '<option value="__new">+ Add new category</option></select>') +
    '<div id="xnw" hidden>' + fld('New category name', '<input type="text" id="xnn" maxlength="30">') + '</div>' +
    fld('Amount (' + cfg.cur + ')', inp('xa', 0, vl(x && x.amount))) + fld('Odometer (optional)', inp('fo', 'numeric', vl(x && x.odo))) +
    fld('Workshop or shop (optional)', '<input type="text" id="fst" maxlength="60"' + vl(x && x.shop) + '>') + fld('Note (optional)', '<input type="text" id="fnote" maxlength="120"' + vl(x && x.note) + '>') +
    fbt(x, 'saveX', 'exp');
}
function xn() { $('xnw').hidden = $v('xc') !== '__new'; }
function saveX() {
  var a = act(), d = $v('fd'), amt = num($v('xa')), c = $v('xc'), od = num($v('fo')), r = edRec('expenses', mine(expenses, a)), o;
  if (!d) return alert('Choose a date.');
  if (amt == null || amt <= 0) return alert('Enter the amount.');
  if (c === '__new') {
    c = $v('xnn').trim();
    if (!c) return alert('Enter a name for the new category.');
    var ex = cats().filter(function (x) { return x.toLowerCase() === c.toLowerCase(); })[0];
    if (ex) c = ex; else { custom.c.push(c); sv('custom', custom); }
  }
  if (od != null && !odoOk(a, d, od, r ? r.id : '')) return;
  o = { date: d, amount: c2(amt), cat: c, odo: od, shop: $v('fst'), note: $v('fnote') };
  if (r) upd(r, o); else { o.id = uid(); o.v = a.id; expenses.push(o); }
  sv('expenses', expenses); go('exp');
}
function vMore() {
  function r(t, p) { return '<button class="ml" onclick="go(\'' + p + '\')"><span>' + t + '</span><span>\u203a</span></button>'; }
  return '<h1>More</h1>' + r('Reports', 'rep') + r('Price helper', 'price') + r('Fixed costs', 'fix') + r('Reminders', 'rem') + r('Vehicles', 'veh') + r('Settings', 'set') + r('About', 'about');
}
var VIEWS = { home: vHome, earn: vEarn, eForm: vEForm, fuel: vFuel, fForm: vFForm, veh: vVeh, vForm: vVForm, about: vAbout, set: vSet, exp: vExp, xForm: vXForm, more: vMore, fix: vFix, fxForm: vFxForm, rem: vRem, rForm: vRForm, rDone: vRDone, cats: vCats, rep: vRep, price: vPrice, shStart: vShStart, shEnd: vShEnd };

function render(keep) {
  var y = window.pageYOffset, a = act();
  if (!a && route !== 'vForm') route = 'vForm';
  DK = {};
  if (ed && ed.r !== route) ed = null;
  if (route !== 'eForm') shd = null;
  $('vehBtn').textContent = a ? a.name + ' \u25be' : 'KiloCedi';
  document.body.className = (cfg.hide ? 'hide ' : '') + (a ? '' : 'nobar');
  var tb = TAB[route] || 'more';
  ['home', 'earn', 'fuel', 'exp', 'more'].forEach(function (i) { $('b-' + i).className = i === tb ? 'on' : ''; });
  $('view').innerHTML = VIEWS[route](a);
  window.scrollTo(0, keep ? y : 0);
}
var TAB = { home: 'home', earn: 'earn', eForm: 'earn', fuel: 'fuel', fForm: 'fuel', exp: 'exp', xForm: 'exp', cats: 'exp', shStart: 'home', shEnd: 'home' };
/* Fallback parent of each page, used only when the app has no record of where you came from. */
var UP = { eForm: 'earn', fForm: 'fuel', xForm: 'exp', vForm: 'veh', fxForm: 'fix', rForm: 'rem', rDone: 'rem', cats: 'exp', fix: 'home', rem: 'home', earn: 'home', fuel: 'home', exp: 'home', more: 'home', veh: 'home', set: 'home', about: 'home', rep: 'home', price: 'home', shStart: 'home', shEnd: 'home' };
/* Pages you came from, newest last. Back returns to the last one, so Settings opened from More goes back to More,
   and Vehicles opened from Home goes back to Home. The five bottom-bar tabs start a fresh trail, and forms are never kept in it. */
var trail = [], TABS = { home: 1, earn: 1, fuel: 1, exp: 1, more: 1 }, FORMS = { eForm: 1, fForm: 1, xForm: 1, vForm: 1, fxForm: 1, rForm: 1, rDone: 1, shStart: 1, shEnd: 1 };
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
function hideAmt() { cfg.hide = !cfg.hide; sv('settings', cfg); render(1); }
function setP(p) { cfg.per = p; sv('settings', cfg); render(1); }
function setR() { cfg.from = $v('df'); cfg.to = $v('dt'); sv('settings', cfg); render(1); }
function qm() { var q = $('fq').checked; $('full').hidden = q; $('quick').hidden = !q; }
function useV(id) { cfg.active = id; sv('settings', cfg); go('home'); }

/* Enter any two of litres (l), price (p), total (t): the third is calculated. */
function fc(n) {
  if (n === 'p') fpre = false;
  var i = typed.indexOf(n);
  if (i > -1) typed.splice(i, 1);
  typed.push(n);
  if (typed.length > 2) typed.shift();
  if (typed.length < 2) return;
  var l = num($v('fl')), p = num($v('fp')), t = num($v('ft')), o = typed.indexOf('l') < 0 ? 'l' : typed.indexOf('p') < 0 ? 'p' : 't';
  if (o === 't' && l != null && p != null) $('ft').value = c2(l * p).toFixed(2);
  else if (o === 'p' && l && t != null) $('fp').value = c2(t / l).toFixed(2);
  else if (o === 'l' && !fpre && p && t != null) $('fl').value = (Math.round(t / p * 100) / 100).toFixed(2);
}

/* ---------- saving ---------- */
function odoOk(a, d, od, sk) {
  var pv = prevOdo(a, d, sk);
  if (od < pv) return confirm('This odometer reading (' + od + ') is lower than an earlier one (' + pv + '). Save it anyway?');
  if (pv > 0 && od - pv > 3000) return confirm('This odometer reading (' + od + ') is ' + Math.round(od - pv) + ' km more than the last one (' + pv + '). Is that right? Save it anyway?');
  return true;
}
function saveE() {
  var a = act(), d = $v('fd'), q = $('fq').checked, fa = num($v('ffa')), fe = num($v('ffe')) || 0, ti = num($v('fti')) || 0, net, r = edRec('earnings', mine(earnings, a)), sk = r ? r.id : '', o;
  if (!d) return alert('Choose a date.');
  if (q) { net = num($v('fn')); if (net == null) return alert('Enter the net amount you received.'); }
  else { if (fa == null) return alert('Enter the total fares.'); net = fa - fe + ti; }
  var km = num($v('fk')), od = num($v('fo')), ka = false;
  if (od != null) {
    var pv = prevOdo(a, d, sk);
    if (!odoOk(a, d, od, sk)) return;
    if (km == null && od >= pv && pv > 0) { km = od - pv; ka = true; }
  }
  o = { date: d, src: $v('fs'), quick: q, fares: q ? null : fa, fees: q ? null : fe, tips: q ? null : ti, net: c2(net), hours: num($v('fh')), trips: num($v('ftr')), km: km, ka: ka, odo: od, note: $v('fnote') };
  if (r) upd(r, o); else { o.id = uid(); o.v = a.id; earnings.push(o); }
  if (shd) { cfg.sh = null; sv('settings', cfg); }
  sv('earnings', earnings); go('earn', 1);
}
function saveF() {
  var a = act(), d = $v('fd'), l = num($v('fl')), p = num($v('fp')), t = num($v('ft')), od = num($v('fo')), r = edRec('fuel', mine(fuel, a)), o;
  if (!d) return alert('Choose a date.');
  if (fpre && l == null) p = null;
  if (t == null && l && p) t = c2(l * p);
  if (l == null && t && p) l = Math.round(t / p * 100) / 100;
  if (p == null && l && t) p = c2(t / l);
  if (t == null || t <= 0) return alert('Enter the total cost, or the litres and the price per litre.');
  if (od != null && !odoOk(a, d, od, r ? r.id : '')) return;
  o = { date: d, litres: l, price: p, total: c2(t), odo: od, full: $('ffull').checked, station: $v('fst'), note: $v('fnote') };
  if (r) upd(r, o); else { o.id = uid(); o.v = a.id; fuel.push(o); }
  sv('fuel', fuel); go('fuel', 1);
}
function saveV() {
  var b = $v('vb').trim(), m = b ? $v('vm').trim() : '', n = $v('vn').trim() || (b + ' ' + m).trim(), o = num($v('vo')), r = edRec('veh', vehicles);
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
  if (r) { upd(r, { name: n, brand: b, model: m, fuel: $v('vf'), odo0: o == null ? 0 : o }); sv('vehicles', vehicles); return go('veh'); }
  var v = { id: uid(), name: n, brand: b, model: m, fuel: $v('vf'), odo0: o == null ? 0 : o, arch: false };
  vehicles.push(v); cfg.active = v.id; sv('vehicles', vehicles); sv('settings', cfg); go('home', 1);
}
function del(n, id) {
  if (!confirm('Delete this entry?')) return;
  if (n === 'earnings') { earnings = earnings.filter(function (r) { return r.id !== id; }); sv('earnings', earnings); }
  else if (n === 'fuel') { fuel = fuel.filter(function (r) { return r.id !== id; }); sv('fuel', fuel); }
  else { expenses = expenses.filter(function (r) { return r.id !== id; }); sv('expenses', expenses); }
  render(1);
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
    fixed = fixed.filter(function (r) { return r.v !== id; }); rems = rems.filter(function (r) { return r.v !== id; });
    sv('earnings', earnings); sv('fuel', fuel); sv('expenses', expenses); sv('fixed', fixed); sv('reminders', rems);
  }
  sv('vehicles', vehicles); render(1);
}

/* ---------- fixed costs, service reminders, categories ---------- */
var curR = '', STL = ['OK', 'Due soon', 'Overdue'], STC = ['ok', 'soon', 'over'], STI = ['\u2713', '!', '\u2715'];
/* Days are counted from local YYYY-MM-DD strings (UTC only for the day arithmetic). */
function dn(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 864e5); }
function addM(s, n) { var p = s.split('-'), d = new Date(+p[0], +p[1] - 1 + n, 1), l = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(+p[2], l)); return ymd(d); }
function curOdo(a) { return prevOdo(a, '9999-12-31'); }
function fxDay(f) { if (f.freq === 'span') return f.amount / Math.max(1, dn(f.end) - dn(f.start) + 1); return f.freq === 'week' ? f.amount / 7 : f.freq === 'month' ? f.amount * 12 / 365 : f.amount / 365; }
/* Fixed costs in a period: only days from each cost's start to its end count, and days after today are not counted yet. */
function fxShare(f, from, to) {
  var td = today();
  if (to > td) to = td;
  var b = f.start > from ? f.start : from, e = f.end && f.end < to ? f.end : to;
  return b <= e ? fxDay(f) * (dn(e) - dn(b) + 1) : 0;
}
function fxCost(a, from, to) {
  var s = 0;
  mine(fixed, a).forEach(function (f) { s += fxShare(f, from, to); });
  return c2(s);
}
function fxSw(on) { var y = window.pageYOffset; cfg.fx = !!on; sv('settings', cfg); render(); window.scrollTo(0, y); }
function vFix(a) {
  var td = today(), L = mine(fixed, a).sort(function (x, y) { return x.start < y.start ? 1 : -1; });
  var h = '<h1>Fixed costs</h1><p class="sub">Costs that repeat on a schedule, like phone data or a vehicle loan. They are spread evenly per day so your profit stays fair. For insurance and roadworthy, use Reminders and tap Renewed: each payment is spread over its own period.</p>' +
    '<label class="chk"><input type="checkbox"' + (cfg.fx ? ' checked' : '') + ' onchange="fxSw(this.checked)"> Include fixed costs in profit</label>' +
    '<button class="big" onclick="go(\'fxForm\')">+ Add fixed cost</button>';
  if (!L.length) return h + '<p class="empty">No fixed costs yet for ' + esc(a.name) + '.</p>';
  return h + '<p class="note">Tap a fixed cost to edit it.</p>' + L.map(function (f) {
    return '<div class="item"><button class="ed" aria-label="Edit ' + esc(f.name) + '" onclick="edit(\'fixed\',\'' + f.id + '\')"><b>' + esc(f.name) + '</b> ' + (f.end && f.end < td ? '<span class="tag">Ended</span>' : '') +
      '<span class="sub">' + (f.freq === 'span' ? M(f.amount) + ' paid once' : M(f.amount) + ' every ' + f.freq) + ' \u00b7 about ' + M(fxDay(f)) + ' a day</span><span class="sub">From ' + f.start + (f.end ? ' to ' + f.end : '') + '</span></button>' +
      ((!f.end || f.end >= td) && f.start <= td && f.freq !== 'span' ? '<button class="sm" onclick="fxStop(\'' + f.id + '\')">Stop</button>' : '') +
      '<button class="x" aria-label="Delete fixed cost" onclick="delFx(\'' + f.id + '\')">\u2715</button></div>';
  }).join('');
}
function vFxForm(a) {
  var f = edRec('fixed', mine(fixed, a)), fq = f ? f.freq : 'month';
  return '<h1>' + (f ? 'Edit fixed cost' : 'Add fixed cost') + '</h1><div>' + fld('Name', '<input type="text" id="fxn" maxlength="40" placeholder="For example Phone data"' + vl(f && f.name) + '>') +
    fld('Amount (' + cfg.cur + ')', inp('fxa', 0, vl(f && f.amount))) +
    fld('How often is it paid?', '<select id="fxf">' + [['week', 'Every week'], ['month', 'Every month'], ['year', 'Every year'], ['span', 'Paid once, spread over the dates']].map(function (o) { return '<option value="' + o[0] + '"' + (fq === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>') +
    fld('Start date', '<input type="date" id="fxb" value="' + (f ? f.start : today()) + '">') + fld('End date (optional)', '<input type="date" id="fxe"' + vl(f && f.end) + '>') +
    '<p class="note">' + (f ? 'Changing the amount or the dates also changes your older profit figures.' : 'Only days from the start date count, so adding a cost does not change your older profit figures.') + '</p>' + fbt(f, 'saveFx', 'fix');
}
function saveFx() {
  var a = act(), n = $v('fxn').trim(), m = num($v('fxa')), b = $v('fxb'), e = $v('fxe');
  if (!n) return alert('Enter a name.');
  if (m == null || m <= 0) return alert('Enter the amount.');
  if (!b) return alert('Choose a start date.');
  if (e && e < b) return alert('The end date is before the start date.');
  if ($v('fxf') === 'span' && !e) return alert('Choose the end date to spread this cost over.');
  var r = edRec('fixed', mine(fixed, a)), o = { name: n, amount: c2(m), freq: $v('fxf'), start: b, end: e || '' };
  if (r) upd(r, o); else { o.id = uid(); o.v = a.id; fixed.push(o); }
  sv('fixed', fixed); go('fix');
}
function fxStop(id) {
  var f = fixed.filter(function (x) { return x.id === id; })[0];
  if (!f || !confirm('Stop ' + f.name + ' from today? Past profit figures stay as they are.')) return;
  f.end = today(); sv('fixed', fixed); render(1);
}
function delFx(id) {
  if (!confirm('Delete this fixed cost? It will also disappear from past profit figures.')) return;
  fixed = fixed.filter(function (x) { return x.id !== id; }); sv('fixed', fixed); render(1);
}

/* Reminder status: rank 0 OK, 1 due soon, 2 overdue. With both km and months, the one closer to due decides. */
function remSt(a, r) {
  var o = { rank: 0, parts: [], none: !r.km && !r.mo && !r.ex }, sm = (cfg.soon || 10) / 100;
  if (r.ex) { var xd = dn(r.ex) - dn(today()); o.parts.push(xd < 0 ? dy(-xd) + ' over' : xd === 0 ? 'Expires today' : dy(xd) + ' left'); o.rank = xd < 0 ? 2 : xd <= (cfg.sd || 30) ? 1 : 0; return o; }
  if (o.none) return o;
  function chk(left, total, txt) { var k = left < 0 ? 2 : total > 0 && left / total <= sm ? 1 : 0; o.parts.push(txt); if (k > o.rank) o.rank = k; }
  if (r.km) { var l = r.odo + r.km - curOdo(a); var dk = dayKm(a); chk(l, r.km, l < 0 ? Math.round(-l) + ' km over' : Math.round(l) + ' km left' + (dk >= 5 && l > 0 ? ' (about ' + dy(Math.ceil(l / dk)) + ')' : '')); }
  if (r.mo) { var du = addM(r.date, r.mo), dl = dn(du) - dn(today()); chk(dl, dn(du) - dn(r.date), dl < 0 ? dy(-dl) + ' over' : dy(dl) + ' left'); }
  return o;
}
function stTag(k) { return '<span class="tag ' + STC[k] + '"><b>' + STI[k] + ' ' + STL[k] + '</b></span>'; }
function dueList(a) {
  return mine(rems, a).map(function (r) { return { r: r, s: remSt(a, r) }; }).filter(function (x) { return x.s.rank > 0; }).sort(function (p, q) { return q.s.rank - p.s.rank; });
}
function remHome(a) {
  var du = dueList(a), h = '';
  if (du.length) h += '<h2>Reminders</h2>' + du.map(function (x) {
    return '<button class="ml" onclick="go(\'rem\')"><span>' + esc(x.r.name) + '<span class="sub"> \u00b7 ' + x.s.parts.join(' \u00b7 ') + '</span></span>' + stTag(x.s.rank) + '</button>';
  }).join('');
  var oth = vehicles.filter(function (v) { return !v.arch && v.id !== a.id && dueList(v).length; });
  if (oth.length) h += '<p class="note">' + oth.map(function (v) { return esc(v.name); }).join(', ') + (oth.length > 1 ? ' have' : ' has') + ' a reminder due.</p>';
  return h;
}
function vRem(a) {
  var L = mine(rems, a).map(function (r) { return { r: r, s: remSt(a, r) }; }).sort(function (p, q) { return q.s.rank - p.s.rank; });
  var h = '<h1>Reminders</h1><p class="sub">Service reminders for this vehicle. Follow your owner\u2019s manual or your mechanic\u2019s advice for how often.</p><button class="big" onclick="rEdit(\'\')">+ Add reminder</button>';
  if (!L.length) return h + '<p class="empty">No reminders yet. Add one, for example Oil and filter.</p>';
  return h + L.map(function (x) {
    var r = x.r, s = x.s;
    return '<div class="card rm"><div class="row"><b style="flex:1">' + esc(r.name) + '</b>' + (s.none ? '' : stTag(s.rank)) + '</div>' +
      '<div>' + (s.none ? 'Check when worn' : s.parts.join(' \u00b7 ')) + '</div>' +
      '<div class="sub">' + (r.ex ? 'Expires ' + r.ex : 'Last done ' + r.date + (r.odo != null ? ' at ' + r.odo + ' km' : '')) + '</div>' +
      '<div class="rb"><button class="sm" onclick="rDone(\'' + r.id + '\')">' + (r.ex ? 'Renewed' : 'Mark as done') + '</button><button class="sm" onclick="rEdit(\'' + r.id + '\')">Edit</button><button class="sm" onclick="delR(\'' + r.id + '\')">Delete</button></div></div>';
  }).join('');
}
function rxSw() { var x = $('rx').checked; $('rxd').hidden = !x; $('rint').hidden = x; }
function rChip(n, x) { $('rn').value = n; $('rx').checked = !!x; rxSw(); }
function rEdit(id) { curR = id; go('rForm'); }
function rDone(id) { curR = id; go('rDone'); }
function curRem(a) { return mine(rems, a).filter(function (x) { return x.id === curR; })[0]; }
function vRForm(a) {
  var r = curRem(a) || {}, nw = !r.id, x = !!r.ex;
  var chips = nw ? '<div class="chips">' + [['Oil and filter', 0], ['Tyres', 0], ['Brakes', 0], ['Battery', 0], ['Servicing', 0], ['Insurance', 1], ['Roadworthy', 1]].map(function (c) {
    return '<button type="button" class="sm" onclick="rChip(\'' + c[0] + '\',' + c[1] + ')">' + c[0] + '</button>'; }).join('') + '</div>' : '';
  return '<h1>' + (nw ? 'Add reminder' : 'Edit reminder') + '</h1><div>' +
    fld('Name', '<input type="text" id="rn" maxlength="40" placeholder="For example Oil and filter" value="' + esc(r.name || '') + '">') + chips +
    '<label class="chk"><input type="checkbox" id="rx" onchange="rxSw()"' + (x ? ' checked' : '') + '> Expires on a date (insurance, roadworthy)</label>' +
    '<div id="rxd"' + (x ? '' : ' hidden') + '>' + fld('Expiry date', '<input type="date" id="rxe"' + vl(r.ex) + '>') + '<p class="note">KiloCedi warns you ' + cfg.sd + ' days before. You can change this in Settings.</p></div>' +
    '<div id="rint"' + (x ? ' hidden' : '') + '><p class="note">Leave both intervals empty for parts you change only when worn, like tyres and brakes. Follow your owner\u2019s manual or your mechanic\u2019s advice for the intervals.</p>' +
    fld('Every how many km? (optional)', inp('rk', 'numeric', ' value="' + (r.km || '') + '"')) +
    fld('Or every how many months? (optional)', inp('rmo', 'numeric', ' value="' + (r.mo || '') + '"')) +
    fld('Last done on', '<input type="date" id="rd" value="' + (r.date || today()) + '">') +
    fld('Odometer when last done (km)', inp('ro', 'numeric', ' value="' + (r.odo != null ? r.odo : curOdo(a)) + '"')) + '</div>' +
    '<button class="big" onclick="saveR()">Save</button><button class="ghost" onclick="go(\'rem\')">Cancel</button></div>';
}
function saveR() {
  var a = act(), n = $v('rn').trim(), k = num($v('rk')), mo = num($v('rmo')), d = $v('rd'), o = num($v('ro'));
  if (!n) return alert('Enter a name for the reminder.');
  if ($('rx').checked) {
    var ex = $v('rxe'), rr = curRem(a), q = { name: n, km: 0, mo: 0, ex: ex, date: rr && rr.date ? rr.date : today(), odo: null };
    if (!ex) return alert('Choose the date it expires.');
    if (rr) upd(rr, q); else { q.id = uid(); q.v = a.id; rems.push(q); }
    sv('reminders', rems); return go('rem');
  }
  if (!d) return alert('Choose the date it was last done.');
  k = k > 0 ? Math.round(k) : 0; mo = mo > 0 ? Math.round(mo) : 0;
  if (k && o == null) return alert('Enter the odometer reading when it was last done.');
  var r = curRem(a);
  if (r) { r.name = n; r.km = k; r.mo = mo; r.date = d; r.odo = o; r.ex = ''; }
  else rems.push({ id: uid(), v: a.id, name: n, km: k, mo: mo, date: d, odo: o });
  sv('reminders', rems); go('rem');
}
function vRDone(a) {
  var r = curRem(a);
  if (!r) { route = 'rem'; return vRem(a); }
  var sel = fld('Expense category', '<select id="xc">' + cats().map(function (c) { return '<option' + (c.toLowerCase().indexOf(r.name.toLowerCase()) === 0 ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>'),
    bt = '<button class="big" onclick="saveRD()">Save</button><button class="ghost" onclick="go(\'rem\')">Cancel</button>';
  if (r.ex) return '<h1>Renewed</h1><p><b>' + esc(r.name) + '</b></p>' + fld('Date renewed', '<input type="date" id="rd" value="' + today() + '">') +
    fld('New expiry date', '<input type="date" id="rxe" value="' + addM(today(), 12) + '">') + '<p class="note">Check this date against your new certificate.</p>' +
    fld('Amount paid (optional)', inp('xa')) + '<p class="note">Enter what you paid this time, since the price can change.</p><label class="chk"><input type="checkbox" id="rsp" checked> Spread the cost evenly over the new period (recommended)</label><p class="note">Spread, it counts as a small daily cost instead of one big loss on the renewal day. Unticked, it is saved as one expense in the category below.</p>' + sel + bt;
  return '<h1>Mark as done</h1><p><b>' + esc(r.name) + '</b></p>' + fld('Date', '<input type="date" id="rd" value="' + today() + '">') +
    fld('Odometer now (km)', inp('ro', 'numeric', ' value="' + curOdo(a) + '"')) +
    fld('Cost (optional). It is saved as an expense.', inp('xa')) + sel + bt;
}
function saveRD() {
  var a = act(), r = curRem(a), d = $v('rd'), o = $('ro') ? num($v('ro')) : null, amt = num($v('xa'));
  if (!r) return go('rem');
  if (!d) return alert('Choose a date.');
  if (r.ex) {
    var ne = $v('rxe');
    if (!ne) return alert('Choose the new expiry date.');
    if (ne <= d) return alert('The new expiry date must be after the date renewed.');
    r.ex = ne; r.date = d;
    if (amt != null && amt > 0) {
      if ($('rsp').checked) { fixed.push({ id: uid(), v: a.id, name: r.name + ' renewal', amount: c2(amt), freq: 'span', start: d, end: ne }); sv('fixed', fixed); }
      else { expenses.push({ id: uid(), v: a.id, date: d, amount: c2(amt), cat: $v('xc'), odo: null, shop: '', note: r.name }); sv('expenses', expenses); }
    }
    sv('reminders', rems); return go('rem');
  }
  if (r.km && o == null) return alert('Enter the odometer reading.');
  if (o != null && !odoOk(a, d, o)) return;
  r.date = d; r.odo = o;
  if (amt != null && amt > 0) { expenses.push({ id: uid(), v: a.id, date: d, amount: c2(amt), cat: $v('xc'), odo: o, shop: '', note: r.name }); sv('expenses', expenses); }
  sv('reminders', rems); go('rem');
}
function delR(id) {
  if (!confirm('Delete this reminder?')) return;
  rems = rems.filter(function (x) { return x.id !== id; }); sv('reminders', rems); render(1);
}
function setSoon() {
  var n = num($v('sset'));
  cfg.soon = n >= 1 && n <= 50 ? Math.round(n) : 10; $('sset').value = cfg.soon; sv('settings', cfg);
}

function setSd() { var n = num($v('ssd')); cfg.sd = n >= 1 && n <= 365 ? Math.round(n) : 30; $('ssd').value = cfg.sd; sv('settings', cfg); }

/* Categories you created: rename, or delete (entries move to Other). */
function vCats() {
  var h = '<h1>My categories</h1><p class="sub">Categories you created. Deleting one moves its entries to Other.</p>';
  if (!custom.c.length) return h + '<p class="empty">You have not added any categories yet. You can add one in the Add expense form.</p>';
  return h + custom.c.map(function (c, i) {
    return '<div class="item"><div><b>' + esc(c) + '</b></div><button class="sm" onclick="catRen(' + i + ')">Rename</button><button class="sm" onclick="catDel(' + i + ')">Delete</button></div>';
  }).join('');
}
function catRen(i) {
  var o = custom.c[i], n = prompt('New name for this category:', o);
  if (n == null) return;
  n = n.trim();
  if (!n || n === o) return;
  if (cats().some(function (x) { return x !== o && x.toLowerCase() === n.toLowerCase(); })) return alert('A category with that name already exists.');
  custom.c[i] = n; expenses.forEach(function (x) { if (x.cat === o) x.cat = n; });
  sv('custom', custom); sv('expenses', expenses); render(1);
}
function catDel(i) {
  var o = custom.c[i], bi = DCAT.indexOf(o) > -1;
  if (!confirm(bi ? 'Remove your own copy of ' + o + '? It is also a built-in category, so its entries stay as they are.' : 'Delete the category ' + o + '? Its entries move to Other.')) return;
  if (!bi) expenses.forEach(function (x) { if (x.cat === o) x.cat = 'Other'; });
  custom.c.splice(i, 1); sv('custom', custom); sv('expenses', expenses); render(1);
}

/* ---------- reports ---------- */
var rp = { tab: 'sum', per: 'month', from: '', to: '', tr: 'week' };
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
var RPER = [['week', 'This week'], ['lweek', 'Last week'], ['month', 'This month'], ['lmonth', 'Last month'], ['d30', 'Last 30 days'], ['year', 'This year'], ['all', 'All time'], ['custom', 'Pick dates']];
function addD(s, n) { var p = s.split('-'); return ymd(new Date(+p[0], +p[1] - 1, +p[2] + n)); }
function monOf(s) { var p = s.split('-'); return addD(s, -((new Date(+p[0], +p[1] - 1, +p[2]).getDay() + 6) % 7)); }
function monthSpan(y, m) { return [ymd(new Date(y, m, 1)), ymd(new Date(y, m + 1, 0))]; }
function dm(s) { var p = s.split('-'); return +p[2] + ' ' + MON[+p[1] - 1]; }
/* The dates a report covers: weeks run Monday to Sunday, like the Home page. */
function rpRange(a) {
  var t = today(), n = new Date(), y = n.getFullYear(), m = n.getMonth(), w = monOf(t), f, e;
  switch (rp.per) {
    case 'week': return [w, addD(w, 6)];
    case 'lweek': return [addD(w, -7), addD(w, -1)];
    case 'month': return monthSpan(y, m);
    case 'lmonth': return monthSpan(y, m - 1);
    case 'd30': return [addD(t, -29), t];
    case 'year': return [y + '-01-01', y + '-12-31'];
    case 'all':
      f = t;
      mine(earnings, a).concat(mine(fuel, a), mine(expenses, a)).forEach(function (r) { if (r.date < f) f = r.date; });
      return [f, t];
  }
  f = rp.from || t; e = rp.to || f;
  return f <= e ? [f, e] : [e, f];
}
function rb(k, v, l) { return '<button class="' + (rp[k] === v ? 'on' : '') + '" onclick="rpSet(\'' + k + '\',\'' + v + '\')">' + l + '</button>'; }
function rpSet(k, v) { rp[k] = v; render(k === 'tab' ? 0 : 1); }
function rpPer(v) { rp.per = v; if (v === 'custom' && !rp.from) { rp.from = today(); rp.to = today(); } render(1); }
function rpDates() { rp.from = $v('rpf'); rp.to = $v('rpt'); render(1); }
function rpOpen(f, t) { rp.tab = 'sum'; rp.per = 'custom'; rp.from = f; rp.to = t; render(); }
function meter(p, c) { return '<div class="meter ' + (c || '') + '"><i style="width:' + Math.max(0, Math.min(100, Math.round(p))) + '%"></i></div>'; }
function shareRows(rows, total, c, blur) {
  return rows.map(function (x) {
    var p = total > 0 ? x.v / total * 100 : 0;
    return '<div class="brow"><div class="bl"><span>' + esc(x.n) + '</span><span><b' + (blur ? ' class="amt"' : '') + '>' + M(x.v) + '</b> \u00b7 ' + Math.round(p) + '%</span></div>' + meter(p, c) + '</div>';
  }).join('');
}
function vRep(a) {
  return '<h1>Reports</h1><div class="seg">' + rb('tab', 'sum', 'Summary') + rb('tab', 'trend', 'Trends') + '</div>' + (rp.tab === 'trend' ? repTrend(a) : repSum(a));
}
function repSum(a) {
  var r = rpRange(a), f = r[0], t = r[1], s = stats(a, f, t), days = Object.create(null), nd = 0, cats = Object.create(null), cr = [], src = [0, 0], cnt = 0, fu = 0, ct = 0, se, h;
  h = '<label class="f"><span>Period</span><select onchange="rpPer(this.value)">' + RPER.map(function (o) { return '<option value="' + o[0] + '"' + (rp.per === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
  if (rp.per === 'custom') h += '<div class="row"><label class="f"><span>From</span><input type="date" id="rpf" value="' + f + '" onchange="rpDates()"></label><label class="f"><span>To</span><input type="date" id="rpt" value="' + t + '" onchange="rpDates()"></label></div>';
  else h += '<div class="sub">' + f + (f === t ? '' : ' to ' + t) + '</div>';
  mine(earnings, a).forEach(function (e) {
    if (e.date >= f && e.date <= t) { cnt++; if (!days[e.date]) { days[e.date] = 1; nd++; } src[e.src === 'own' ? 1 : 0] += e.net; }
  });
  mine(fuel, a).forEach(function (x) { if (x.date >= f && x.date <= t) { cnt++; fu += x.total; } });
  mine(expenses, a).forEach(function (x) { if (x.date >= f && x.date <= t) { cnt++; cats[x.cat] = (cats[x.cat] || 0) + x.amount; } });
  h += '<div class="grid">' + card('Net profit', sg(s.profit), (s.profit < 0 ? 'out' : 'in') + ' amt', 1) +
    card('Net earnings', '+ ' + M(s.net), 'in amt') + card('Running costs', '\u2212 ' + M(s.cost), 'out') +
    card('Days worked', nd ? '' + nd : '\u2014') + card('Profit per day worked', nd ? sg(s.profit / nd) : '\u2014', 'amt') +
    card('Km driven', s.km ? s.km + ' km' : '\u2014') + card('Hours online', s.hrs ? s.hrs + ' h' : '\u2014') +
    card('Cost per km', s.cpk == null ? '\u2014' : M(s.cpk)) + card('Profit per hour', s.pph == null ? '\u2014' : sg(s.pph), 'amt') +
    card('Trips', s.tr ? '' + s.tr : '\u2014') + card('Earnings per trip', s.ept == null ? '\u2014' : M(s.ept), 'amt') + '</div>';
  if (!cnt) return h + '<p class="empty">Nothing recorded in this period.</p>';
  if (fu > 0) cr.push({ n: 'Fuel', v: fu });
  Object.keys(cats).forEach(function (k) { if (cats[k] > 0) cr.push({ n: k, v: cats[k] }); });
  if (s.fx > 0) cr.push({ n: 'Fixed costs', v: s.fx });
  cr.sort(function (p, q) { return q.v - p.v; });
  cr.forEach(function (x) { ct += x.v; });
  h += '<h2>Where the money goes</h2>' + (cr.length ? shareRows(cr, ct, 'out') : '<p class="empty">No costs in this period.</p>');
  se = src[0] + src[1];
  if (se > 0) h += '<h2>Where the earnings come from</h2>' + shareRows([{ n: 'Ride-hailing app', v: src[0] }, { n: 'Own clients', v: src[1] }].filter(function (x) { return x.v > 0; }), se, 'in', 1);
  return h + '<button class="big" onclick="repCsv()">Download as spreadsheet (CSV)</button><p class="note">Opens in Excel or Google Sheets. It lists every entry in this period for ' + esc(a.name) + '.</p>';
}
function repTrend(a) {
  var wk = rp.tr !== 'month', B = [], i, f, t = today(), w = monOf(t), n = new Date(), yr = t.slice(0, 4), mx = 0, tot = 0, nb = 0, h;
  if (wk) for (i = 7; i >= 0; i--) { f = addD(w, -7 * i); B.push([f, addD(f, 6)]); }
  else for (i = 5; i >= 0; i--) B.push(monthSpan(n.getFullYear(), n.getMonth() - i));
  var rows = B.map(function (b) {
    var c = 0;
    [earnings, fuel, expenses].forEach(function (L) { mine(L, a).forEach(function (r) { if (r.date >= b[0] && r.date <= b[1]) c++; }); });
    return { b: b, s: stats(a, b[0], b[1]), c: c };
  });
  rows.forEach(function (x) { if (x.c) { nb++; tot += x.s.profit; if (Math.abs(x.s.profit) > mx) mx = Math.abs(x.s.profit); } });
  h = '<div class="seg">' + rb('tr', 'week', 'Last 8 weeks') + rb('tr', 'month', 'Last 6 months') + '</div>';
  if (!nb) return h + '<p class="empty">Nothing recorded yet. Add earnings, fuel or expenses and your trend appears here.</p>';
  h += '<p class="sub">Average profit per ' + (wk ? 'week' : 'month') + ', counting only those with entries: <b class="amt">' + sg(tot / nb) + '</b></p>';
  return h + rows.slice().reverse().map(function (x) {
    var b = x.b, p = x.s.profit, cur = b[0] <= t && t <= b[1], open = 'rpOpen(\'' + b[0] + '\',\'' + b[1] + '\')',
      lbl = wk ? dm(b[0]) + ' \u2013 ' + dm(b[1]) + (b[0].slice(0, 4) !== yr ? ' ' + b[0].slice(0, 4) : '') : MON[+b[0].split('-')[1] - 1] + ' ' + b[0].slice(0, 4),
      tag = cur ? ' <span class="tag">' + (wk ? 'This week' : 'This month') + '</span>' : '';
    if (!x.c) return '<button class="card trb" onclick="' + open + '"><div class="row"><b style="flex:1">' + lbl + tag + '</b><span class="sub">No entries</span></div></button>';
    return '<button class="card trb" onclick="' + open + '"><div class="row"><b style="flex:1">' + lbl + tag + '</b><b class="' + (p < 0 ? 'out' : 'in') + ' amt">' + sg(p) + '</b></div>' +
      meter(mx ? Math.abs(p) / mx * 100 : 0, p < 0 ? 'out' : 'in') +
      '<div class="sub">Earnings <span class="amt">' + M(x.s.net) + '</span> \u00b7 Costs ' + M(x.s.cost) + (x.s.km ? ' \u00b7 ' + x.s.km + ' km' : '') + '</div></button>';
  }).join('');
}
/* One CSV cell. Text that starts with = + - @ gets a leading apostrophe so a spreadsheet never runs it as a formula. */
function cs(x, txt) {
  if (x == null || x === '') return '';
  var s = String(x);
  if (txt && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
function dlFile(name, text, type) {
  try {
    var url = URL.createObjectURL(new Blob([text], { type: type })), a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 3000);
    return true;
  } catch (e) { alert('This browser could not create the file.'); return false; }
}
function repCsv() {
  var a = act(), r = rpRange(a), f = r[0], t = r[1], td = today(), te = t < td ? t : td, L = [], TXT = { 1: 1, 2: 1, 3: 1, 10: 1, 11: 1 };
  function put(d, k, c, amt, li, pr, o, km, h, pl, n) { L.push({ d: d, k: k, row: [d, a.name, k, c, c2(amt).toFixed(2), li, pr, o, km, h, pl, n] }); }
  mine(earnings, a).forEach(function (e) { if (e.date >= f && e.date <= t) put(e.date, 'Earnings', e.src === 'own' ? 'Own clients' : 'Ride-hailing app', e.net, null, null, e.odo, e.km, e.hours, '', e.note); });
  mine(fuel, a).forEach(function (x) { if (x.date >= f && x.date <= t) put(x.date, 'Fuel', x.full ? 'Full tank' : 'Part fill', -x.total, x.litres, x.price, x.odo, null, null, x.station, x.note); });
  mine(expenses, a).forEach(function (x) { if (x.date >= f && x.date <= t) put(x.date, 'Expense', x.cat, -x.amount, null, null, x.odo, null, null, x.shop, x.note); });
  if (cfg.fx) mine(fixed, a).forEach(function (x) {
    var v = fxShare(x, f, t);
    if (v > 0) put(te, 'Fixed cost', x.name, -v, null, null, null, null, null, '', 'Share of this fixed cost for ' + f + ' to ' + te);
  });
  if (!L.length) return alert('There is nothing to export in this period.');
  L.sort(function (p, q) { return p.d < q.d ? -1 : p.d > q.d ? 1 : (p.k < q.k ? -1 : 1); });
  var hd = ['Date', 'Vehicle', 'Type', 'Category', 'Amount (' + cfg.cur + ')', 'Litres', 'Price per litre', 'Odometer', 'Km', 'Hours online', 'Place', 'Note'];
  var lines = [hd.map(function (x) { return cs(x, 1); }).join(',')].concat(L.map(function (o) { return o.row.map(function (c, i) { return cs(c, TXT[i]); }).join(','); }));
  var slug = a.name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';
  dlFile('KiloCedi-' + slug + '-' + f + '-to-' + t + '.csv', '\ufeff' + lines.join('\r\n') + '\r\n', 'text/csv;charset=utf-8');
}

/* ---------- backup and restore ---------- */
var IDRE = /^[A-Za-z0-9_-]{1,40}$/, DRE = /^\d{4}-\d{2}-\d{2}$/, BKEYS = ['vehicles', 'earnings', 'fuel', 'expenses', 'fixed', 'reminders', 'custom', 'settings'];
function okId(x) { return typeof x === 'string' && IDRE.test(x); }
function okD(x) { if (typeof x !== 'string' || !DRE.test(x)) return false; var p = x.split('-'); return +p[1] >= 1 && +p[1] <= 12 && +p[2] >= 1 && +p[2] <= 31; }
function nn(x) { return typeof x === 'number' && isFinite(x) ? x : null; }
function ss(x, n) { return typeof x === 'string' ? x.slice(0, n) : ''; }
function hop(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
function bkAge() { return okD(cfg.bk) ? dn(today()) - dn(cfg.bk) : null; }
function canShare() {
  try { return !!(navigator.canShare && window.File && navigator.canShare({ files: [new File(['{}'], 'KiloCedi-backup.json', { type: 'application/json' })] })); } catch (e) { return false; }
}
function rsBtn() { return '<button class="ghost" onclick="$(\'rf\').click()">Restore from a backup file</button><input type="file" id="rf" hidden onchange="restoreFile(this)">'; }
function bkHtml() {
  var g = bkAge();
  return '<h2>Backup and restore</h2><p class="note">Everything is stored only on this phone. Download a backup file now and then, and keep it somewhere safe, such as Google Drive or WhatsApp.</p>' +
    '<p class="note"><b>' + (g == null ? 'No backup made yet.' : 'Last backup: ' + esc(cfg.bk) + (g === 0 ? ' (today)' : g > 0 ? ' (' + g + (g === 1 ? ' day' : ' days') + ' ago)' : '')) + '</b></p>' +
    '<button class="big" onclick="backup()">Download backup</button>' + (canShare() ? '<button class="ghost" onclick="shareBackup()">Share backup (WhatsApp, Drive\u2026)</button>' : '') + rsBtn() + impHtml();
}
/* Home reminder to back up: only once there is some data, and every 14 days. */
function bkNudge() {
  if (earnings.length + fuel.length + expenses.length < 5) return '';
  var g = bkAge();
  if (g != null && g < 14) return '';
  return '<button class="ml" onclick="go(\'set\')"><span>Back up your data<span class="sub"> \u00b7 ' + (g == null ? 'no backup yet' : 'last backup ' + g + ' days ago') + '</span></span>' + stTag(1) + '</button>';
}
function backupText() {
  var s = {}, k;
  for (k in cfg) if (hop(cfg, k)) s[k] = cfg[k];
  s.bk = today();
  return JSON.stringify({ app: 'KiloCedi', format: 1, version: VER, saved: new Date().toISOString(),
    data: { vehicles: vehicles, earnings: earnings, fuel: fuel, expenses: expenses, fixed: fixed, reminders: rems, custom: custom, settings: s } });
}
function bkName() { return 'KiloCedi-backup-' + today() + '.json'; }
function markBk() { cfg.bk = today(); sv('settings', cfg); render(1); }
function backup() {
  try {
    var url = URL.createObjectURL(new Blob([backupText()], { type: 'application/json' })), a = document.createElement('a');
    a.href = url; a.download = bkName(); a.style.display = 'none'; document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 3000);
  } catch (e) { return alert('This browser could not create the backup file.'); }
  markBk();
}
function shareBackup() {
  var f;
  try { f = new File([backupText()], bkName(), { type: 'application/json' }); } catch (e) { return alert('Sharing is not available here. Use Download backup instead.'); }
  navigator.share({ files: [f], title: 'KiloCedi backup' }).then(markBk).catch(function (e) {
    if (e && e.name !== 'AbortError') alert('Could not share the file. Use Download backup instead.');
  });
}
/* Checks and cleans every record of a backup file, so a damaged or edited file can never break the app. */
function cleanBackup(d) {
  var bad = 0, vi = Object.create(null);
  function list(x) { return Array.isArray(x) ? x : []; }
  function each(x, fn) {
    var out = [], seen = Object.create(null);
    list(x).forEach(function (r) {
      var o = r && typeof r === 'object' ? fn(r) : null;
      if (o && !seen[o.id]) { seen[o.id] = 1; out.push(o); } else bad++;
    });
    return out;
  }
  function strs(x, n) { var o = []; list(x).forEach(function (s) { s = ss(s, n).trim(); if (s && o.indexOf(s) < 0) o.push(s); }); return o; }
  function own(r) { return okId(r.id) && typeof r.v === 'string' && vi[r.v] === 1; }
  var vs = each(d.vehicles, function (r) {
    var n = ss(r.name, 40).trim();
    if (!okId(r.id) || !n) return null;
    return { id: r.id, name: n, brand: ss(r.brand, 40), model: ss(r.model, 40), fuel: hop(FT, r.fuel) ? r.fuel : 'petrol', odo0: nn(r.odo0) > 0 ? r.odo0 : 0, arch: !!r.arch };
  });
  if (vs.length && !vs.some(function (v) { return !v.arch; })) vs[0].arch = false;
  vs.forEach(function (v) { vi[v.id] = 1; });
  var er = each(d.earnings, function (r) {
    if (!own(r) || !okD(r.date) || nn(r.net) == null) return null;
    return { id: r.id, v: r.v, date: r.date, src: r.src === 'own' ? 'own' : 'app', quick: !!r.quick, fares: nn(r.fares), fees: nn(r.fees), tips: nn(r.tips), net: r.net, hours: nn(r.hours), trips: nn(r.trips), km: nn(r.km), ka: !!r.ka, odo: nn(r.odo), note: ss(r.note, 120) };
  });
  var fu = each(d.fuel, function (r) {
    if (!own(r) || !okD(r.date) || nn(r.total) == null) return null;
    return { id: r.id, v: r.v, date: r.date, litres: nn(r.litres), price: nn(r.price), total: r.total, odo: nn(r.odo), full: !!r.full, station: ss(r.station, 60), note: ss(r.note, 120) };
  });
  var ex = each(d.expenses, function (r) {
    if (!own(r) || !okD(r.date) || nn(r.amount) == null) return null;
    return { id: r.id, v: r.v, date: r.date, amount: r.amount, cat: ss(r.cat, 60).trim() || 'Other', odo: nn(r.odo), shop: ss(r.shop, 60), note: ss(r.note, 120) };
  });
  var fx = each(d.fixed, function (r) {
    var n = ss(r.name, 40).trim();
    if (!own(r) || !n || !(nn(r.amount) > 0) || (r.freq !== 'week' && r.freq !== 'month' && r.freq !== 'year' && r.freq !== 'span') || !okD(r.start) || (r.freq === 'span' && (!okD(r.end) || r.end < r.start))) return null;
    return { id: r.id, v: r.v, name: n, amount: r.amount, freq: r.freq, start: r.start, end: okD(r.end) ? r.end : '' };
  });
  var rm = each(d.reminders, function (r) {
    var n = ss(r.name, 40).trim(), k = Math.round(nn(r.km) > 0 ? r.km : 0), mo = Math.round(nn(r.mo) > 0 ? r.mo : 0), o = nn(r.odo);
    if (!own(r) || !n || !okD(r.date) || (k && o == null)) return null;
    return { id: r.id, v: r.v, name: n, km: k, mo: mo, date: r.date, odo: o, ex: okD(r.ex) ? r.ex : '' };
  });
  var c = d.custom && typeof d.custom === 'object' ? d.custom : {}, cm = c.m && typeof c.m === 'object' ? c.m : {}, cu = { b: strs(c.b, 40), c: strs(c.c, 60), m: {} };
  Object.keys(cm).forEach(function (k) { if (k !== '__proto__' && k.length <= 40) { var l = strs(cm[k], 40); if (l.length) cu.m[k] = l; } });
  var s = d.settings && typeof d.settings === 'object' ? d.settings : {};
  var st = { dv: 1, per: ['today', 'week', 'month', 'custom'].indexOf(s.per) > -1 ? s.per : 'today', hide: !!s.hide, fx: s.fx !== false,
    soon: nn(s.soon) >= 1 && s.soon <= 50 ? Math.round(s.soon) : 10, sd: nn(s.sd) >= 1 && s.sd <= 365 ? Math.round(s.sd) : 30, active: okId(s.active) && vi[s.active] === 1 ? s.active : '', tour: 1, tgd: nn(s.tgd) > 0 ? s.tgd : 0, tgw: nn(s.tgw) > 0 ? s.tgw : 0, tgm: nn(s.tgm) > 0 ? s.tgm : 0, mg: nn(s.mg) >= 0 && s.mg <= 500 ? s.mg : 30 };
  if (typeof s.cur === 'string' && /^[^<>&"']{1,8}$/.test(s.cur)) st.cur = s.cur;
  if (okD(s.from)) st.from = s.from;
  if (okD(s.to)) st.to = s.to;
  if (okD(s.bk)) st.bk = s.bk;
  return { bad: bad, d: { vehicles: vs, earnings: er, fuel: fu, expenses: ex, fixed: fx, reminders: rm, custom: cu, settings: st } };
}
/* Writes all eight stores or none: if the phone refuses part-way, what was there before is put back. */
function applyBackup(d) {
  var old = {}, wrote = false, i;
  try {
    for (i = 0; i < BKEYS.length; i++) old[BKEYS[i]] = localStorage.getItem(K(BKEYS[i]));
    wrote = true;
    for (i = 0; i < BKEYS.length; i++) localStorage.setItem(K(BKEYS[i]), JSON.stringify(d[BKEYS[i]]));
  } catch (e) {
    if (wrote) { try { for (i = 0; i < BKEYS.length; i++) { if (old[BKEYS[i]] == null) localStorage.removeItem(K(BKEYS[i])); else localStorage.setItem(K(BKEYS[i]), old[BKEYS[i]]); } } catch (x) {} }
    return false;
  }
  vehicles = d.vehicles; earnings = d.earnings; fuel = d.fuel; expenses = d.expenses; fixed = d.fixed; rems = d.reminders; custom = d.custom; cfg = d.settings; cfgDef();
  trail = []; curR = '';
  return true;
}
function restoreFile(el) {
  var f = el.files && el.files[0];
  if (!f) return;
  if (f.size > 20e6) { el.value = ''; return alert('That file is too big to be a KiloCedi backup.'); }
  var r = new FileReader();
  r.onerror = function () { el.value = ''; alert('Could not read that file.'); };
  r.onload = function () { el.value = ''; restoreText(String(r.result)); };
  r.readAsText(f);
}
function restoreText(txt) {
  var o, c, d, had = vehicles.length > 0, m;
  try { o = JSON.parse(txt); } catch (e) { o = null; }
  if (!o || o.app !== 'KiloCedi' || !o.data || typeof o.data !== 'object') return alert('That file is not a KiloCedi backup.');
  if (o.format !== 1) return alert(typeof o.format === 'number' && o.format > 1 ? 'This backup was made by a newer version of KiloCedi. Update the app first, then try again.' : 'That file is not a KiloCedi backup.');
  c = cleanBackup(o.data); d = c.d;
  if (!d.vehicles.length) return alert('This backup has no vehicles in it, so nothing was restored.');
  m = 'Restore this backup' + (typeof o.saved === 'string' ? ' (saved ' + o.saved.slice(0, 10) + ')' : '') + '? It has ' + d.vehicles.length + ' vehicle(s), ' + d.earnings.length + ' earnings, ' + d.fuel.length + ' fuel and ' + d.expenses.length + ' expense entries.' +
    (c.bad ? ' ' + c.bad + ' damaged record(s) will be skipped.' : '') + (had ? ' This REPLACES everything now in KiloCedi on this phone.' : '');
  if (!confirm(m)) return;
  if (had && !confirm('Last check: your current data will be erased and replaced by this backup. Restore it?')) return;
  if (!applyBackup(d)) return alert('Storage is full or blocked, so nothing was restored. Your current data is unchanged.');
  alert('Backup restored.');
  go('home');
}

/* ---------- fuel trend, targets, price helper, CSV import (1.9.0) ---------- */
function dy(n) { return n + (n === 1 ? ' day' : ' days'); }
function ecoTrend() {
  var s = ES.slice(-6), mx = 0, av = 0, la, pv = ES.slice(0, -1), h;
  if (s.length < 2) return '';
  s.forEach(function (x) { if (x.kpl > mx) mx = x.kpl; });
  pv.forEach(function (x) { av += x.kpl; }); av = pv.length ? av / pv.length : 0; la = ES[ES.length - 1].kpl;
  h = '<h2>Fuel economy by fill-up</h2>' + (pv.length >= 2 && la < av * 0.9 ? '<p class="note"><b>The latest fill-up is ' + Math.round((1 - la / av) * 100) + '% worse than your earlier average. Worth checking tyre pressure and the air filter.</b></p>' : '');
  return h + s.slice().reverse().map(function (x) { return '<div class="brow"><div class="bl"><span>' + x.d + '</span><b>' + c2(x.kpl) + ' km/L</b></div>' + meter(mx ? x.kpl / mx * 100 : 0, 'in') + '</div>'; }).join('');
}
function tgHome(s) {
  var t = { today: cfg.tgd, week: cfg.tgw, month: cfg.tgm }[cfg.per], p;
  if (!t) return '';
  p = s.profit / t * 100;
  return '<div class="card brow"><div class="bl"><span>Profit target</span><b class="amt">' + M(Math.max(0, s.profit)) + ' of ' + M(t) + '</b></div>' + meter(p, p >= 100 ? 'in' : '') + '<div class="sub">' + (s.profit >= t ? 'Target reached.' : M(t - s.profit) + ' to go (' + Math.max(0, Math.round(p)) + '%).') + '</div></div>';
}
function tgSet() {
  function f(l, k) { return fld(l, inp(k, 0, ' value="' + (cfg[k] || '') + '" onchange="setTg()"')); }
  return '<h2>Profit targets</h2><p class="note">Optional. Home shows how far you are towards the target for the period you are viewing. Leave empty for none.</p>' + f('Per day (' + cfg.cur + ')', 'tgd') + f('Per week (' + cfg.cur + ')', 'tgw') + f('Per month (' + cfg.cur + ')', 'tgm');
}
function setTg() { ['tgd', 'tgw', 'tgm'].forEach(function (k) { var n = num($v(k)); cfg[k] = n > 0 && n < 1e9 ? c2(n) : 0; $(k).value = cfg[k] || ''; }); sv('settings', cfg); }
function vPrice(a) {
  var t = today(), pk = stats(a, addD(t, -29), t).cpk, h = '<h1>Price helper</h1><p class="sub">A fair price for a trip outside the ride-hailing app, from what your vehicle really costs per km over the last 30 days.</p>';
  if (pk == null) return h + '<p class="empty">Not enough data yet. Record earnings with km, plus your fuel and expenses, and KiloCedi can work out your cost per km.</p>';
  return h + card('Your cost per km', M(pk)) + fld('Trip distance (km)', inp('pkm', 0, ' oninput="prc()"')) +
    '<label class="chk"><input type="checkbox" id="pbk" onchange="prc()"> I drive back empty (count the return km)</label>' +
    fld('Profit on top of cost (%)', inp('pmg', 'numeric', ' value="' + cfg.mg + '" oninput="prc()"')) +
    '<div class="grid">' + card('Break-even', '<span id="pbe">\u2014</span>') + card('Suggested price', '<span id="psg">\u2014</span>', 'in') + '</div>' +
    '<p class="note">Break-even is only what the trip costs you. Add something for waiting, traffic and night driving. The figure changes as your costs change.</p>';
}
function prc() {
  var a = act(), t = today(), pk = stats(a, addD(t, -29), t).cpk, km = num($v('pkm')), mg = num($v('pmg')), be;
  if (mg != null && mg >= 0 && mg <= 500) { cfg.mg = mg; sv('settings', cfg); }
  if (pk == null || !(km > 0)) { $('pbe').textContent = $('psg').textContent = '\u2014'; return; }
  if ($('pbk').checked) km *= 2;
  be = km * pk; $('pbe').textContent = M(be); $('psg').textContent = M(Math.ceil(be * (1 + cfg.mg / 100)));
}
function impHtml() {
  return '<h2>Import history</h2><p class="note">Add past records from a spreadsheet saved as CSV, such as your KiloCedi export. The first row needs Date, Type (Earnings, Fuel or Expense) and Amount. Optional: Category, Litres, Price per litre, Odometer, Km, Hours online, Place, Note. Records go to the active vehicle, and rows already in KiloCedi are skipped.</p><button class="ghost" onclick="$(\'cf\').click()">Import from a CSV file</button><input type="file" id="cf" accept=".csv,text/csv" hidden onchange="impFile(this)">';
}
function csvRows(s) {
  var rows = [], r = [], f = '', q = false, i, c;
  s = s.replace(/^\ufeff/, '');
  function end() { r.push(f); f = ''; if (r.length > 1 || r[0] !== '') rows.push(r); r = []; }
  for (i = 0; i < s.length; i++) {
    c = s.charAt(i);
    if (q) { if (c === '"') { if (s.charAt(i + 1) === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { r.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && s.charAt(i + 1) === '\n') i++; end(); }
    else f += c;
  }
  end();
  return rows;
}
function impDate(x) {
  var m = String(x).trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/), y, mo, d, t;
  if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; }
  else { m = String(x).trim().match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/); if (!m) return ''; d = +m[1]; mo = +m[2]; y = +m[3]; }
  t = new Date(y, mo - 1, d);
  return y > 1999 && y < 2100 && t.getMonth() === mo - 1 && t.getDate() === d ? y + '-' + p2(mo) + '-' + p2(d) : '';
}
function impNum(x) {
  var s = String(x).replace(/[^0-9.,\-]/g, ''), v;
  s = /^-?\d+,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  v = parseFloat(s);
  return isNaN(v) ? null : v;
}
function impFile(el) {
  var f = el.files && el.files[0], r;
  if (!f) return;
  if (f.size > 5e6) { el.value = ''; return alert('That file is too big to import. Split it into smaller files.'); }
  r = new FileReader();
  r.onerror = function () { el.value = ''; alert('Could not read that file.'); };
  r.onload = function () { el.value = ''; impText(String(r.result)); };
  r.readAsText(f);
}
function impText(txt) {
  var R = csvRows(txt), a = act(), ix = Object.create(null), add = { e: [], f: [], x: [] }, seen = Object.create(null), bad = 0, dup = 0, nc = [], i;
  if (R.length < 2) return alert('That file has no rows to import.');
  if (R.length > 5001) return alert('That file has more than 5000 rows. Split it into smaller files.');
  R[0].forEach(function (h, j) { h = h.trim().toLowerCase().replace(/\s*\(.*\)\s*$/, ''); if (!(h in ix)) ix[h] = j; });
  if (!('date' in ix) || !('type' in ix) || !('amount' in ix)) return alert('The first row must have the column names Date, Type and Amount.');
  function g(r, k) { return k in ix && ix[k] < r.length ? r[ix[k]].trim().replace(/^'(?=[=+\-@])/, '') : ''; }
  function sig(k, d, v, c, n) { return [k, d, c2(v).toFixed(2), c.toLowerCase(), n.toLowerCase()].join('|'); }
  function pos(x) { return x != null && x > 0 ? x : null; }
  mine(earnings, a).forEach(function (e) { seen[sig('e', e.date, e.net, e.src, e.note || '')] = 1; });
  mine(fuel, a).forEach(function (x) { seen[sig('f', x.date, x.total, '', x.note || '')] = 1; });
  mine(expenses, a).forEach(function (x) { seen[sig('x', x.date, x.amount, x.cat, x.note || '')] = 1; });
  for (i = 1; i < R.length; i++) {
    var r = R[i], t = g(r, 'type').toLowerCase(), d = impDate(g(r, 'date')), v = impNum(g(r, 'amount')), c = g(r, 'category'), n = g(r, 'note').slice(0, 120), od = pos(impNum(g(r, 'odometer'))), pl = g(r, 'place').slice(0, 60), k, o;
    if (t.indexOf('fixed') === 0) continue;
    k = /^(earn|income)/.test(t) ? 'e' : /^fuel/.test(t) ? 'f' : /^(exp|cost)/.test(t) ? 'x' : '';
    if (!d || !k || v == null || v === 0) { bad++; continue; }
    v = c2(Math.abs(v));
    if (k === 'e') {
      o = { id: uid(), v: a.id, date: d, src: /own/i.test(c) ? 'own' : 'app', quick: true, fares: null, fees: null, tips: null, net: v, hours: pos(impNum(g(r, 'hours online'))), trips: null, km: pos(impNum(g(r, 'km'))), ka: false, odo: od, note: n };
      if (seen[sig('e', d, v, o.src, n)]) { dup++; continue; }
    } else if (k === 'f') {
      o = { id: uid(), v: a.id, date: d, litres: pos(impNum(g(r, 'litres'))), price: pos(impNum(g(r, 'price per litre'))), total: v, odo: od, full: /full/i.test(c), station: pl, note: n };
      if (seen[sig('f', d, v, '', n)]) { dup++; continue; }
    } else {
      c = c.slice(0, 60) || 'Other';
      var ex = cats().concat(nc).filter(function (z) { return z.toLowerCase() === c.toLowerCase(); })[0];
      if (ex) c = ex; else nc.push(c);
      o = { id: uid(), v: a.id, date: d, amount: v, cat: c, odo: od, shop: pl, note: n };
      if (seen[sig('x', d, v, c, n)]) { dup++; continue; }
    }
    add[k].push(o);
  }
  if (!(add.e.length || add.f.length || add.x.length)) return alert('Nothing new to import.' + (dup ? ' All ' + dup + ' rows are already in KiloCedi.' : '') + (bad ? ' ' + bad + ' row(s) could not be read.' : ''));
  if (!confirm('Import ' + add.e.length + ' earnings, ' + add.f.length + ' fuel and ' + add.x.length + ' expense entries into ' + a.name + '?' + (dup ? ' ' + dup + ' already here and will be skipped.' : '') + (bad ? ' ' + bad + ' row(s) could not be read and will be skipped.' : ''))) return;
  earnings = earnings.concat(add.e); fuel = fuel.concat(add.f); expenses = expenses.concat(add.x); nc.forEach(function (z) { custom.c.push(z); });
  sv('earnings', earnings); sv('fuel', fuel); sv('expenses', expenses); sv('custom', custom);
  alert('Imported ' + (add.e.length + add.f.length + add.x.length) + ' entries.'); go('home');
}

/* ---------- shift timer and service date estimate (1.11.0) ---------- */
function shift() { var h = cfg.sh; return h && typeof h === 'object' && isFinite(h.s) && vehicles.some(function (v) { return v.id === h.v; }) ? h : null; }
function clk(ms) { var d = new Date(ms); return p2(d.getHours()) + ':' + p2(d.getMinutes()); }
function shDur(h) { var ms = Math.max(0, Date.now() - h.s); return Math.floor(ms / 36e5) + ' h ' + Math.floor(ms % 36e5 / 6e4) + ' min'; }
function dayKm(a) {
  var t = today(), f = addD(t, -29), k = 0;
  if (DK[a.id] == null) { mine(earnings, a).forEach(function (e) { if (e.date >= f && e.date <= t) k += e.km || 0; }); DK[a.id] = k / 30; }
  return DK[a.id];
}
function shHome(a) {
  var h = shift(), v;
  if (!h) return '<button class="ghost" onclick="go(\'shStart\')">Start shift</button>';
  if (h.v !== a.id) { v = vehicles.filter(function (x) { return x.id === h.v; })[0]; return '<p class="note">A shift is running on ' + esc(v.name) + '. Switch to that vehicle to end it.</p>'; }
  return '<div class="card"><div class="lbl">Shift running since ' + clk(h.s) + '</div><div class="val" id="shel">' + shDur(h) + '</div></div><button class="big" onclick="go(\'shEnd\')">End shift</button>';
}
function vShStart(a) {
  if (shift()) { route = 'home'; return vHome(a); }
  return '<h1>Start shift</h1><p class="sub">KiloCedi counts your hours online from now until you end the shift.</p>' + fld('Odometer now (km)', inp('so', 'numeric', ' value="' + curOdo(a) + '"')) +
    '<button class="big" onclick="shGo()">Start shift</button><button class="ghost" onclick="go(\'home\')">Cancel</button>';
}
function shGo() {
  var a = act(), od = num($v('so'));
  if (od == null || od < 0) return alert('Enter the odometer reading.');
  if (!odoOk(a, today(), od, '')) return;
  cfg.sh = { s: Date.now(), d: today(), o: od, v: a.id }; sv('settings', cfg); go('home');
}
function vShEnd(a) {
  var h = shift();
  if (!h || h.v !== a.id) { route = 'home'; return vHome(a); }
  return '<h1>End shift</h1><p>Started <b>' + clk(h.s) + '</b> \u00b7 ' + shDur(h) + ' online</p>' + fld('Odometer now (km)', inp('eo', 'numeric', ' value="' + curOdo(a) + '"')) +
    '<p class="note">Next you add the fares. Hours online and km are filled in for you, and you can still change them.</p>' +
    '<button class="big" onclick="shFin()">Continue to earnings</button><button class="ghost" onclick="go(\'home\')">Back</button><button class="ghost" onclick="shDrop()">Discard this shift</button>';
}
function shFin() {
  var h = shift(), od = num($v('eo')), hr, km = null;
  if (!h) return go('home');
  if (od != null && h.o != null && od < h.o) return alert('The odometer is lower than when you started (' + h.o + ').');
  hr = c2((Date.now() - h.s) / 36e5);
  if (hr > 20 && !confirm('This shift has been running ' + hr + ' hours. Did you forget to end it? Continue anyway?')) return;
  if (od != null && h.o != null) km = c2(od - h.o);
  shd = { date: h.d, hours: hr, km: km, odo: od }; go('eForm');
}
function shDrop() { if (confirm('Discard this shift? Nothing is saved.')) { cfg.sh = null; sv('settings', cfg); go('home'); } }
setInterval(function () { var e = $('shel'), h = shift(); if (e && h) e.textContent = shDur(h); }, 30000);

/* ---------- PIN lock ---------- */
/* A screen lock, not encryption: the PIN is stored only as a salted scrambled value in its own key, and is never put in backup files. */
var lock = ld('lock', null), pk = null, pt = 0;
if (!lock || typeof lock !== 'object' || typeof lock.h !== 'string' || typeof lock.s !== 'string') lock = null;
var PT = { 'in': ['KiloCedi is locked', 'Enter your PIN to continue.'], 'new': ['Choose a PIN', 'Use 4 digits you will remember.'], rep: ['Enter the PIN again', 'This makes sure you typed it right.'] };
function hp(p, s) {
  var a = 0xdeadbeef, b = 0x41c6ce57, t = s + '|' + p, i, r, c;
  for (r = 0; r < 500; r++) for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (a >>> 0).toString(36) + '.' + (b >>> 0).toString(36);
}
function pinOk(p) { return !!lock && hp(p, lock.s) === lock.h; }
function pinWait() { return lock && lock.u > Date.now() ? Math.ceil((lock.u - Date.now()) / 1000) : 0; }
function pinOpen(m, t) { pk = { m: m, b: '', a: '', t: t || '', e: '' }; pinDraw(); }
function pinHide() { pk = null; clearTimeout(pt); var l = $('lock'); l.hidden = true; l.innerHTML = ''; }
function pinDraw() {
  var l = $('lock'), w, i, k = '', d = '', ti, su, ck;
  if (!pk) return;
  try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (x) {}
  clearTimeout(pt);
  ck = pk.m === 'in' || pk.m === 'chk';
  w = ck ? pinWait() : 0;
  if (w) pt = setTimeout(pinDraw, 1000);
  if (pk.m === 'chk') { ti = 'Enter your current PIN'; su = pk.t === 'off' ? 'This turns the PIN lock off.' : 'Then you can choose a new one.'; }
  else { ti = PT[pk.m][0]; su = PT[pk.m][1]; }
  for (i = 0; i < 4; i++) d += '<i class="' + (i < pk.b.length ? 'on' : '') + '"></i>';
  for (i = 1; i <= 10; i++) {
    if (i === 10) k += '<div></div>';
    k += '<button type="button"' + (w ? ' disabled' : '') + ' onclick="pinKey(' + (i % 10) + ')">' + (i % 10) + '</button>';
  }
  k += '<button type="button" class="dl" aria-label="Delete last digit"' + (w ? ' disabled' : '') + ' onclick="pinBack()">Del</button>';
  l.hidden = false;
  l.innerHTML = '<div class="lk" role="dialog" aria-modal="true" aria-labelledby="lkt"><h2 id="lkt">' + ti + '</h2><p class="sub">' + su + '</p>' +
    '<div class="pd" role="img" aria-label="' + pk.b.length + ' of 4 digits entered">' + d + '</div>' +
    '<p class="pmsg" aria-live="polite">' + esc(w ? 'Too many wrong tries. Try again in ' + w + ' seconds.' : pk.e) + '</p><div class="pad">' + k + '</div>' +
    (pk.m === 'in' ? '<button class="ghost" onclick="pinForgot()">Forgot your PIN?</button>' : '<button class="ghost" onclick="pinHide()">Cancel</button>') + '</div>';
}
function pinKey(n) {
  if (!pk || pk.b.length >= 4 || ((pk.m === 'in' || pk.m === 'chk') && pinWait())) return;
  pk.e = ''; pk.b += n; pinDraw();
  if (pk.b.length === 4) setTimeout(pinDone, 150);
}
function pinBack() { if (pk) { pk.b = pk.b.slice(0, -1); pk.e = ''; pinDraw(); } }
function pinDone() {
  if (!pk || pk.b.length !== 4) return;
  var b = pk.b, m = pk.m, s;
  pk.b = '';
  if (m === 'new') { pk.a = b; pk.m = 'rep'; return pinDraw(); }
  if (m === 'rep') {
    if (b !== pk.a) { pk.m = 'new'; pk.a = ''; pk.e = 'The two PINs did not match. Choose your PIN again.'; return pinDraw(); }
    s = uid(); lock = { s: s, h: hp(b, s), f: 0, u: 0 }; sv('lock', lock); pinHide(); return render(1);
  }
  if (!lock) { pinHide(); return render(1); }
  if (!pinOk(b)) {
    lock.f = (lock.f || 0) + 1;
    if (lock.f >= 5) { lock.f = 0; lock.u = Date.now() + 30000; }
    sv('lock', lock); pk.e = 'Wrong PIN. Try again.'; return pinDraw();
  }
  if (lock.f || lock.u) { lock.f = 0; lock.u = 0; sv('lock', lock); }
  if (m === 'in') { pinHide(); if (!FORMS[route]) render(1); return; }
  if (pk.t === 'off') { lock = null; try { localStorage.removeItem(K('lock')); } catch (e) {} pinHide(); return render(1); }
  pk.m = 'new'; pk.e = ''; pinDraw();
}
function pinForgot() { resetAll(1); }
function lockNow() { if (lock && !(pk && pk.m === 'in')) pinOpen('in'); }
function pinHtml() {
  return '<h2>PIN lock</h2><p class="note">' + (lock ? 'PIN lock is on. KiloCedi asks for your PIN each time you open the app or come back to it.' : 'Set a 4-digit PIN so nobody else can see your earnings. KiloCedi will ask for it each time you open the app or come back to it.') + '</p>' +
    (lock ? '<button class="ghost" onclick="pinOpen(\'chk\',\'chg\')">Change PIN</button><button class="ghost" onclick="pinOpen(\'chk\',\'off\')">Turn off PIN lock</button>' : '<button class="ghost" onclick="pinOpen(\'new\')">Set a PIN</button>') +
    '<p class="note">The PIN hides your screen from other people. It does not encrypt the data stored on this phone, and it is not included in backup files. If you forget it, the only way back in is Reset everything, then restoring your backup file.</p>';
}
document.addEventListener('visibilitychange', function () { if (document.hidden) lockNow(); });
window.addEventListener('pageshow', function (e) { if (e.persisted) lockNow(); });
document.addEventListener('keydown', function (e) {
  if (!pk) return;
  if (/^[0-9]$/.test(e.key || '')) pinKey(e.key); else if (e.key === 'Backspace') pinBack();
});

/* ---------- start over and tour ---------- */
function resetAll(f) {
  if (!confirm(f ? 'Forgot your PIN? KiloCedi cannot recover it. The only way back in is to erase ALL KiloCedi data on this phone and start over. You can then restore your backup file, if you have one. Erase everything now?' : 'Erase ALL KiloCedi data on this phone (vehicles, earnings, fuel, expenses and reminders)? Download a backup first if you may want it back. Other apps are not touched.')) return;
  if (!confirm('Last check: this cannot be undone. Erase everything and start over?')) return;
  try {
    var ks = [], i, k;
    for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (k && k.indexOf(PFX) === 0) ks.push(k); }
    ks.forEach(function (x) { localStorage.removeItem(x); });
  } catch (e) {}
  vehicles = []; earnings = []; fuel = []; expenses = []; fixed = []; rems = []; custom = { b: [], m: {}, c: [] };
  cfg = {}; cfgDef(); lock = null; pinHide();
  go('home', 1); tour(0);
}
var TOUR = [
  ['Welcome to KiloCedi', 'Know what every kilometre costs you. This short tour shows you around and takes under a minute.'],
  ['Your vehicle', 'Start by adding your vehicle. Choose its brand and model, or type your own. Its name stays at the top of every screen. Tap the name to switch vehicles or add more. Already used KiloCedi on another phone? Restore your backup file instead of adding a vehicle.'],
  ['The bottom bar', 'Use the bar at the bottom to move around: Home, Earnings, Fuel, Expenses, and More for vehicles, settings and about.'],
  ['Add earnings', 'In Earnings, record money from the ride-hailing app or from your own clients. In quick mode you only type the net amount. Made a mistake? Tap the entry to edit it.'],
  ['Add fuel and expenses', 'Record each fill-up in Fuel: enter any two of litres, price and total, and the third is worked out. Tick Full tank and add your odometer to see your fuel economy. Use Expenses for repairs, parts, car wash, parking and more.'],
  ['Fixed costs and reminders', 'Under More, add fixed costs like phone data so your profit is fair. Add service reminders, for example oil and filter every 7,500 km, and KiloCedi shows on Home when one is due. For insurance and roadworthy, enter the expiry date and KiloCedi warns you before it runs out. When you renew, the cost is spread over the new period.'],
  ['Home', 'Home shows your profit, cost per km and profit per hour for today, this week, this month, or any dates you pick. Tap the eye at the top right to blur your amounts.'],
  ['Shifts', 'Tap Start shift on Home when you begin driving and End shift when you stop. KiloCedi fills in your hours online and km for the earnings entry.'],
  ['Reports', 'Under More, open Reports to see a summary for any week, month or dates you pick, where your money goes, and how each week or month compares. You can also download a report as a spreadsheet.'],
  ['Back up your data', 'Your records live only on this phone. Under More, then Settings, tap Download backup now and then. Home reminds you when a backup is due. If you lose the phone or clear the browser, restore from that file.'],
  ['Lock the app', 'Under More, then Settings, you can set a 4-digit PIN so nobody else can see your earnings. KiloCedi asks for it each time you open the app or come back to it. If you forget it, the only way back in is to reset and restore your backup file, so keep a backup.'],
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
  if (pk) {
    if (pk.m === 'in') { try { history.back(); } catch (x) {} }
    else { pinHide(); try { history.pushState({ k: 1 }, '', '#' + route); } catch (x) {} }
    return;
  }
  var open = !$('tour').hidden, p = open ? route : up();
  if (open) tour(TOUR.length);
  if (p) { try { history.pushState({ k: 1 }, '', '#' + p); } catch (x) {} route = p; render(); }
  else { try { history.back(); } catch (x) {} }
});
if (lock) pinOpen('in');
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
render();
if (!cfg.tour) tour(0);
if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js'); });
