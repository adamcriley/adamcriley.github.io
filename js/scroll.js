/* Scroll engine: no dependencies.
 *
 * [data-scene]  a tall section with a sticky .pin inside. Its scroll progress
 *               (0 at the top of the scene, 1 at the end) is eased and written to
 *               the CSS variable --p on the section. CSS does the rest.
 * [data-local]  an element inside a scene; gets --lp, 0 as it enters, 1 once it
 *               is fully in view (horizontally inside .track, else vertically).
 * .reveal       fades/slides in once when it scrolls into view.
 *               data-range="0.5" stretches a vertical rise over half a screen.
 * [data-accent] the section whose colour the nav takes while it is centred.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  /* content is only hidden for its entrance once this script is here to reveal it */
  root.classList.add('js');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.matchMedia('(max-width: 820px)');
  var touch = window.matchMedia('(pointer: coarse)').matches || (narrow.matches && navigator.maxTouchPoints > 0);
  var scenes = [].slice.call(document.querySelectorAll('[data-scene]'));
  var locals = [].slice.call(document.querySelectorAll('[data-local]'));
  var accents = [].slice.call(document.querySelectorAll('[data-accent]'));
  var tracks = [].slice.call(document.querySelectorAll('.track'));
  var navLinks = [].slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var bar = document.querySelector('.nav-progress');
  var nav = document.querySelector('.nav');

  var state = scenes.map(function () { return { cur: 0, target: 0 }; });
  var vh = window.innerHeight, vw = window.innerWidth;
  var mx = 0, my = 0, cmx = 0, cmy = 0;
  /* Only these follow the pointer. Setting --mx on :root instead would restyle
     every element on the page for every mouse move. */
  var pointerHosts = [].slice.call(document.querySelectorAll('.hero .pin, .fan')).map(function (el) {
    return { el: el, scene: el.closest('.scene') };
  });

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  /* A horizontal track's scene must be tall enough to scroll the whole track. */
  function sizeTracks() {
    tracks.forEach(function (t) {
      var scene = t.closest('[data-scene]');
      if (!scene) return;
      if (narrow.matches || reduced) {
        scene.style.height = '';
        scene.style.removeProperty('--tw');
        return;
      }
      var extra = t.scrollWidth - vw;
      scene.style.setProperty('--tw', extra + 'px');
      scene.style.height = (vh + extra * 1.15) + 'px';
    });
  }

  function measure() {
    vh = window.innerHeight;
    vw = window.innerWidth;
    sizeTracks();
    read();
    wake();
  }

  /* On phones the address bar sliding in and out fires resize over and over
     mid-scroll. Only a change of width is a real layout change there. */
  function onResize() {
    if (touch && window.innerWidth === vw) return;
    measure();
  }

  /* Reads all happen before writes, so a scroll never forces a second layout. */
  var activeAccent = null, isScrolled = null;
  function read() {
    var y = window.scrollY, mid = vh * 0.45, active = null;
    var rects = scenes.map(function (s) { return s.getBoundingClientRect(); });
    accents.forEach(function (a) {
      var r = a.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) active = a;
    });
    var max = document.body.scrollHeight - vh;

    rects.forEach(function (r, i) {
      var len = r.height - vh;
      /* a scene no taller than the screen has nothing to scroll through: it is done only once its top has passed */
      state[i].target = len > 0 ? clamp(-r.top / len, 0, 1) : (r.top < 0 ? 1 : 0);
    });
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0) + ')';
    var scrolled = y > vh * 0.6;
    if (nav && scrolled !== isScrolled) { isScrolled = scrolled; nav.classList.toggle('scrolled', scrolled); }
    if (active && active !== activeAccent) {
      activeAccent = active;
      if (nav) nav.style.setProperty('--nav-accent', active.dataset.accent);
      navLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + active.id); });
    }
  }

  /* Per-element progress. Runs while anything is moving, because a pinned track
     keeps gliding (eased) after the scroll event that moved it. Measured at the
     start of a frame, before any style is written, so the browser lays out once. */
  function measureLocals() {
    var sideways = !narrow.matches && !reduced;
    var vals = locals.map(function (el) {
      var r = el.getBoundingClientRect();
      if (sideways && el._inTrack) return clamp((vw - r.left) / (Math.min(r.width, vw) * 0.8), 0, 1);
      var span = el.dataset.range ? vh * parseFloat(el.dataset.range) : Math.min(r.height, vh) * 0.9;
      return clamp((vh - r.top) / span, 0, 1);
    });
    return vals;
  }
  function applyLocals(vals) {
    vals.forEach(function (lp, i) {
      var v = lp.toFixed(3), el = locals[i];
      if (el._lp !== v) { el._lp = v; el.style.setProperty('--lp', v); }
    });
  }
  locals.forEach(function (el) { el._inTrack = !!el.closest('.track'); });

  /* Scenes off screen are skipped; they are brought up to date as they return. */
  function applyPointer() {
    var px = cmx.toFixed(4), py = cmy.toFixed(4);
    pointerHosts.forEach(function (h) {
      if (h.scene.classList.contains('offstage')) return;
      h.el.style.setProperty('--mx', px);
      h.el.style.setProperty('--my', py);
    });
  }

  /* The loop sleeps once everything has settled; scrolling wakes it. */
  var running = false, lastT = 0;
  function wake() {
    if (running) return;
    running = true; lastT = 0;
    requestAnimationFrame(frame);
  }
  function frame(t) {
    /* ease by elapsed time, so a slow frame doesn't make the page feel laggy */
    var dt = lastT ? Math.min(t - lastT, 100) : 16.7;
    lastT = t;
    var ease = reduced ? 1 : 1 - Math.pow(touch ? 0.78 : 0.88, dt / 16.7);
    var moving = false;
    var lps = measureLocals();
    scenes.forEach(function (s, i) {
      var st = state[i], d = st.target - st.cur;
      if (d === 0) return;
      if (Math.abs(d) > 0.0005) { st.cur += d * ease; moving = true; } else st.cur = st.target;
      s.style.setProperty('--p', st.cur.toFixed(4));
    });
    if (Math.abs(mx - cmx) + Math.abs(my - cmy) > 0.001) {
      var k = 1 - Math.pow(0.85, dt / 16.7);
      cmx += (mx - cmx) * k;
      cmy += (my - cmy) * k;
      applyPointer();
      moving = true;
    }
    applyLocals(lps);
    if (moving) requestAnimationFrame(frame); else running = false;
  }

  window.addEventListener('scroll', function () { read(); wake(); }, { passive: true });
  window.addEventListener('resize', onResize);
  narrow.addEventListener && narrow.addEventListener('change', measure);
  window.addEventListener('load', measure);
  /* late images and fonts can shift the page without a scroll */
  if ('ResizeObserver' in window) new ResizeObserver(function () { read(); wake(); }).observe(document.body);
  if (!reduced && !touch) {
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / vw - 0.5;
      my = e.clientY / vh - 0.5;
      wake();
    }, { passive: true });
  }

  /* Sections well off screen pause their looping animations and give back their layers */
  if ('IntersectionObserver' in window) {
    var stage = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { e.target.classList.toggle('offstage', !e.isIntersecting); });
      if (!touch) applyPointer();
    }, { rootMargin: '40% 0px' });
    document.querySelectorAll('.scene, .chapter').forEach(function (el) { stage.observe(el); });
  }

  /* Unpack the campfire picture a couple of screens before it is needed */
  var ground = [].slice.call(document.querySelectorAll('.camp-ground img'));
  if (ground.length && ground[0].decode && 'IntersectionObserver' in window) {
    var ahead = new IntersectionObserver(function (e) {
      if (!e[e.length - 1].isIntersecting) return;
      ahead.disconnect();
      ground.forEach(function (img) { img.decode().catch(function () {}); });
    }, { rootMargin: '250% 0px' });
    ahead.observe(ground[0].closest('.scene'));
  }

  /* Phone menu */
  var toggle = document.querySelector('.nav-toggle');
  function setMenu(open) {
    if (!toggle || nav.classList.contains('open') === open) return;
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }
  if (toggle) {
    toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) || e.target.closest('.nav a')) setMenu(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); }
    });
  }

  /* Project diagrams: tabs, with arrow keys */
  var tabs = [].slice.call(document.querySelectorAll('.sys-tab'));
  function pickTab(tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pickTab(t); });
    t.addEventListener('keydown', function (e) {
      var step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (step) { e.preventDefault(); pickTab(tabs[(i + step + tabs.length) % tabs.length], true); }
    });
  });
  if (tabs.length) pickTab(tabs[0]);

  /* Skills map: a string from each skill to every project that used it */
  var map = document.querySelector('.skillmap');
  if (map) {
    var svg = map.querySelector('.strings'), links = [], locked = null;
    var skills = [].slice.call(map.querySelectorAll('[data-uses]'));
    var projects = [].slice.call(map.querySelectorAll('[data-project]'));
    skills.forEach(function (s) {
      s.dataset.uses.split(' ').forEach(function (key) {
        var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', s.closest('.skill-group').className);
        svg.appendChild(path);
        links.push({ s: s, p: map.querySelector('[data-project="' + key + '"]'), path: path });
      });
    });
    /* offsets, not getBoundingClientRect: the map may be mid-reveal and shifted */
    var place = function (el) {
      var x = 0, y = el.offsetHeight / 2, w = el.offsetWidth;
      while (el && el !== map) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
      return { l: x, r: x + w, y: y };
    };
    var draw = function () {
      if (narrow.matches) return;
      var ends = links.map(function (k) { return [place(k.s), place(k.p)]; });
      ends.forEach(function (e, i) {
        /* skills sit on both sides of the projects; bend is negative from the right */
        var left = e[0].r < e[1].l, a = left ? e[0].r : e[0].l, b = left ? e[1].l : e[1].r, bend = (b - a) * 0.5;
        links[i].path.setAttribute('d', 'M' + a + ' ' + e[0].y + 'C' + (a + bend) + ' ' + e[0].y + ' ' + (b - bend) + ' ' + e[1].y + ' ' + b + ' ' + e[1].y);
      });
    };
    var show = function (el) {
      map.classList.toggle('picked', !!el);
      links.forEach(function (k) { k.path.classList.toggle('on', k.s === el || k.p === el); });
      skills.concat(projects).forEach(function (t) {
        t.classList.toggle('on', t === el || links.some(function (k) { return (k.s === el && k.p === t) || (k.p === el && k.s === t); }));
        t.setAttribute('aria-pressed', String(t === locked));
      });
    };
    skills.concat(projects).forEach(function (t) {
      t.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !narrow.matches) show(t); });
      t.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') show(locked); });
      t.addEventListener('click', function () { locked = locked === t ? null : t; show(locked); });
    });
    narrow.addEventListener && narrow.addEventListener('change', function () { start(); draw(); });
    /* phones open with a project already lit, so it's clear what tapping does */
    var start = function () { locked = narrow.matches ? projects[0] : null; show(locked); };
    start();
    draw();
    if ('ResizeObserver' in window) new ResizeObserver(draw).observe(map);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }

  /* One-shot reveals */
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  /* Particles: twinkling stars and drifting fireflies / embers */
  function particles(canvas, opts) {
    var ctx = canvas.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var pts = [], w, h;
    function size() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pts = [];
      var n = Math.round(w * h / opts.density);
      for (var i = 0; i < n; i++) pts.push(spawn(true));
    }
    function spawn(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h * opts.band : h * opts.band + Math.random() * 20,
        r: opts.rMin + Math.random() * (opts.rMax - opts.rMin),
        ph: Math.random() * Math.PI * 2,
        sp: 0.4 + Math.random(),
        vx: (Math.random() - 0.5) * opts.drift,
        vy: -opts.rise * (0.4 + Math.random())
      };
    }
    /* Draw only while on screen, and only opts.fps times a second: every redraw makes
       the GPU rebuild the whole screen, which a slow computer feels everywhere. */
    var visible = !('IntersectionObserver' in window), looping = false, last = 0, gap = 1000 / opts.fps - 4;
    function loop() { if (!looping && visible && !reduced) { looping = true; requestAnimationFrame(tick); } }
    if (!visible) {
      new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; loop(); }).observe(canvas);
    }
    function tick(t) {
      if (!visible && !reduced) { looping = false; return; }
      if (reduced || t - last >= gap) {
        var step = last ? Math.min((t - last) / 16.7, 8) : 1;
        last = t;
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          var a = 0.35 + 0.65 * Math.abs(Math.sin(t / 1000 * p.sp + p.ph));
          if (opts.rise) {
            p.x += (p.vx + Math.sin(t / 1400 + p.ph) * 0.25) * step;
            p.y += p.vy * step;
            if (p.y < -10) pts[i] = spawn(false);
          }
          ctx.beginPath();
          ctx.fillStyle = opts.color.replace('A', (a * opts.alpha).toFixed(3));
          if (opts.glow) { ctx.shadowBlur = p.r * 6; ctx.shadowColor = opts.color.replace('A', '0.9'); }
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (!reduced) requestAnimationFrame(tick);
    }
    size();
    window.addEventListener('resize', function () {
      if (touch ? canvas.clientWidth === w : canvas.clientWidth === w && canvas.clientHeight === h) return;
      size();
      if (reduced) tick(0);
    });
    if (reduced) tick(0); else loop();
  }

  document.querySelectorAll('canvas[data-particles]').forEach(function (c) {
    var kind = c.dataset.particles;
    if (kind === 'stars') particles(c, { fps: 8, density: 2600, band: 0.6, rMin: 0.3, rMax: 1.3, color: 'rgba(239,230,210,A)', alpha: 0.85, rise: 0, drift: 0 });
    if (kind === 'fireflies') particles(c, { fps: 24, density: 26000, band: 1, rMin: 1, rMax: 2.4, color: 'rgba(239,199,122,A)', alpha: 0.75, rise: 0.25, drift: 0.4 });
    if (kind === 'embers') particles(c, { fps: 24, density: 14000, band: 1, rMin: 0.8, rMax: 2, color: 'rgba(240,150,80,A)', alpha: 0.9, rise: 0.7, drift: 0.5 });
  });

  measure();
})();
