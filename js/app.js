/* FieldPulse SFA demo - one day in the field */
(function () {
  'use strict';

  /* ---------------- shared demo data ---------------- */
  var PRODUCTS = [
    { n: 'ORS Sachet 21g', c: '#12B886', p: 18, code: 'ORS' },
    { n: 'Cough Syrup 100ml', c: '#E8505B', p: 92, code: 'CS' },
    { n: 'Pain Balm 10g', c: '#F5A524', p: 45, code: 'PB' },
    { n: 'Multivitamin 30s', c: '#3F55C6', p: 160, code: 'MV' },
    { n: 'Antiseptic 500ml', c: '#0E1B4D', p: 210, code: 'AS' }
  ];
  var FP = window.FP = {
    qty: [24, 12, 36, 6, 10],
    stock: [ // ASM entry for Awadh Medico Stockist
      { o: 420, r: 300, c: 260 },
      { o: 180, r: 120, c: 96 },
      { o: 260, r: 200, c: 150 },
      { o: 90, r: 60, c: 44 },
      { o: 75, r: 50, c: 38 }
    ],
    listeners: [],
    on: function (fn) { this.listeners.push(fn); },
    emit: function () { var s = this; this.listeners.forEach(function (fn) { fn(s); }); },
    secUnits: function (i) { var r = this.stock[i]; return Math.max(0, r.o + r.r - r.c); },
    secValue: function () { var t = 0, s = this; this.stock.forEach(function (r, i) { t += s.secUnits(i) * PRODUCTS[i].p; }); return t; },
    closingUnits: function () { return this.stock.reduce(function (a, r) { return a + r.c; }, 0); }
  };

  var inr = function (n) { return '₹' + Math.round(n).toLocaleString('en-IN'); };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }

  /* ---------------- phone screens ---------------- */
  var ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>',
    attendance: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="3"/><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/></svg>',
    visit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg>',
    order: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 4h2l2.4 11h11l2-8H6.2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg>',
    stock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 7l9-4 9 4-9 4z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></svg>',
    reminders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>'
  };
  var NAV = ['home', 'attendance', 'visit', 'order', 'stock', 'reminders'];
  var NAVLBL = { home: 'Home', attendance: 'Attend', visit: 'Visit', order: 'Order', stock: 'Stock', reminders: 'Follow' };

  function head(title, sub, time, right) {
    return '<div class="app-h"><div class="sb"><span>' + time + '</span><span>4G &#9679;&#9679;&#9679; 82%</span></div>' +
      '<div class="row"><div><h4>' + title + '</h4><small>' + sub + '</small></div>' + (right || '<div class="av">RV</div>') + '</div></div>';
  }

  var SCREENS = {
    home: function () {
      var beat = [
        ['&#10003;', 'done', 'Sharma General Store', 'Aminabad &middot; visit', '09:40'],
        ['&#10003;', 'done', 'City Care Medical', 'Aminabad &middot; order', '10:15'],
        ['3', '', 'Gupta Kirana', 'Nazirabad &middot; follow-up', '11:00'],
        ['4', '', 'Awadh Medico Stockist', 'Chowk &middot; stock entry', '14:00'],
        ['5', '', 'New Life Pharmacy', 'Hazratganj &middot; call', '15:30'],
        ['6', '', 'Verma Traders', 'Aliganj &middot; visit', '16:30']
      ];
      return head('Good morning, Rahul', 'Sales Officer &middot; Beat: Aminabad - Chowk', '09:00') +
        '<div class="app-body"><div class="stat3"><div><b>2/9</b><small>visits</small></div><div><b>&#8377;12.4k</b><small>orders</small></div><div><b>3</b><small>follow-ups</small></div></div>' +
        '<div class="tile"><div class="tile-h">Today\'s beat <span>9 outlets</span></div>' +
        beat.map(function (b) { return '<div class="beat"><i class="' + b[1] + '">' + b[0] + '</i><div><b>' + b[2] + '</b><br><small>' + b[3] + '</small></div><em>' + b[4] + '</em></div>'; }).join('') +
        '</div><div class="tile"><div class="tile-h">Month target <span>Nov 2026</span></div><div style="height:8px;background:#EEF1FB;border-radius:5px;overflow:hidden"><div style="width:68%;height:100%;background:linear-gradient(90deg,#F5A524,#12B886)"></div></div><small style="color:#4A5275;font-size:10.5px">&#8377;3.4L of &#8377;5L achieved &middot; 68%</small></div></div>';
    },
    attendance: function () {
      return head('Attendance', 'Mon, 30 Nov &middot; Shift 09:00 - 18:30', '09:05') +
        '<div class="app-body" style="text-align:center"><div class="selfie"></div><small style="color:#4A5275">Selfie captured &middot; face matched</small>' +
        '<div class="minimap" style="margin-top:12px"><svg viewBox="0 0 260 110"><rect width="260" height="110" fill="#E8EEF9"/><path d="M-10 80 C40 60 80 95 130 70 S220 40 270 55" stroke="#BBD3F5" stroke-width="14" fill="none"/><path d="M0 30h260M70 0v110M180 0v110M0 95h260" stroke="#fff" stroke-width="5"/><path d="M20 0l60 110M150 0l40 110" stroke="#fff" stroke-width="3"/><circle cx="128" cy="44" r="22" fill="#F5A524" opacity=".18"/><circle cx="128" cy="44" r="7" fill="#F5A524" stroke="#fff" stroke-width="3"/></svg></div>' +
        '<div class="gps"><span>26.8467&deg; N, 80.9462&deg; E</span><span>&plusmn; 8 m</span></div>' +
        '<button class="btn-app sun btn-checkin">Check in now</button>' +
        '<div class="checked"><div class="big-tick">&#10003;</div><b>Checked in at <span class="in-time mono">09:05 AM</span></b><br><small style="color:#4A5275">Aminabad, Lucknow &middot; on time</small></div>' +
        '<div class="tile" style="margin-top:12px;text-align:left"><div class="tile-h">This week <span>5 days</span></div><div style="display:flex;gap:6px">' +
        ['M', 'T', 'W', 'T', 'F', 'S'].map(function (d, i) { return '<span class="chip ' + (i < 5 ? 'ok' : '') + '" style="flex:1;text-align:center">' + d + '</span>'; }).join('') + '</div></div></div>';
    },
    visit: function () {
      return head('Sharma General Store', 'Aminabad &middot; Retailer &middot; A-class', '10:30', '<div class="av" style="background:#fff">SG</div>') +
        '<div class="app-body"><div class="seg"><button class="on">Visit</button><button>Call</button><button>Follow-up</button></div>' +
        '<div class="field"><label>Contact person</label><div class="in">Mr. Anil Sharma &middot; Owner</div></div>' +
        '<div class="field"><label>Notes</label><textarea class="in" rows="2">Wants 10+1 scheme on balm. Shelf space near counter given.</textarea></div>' +
        '<div class="field"><label>Next follow-up</label><input class="in" type="date" value="2026-12-04"></div>' +
        '<div class="field"><label>Location</label><div class="in" style="display:flex;justify-content:space-between"><span>&#128205; Aminabad Rd, Lucknow</span><span class="chip ok">GPS</span></div></div>' +
        '<div class="field"><label>Photos &amp; documents</label><div class="thumbs"><span style="background-image:url(assets/img/kirana.jpg)"></span><span style="background-image:url(assets/img/supermart.jpg)"></span><span class="add">+</span></div>' +
        '<div class="doc" style="margin-top:6px"><b>PDF</b> scheme-letter-nov.pdf <span style="margin-left:auto;color:#4A5275">240 KB</span></div></div>' +
        '<div class="field"><label>Customer signature</label><div class="sig"><canvas></canvas><div class="sig-line"></div><div class="sig-hint">Sign here</div><button class="clear">Clear</button></div></div>' +
        '<button class="btn-app btn-save">Save visit</button></div>';
    },
    order: function () {
      return head('New order', 'City Care Medical &middot; Aminabad', '12:00', '<div class="av" style="background:#fff">CC</div>') +
        '<div class="app-body" style="padding-bottom:90px"><div class="tile"><div class="tile-h">Products <span class="chip warn">Scheme: Balm 10+1</span></div>' +
        PRODUCTS.map(function (p, i) {
          return '<div class="prod"><span class="pi" style="background:' + p.c + '">' + p.code + '</span><div><b>' + p.n + '</b><br><small>' + inr(p.p) + ' / unit</small></div>' +
            '<div class="step" data-i="' + i + '"><button data-d="-1">&minus;</button><b>' + FP.qty[i] + '</b><button data-d="1">+</button></div></div>';
        }).join('') + '</div><div class="tile"><div class="tile-h">Supply from <span>Awadh Medico Stockist</span></div><small style="color:#4A5275">Delivery: tomorrow &middot; Payment: 15 days credit</small></div></div>' +
        '<div class="total"><div><small>Order total</small><b class="tot">' + inr(orderTotal()) + '</b></div><button class="btn-place">Place order</button></div>';
    },
    stock: function () {
      return head('Stock entry', 'Awadh Medico Stockist &middot; Chowk', '14:00', '<div class="av">IK</div>') +
        '<div class="app-body"><div class="tile"><div class="tile-h">Monthly stock <span>ASM: Imran K.</span></div><table class="stk"><thead><tr><th>SKU</th><th>Open</th><th>Rcvd</th><th>Close</th><th>Sold</th></tr></thead><tbody>' +
        FP.stock.map(function (r, i) {
          return '<tr><td>' + PRODUCTS[i].code + '</td><td>' + r.o + '</td><td>' + r.r + '</td><td><input inputmode="numeric" data-i="' + i + '" value="' + r.c + '"></td><td class="sec" data-sec="' + i + '">' + FP.secUnits(i) + '</td></tr>';
        }).join('') + '</tbody></table>' +
        '<div class="sec-total"><span>Secondary sales<br><small style="opacity:.7;font-size:10px">auto: open + rcvd - close</small></span><b class="sec-val">' + inr(FP.secValue()) + '</b></div></div>' +
        '<button class="btn-app sun btn-stock">Submit for stockist</button></div>';
    },
    reminders: function () {
      var rows = [
        ['od', 'Yest', 'Gupta Kirana', 'Collect payment &#8377;4,200', '&#9742;'],
        ['', '16:30', 'Verma Traders', 'Show new balm display', '&#10148;'],
        ['', '17:15', 'New Life Pharmacy', 'Confirm cough syrup order', '&#9742;'],
        ['', 'Fri', 'Sharma General Store', '10+1 scheme follow-up', '&#10148;'],
        ['', 'Sat', 'Awadh Medico Stockist', 'Month-end stock count', '&#10148;']
      ];
      return head('Follow-ups', '1 overdue &middot; 2 today &middot; 2 upcoming', '16:00') +
        '<div class="app-body"><div class="seg"><button class="on">Today</button><button>Overdue</button><button>Upcoming</button></div><div class="tile">' +
        rows.map(function (r) { return '<div class="rem"><span class="when ' + r[0] + '">' + r[1] + '</span><div><b>' + r[2] + '</b><br><small>' + r[3] + '</small></div><span class="act">' + r[4] + '</span></div>'; }).join('') +
        '</div><div class="tile" style="background:#FFF8EA"><div class="tile-h">Tip</div><small style="color:#4A5275">Every follow-up date saved in a visit shows up here and as a phone reminder.</small></div></div>';
    }
  };

  function orderTotal() { var t = 0; FP.qty.forEach(function (q, i) { t += q * PRODUCTS[i].p; }); return t; }

  function render(screenEl, name) {
    screenEl.dataset.screen = name;
    screenEl.classList.remove('is-in');
    var html = SCREENS[name]();
    if (screenEl.dataset.nav) {
      html += '<div class="bottom-nav">' + NAV.map(function (n) { return '<button data-go="' + n + '" class="' + (n === name ? 'on' : '') + '">' + ICON[n] + NAVLBL[n] + '</button>'; }).join('') + '</div>';
    }
    screenEl.innerHTML = html;
    screenEl.classList.remove('screen-in'); void screenEl.offsetWidth; screenEl.classList.add('screen-in');
    bind(screenEl, name);
  }

  function bind(el, name) {
    $$('.seg', el).forEach(function (seg) {
      seg.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        $$('button', seg).forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
    $$('.bottom-nav button', el).forEach(function (b) {
      b.addEventListener('click', function () { render(el, b.dataset.go); syncTabs(b.dataset.go); });
    });
    if (name === 'attendance') {
      $('.btn-checkin', el).addEventListener('click', function () {
        el.classList.add('is-in');
        if (window.gsap) gsap.from($('.big-tick', el), { scale: 0, rotate: -90, duration: .6, ease: 'back.out(2)' });
        toast('Checked in with selfie + GPS');
      });
    }
    if (name === 'visit') {
      initSig($('.sig', el));
      $('.btn-save', el).addEventListener('click', function () { toast('Visit saved · follow-up set for Fri, 4 Dec'); });
    }
    if (name === 'order') {
      $$('.step', el).forEach(function (st) {
        st.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          var i = +st.dataset.i; FP.qty[i] = Math.max(0, FP.qty[i] + (+b.dataset.d));
          $('b', st).textContent = FP.qty[i];
          var tot = $('.tot', el), from = { v: parseInt(tot.textContent.replace(/\D/g, ''), 10) || 0 };
          if (window.gsap) gsap.to(from, { v: orderTotal(), duration: .5, ease: 'power2.out', onUpdate: function () { tot.textContent = inr(from.v); } });
          else tot.textContent = inr(orderTotal());
        });
      });
      $('.btn-place', el).addEventListener('click', function () { toast('Order ' + inr(orderTotal()) + ' sent to Awadh Medico Stockist'); });
    }
    if (name === 'stock') {
      $$('.stk input', el).forEach(function (inp) {
        inp.addEventListener('input', function () {
          var i = +inp.dataset.i, v = parseInt(inp.value.replace(/\D/g, ''), 10);
          var r = FP.stock[i]; if (isNaN(v)) v = 0; v = Math.min(v, r.o + r.r);
          r.c = v; FP.emit();
        });
        inp.addEventListener('blur', function () { inp.value = FP.stock[+inp.dataset.i].c; });
      });
      $('.btn-stock', el).addEventListener('click', function () { toast('Stock saved · secondary sales ' + inr(FP.secValue())); });
    }
  }

  // keep every stock screen + dashboard in sync
  FP.on(function () {
    $$('.phone-screen[data-screen="stock"]').forEach(function (el) {
      FP.stock.forEach(function (r, i) {
        var inp = $('input[data-i="' + i + '"]', el); if (inp && document.activeElement !== inp) inp.value = r.c;
        var s = $('[data-sec="' + i + '"]', el); if (s) s.textContent = FP.secUnits(i);
      });
      var sv = $('.sec-val', el); if (sv) sv.textContent = inr(FP.secValue());
    });
  });

  /* signature pad */
  function initSig(box) {
    var cv = $('canvas', box), ctx = cv.getContext('2d'), hint = $('.sig-hint', box), drawing = false, last = null;
    function size() {
      var r = cv.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      if (!r.width) return;
      cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0E1B4D';
    }
    size(); window.addEventListener('resize', size);
    function pt(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) { if (!cv.width) size(); drawing = true; last = pt(e); hint.style.opacity = 0; cv.setPointerCapture(e.pointerId); e.preventDefault(); });
    cv.addEventListener('pointermove', function (e) {
      if (!drawing) return; var p = pt(e);
      ctx.beginPath(); ctx.moveTo(last.x, last.y);
      ctx.quadraticCurveTo(last.x, last.y, (last.x + p.x) / 2, (last.y + p.y) / 2); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { cv.addEventListener(ev, function () { drawing = false; }); });
    $('.clear', box).addEventListener('click', function () { ctx.clearRect(0, 0, cv.width, cv.height); hint.style.opacity = 1; });
  }

  $$('.phone-screen').forEach(function (el) { render(el, el.dataset.screen); });

  /* try-the-app tabs */
  var tryScreen = $('#tryPhone .phone-screen');
  function syncTabs(name) { $$('#tryTabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.go === name); }); }
  $$('#tryTabs button').forEach(function (b) { b.addEventListener('click', function () { render(tryScreen, b.dataset.go); syncTabs(b.dataset.go); }); });

  /* ---------------- hero ticker ---------------- */
  var EVENTS = [
    ['09:00:12', 'Rahul V.', 'checked in', 'Aminabad'], ['09:01:40', 'Neha S.', 'checked in', 'Gomti Nagar'],
    ['09:02:05', 'Imran K. (ASM)', 'checked in', 'Chowk'], ['09:40:33', 'Rahul V.', 'visit saved', 'Sharma General Store'],
    ['10:15:09', 'Rahul V.', 'order ₹12,480', 'City Care Medical'], ['10:22:51', 'Sana R.', 'follow-up set', 'Alambagh'],
    ['11:05:18', 'Arvind P.', 'photo + signature', 'Indira Nagar'], ['14:02:44', 'Imran K. (ASM)', 'stock entry', 'Awadh Medico Stockist']
  ];
  var tk = EVENTS.map(function (e) { return '<span>' + e[0] + ' &nbsp;<b>' + e[1] + '</b> <i>' + e[2] + '</i> &middot; ' + e[3] + '</span>'; }).join('');
  $('#ticker').innerHTML = tk + tk;

  /* ---------------- dashboard ---------------- */
  var ROLES = {
    admin: { kpi: [['Present today', '46/50', '92% attendance', ''], ['Visits', '212', '+18 vs avg', ''], ['Orders', '₹3.84L', '+12% vs last Mon', ''], ['Overdue follow-ups', '7', '-3 vs yesterday', 'down']] },
    asm: { kpi: [['My team present', '11/12', 'Chowk - Aminabad', ''], ['Team visits', '58', 'top team today', ''], ['Team orders', '₹1.12L', '+9%', ''], ['Stockists updated', '4/5', '1 pending', 'down']] },
    staff: { kpi: [['Check-in', '09:05', 'on time', ''], ['My visits', '9/9', 'beat complete', ''], ['My orders', '₹31.6k', '68% of target', ''], ['Follow-ups', '3', '1 overdue', 'down']] }
  };
  function kpis(role) {
    $('#kpis').innerHTML = ROLES[role].kpi.map(function (k) { return '<div class="kpi"><small>' + k[0] + '</small><b>' + k[1] + '</b><em class="' + k[3] + '">' + k[2] + '</em></div>'; }).join('');
  }
  kpis('admin');
  $$('.role-switch button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.role-switch button').forEach(function (x) { x.classList.toggle('on', x === b); });
      kpis(b.dataset.role);
      if (window.gsap) gsap.from('.kpi', { y: 10, opacity: 0, stagger: .06, duration: .4 });
    });
  });

  var ASMS = [['Imran K.', 58], ['Neha S.', 52], ['Arvind P.', 44], ['Sana R.', 33], ['Vikas T.', 25]];
  $('#bars').innerHTML = ASMS.map(function (a, i) { return '<div class="bar ' + (i === 0 ? 'top' : '') + '"><span>' + a[0] + '</span><div class="track"><div class="fill" data-w="' + (a[1] / 60 * 100) + '"></div></div><b>' + a[1] + '</b></div>'; }).join('');

  var OTHER = [
    ['Gomti Distributors', 'Distributor', 1840, 1200, 1410],
    ['Lucknow C&amp;F Depot', 'C&amp;F', 6200, 4000, 5300],
    ['Alambagh Pharma Agency', 'Stockist', 640, 380, 690],
    ['Indira Medi Stockist', 'Stockist', 520, 300, 410]
  ];
  function stockTable() {
    var mine = FP.stock.reduce(function (a, r) { a[0] += r.o; a[1] += r.r; a[2] += r.c; return a; }, [0, 0, 0]);
    var rows = [['Awadh Medico Stockist', 'Stockist', mine[0], mine[1], mine[2], FP.secValue(), true]].concat(OTHER.map(function (o) {
      return [o[0], o[1], o[2], o[3], o[4], (o[2] + o[3] - o[4]) * 74, false];
    }));
    $('#stockTable').innerHTML = '<thead><tr><th>Party</th><th>Type</th><th>Opening</th><th>Received</th><th>Closing</th><th>Sec. sales</th><th>Status</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var ratio = r[4] / (r[2] + r[3]);
        var st = ratio < .25 ? '<span class="chip bad">Low stock</span>' : ratio > .6 ? '<span class="chip warn">Slow moving</span>' : '<span class="chip ok">Healthy</span>';
        return '<tr' + (r[6] ? ' style="background:#FFF8EA"' : '') + '><td>' + r[0] + (r[6] ? ' <span class="chip warn">live</span>' : '') + '</td><td>' + r[1] + '</td><td>' + r[2] + '</td><td>' + r[3] + '</td><td>' + r[4] + '</td><td>' + inr(r[5]) + '</td><td>' + st + '</td></tr>';
      }).join('') + '</tbody>';
    stockTable.rows = rows;
  }
  stockTable(); FP.on(stockTable);

  $('#exportBtn').addEventListener('click', function () {
    var csv = 'Party,Type,Opening,Received,Closing,Secondary sales (INR)\n' + stockTable.rows.map(function (r) {
      return [r[0].replace('&amp;', '&'), r[1].replace('&amp;', '&'), r[2], r[3], r[4], Math.round(r[5])].join(',');
    }).join('\n');
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'fieldpulse-stock-report.csv'; a.click();
    toast('Report exported (opens in Excel)');
  });

  // team map
  (function map() {
    var svg = $('#teamMap'), NS = 'http://www.w3.org/2000/svg', h = '';
    h += '<rect width="400" height="260" fill="#EEF2FB"/>';
    h += '<path d="M-10 70 C60 40 110 120 170 105 S260 30 320 70 S380 150 420 130" stroke="#BBD3F5" stroke-width="16" fill="none" stroke-linecap="round"/>';
    h += '<g stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"><ellipse cx="200" cy="140" rx="150" ry="100"/><path d="M200 0v260M0 150h400M60 20l280 220M340 20L80 250"/></g>';
    var areas = [['Chowk', 120, 70], ['Aminabad', 175, 130], ['Hazratganj', 230, 118], ['Gomti Nagar', 320, 105], ['Alambagh', 140, 215], ['Indira Nagar', 300, 40], ['Aliganj', 205, 50]];
    areas.forEach(function (a) { h += '<text x="' + a[1] + '" y="' + (a[2] - 14) + '" font-size="9" font-family="Inter" fill="#4A5275" text-anchor="middle">' + a[0] + '</text>'; });
    var seed = 7; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 46; i++) {
      var a = areas[i % areas.length], x = a[1] + (rnd() - .5) * 54, y = a[2] + (rnd() - .5) * 34 + 4;
      h += '<circle class="mdot" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="' + (i % 9 === 0 ? '#F5A524' : '#0E1B4D') + '" stroke="#fff" stroke-width="1.5"/>';
    }
    for (var j = 0; j < 4; j++) { var b = areas[(j * 3 + 1) % areas.length]; h += '<circle class="mdot" cx="' + (b[1] + 30) + '" cy="' + (b[2] + 18) + '" r="4" fill="#E8505B" stroke="#fff" stroke-width="1.5"/>'; }
    h += '<g font-size="8.5" font-family="Inter" fill="#4A5275"><circle cx="16" cy="246" r="4" fill="#0E1B4D"/><text x="24" y="249">Staff</text><circle cx="62" cy="246" r="4" fill="#F5A524"/><text x="70" y="249">ASM</text><circle cx="104" cy="246" r="4" fill="#E8505B"/><text x="112" y="249">Absent / off-beat</text></g>';
    svg.innerHTML = h;
  })();

  // follow-up notifications
  var NOTIFS = [
    ['Follow-up in 30 min', 'Verma Traders &middot; show balm display'],
    ['Overdue: payment', 'Gupta Kirana &middot; &#8377;4,200 pending'],
    ['Manager note', 'Push cough syrup at New Life Pharmacy']
  ];
  $('#notifs').innerHTML = NOTIFS.map(function (n) { return '<div class="notif"><span class="ic">' + ICON.reminders.replace('currentColor', '#F5A524') + '</span><div><small>FieldPulse &middot; now</small><b>' + n[0] + '</b><br>' + n[1] + '</div></div>'; }).join('');

  /* ---------------- scroll story (GSAP) ---------------- */
  if (!window.gsap || !window.ScrollTrigger) { $$('[data-count]').forEach(function (e) { e.textContent = e.dataset.count; }); return; }
  gsap.registerPlugin(ScrollTrigger);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // day clock + sun arc
  var sun = $('#sun'), clock = $('#clock'), label = $('#clockLabel'), sunT = { t: 0.02 };
  function placeSun() { var t = sunT.t, u = 1 - t; sun.setAttribute('cx', (u * u * 6 + 2 * u * t * 60 + t * t * 114).toFixed(1)); sun.setAttribute('cy', (u * u * 36 + 2 * u * t * -14 + t * t * 36).toFixed(1)); }
  placeSun();
  var topbar = $('#topbar');
  $$('[data-time]').forEach(function (sec) {
    ScrollTrigger.create({
      trigger: sec, start: 'top 45%', end: 'bottom 45%',
      onToggle: function (self) {
        if (!self.isActive) return;
        if (clock.textContent !== sec.dataset.time) {
          gsap.fromTo(clock, { y: -8, opacity: 0 }, { y: 0, opacity: 1, duration: .35 });
          clock.textContent = sec.dataset.time; label.textContent = sec.dataset.label;
        }
        gsap.to(sunT, { t: +sec.dataset.sun, duration: .9, ease: 'power2.inOut', onUpdate: placeSun });
        var night = sec.id === 'stock' || sec.id === 'manager';
        sun.style.fill = night ? '#FFE9B0' : '';
      }
    });
  });
  ScrollTrigger.create({
    trigger: document.body, start: 0, end: 'max',
    onUpdate: function () {
      var y = window.scrollY, h = window.innerHeight;
      var dark = ['stock', 'manager'].some(function (id) { var r = $('#' + id).getBoundingClientRect(); return r.top < 60 && r.bottom > 60; });
      topbar.classList.toggle('dark', dark);
      topbar.classList.toggle('solid', !dark && y > h * .8);
    }
  });

  if (reduce) { $$('[data-count]').forEach(function (e) { e.textContent = e.dataset.count; }); return; }

  // hero intro: dawn breaks
  var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.hero-bg img', { scale: 1.3, filter: 'brightness(.4) saturate(.6)', duration: 2.4, ease: 'power2.out' })
    .from('.hero .eyebrow', { y: 20, opacity: 0, duration: .6 }, .3)
    .from('.hero h1', { y: 40, opacity: 0, duration: .9 }, .45)
    .from('.hero .lead', { y: 20, opacity: 0, duration: .7 }, .7)
    .from('.hero-stats > div', { y: 20, opacity: 0, stagger: .1, duration: .6 }, .85)
    .from('#heroPhone', { y: 120, rotate: 6, opacity: 0, duration: 1.2 }, .5)
    .from('.fc1', { x: -40, opacity: 0, duration: .7, ease: 'back.out(1.6)' }, 1.3)
    .from('.fc2', { x: 40, opacity: 0, duration: .7, ease: 'back.out(1.6)' }, 1.6)
    .from('.scroll-cue', { opacity: 0, duration: .6 }, 1.6);
  $$('[data-count]').forEach(function (e) {
    var o = { v: 0 };
    tl.to(o, { v: +e.dataset.count, duration: 1.8, ease: 'power2.out', onUpdate: function () { e.textContent = Math.round(o.v); } }, 1);
  });
  gsap.to('.hero-bg img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('#heroPhone', { y: -60, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // chapters: copy rises, phone arrives like it's pulled from a pocket
  $$('.chapter, .try').forEach(function (sec) {
    var st = { trigger: sec, start: 'top 72%' };
    gsap.from($$('.chapter-copy > *', sec), { y: 30, opacity: 0, stagger: .08, duration: .7, ease: 'power3.out', scrollTrigger: st });
    gsap.from($$('.phone', sec), { y: 90, rotate: sec.querySelector('.reverse') ? -5 : 5, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: st });
  });
  $$('.parallax').forEach(function (img) {
    gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });
  gsap.from('.side-photo', { x: -60, rotate: -10, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '#order', start: 'top 70%' } });

  // check-in auto demo when the attendance phone is in view
  ScrollTrigger.create({
    trigger: '#attendance .phone', start: 'top 40%', once: true,
    onEnter: function () { var s = $('#attendance .phone-screen'); setTimeout(function () { if (!s.classList.contains('is-in')) $('.btn-checkin', s).click(); }, 1400); }
  });

  // follow-up notifications slide in one by one
  gsap.from('.notif', { x: 80, opacity: 0, stagger: .5, duration: .7, ease: 'back.out(1.4)', scrollTrigger: { trigger: '#followups', start: 'top 55%' } });

  // stock head
  gsap.from('.stock-head > *', { y: 30, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '#stock', start: 'top 70%' } });
  gsap.from('.stock-side', { x: 60, opacity: 0, duration: 1, scrollTrigger: { trigger: '#stock', start: 'top 55%' } });

  // manager: the browser opens like the office screen at dusk
  gsap.from('.manager-head > *', { y: 30, opacity: 0, stagger: .1, duration: .8, scrollTrigger: { trigger: '#manager', start: 'top 70%' } });
  gsap.from('#dashboard', { y: 80, rotateX: 14, scale: .94, opacity: 0, duration: 1.2, ease: 'power3.out', transformPerspective: 1400, scrollTrigger: { trigger: '#dashboard', start: 'top 85%' } });
  ScrollTrigger.create({
    trigger: '#dashboard', start: 'top 60%', once: true,
    onEnter: function () {
      gsap.from('.kpi', { y: 16, opacity: 0, stagger: .08, duration: .5 });
      $$('.bar .fill').forEach(function (f, i) { gsap.to(f, { width: f.dataset.w + '%', duration: 1.1, delay: .2 + i * .08, ease: 'power3.out' }); });
      gsap.from('.mdot', { scale: 0, transformOrigin: 'center', stagger: { each: .025, from: 'random' }, duration: .4, ease: 'back.out(3)' });
      gsap.from('.dtable tbody tr', { x: -12, opacity: 0, stagger: .06, duration: .4, delay: .4 });
    }
  });
  gsap.to('.manager-bg img', { yPercent: 10, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '#manager', start: 'top bottom', end: 'bottom top', scrub: true } });

  // tomorrow: timeline fills like the next day's plan
  var vertical = window.matchMedia('(max-width:860px)').matches;
  var fill = { duration: 1.6, ease: 'power2.inOut', scrollTrigger: { trigger: '.timeline', start: 'top 80%' } };
  fill[vertical ? 'height' : 'width'] = '100%';
  gsap.to('#tlFill', fill);
  gsap.from('.deliver-card', { y: 40, opacity: 0, stagger: .12, duration: .8, scrollTrigger: { trigger: '.deliver', start: 'top 80%' } });
})();
