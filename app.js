/* KiloCedi 1.0.0 - Stage 1. Plain JavaScript (var and functions) for older phones. */
var VER = '1.0.0', PFX = 'kilocedi-', SFX = '-v1';
function K(n) { return PFX + n + SFX; }
function ld(n, d) { try { var s = localStorage.getItem(K(n)); return s ? JSON.parse(s) : d; } catch (e) { return d; } }
function sv(n, v) {
  try { localStorage.setItem(K(n), JSON.stringify(v)); return true; }
  catch (e) { alert('Storage is full or blocked, so this change may not be saved. Free some space or try another browser.'); return false; }
}
function arr(x) { return Array.isArray(x) ? x : []; }
var vehicles = arr(ld('vehicles', [])), earnings = arr(ld('earnings', [])), fuel = arr(ld('fuel', []));
var cfg = ld('settings', null);
if (!cfg || typeof cfg !== 'object') cfg = {};
cfg.dv = 1; cfg.cur = cfg.cur || 'GH\u20b5'; cfg.per = cfg.per || 'today'; cfg.hide = !!cfg.hide;
var route = 'home', typed = [];
var FT = { petrol: 'Petrol', diesel: 'Diesel', lpg: 'LPG', other: 'Other' };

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
  mine(fuel, a).concat(mine(earnings, a)).forEach(function (r) { if (r.odo != null && r.date < d && r.odo > m) m = r.odo; });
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
  h += '<div class="qa"><button class="big" onclick="go(\'fForm\')">+ Add fuel</button><button class="big" onclick="go(\'eForm\')">+ Add earnings</button></div>';
  h += '<div class="grid">' +
    card('Net profit', sg(s.profit), (s.profit < 0 ? 'out' : 'in') + ' amt', 1) +
    card('Net earnings', '+ ' + M(s.net), 'in amt') + card('Running costs', '\u2212 ' + M(s.cost), 'out') +
    card('Km driven', s.km ? s.km + ' km' : '\u2014') + card('Hours online', s.hrs ? s.hrs + ' h' : '\u2014') +
    card('Cost per km', s.cpk == null ? '\u2014' : M(s.cpk)) + card('Profit per hour', s.pph == null ? '\u2014' : sg(s.pph), 'amt') +
    card('Fuel economy (all fill-ups)', e ? c2(e.kpl) + ' km/L \u00b7 ' + c2(e.l100) + ' L/100 km' : 'Not enough data yet', '', 1) + '</div>';
  if (!mine(earnings, a).length && !mine(fuel, a).length) h += '<p class="empty">Nothing recorded for ' + esc(a.name) + ' yet. Add your first earnings or fuel above.</p>';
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
      '<div class="sub">' + FT[v.fuel] + ' \u00b7 starts at ' + v.odo0 + ' km</div></div>' +
      (v.arch ? '<button class="sm" onclick="vAct(\'' + v.id + '\',\'r\')">Restore</button><button class="sm" onclick="vAct(\'' + v.id + '\',\'d\')">Delete</button>'
        : (on ? '' : '<button class="sm" onclick="useV(\'' + v.id + '\')">Use</button>') + '<button class="sm" onclick="vAct(\'' + v.id + '\',\'a\')">Archive</button>') + '</div>';
  });
  return h + '<button class="big" onclick="go(\'vForm\')">+ Add vehicle</button>';
}
function vVForm() {
  return '<h1>' + (vehicles.length ? 'Add vehicle' : 'Welcome to KiloCedi') + '</h1>' +
    (vehicles.length ? '' : '<p>Know what every kilometre costs you. Start by adding your vehicle. You can add more later.</p>') +
    fld('Name or nickname', '<input type="text" id="vn" maxlength="40" autocomplete="off">') +
    fld('Fuel type', '<select id="vf"><option value="petrol">Petrol</option><option value="diesel">Diesel</option><option value="lpg">LPG</option><option value="other">Other</option></select>') +
    fld('Starting odometer (km)', inp('vo', 'numeric')) +
    '<button class="big" onclick="saveV()">Save vehicle</button>' + (vehicles.length ? '<button class="ghost" onclick="go(\'veh\')">Cancel</button>' : '');
}
function vAbout() {
  return '<h1>About KiloCedi</h1><p>Know what every kilometre costs you.</p><p>Version ' + VER + ' (Stage 1). Made for Selasi Yaw Gbodzi.</p>' +
    '<p class="note">All your data stays on this phone, in this browser. There is no account, no tracking and nothing is sent anywhere. Use the same browser each time, and keep a backup once backups arrive in a later stage.</p>';
}
var VIEWS = { home: vHome, earn: vEarn, eForm: vEForm, fuel: vFuel, fForm: vFForm, veh: vVeh, vForm: vVForm, about: vAbout };

function render() {
  var a = act();
  if (!a && route !== 'vForm') route = 'vForm';
  $('vehBtn').textContent = a ? a.name + ' \u25be' : 'KiloCedi';
  document.body.className = cfg.hide ? 'hide' : '';
  $('view').innerHTML = VIEWS[route](a);
  window.scrollTo(0, 0);
}
function go(r) { route = r; render(); }
function menu() { $('menu').classList.toggle('open'); $('scrim').hidden = !$('scrim').hidden; }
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
  sv('earnings', earnings); go('earn');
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
  sv('fuel', fuel); go('fuel');
}
function saveV() {
  var n = $v('vn').trim(), o = num($v('vo'));
  if (!n) return alert('Give your vehicle a name.');
  var v = { id: uid(), name: n, fuel: $v('vf'), odo0: o == null ? 0 : o, arch: false };
  vehicles.push(v); cfg.active = v.id; sv('vehicles', vehicles); sv('settings', cfg); go('home');
}
function del(n, id) {
  if (!confirm('Delete this entry?')) return;
  if (n === 'earnings') { earnings = earnings.filter(function (r) { return r.id !== id; }); sv('earnings', earnings); }
  else { fuel = fuel.filter(function (r) { return r.id !== id; }); sv('fuel', fuel); }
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
    earnings = earnings.filter(function (r) { return r.v !== id; }); fuel = fuel.filter(function (r) { return r.v !== id; });
    sv('earnings', earnings); sv('fuel', fuel);
  }
  sv('vehicles', vehicles); render();
}

render();
if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js'); });
