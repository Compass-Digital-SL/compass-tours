// Sample business, so enquiries go to Compass Digital. Change these for a real client.
var CONTACT = { whatsapp: '94763651998', email: 'info@compassdigital.space' };

/* ---- assets/compass.js ---- */
/* Compass Digital sample sites: shared behaviour (menu, reveals, tagline, form). */
(function () {
  var doc = document.documentElement;
  doc.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Image skeletons */
  document.querySelectorAll('.media img').forEach(function (img) {
    var done = function () { img.parentElement.classList.add('loaded'); };
    if (img.complete && img.naturalWidth) done();
    else { img.addEventListener('load', done); img.addEventListener('error', done); }
  });

  /* Mobile menu */
  var toggle = document.querySelector('.menu-toggle');
  var menu = document.getElementById('mobile-menu');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', open ? 'false' : 'true');
  }
  if (toggle && menu) {
    menu.querySelectorAll('a').forEach(function (a, i) {
      a.style.setProperty('--i', Math.min(i, 6));
      a.addEventListener('click', function () { setMenu(false); });
    });
    toggle.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  }

  /* Scroll reveals, once each */
  var revealIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); revealIO.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { revealIO.observe(el); });

  /* Current section in nav */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (links.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) {
          var on = l.getAttribute('href') === '#' + en.target.id;
          l.classList.toggle('is-active', on);
          if (on) l.setAttribute('aria-current', 'true'); else l.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var s = document.querySelector(l.getAttribute('href')); if (s) navIO.observe(s); });
  }

  /* Tagline reveal: each word lights in reading order as the block scrolls past a trigger line */
  document.querySelectorAll('[data-tagline]').forEach(function (el) {
    var words = [];
    Array.prototype.slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var s = document.createElement('span'); s.className = 'w'; s.textContent = part;
          frag.appendChild(s); words.push(s);
        });
        el.replaceChild(frag, node);
      } else if (node.nodeName === 'BR') { /* keep line breaks */ }
    });
    if (reduce) { words.forEach(function (w) { w.classList.add('on'); }); return; }
    var ticking = false;
    function update() {
      ticking = false;
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      var p = (vh * 0.8 - r.top) / (r.height + vh * 0.3);
      p = Math.max(0, Math.min(1, p));
      var lit = Math.round(p * words.length);
      words.forEach(function (w, i) { w.classList.toggle('on', i < lit); });
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    var active = false;
    new IntersectionObserver(function (entries) {
      var vis = entries[0].isIntersecting;
      if (vis && !active) { active = true; window.addEventListener('scroll', onScroll, { passive: true }); update(); }
      if (!vis && active) { active = false; window.removeEventListener('scroll', onScroll); update(); }
    }, { rootMargin: '20% 0px 20% 0px' }).observe(el);
  });

  /* Form validation: inline, specific, no alerts */
  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    var phoneRe = /^(\+94|0)\s?7\d(\s?\d){7}$/;
    function check(input) {
      var field = input.closest('.field'); if (!field) return true;
      var v = input.value.trim(), msg = '';
      if (input.required && !v) msg = input.dataset.required || 'This field is required.';
      else if (v && input.type === 'email' && !emailRe.test(v)) msg = 'Enter an email like name@example.com.';
      else if (v && input.type === 'tel' && !phoneRe.test(v.replace(/[()]/g, ''))) msg = 'Enter a Sri Lankan mobile number like 077 123 4567.';
      field.classList.toggle('has-error', !!msg);
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      var err = field.querySelector('.field-error'); if (err) err.textContent = msg;
      return !msg;
    }
    form.querySelectorAll('input, select, textarea').forEach(function (inp) {
      inp.addEventListener('blur', function () { check(inp); });
      inp.addEventListener('input', function () { if (inp.closest('.field').classList.contains('has-error')) check(inp); });
    });
    var edit = form.querySelector('[data-edit]');
    if (edit) edit.addEventListener('click', function () {
      form.classList.remove('sent');
      form.querySelector('.form-fields input').focus();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      form.querySelectorAll('input, select, textarea').forEach(function (inp) { if (!check(inp)) { ok = false; first = first || inp; } });
      if (!ok) { first.focus(); return; }
      // This page never sends anything itself: it prepares a message for the visitor to send.
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var subject = form.getAttribute('data-subject') || 'Website enquiry';
      var lines = [subject, ''];
      form.querySelectorAll('.form-fields input, .form-fields select, .form-fields textarea').forEach(function (inp) {
        var label = form.querySelector('label[for="' + inp.id + '"]');
        if (label && inp.value.trim()) lines.push(label.firstChild.textContent.trim() + ': ' + inp.value.trim());
      });
      var text = encodeURIComponent(lines.join('\n'));
      form.querySelector('[data-send="whatsapp"]').href = 'https://wa.me/' + CONTACT.whatsapp + '?text=' + text;
      form.querySelector('[data-send="email"]').href = 'mailto:' + CONTACT.email + '?subject=' + encodeURIComponent(subject) + '&body=' + text;
      form.querySelector('[data-success-name]').textContent = name.trim().split(' ')[0] || 'there';
      form.classList.add('sent');
      form.querySelector('.form-success').focus();
    });
  });

  var y = document.querySelectorAll('[data-year]');
  y.forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();

/* v2 behaviours: stagger, count up, carousels, quote slider, tabs, prefill, progress */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ease = function (t) { return 1 - Math.pow(1 - t, 5); };

  document.querySelectorAll('[data-stagger]').forEach(function (p) {
    Array.prototype.forEach.call(p.querySelectorAll(':scope > .reveal'), function (c, i) {
      c.style.transitionDelay = Math.min(i * 80, 400) + 'ms';
    });
  });

  var countIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      var el = en.target, txt = el.dataset.final, m = txt.match(/\d[\d,]*(\.\d+)?/);
      var target = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0, start = null;
      function frame(ts) {
        if (!start) start = ts;
        var t = Math.min(1, (ts - start) / 1600), v = target * ease(t);
        var s = v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[0].indexOf(',') > -1 });
        el.textContent = txt.replace(m[0], s);
        if (t < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var m = el.textContent.match(/\d[\d,]*(\.\d+)?/);
    if (!m || reduce) return;
    el.dataset.final = el.textContent;
    el.textContent = el.textContent.replace(m[0], '0');
    countIO.observe(el);
  });

  document.querySelectorAll('[data-carousel]').forEach(function (c) {
    var track = c.querySelector('.track');
    var step = function () { var f = track.firstElementChild; return f ? f.getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 16) : 300; };
    var go = function (dir) {
      var max = track.scrollWidth - track.clientWidth - 4;
      var left = dir > 0 && track.scrollLeft >= max ? 0 : track.scrollLeft + dir * step();
      track.scrollTo({ left: left, behavior: reduce ? 'auto' : 'smooth' });
    };
    c.querySelectorAll('[data-dir]').forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.dir); }); });
    if (c.hasAttribute('data-autoplay') && !reduce) {
      var paused = false, timer;
      c.addEventListener('mouseenter', function () { paused = true; });
      c.addEventListener('mouseleave', function () { paused = false; });
      c.addEventListener('focusin', function () { paused = true; });
      new IntersectionObserver(function (e) {
        clearInterval(timer);
        if (e[0].isIntersecting) timer = setInterval(function () { if (!paused) go(1); }, 3800);
      }).observe(c);
    }
  });

  document.querySelectorAll('[data-slider]').forEach(function (s) {
    var slides = s.querySelectorAll('.slide'), dots = s.querySelectorAll('.dot'), i = 0, timer;
    function show(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (x, k) { x.classList.toggle('on', k === i); x.setAttribute('aria-hidden', k === i ? 'false' : 'true'); });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function play() { clearInterval(timer); if (!reduce) timer = setInterval(function () { show(i + 1); }, 6000); }
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); play(); }); });
    s.addEventListener('mouseenter', function () { clearInterval(timer); });
    s.addEventListener('mouseleave', play);
    s.addEventListener('focusin', function () { clearInterval(timer); });
    var sx = null;
    s.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    s.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 40) { show(i + (dx < 0 ? 1 : -1)); play(); } });
    show(0); play();
  });

  document.querySelectorAll('[data-tabs]').forEach(function (wrap) {
    var tabs = wrap.querySelectorAll('.tab'), items = wrap.querySelectorAll('[data-cat]');
    tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); });
        var f = t.dataset.filter, n = 0;
        items.forEach(function (it) {
          var show = f === 'all' || it.dataset.cat === f;
          it.hidden = !show;
          it.classList.remove('pop');
          if (show) { void it.offsetWidth; it.style.animationDelay = (n++ * 60) + 'ms'; it.classList.add('pop'); }
        });
      });
    });
  });

  document.querySelectorAll('form[data-prefill]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var target = document.querySelector('#book form');
      f.querySelectorAll('select, input').forEach(function (s) {
        var t = target && target.querySelector('[name="' + s.name + '"]');
        if (t && s.value) { t.value = s.value; var fl = t.closest('.field'); if (fl) fl.classList.remove('has-error'); }
      });
      if (window.__goTo) window.__goTo(document.getElementById('book')); else document.getElementById('book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
      setTimeout(function () { var n = target && target.querySelector('[name="name"]'); if (n) n.focus({ preventScroll: true }); }, 700);
    });
  });

  var bar = document.querySelector('.progress');
  if (bar && !reduce) {
    var tick = false;
    var upd = function () {
      tick = false;
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
    };
    addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }
})();

/* v3: scrolled state for navs that change on scroll */
(function () {
  var b = document.body, t = false;
  function u() { t = false; b.classList.toggle('scrolled', window.scrollY > 24); }
  addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(u); } }, { passive: true });
  u();
})();

/* v4: 3D depth. Scroll linked transforms, card tilt, number flips */
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('[data-count]').forEach(function (n) { n.classList.add('flipped'); });
    return;
  }
  var map = [
    ['.hero-cover .cover-media', 'parallax'],
    ['main > section:first-of-type .hero-copy', 'recede'],
    ['.hero-visual .media', 'tilt'],
    ['.hero-wide-img .media', 'tilt'],
    ['.wide-media .media', 'tilt'],
    ['.collage', 'tilt'],
    ['.split .media', 'swing'],
    ['.zz:nth-child(odd) .zz-media .media', 'swing'],
    ['.zz:nth-child(even) .zz-media .media', 'swing-r'],
    ['.row-card .media', 'swing'],
    ['.gallery .media', 'depth'],
    ['.gbento .media', 'depth'],
    ['.cta-panel', 'tilt'],
    ['.vs', 'tilt']
  ];
  map.forEach(function (m) {
    document.querySelectorAll(m[0]).forEach(function (el) { if (!el.hasAttribute('data-3d')) el.setAttribute('data-3d', m[1]); });
  });
  /* the wide hero copy wraps two blocks, recede both */
  document.querySelectorAll('.wide-top .hero-copy').forEach(function (el) { el.setAttribute('data-3d', 'recede'); });

  var els = Array.prototype.slice.call(document.querySelectorAll('[data-3d]'));
  var ticking = false;
  function update() {
    ticking = false;
    var vh = window.innerHeight;
    els.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
      var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      p = Math.max(-1, Math.min(1, p));
      el.style.setProperty('--p', p.toFixed(3));
    });
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  update();

  /* Mouse tilt on cards, only on devices with a precise pointer */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.item, .card, .row-card, .pair, .store-card, .search-card, .float-card').forEach(function (el) {
      var raf = null;
      el.addEventListener('pointermove', function (e) {
        if (raf) return;
        raf = requestAnimationFrame(function () {
          raf = null;
          var r = el.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
          el.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
          el.classList.remove('tilt-out');
          el.classList.add('tilting');
        });
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('tilting'); el.classList.add('tilt-out');
        setTimeout(function () { el.classList.remove('tilt-out'); }, 700);
      });
    });
  }

  /* Stat numbers flip up as they start counting */
  var flipIO = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('flipped'); flipIO.unobserve(en.target); } });
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count]').forEach(function (n) { flipIO.observe(n); });
})();

;
/* ---- assets/story.js ---- */
/* Compass Digital sample sites: storytelling behaviour.
   GSAP + ScrollTrigger + Lenis from the CDN. Falls back to a stacked page without them
   or when the visitor prefers reduced motion. */
(function () {
  var html = document.documentElement, body = document.body;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasG = !!(window.gsap && window.ScrollTrigger);
  var motion = hasG && !reduce;
  if (!motion) html.classList.add('no-story');
  if (hasG) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }

  /* ---------- smooth scroll ---------- */
  var lenis = null;
  if (motion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  function syncLenis() {
    if (!lenis) return;
    if (body.classList.contains('menu-open') || body.classList.contains('lb-open')) lenis.stop(); else lenis.start();
  }
  new MutationObserver(syncLenis).observe(body, { attributes: true, attributeFilter: ['class'] });
  var nav = document.querySelector('.nav');
  function navOffset() { return nav ? nav.getBoundingClientRect().height + 24 : 96; }
  function goTo(target) {
    if (lenis) lenis.scrollTo(target, { offset: typeof target === 'number' ? 0 : -navOffset(), duration: 1.4 });
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: reduce ? 'auto' : 'smooth' });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  window.__goTo = goTo;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute('href');
    if (id.length < 2 || id === '#main') return;
    var t = id === '#top' ? 0 : document.querySelector(id);
    if (t === null) return;
    e.preventDefault();
    goTo(t);
  });

  /* ---------- nav hides on scroll down, returns on scroll up ---------- */
  if (nav) {
    var lastY = window.scrollY;
    addEventListener('scroll', function () {
      var y = window.scrollY;
      if (body.classList.contains('menu-open')) { lastY = y; return; }
      if (y > lastY + 4 && y > 160) nav.classList.add('nav-hidden');
      else if (y < lastY - 4) nav.classList.remove('nav-hidden');
      lastY = y;
    }, { passive: true });
    nav.addEventListener('focusin', function () { nav.classList.remove('nav-hidden'); });
  }

  /* ---------- preloader ---------- */
  var pre = document.querySelector('.preloader');
  var introDone = false;
  function finishPre() {
    if (introDone) return;
    introDone = true;
    if (pre) pre.classList.add('done');
    document.dispatchEvent(new Event('story:intro'));
  }
  if (pre && !reduce) {
    setTimeout(function () { pre.classList.add('go'); }, 30);
    var firstImg = document.querySelector('.story-img img');
    if (firstImg && firstImg.complete && firstImg.naturalWidth) setTimeout(finishPre, 700);
    else if (firstImg) { firstImg.addEventListener('load', function () { setTimeout(finishPre, 400); }); firstImg.addEventListener('error', finishPre); }
    setTimeout(finishPre, 2500);
  } else { finishPre(); }

  /* ---------- story hero ---------- */
  var story = document.querySelector('.story');
  if (story) {
    var stages = Array.prototype.slice.call(story.querySelectorAll('.story-stage'));
    var imgs = Array.prototype.slice.call(story.querySelectorAll('.story-img'));
    var segs = Array.prototype.slice.call(story.querySelectorAll('.seg'));
    var roll = story.querySelector('.story-roll');
    var cue = story.querySelector('.story-cue');
    var N = stages.length, cur = -1, st = null;

    var setStage = function (i, instant) {
      if (i === cur) return;
      var prev = cur; cur = i;
      segs.forEach(function (s, k) {
        s.classList.toggle('past', k < i); s.classList.toggle('current', k === i);
        if (k === i) s.setAttribute('aria-current', 'step'); else s.removeAttribute('aria-current');
      });
      if (roll) roll.style.transform = 'translateY(' + (-i * 16) + 'px)';
      if (cue) cue.classList.toggle('hide', i > 0);
      if (!motion) { stages.forEach(function (s, k) { s.classList.toggle('on', k === i); }); return; }
      stages.forEach(function (s, k) { if (k !== i && k !== prev) { s.classList.remove('on'); gsap.set(s.children, { clearProps: 'all' }); } });
      if (prev >= 0 && stages[prev]) {
        var old = stages[prev], kids = Array.prototype.slice.call(old.children);
        gsap.killTweensOf(kids);
        gsap.to(kids, { y: -30, opacity: 0, duration: 0.4, ease: 'power3.out', onComplete: function () { if (cur !== prev) old.classList.remove('on'); } });
      }
      var nxt = stages[i], children = Array.prototype.slice.call(nxt.children);
      var words = nxt.querySelectorAll('.sw');
      var others = children.filter(function (c) { return !c.classList.contains('story-h'); });
      gsap.killTweensOf(children); gsap.killTweensOf(words);
      gsap.set(children, { y: 0, opacity: 1 });
      nxt.classList.add('on');
      gsap.fromTo(words, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.05, ease: 'power3.out', delay: instant ? 0 : 0.15 });
      gsap.fromTo(others, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08, ease: 'power3.out', delay: instant ? 0.1 : 0.3 });
    };

    var render = function (p) {
      var seg = 1 / N;
      imgs.forEach(function (im, i) {
        var start = i * seg;
        var op = i === 0 ? 1 : Math.min(1, Math.max(0, (p - (start - 0.3 * seg)) / (0.3 * seg)));
        var local = Math.min(1, Math.max(0, (p - (start - 0.3 * seg)) / (1.3 * seg)));
        im.style.opacity = op;
        im.firstElementChild.style.transform = 'scale(' + (1.08 - 0.08 * local).toFixed(4) + ')';
      });
      setStage(Math.min(N - 1, Math.floor(p / seg + 0.15)));
    };

    if (motion) {
      st = ScrollTrigger.create({
        trigger: story, pin: story.querySelector('.story-pin'), start: 'top top', end: '+=500%',
        scrub: 0.6, anticipatePin: 1, onUpdate: function (self) { render(self.progress); }
      });
      segs.forEach(function (s, k) {
        s.addEventListener('click', function () { goTo(st.start + (st.end - st.start) * (k / N) + (st.end - st.start) / N * 0.25); });
      });
      render(0);
    } else {
      stages.forEach(function (s) { s.classList.add('on'); });
    }

    document.addEventListener('story:intro', function () {
      if (!motion) return;
      gsap.fromTo(story.querySelector('.story-panel'), { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power3.out' });
      var s = stages[cur < 0 ? 0 : cur];
      gsap.fromTo(s.querySelectorAll('.sw'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'power3.out', delay: 0.25 });
    }, { once: true });
  }

  /* ---------- statement: words brighten as the section scrolls ---------- */
  document.querySelectorAll('.statement-text').forEach(function (el) {
    var words = el.querySelectorAll('.sw');
    if (!motion) { words.forEach(function (w) { w.style.opacity = 1; }); return; }
    gsap.fromTo(words, { opacity: 0.25 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
  });
  if (motion) document.querySelectorAll('.arch img').forEach(function (im) {
    gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---------- chapters: pinned horizontal scroll on desktop ---------- */
  var ch = document.querySelector('.chapters');
  if (ch && motion) {
    gsap.matchMedia().add('(min-width: 900px)', function () {
      var track = ch.querySelector('.ch-track'), bar = ch.querySelector('.ch-progress span');
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
      var tw = gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: { trigger: ch, pin: true, start: 'top top', end: function () { return '+=' + dist(); }, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: function (s) { if (bar) bar.style.transform = 'scaleX(' + s.progress.toFixed(3) + ')'; } }
      });
      return function () { if (tw.scrollTrigger) tw.scrollTrigger.kill(); tw.kill(); gsap.set(track, { clearProps: 'transform' }); };
    });
  }

  /* ---------- closing panel: brand word drifts sideways ---------- */
  var drift = document.querySelector('.cta-drift');
  if (drift && motion) gsap.fromTo(drift, { xPercent: 0 }, { xPercent: -18, ease: 'none', scrollTrigger: { trigger: drift.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---------- gallery reveal and lightbox ---------- */
  var items = Array.prototype.slice.call(document.querySelectorAll('.sgal-item'));
  if (items.length) {
    var galIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var i = items.indexOf(en.target);
        en.target.style.transitionDelay = (i % 4) * 90 + 'ms';
        en.target.classList.add('in'); galIO.unobserve(en.target);
      });
    }, { threshold: 0.15 });
    items.forEach(function (b) { galIO.observe(b); });

    var lb = document.querySelector('.lb'), lbImg = lb.querySelector('img'), lbCount = lb.querySelector('.lb-count'), idx = 0, opener = null;
    var show = function (i) {
      idx = (i + items.length) % items.length;
      var src = items[idx].querySelector('img');
      lbImg.src = src.dataset.full || src.src; lbImg.alt = src.alt;
      lbCount.textContent = (idx + 1) + ' / ' + items.length;
    };
    var open = function (i, btn) { opener = btn; show(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); body.classList.add('lb-open'); lb.querySelector('.lb-close').focus(); };
    var close = function () { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); body.classList.remove('lb-open'); if (opener) opener.focus(); };
    items.forEach(function (b, i) { b.addEventListener('click', function () { open(i, b); }); });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    var tx = null;
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (tx === null) return;
      var dx = e.changedTouches[0].clientX - tx; tx = null;
      if (Math.abs(dx) > 40) show(idx + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- quick enquiry bar: shows after the story, hides at the form ---------- */
  var qb = document.querySelector('.qbar'), qm = document.querySelector('.qbar-m'), book = document.getElementById('book');
  if (qb || qm) {
    var qt = false;
    var qupd = function () {
      qt = false;
      var sb = story ? story.getBoundingClientRect().bottom : 0;
      var bk = book ? book.getBoundingClientRect().top : 1e9;
      var on = sb < window.innerHeight * 0.3 && bk > window.innerHeight * 0.85;
      [qb, qm].forEach(function (x) { if (x) x.classList.toggle('show', on); });
    };
    addEventListener('scroll', function () { if (!qt) { qt = true; requestAnimationFrame(qupd); } }, { passive: true });
    qupd();
  }

  if (hasG) {
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    addEventListener('load', function () { ScrollTrigger.refresh(); });
  }
})();
