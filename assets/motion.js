/* Waha — scroll motion layer (GSAP + ScrollTrigger + SplitText + Lenis).
   Runs on every page. Everything sits inside gsap.matchMedia so reduced-motion users get a static page. */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);
  const root = document.documentElement, AR = root.lang === 'ar', RTL = root.dir === 'rtl';
  const $ = (s, c = document) => [...c.querySelectorAll(s)];
  const vis = el => el && el.offsetParent !== null;
  // the visible-language span inside a bilingual element (or the element itself)
  const live = el => { const s = el.querySelector(':scope > [data-' + (AR ? 'ar' : 'en') + ']'); return s || el; };
  const split = (el, type) => window.SplitText ? new SplitText(el, { type: AR ? 'words' : type, wordsClass: 'sw', charsClass: 'sc', linesClass: 'sl', aria: 'none' }) : null;

  const mm = gsap.matchMedia();
  mm.add({ motion: '(prefers-reduced-motion: no-preference)', small: '(max-width: 760px)' }, ctx => {
    const { motion, small } = ctx.conditions;
    if (!motion) { root.classList.add('no-motion'); return; }
    root.classList.add('has-motion');

    /* ---- smooth scroll ---- */
    let lenis = null;
    if (window.Lenis) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      $('a[href*="#"]').forEach(a => a.addEventListener('click', e => {
        const id = a.getAttribute('href').split('#')[1]; const t = id && document.getElementById(id);
        if (t && a.pathname === location.pathname) { e.preventDefault(); lenis.scrollTo(t, { offset: -90 }); }
      }));
      window.wahaLenis = lenis;
    }

    /* ---- inner-page hero: words rise in, then the photo zooms out and the title drifts away as you scroll ---- */
    $('.page-hero').forEach(h => {
      const img = h.querySelector('.bg img'), h1 = h.querySelector('h1'), p = h.querySelector('p'), cr = h.querySelector('.crumbs');
      if (h1) {
        const s = split(live(h1), 'words,chars');
        if (s) gsap.from(AR ? s.words : s.chars, { yPercent: 110, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: AR ? 0.08 : 0.018, delay: 0.15 });
      }
      gsap.from([cr, p].filter(Boolean), { y: 24, opacity: 0, duration: 1, ease: 'power3.out', delay: 0.5, stagger: 0.1 });
      const tl = gsap.timeline({ scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
      if (img) tl.fromTo(img, { scale: 1.25, yPercent: 0 }, { scale: 1.02, yPercent: 18, ease: 'none' }, 0);
      tl.to(h.querySelector('.wrap'), { yPercent: -35, opacity: 0, ease: 'none' }, 0);
    });

    /* ---- section titles: words light up as they cross the screen ---- */
    $('main .title').forEach(t => {
      if (t.closest('.hero') || !vis(t)) return;
      const s = split(live(t), 'words'); if (!s) return;
      gsap.fromTo(s.words, { opacity: 0.12, y: 18 }, { opacity: 1, y: 0, stagger: 0.08, ease: 'none',
        scrollTrigger: { trigger: t, start: 'top 88%', end: 'top 50%', scrub: 0.6 } });
    });
    /* kicker rule draws in */
    $('main .kicker').forEach(k => gsap.from(k, { '--kw': '0px', opacity: 0, x: RTL ? 30 : -30, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: k, start: 'top 90%' } }));

    /* ---- long text: words brighten with scroll (HSE policy, about profile) ---- */
    $('[data-scrub-text]').forEach(box => {
      const tgt = live(box); if (!vis(tgt)) return;
      const s = split(tgt, 'words'); if (!s) return;
      gsap.fromTo(s.words, { opacity: 0.16 }, { opacity: 1, stagger: 0.05, ease: 'none',
        scrollTrigger: { trigger: tgt, start: 'top 80%', end: 'bottom 55%', scrub: true } });
    });

    /* ---- images: clip reveal + parallax ---- */
    $('main .feat, main .ph, main .mosaic figure, main .vid .fr, main .reveal-img').forEach(box => {
      if (box.closest('.hero')) return;
      gsap.fromTo(box, { clipPath: 'inset(12% 8% 12% 8% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none',
        scrollTrigger: { trigger: box, start: 'top 95%', end: 'top 55%', scrub: true } });
      const im = box.querySelector('img');
      if (im && !small) gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ---- grids & lists: staggered entrance as they arrive ---- */
    const items = '.card, .fcard, .doclist li, .links-grid a, .goal-list li, .contact-grid > div, .tn-row, .tn-res a, .plist li';
    gsap.set($(items).filter(e => !e.closest('.hero')), { opacity: 0, y: 50 });
    ScrollTrigger.batch($(items).filter(e => !e.closest('.hero')), {
      start: 'top 92%', once: true,
      onEnter: b => gsap.to(b, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.07, overwrite: true })
    });
    document.addEventListener('waha:cards', () => { // cards added later by JS (news list, gallery)
      const fresh = $('.ngrid .card:not(.m-in), .gal a:not(.m-in)');
      fresh.forEach(c => c.classList.add('m-in'));
      gsap.fromTo(fresh, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.03 });
      ScrollTrigger.refresh();
    });

    /* ---- counters tied to scroll position ---- */
    $('[data-scrub-count]').forEach(el => {
      const end = +el.dataset.scrubCount, o = { v: 0 }, fmt = n => Math.round(n).toLocaleString(AR ? 'ar-EG' : 'en-US');
      const node = el.querySelector('.n') || el;
      if (el.getBoundingClientRect().top < innerHeight * 0.9) { // already on screen at load: count up over time
        gsap.to(o, { v: end, duration: 2, ease: 'power3.out', delay: 0.4, onUpdate: () => node.textContent = fmt(o.v) }); return; }
      gsap.to(o, { v: end, ease: 'none', onUpdate: () => node.textContent = fmt(o.v),
        scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 55%', scrub: 0.5 } });
    });

    /* ---- about: timeline spine draws, years light up ---- */
    $('.vt').forEach(vt => {
      gsap.fromTo(vt, { '--spine': 0 }, { '--spine': 1, ease: 'none', scrollTrigger: { trigger: vt, start: 'top 70%', end: 'bottom 60%', scrub: true } });
      $('.vt-item', vt).forEach(it => ScrollTrigger.create({ trigger: it, start: 'top 62%', end: 'bottom 62%', toggleClass: 'lit' }));
    });

    /* ---- shareholders ring draws with scroll ---- */
    $('.ring2').forEach(r => {
      const segs = $('circle.s', r), C = 2 * Math.PI * 110;
      const tl = gsap.timeline({ scrollTrigger: { trigger: r, start: 'top 80%', end: 'top 25%', scrub: true } });
      segs.forEach((c, i) => {
        const v = +c.dataset.v / 100, off = +c.dataset.o / 100;
        gsap.set(c, { attr: { 'stroke-dasharray': `0 ${C}`, transform: `rotate(${-90 + off * 360} 130 130)` } });
        tl.to(c, { attr: { 'stroke-dasharray': `${C * v - 4} ${C}` }, ease: 'none', duration: v }, '>');
      });
      const n = r.querySelector('.ring-n'); if (n) { const o = { v: 0 }; tl.to(o, { v: 100, ease: 'none', duration: 1, onUpdate: () => n.textContent = Math.round(o.v) + '%' }, 0); }
    });

    /* ---- operations: pinned map, pipelines draw and fields light up while pinned ---- */
    $('.map-pin').forEach(sec => {
      const svg = sec.querySelector('svg'); if (!svg) return;
      const pipes = $('.pipe', svg), fields = $('.field', svg), port = svg.querySelector('.port');
      svg.classList.remove('static');
      pipes.forEach(p => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L, opacity: 1 }); });
      gsap.set(fields.concat(port || []), { opacity: 0.15, scale: 0.6, transformOrigin: 'center', transformBox: 'fill-box' });
      const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: small ? 'top 70%' : 'top top', end: small ? 'bottom 60%' : '+=140%', pin: !small, scrub: 0.6 } });
      tl.to(fields, { opacity: 1, scale: 1, stagger: 0.12, duration: 0.4, ease: 'back.out(2)' })
        .to(pipes, { strokeDashoffset: 0, duration: 1.2, stagger: 0.08, ease: 'none' }, '-=0.1');
      if (port) tl.to(port, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, '-=0.3');
      $('.map-step', sec).forEach((s, i, all) => tl.call(() => all.forEach((x, j) => x.classList.toggle('on', j === i)), null, i * (tl.duration() / all.length)));
    });

    /* ---- operations: field cards ride sideways while the section is pinned (desktop) ---- */
    if (!small) $('.fields-pin').forEach(sec => {
      const track = sec.querySelector('.fields'); if (!track) return;
      const dist = () => Math.max(0, track.scrollWidth - sec.querySelector('.wrap').clientWidth);
      gsap.to(track, { x: () => (RTL ? 1 : -1) * dist(), ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
    });

    /* ---- tenders: bidding steps advance while pinned ---- */
    $('.tn-steps').forEach(sec => {
      const steps = $('.tn-step', sec), bar = sec.querySelector('.tn-bar i');
      const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: small ? 'top 65%' : 'top top', end: small ? 'bottom 70%' : '+=120%', pin: !small, scrub: 0.6 } });
      tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', duration: steps.length }, 0);
      steps.forEach((s, i) => tl.fromTo(s, { opacity: 0.25, y: 30 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, i)
        .call(() => steps.forEach((x, j) => x.classList.toggle('on', j <= i)), null, i + 0.3));
    });

    /* ---- velocity marquee above the footer ---- */
    $('.marquee').forEach(m => {
      const row = m.querySelector('.mq-row'); if (!row) return;
      const dir = RTL ? 1 : -1; let x = 0, speed = 0.6;
      gsap.ticker.add(() => { x += dir * speed; const w = row.scrollWidth / 2; if (Math.abs(x) > w) x = 0; gsap.set(row, { x }); speed += (0.6 - speed) * 0.05; });
      ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top', onUpdate: s => { speed = 0.6 + Math.min(14, Math.abs(s.getVelocity()) / 220); } });
    });

    /* ---- footer: statement rises, the drop mark turns ---- */
    $('footer .big').forEach(b => { const s = split(live(b), 'words'); if (s) gsap.from(s.words, { yPercent: 60, opacity: 0, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: b, start: 'top 95%', end: 'top 55%', scrub: true } }); });
    $('footer').forEach(f => gsap.fromTo(f, { '--mk': '-12deg', '--ms': 0.85 }, { '--mk': '0deg', '--ms': 1, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom bottom', scrub: true } }));

    window.addEventListener('load', () => ScrollTrigger.refresh());
    return () => { if (lenis) lenis.destroy(); };
  });
})();
