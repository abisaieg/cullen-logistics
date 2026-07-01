/* ============================================================
   Cullen Logistics Corp. — Interactions
   ============================================================ */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1) WORLD DOT MAP + ANIMATED SHIPPING ROUTES
     Equirectangular grid: 60 cols x 30 rows.
     Projection:  x = ((lon+180)/6)*10 ,  y = ((84-lat)/5)*10
     --------------------------------------------------------- */
  var CELL = 10, COLS = 60, ROWS = 30;

  // Land mask: for each row, inclusive [startCol, endCol] ranges.
  var LAND = [
    [[10,13],[23,25]],[[6,14],[22,27],[42,55]],[[4,16],[22,28],[33,59]],
    [[2,17],[23,27],[31,59]],[[2,18],[24,26],[30,59]],[[3,19],[29,59]],
    [[4,20],[29,59]],[[5,21],[29,59]],[[6,21],[30,58]],[[7,21],[30,56]],
    [[8,19],[28,53]],[[10,18],[27,52]],[[12,18],[27,51]],[[14,18],[27,50]],
    [[15,19],[27,41],[45,51]],[[17,21],[28,40],[48,53]],[[17,23],[29,39],[48,54]],
    [[17,24],[30,39],[49,54]],[[17,24],[31,39],[50,54]],[[17,24],[32,40],[52,55]],
    [[18,24],[33,40],[48,55]],[[18,24],[33,39],[48,55]],[[19,24],[34,38],[49,55]],
    [[19,23],[35,37],[50,55]],[[20,23],[51,54]],[[20,22],[57,58]],
    [[20,22]],[[20,21]],[],[]
  ];

  var MIAMI = { lon: -80.2, lat: 25.8, name: 'Miami' };
  var DESTS = [
    { lon: 121.4, lat: 31.2,  name: 'China' },
    { lon: 114.1, lat: 22.3,  name: 'Hong Kong' },
    { lon: -46.6, lat: -23.5, name: 'Brazil' },
    { lon: -70.6, lat: -33.4, name: 'Chile' }
  ];

  function proj(p) {
    return {
      x: ((p.lon + 180) / 6) * CELL,
      y: ((84 - p.lat) / 5) * CELL
    };
  }

  function arcPath(a, b) {
    var p1 = proj(a), p2 = proj(b);
    var mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2;
    var dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    var cy = my - dist * 0.30; // lift the arc upward
    return 'M' + p1.x.toFixed(1) + ' ' + p1.y.toFixed(1) +
           ' Q' + mx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' +
           p2.x.toFixed(1) + ' ' + p2.y.toFixed(1);
  }

  function svgEl(tag, attrs) {
    var el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  function cityMarker(g, p, withLabel) {
    var c = proj(p);
    g.appendChild(svgEl('circle', { cx: c.x, cy: c.y, r: 3.4, class: 'city-pulse' }));
    g.appendChild(svgEl('circle', { cx: c.x, cy: c.y, r: 3, class: 'city-dot' }));
    if (withLabel) {
      var t = svgEl('text', { x: c.x + 6, y: c.y + 3, fill: 'rgba(255,255,255,.85)',
        'font-size': '9', 'font-family': 'Inter, sans-serif', 'font-weight': '500' });
      t.textContent = p.name;
      g.appendChild(t);
    }
  }

  function buildMap(container, opts) {
    if (!container) return;
    opts = opts || {};
    var svg = svgEl('svg', {
      viewBox: '0 0 ' + (COLS * CELL) + ' ' + (ROWS * CELL),
      preserveAspectRatio: 'xMidYMid slice'
    });

    // gradient defs
    var defs = svgEl('defs', {});
    var grad = svgEl('linearGradient', { id: 'routeGrad', x1: '0', y1: '0', x2: '1', y2: '0' });
    grad.appendChild(svgEl('stop', { offset: '0', 'stop-color': '#D9BE6E' }));
    grad.appendChild(svgEl('stop', { offset: '0.5', 'stop-color': '#EBD79C' }));
    grad.appendChild(svgEl('stop', { offset: '1', 'stop-color': '#C7A24B' }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    // land dots
    var dots = svgEl('g', {});
    for (var r = 0; r < LAND.length; r++) {
      var ranges = LAND[r];
      for (var i = 0; i < ranges.length; i++) {
        for (var c = ranges[i][0]; c <= ranges[i][1]; c++) {
          dots.appendChild(svgEl('circle', {
            cx: c * CELL + CELL / 2, cy: r * CELL + CELL / 2, r: 1.7, class: 'dot-land'
          }));
        }
      }
    }
    svg.appendChild(dots);

    // routes
    var routes = svgEl('g', {});
    DESTS.forEach(function (d, idx) {
      var dPath = arcPath(MIAMI, d);
      routes.appendChild(svgEl('path', { d: dPath, class: 'route-path', style: 'opacity:.35' }));
      routes.appendChild(svgEl('path', { d: dPath, class: 'route-path route-dash' }));

      // moving runner along the route
      var runner = svgEl('circle', { r: 2.4, class: 'route-runner' });
      var motion = svgEl('animateMotion', {
        dur: (3 + idx * 0.6) + 's', repeatCount: 'indefinite', path: dPath,
        begin: (idx * 0.7) + 's', keyPoints: '0;1', keyTimes: '0;1', calcMode: 'linear'
      });
      runner.appendChild(motion);
      routes.appendChild(runner);
    });
    svg.appendChild(routes);

    // city markers
    var cities = svgEl('g', {});
    cityMarker(cities, MIAMI, opts.labels);
    DESTS.forEach(function (d) { cityMarker(cities, d, opts.labels); });
    svg.appendChild(cities);

    container.appendChild(svg);
  }

  buildMap(document.getElementById('heroMap'), { labels: false });
  buildMap(document.getElementById('marketsMap'), { labels: true });

  /* ---------------------------------------------------------
     2) HEADER on scroll + back-to-top
     --------------------------------------------------------- */
  var header = document.getElementById('siteHeader');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 600);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------------------------------------------------
     3) MOBILE NAV
     --------------------------------------------------------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('mainNav');
  function closeNav() { nav.classList.remove('open'); toggle.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeNav); });

  /* ---------------------------------------------------------
     4) SCROLL REVEAL
     --------------------------------------------------------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e, i) {
        if (e.isIntersecting) {
          var el = e.target;
          // small stagger for grouped items
          var delay = (el.dataset.delay ? +el.dataset.delay : Math.min(i * 60, 240));
          setTimeout(function () { el.classList.add('in'); }, delay);
          io.unobserve(el);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------------------------------------------------------
     5) CONTACT FORM  ->  opens email to CullenLogistics@outlook.com
     --------------------------------------------------------- */
  var form = document.getElementById('contactForm');
  var note = document.getElementById('formNote');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      note.classList.remove('error');

      var data = {
        Name: form.fullName.value.trim(),
        Company: form.company.value.trim(),
        Country: form.country.value.trim(),
        Email: form.email.value.trim(),
        Phone: form.phone.value.trim(),
        Message: form.message.value.trim()
      };

      if (!data.Name || !data.Email || !data.Message) {
        note.textContent = 'Please complete your name, email, and message.';
        note.classList.add('error');
        return;
      }

      var body =
        'Full Name: ' + data.Name + '\n' +
        'Company: ' + (data.Company || '-') + '\n' +
        'Country: ' + (data.Country || '-') + '\n' +
        'Email: ' + data.Email + '\n' +
        'Phone: ' + (data.Phone || '-') + '\n\n' +
        'Message:\n' + data.Message;

      var mailto = 'mailto:CullenLogistics@outlook.com' +
        '?subject=' + encodeURIComponent('Website Inquiry — ' + data.Name) +
        '&body=' + encodeURIComponent(body);

      window.location.href = mailto;
      note.textContent = 'Opening your email app… If nothing happens, write to CullenLogistics@outlook.com';
    });
  }

  /* ---------------------------------------------------------
     6) Footer year
     --------------------------------------------------------- */
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();
