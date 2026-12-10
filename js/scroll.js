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
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.matchMedia('(max-width: 820px)');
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
  }

  function read() {
    var y = window.scrollY;
    scenes.forEach(function (s, i) {
      var r = s.getBoundingClientRect();
      var len = r.height - vh;
      state[i].target = len > 0 ? clamp(-r.top / len, 0, 1) : (r.top < vh && r.bottom > 0 ? 1 : 0);
    });

    var max = document.body.scrollHeight - vh;
    if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? y / max : 0) + ')';
    if (nav) nav.classList.toggle('scrolled', y > vh * 0.6);

    var mid = vh * 0.45, active = null;
    accents.forEach(function (a) {
      var r = a.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) active = a;
    });
    if (active) {
      root.style.setProperty('--nav-accent', active.dataset.accent);
      var id = active.id;
      navLinks.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + id); });
    }

  }

  /* Per-element progress. Runs every frame because a pinned track keeps
     gliding (eased) after the scroll event that moved it. */
  function readLocals() {
    locals.forEach(function (el) {
      var r = el.getBoundingClientRect(), lp;
      if (el.closest('.track') && !narrow.matches && !reduced) {
        lp = clamp((vw - r.left) / (Math.min(r.width, vw) * 0.8), 0, 1);
      } else {
        var span = el.dataset.range ? vh * parseFloat(el.dataset.range) : Math.min(r.height, vh) * 0.9;
        lp = clamp((vh - r.top) / span, 0, 1);
      }
      var v = lp.toFixed(3);
      if (el._lp !== v) { el._lp = v; el.style.setProperty('--lp', v); }
    });
  }

  function frame() {
    var ease = reduced ? 1 : 0.12;
    scenes.forEach(function (s, i) {
      var st = state[i];
      var d = st.target - st.cur;
      if (Math.abs(d) > 0.0002) {
        st.cur += d * ease;
        s.style.setProperty('--p', st.cur.toFixed(4));
      }
    });
    cmx += (mx - cmx) * 0.06;
    cmy += (my - cmy) * 0.06;
    root.style.setProperty('--mx', cmx.toFixed(4));
    root.style.setProperty('--my', cmy.toFixed(4));
    readLocals();
    requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', read, { passive: true });
  window.addEventListener('resize', measure);
  narrow.addEventListener && narrow.addEventListener('change', measure);
  window.addEventListener('load', measure);
  if (!reduced) {
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / vw - 0.5;
      my = e.clientY / vh - 0.5;
    }, { passive: true });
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
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(canvas);
    }
    function tick(t) {
      if (visible) {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < pts.length; i++) {
          var p = pts[i];
          var a = 0.35 + 0.65 * Math.abs(Math.sin(t / 1000 * p.sp + p.ph));
          if (opts.rise) {
            p.x += p.vx + Math.sin(t / 1400 + p.ph) * 0.25;
            p.y += p.vy;
            if (p.y < -10) pts[i] = spawn(false);
          }
          ctx.beginPath();
          ctx.fillStyle = opts.color.replace('A', (a * opts.alpha).toFixed(3));
          if (opts.glow) { ctx.shadowBlur = p.r * 6; ctx.shadowColor = opts.color.replace('A', '0.9'); }
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    }
    size();
    window.addEventListener('resize', size);
    if (reduced) { tick(0); return; }
    requestAnimationFrame(tick);
  }

  document.querySelectorAll('canvas[data-particles]').forEach(function (c) {
    var kind = c.dataset.particles;
    if (kind === 'stars') particles(c, { density: 2600, band: 0.6, rMin: 0.3, rMax: 1.3, color: 'rgba(239,230,210,A)', alpha: 0.85, rise: 0, drift: 0 });
    if (kind === 'fireflies') particles(c, { density: 26000, band: 1, rMin: 1, rMax: 2.4, color: 'rgba(239,199,122,A)', alpha: 0.75, rise: 0.25, drift: 0.4 });
    if (kind === 'embers') particles(c, { density: 14000, band: 1, rMin: 0.8, rMax: 2, color: 'rgba(240,150,80,A)', alpha: 0.9, rise: 0.7, drift: 0.5 });
  });

  measure();
  requestAnimationFrame(frame);
})();
