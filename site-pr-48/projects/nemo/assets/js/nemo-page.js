// Nemo page: hero scene and competition photos.
(() => {
  'use strict';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const NS = 'http://www.w3.org/2000/svg';

  /* ================= Hero scene ================= */
  const svg = document.getElementById('nm-scene');
  if (svg) buildScene(svg);

  function buildScene(svg) {
    // Isometric projection: building footprint W × D, height H, in "metres-ish" units.
    const W = 6, D = 4, H = 10, OFF = 1.35, S = 19, CX = 252, CY = 258;
    const C30 = Math.cos(Math.PI / 6), S30 = 0.5;
    const P = (x, y, z) => [CX + (x - y) * C30 * S, CY + (x + y) * S30 * S - z * S];
    const pts = (list) => list.map((p) => P(...p).map((v) => v.toFixed(1)).join(',')).join(' ');
    const el = (name, attrs = {}, parent = svg) => {
      const node = document.createElementNS(NS, name);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      parent.appendChild(node);
      return node;
    };
    // Faces: A is the left face (y = D), B the right face (x = W).
    const onA = (u, z) => [u, D, z];
    const onB = (u, z) => [W, D - u, z]; // u runs from the front corner towards the back
    const faceQuad = (face, u0, u1, z0, z1) => [face(u0, z0), face(u1, z0), face(u1, z1), face(u0, z1)];

    // ---------- defs ----------
    const defs = el('defs');
    defs.innerHTML = `
      <radialGradient id="nm-halo"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".9"/><stop offset=".35" stop-color="#e7c27d" stop-opacity=".35"/><stop offset="1" stop-color="#e7c27d" stop-opacity="0"/></radialGradient>
      <radialGradient id="nm-fog" cx=".55" cy=".72" r=".6"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <mask id="nm-ground-mask"><rect width="480" height="400" fill="url(#nm-fog)"/></mask>
      <linearGradient id="nm-faceA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34302d"/><stop offset="1" stop-color="#25221f"/></linearGradient>
      <linearGradient id="nm-faceB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#433d38"/><stop offset="1" stop-color="#2e2a27"/></linearGradient>
      <filter id="nm-glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

    // ---------- ground grid ----------
    const ground = el('g', { class: 'nm-grid', mask: 'url(#nm-ground-mask)' });
    for (let i = -7; i <= 13; i++) {
      el('polyline', { points: pts([[i, -7, 0], [i, 12, 0]]) }, ground);
      el('polyline', { points: pts([[-7, i, 0], [13, i, 0]]) }, ground);
    }

    // ---------- neighbouring blocks (behind) ----------
    const block = (x0, y0, w, d, h, cls) => {
      const g = el('g', { class: `nm-block ${cls}` });
      el('polygon', { class: 'nm-roof', points: pts([[x0, y0, h], [x0 + w, y0, h], [x0 + w, y0 + d, h], [x0, y0 + d, h]]) }, g);
      el('polygon', { class: 'nm-a', points: pts([[x0, y0 + d, 0], [x0 + w, y0 + d, 0], [x0 + w, y0 + d, h], [x0, y0 + d, h]]) }, g);
      el('polygon', { class: 'nm-b', points: pts([[x0 + w, y0, 0], [x0 + w, y0 + d, 0], [x0 + w, y0 + d, h], [x0 + w, y0, h]]) }, g);
      return g;
    };
    block(-6.5, -2, 3.5, 4, 6.5, 'far');
    block(0.5, -7, 4, 3.2, 7.5, 'far');
    block(-4.2, 4.2, 2, 2.2, 2.4, 'near');

    // ---------- the tower ----------
    el('polygon', { class: 'nm-shadow', points: pts([[W, 0, 0], [W + 3.5, 1.5, 0], [W + 3.5, D + 1.5, 0], [W, D, 0]]) });
    el('polygon', { class: 'nm-face', fill: 'url(#nm-faceA)', points: pts(faceQuad(onA, 0, W, 0, H)) });
    el('polygon', { class: 'nm-face', fill: 'url(#nm-faceB)', points: pts(faceQuad(onB, 0, D, 0, H)) });

    // Windows and coverage cells: one bay per metre, one floor per 0.8 m.
    const FLOOR = 0.8, BASE = 0.4, FLOORS = 12;
    const rand = (() => { let s = 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();
    const cells = [];
    const windows = el('g', { class: 'nm-windows' });
    const cover = el('g', { class: 'nm-cover' });
    for (const [face, span] of [[onA, W], [onB, D]]) {
      for (let i = 0; i < span; i++) {
        for (let f = 0; f < FLOORS; f++) {
          const z0 = BASE + f * FLOOR;
          const lit = rand() < 0.16;
          el('polygon', { class: lit ? 'nm-win is-lit' : 'nm-win', style: lit ? `--d:${(rand() * 0.9).toFixed(2)}s` : '', points: pts(faceQuad(face, i + 0.22, i + 0.78, z0 + 0.22, z0 + 0.56)) }, windows);
          const cell = el('polygon', { class: 'nm-cell', points: pts(faceQuad(face, i + 0.04, i + 0.96, z0 + 0.04, z0 + FLOOR - 0.04)) }, cover);
          cells.push({ face, u: i + 0.5, z: z0 + FLOOR / 2, node: cell });
        }
      }
    }
    el('polygon', { class: 'nm-roof-main', points: pts([[0, 0, H], [W, 0, H], [W, D, H], [0, D, H]]) });
    el('polygon', { class: 'nm-roof-box', points: pts([[1.4, 1, H + 0.9], [3.4, 1, H + 0.9], [3.4, 2.6, H + 0.9], [1.4, 2.6, H + 0.9]]) });
    el('polyline', { class: 'nm-edge', points: pts([[0, D, 0], [0, D, H], [W, D, H], [W, D, 0]]) });
    el('polyline', { class: 'nm-edge', points: pts([[W, D, H], [W, 0, H], [W, 0, 0]]) });
    el('polyline', { class: 'nm-edge nm-edge-lit', points: pts([[W, D, 0], [W, D, H]]) });

    // ---------- defects (on the wall, revealed by the scan) ----------
    const defects = [
      { face: onB, u: 2.8, z: 7.7, name: 'Water seepage', side: 1 },
      { face: onB, u: 1.0, z: 3.3, name: 'Water seepage', side: 1 },
      { face: onA, u: 1.6, z: 5.2, name: 'Water seepage', side: -1 },
    ].map((d) => {
      const g = el('g', { class: 'nm-defect' });
      const [x, y] = P(...d.face(d.u, d.z));
      el('polygon', { class: 'nm-defect-box', points: pts(faceQuad(d.face, d.u - 0.42, d.u + 0.42, d.z - 0.36, d.z + 0.36)) }, g);
      el('circle', { class: 'nm-defect-ring', cx: x, cy: y, r: 9 }, g);
      // Keep tags clear of the route: outside its left and right extremes.
      const routeR = P(W + OFF, -0.4, 0)[0] + 10, routeL = P(-0.4, D + OFF, 0)[0] - 10;
      const lx = d.side > 0 ? Math.max(x + 58, routeR) : Math.min(x - 58, routeL);
      el('polyline', { class: 'nm-defect-leader', points: `${x + d.side * 9},${y} ${lx},${y - 18}` }, g);
      const tag = el('g', { class: 'nm-tag', transform: `translate(${lx} ${y - 18})` }, g);
      const rect = el('rect', { y: -10, height: 20, rx: 3 }, tag);
      const text = el('text', { y: 4, 'text-anchor': d.side > 0 ? 'start' : 'end', x: d.side * 8 }, tag);
      text.textContent = d.name;
      return { ...d, g, rect, text, tag, x, y, lx, ly: y - 18, leader: g.querySelector('.nm-defect-leader'), found: false };
    });

    // ---------- route: layers on both faces, rounded at the corner ----------
    const levels = [8.9, 6.5, 4.1, 1.7];
    const route3d = [];
    const leg = (z, forward) => {
      const seg = [];
      for (let x = -0.4; x <= W; x += 0.25) seg.push({ p: [x, D + OFF, z], face: onA, u: x });
      for (let t = 0; t <= 1.0001; t += 0.1) {
        const a = (t * Math.PI) / 2;
        seg.push({ p: [W + OFF * Math.sin(a), D + OFF * Math.cos(a), z], face: null });
      }
      for (let y = D; y >= -0.4; y -= 0.25) seg.push({ p: [W + OFF, y, z], face: onB, u: D - y });
      return forward ? seg : seg.reverse();
    };
    levels.forEach((z, i) => route3d.push(...leg(z, i % 2 === 0)));
    let total = 0;
    route3d.forEach((pt, i) => {
      if (i) {
        const [a, b] = [route3d[i - 1].p, pt.p];
        total += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      }
      pt.s = total;
    });
    const routePts = pts(route3d.map((r) => r.p));
    const ghost = el('polyline', { class: 'nm-route-ghost', points: routePts });
    const trail = el('polyline', { class: 'nm-route', points: routePts, filter: 'url(#nm-glow)' });
    const ghostLen = ghost.getTotalLength();
    const trailLen = trail.getTotalLength();
    ghost.style.strokeDasharray = `${ghostLen}`;
    trail.style.strokeDasharray = `${trailLen}`;

    // ---------- drone, beam and capture frame ----------
    const beam = el('g', { class: 'nm-beam' });
    const beamLines = [0, 1, 2, 3].map(() => el('line', {}, beam));
    const frame = el('polygon', { class: 'nm-frame' }, beam);
    const drone = el('g', { class: 'nm-drone' });
    el('circle', { r: 22, fill: 'url(#nm-halo)' }, drone);
    el('path', { class: 'nm-drone-arms', d: 'M-9 -4.5 L9 4.5 M-9 4.5 L9 -4.5' }, drone);
    for (const [x, y] of [[-9, -4.5], [9, 4.5], [-9, 4.5], [9, -4.5]]) el('ellipse', { class: 'nm-rotor', cx: x, cy: y, rx: 5, ry: 1.6 }, drone);
    el('circle', { class: 'nm-drone-core', r: 3 }, drone);

    const at = (s) => {
      let i = route3d.findIndex((r) => r.s >= s);
      if (i <= 0) i = 1;
      const a = route3d[i - 1], b = route3d[i];
      const k = (s - a.s) / (b.s - a.s || 1);
      const p = a.p.map((v, j) => v + (b.p[j] - v) * k);
      const face = a.face && b.face === a.face ? a.face : null;
      return { p, face, u: face ? a.u + (b.u - a.u) * k : 0 };
    };

    // ---------- UI pieces outside the SVG ----------
    const typed = document.getElementById('nemo-typed');
    const prompt = typed.textContent;
    const send = document.querySelector('.nemo-send');
    const reply = document.getElementById('nemo-reply');
    const replyText = document.getElementById('nemo-reply-text');
    const findings = [...document.querySelectorAll('#nm-findings li')];
    const steps = [...document.querySelectorAll('.nm-steps li')];
    const scene = svg.closest('.nemo-console');

    const say = (text) => {
      if (replyText.textContent !== text) replyText.textContent = text;
      reply.classList.add('is-on');
    };
    const step = (n) => steps.forEach((li, i) => {
      li.classList.toggle('is-done', i < n);
      li.classList.toggle('is-now', i === n);
    });
    const sizeTags = () => defects.forEach((d) => {
      const w = d.text.getComputedTextLength() + 16;
      d.rect.setAttribute('width', w);
      d.rect.setAttribute('x', d.side > 0 ? 0 : -w);
      // Keep every tag inside the picture.
      const lx = d.side > 0 ? Math.min(d.lx, 474 - w) : Math.max(d.lx, 6 + w);
      d.tag.setAttribute('transform', `translate(${lx} ${d.ly})`);
      d.leader.setAttribute('points', `${d.x + d.side * 9},${d.y} ${lx},${d.ly}`);
    });
    sizeTags();

    const FR_U = 0.9, FR_Z = 1.25;
    const fly = (s, live) => {
      const { p, face, u } = at(s);
      const [dx, dy] = P(...p);
      drone.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
      trail.style.strokeDashoffset = `${trailLen * (1 - s / total)}`;
      beam.classList.toggle('is-on', !!face && live);
      if (face) {
        const quad = faceQuad(face, u - FR_U, u + FR_U, p[2] - FR_Z, p[2] + FR_Z);
        frame.setAttribute('points', pts(quad));
        quad.forEach((q, i) => {
          const [qx, qy] = P(...q);
          Object.entries({ x1: dx, y1: dy, x2: qx, y2: qy }).forEach(([k, v]) => beamLines[i].setAttribute(k, v.toFixed(1)));
        });
        for (const c of cells) {
          if (c.face === face && Math.abs(c.u - u) < FR_U && Math.abs(c.z - p[2]) < FR_Z) c.node.classList.add('is-seen');
        }
        for (const d of defects) {
          if (!d.found && d.face === face && Math.abs(d.u - u) < FR_U && Math.abs(d.z - p[2]) < FR_Z) {
            d.found = true;
            d.g.classList.add('is-found');
          }
        }
      }
    };

    const reset = () => {
      typed.textContent = '';
      reply.classList.remove('is-on', 'is-done');
      findings.forEach((li) => li.classList.remove('is-on'));
      cells.forEach((c) => c.node.classList.remove('is-seen'));
      defects.forEach((d) => { d.found = false; d.g.classList.remove('is-found'); });
      ghost.style.strokeDashoffset = `${ghostLen}`;
      trail.style.strokeDashoffset = `${trailLen}`;
      svg.classList.remove('is-lit', 'is-flying', 'is-fading');
      step(-1);
      fly(0, false);
    };

    const finish = () => {
      typed.textContent = prompt;
      svg.classList.add('is-lit');
      ghost.style.strokeDashoffset = '0';
      for (let s = 0; s <= total; s += 0.2) fly(s, false);
      fly(total, false);
      step(5);
      reply.classList.add('is-done');
      say('Rehearsal done. Suspected water seepage marked, report ready.');
      findings.forEach((li) => li.classList.add('is-on'));
    };

    if (reducedMotion.matches) {
      finish();
      return;
    }

    // Timeline in ms.
    const T = { type: 2200, send: 2500, history: 3300, route: 4300, fly: 5700, flyFor: 9000, report: 15000, hold: 19500, end: 20200 };
    let start = 0, running = false, raf = 0;
    const render = (t) => {
      if (t < T.type) {
        typed.textContent = prompt.slice(0, Math.ceil((t / T.type) * prompt.length));
      } else typed.textContent = prompt;
      send.classList.toggle('is-pressed', t > T.type && t < T.type + 260);

      if (t >= T.send && t < T.history) { step(0); say('Got it: Mirador Mansion, water seepage.'); }
      if (t >= T.history && t < T.route) { step(1); svg.classList.add('is-lit'); say('Reading the building’s past inspection photos…'); }
      if (t >= T.route && t < T.fly) {
        step(2);
        say('Planning a route around the facades…');
        const k = Math.min(1, (t - T.route) / (T.fly - T.route - 200));
        ghost.style.strokeDashoffset = `${ghostLen * (1 - k)}`;
      }
      if (t >= T.fly && t < T.fly + T.flyFor) {
        step(3);
        say('Rehearsing the flight on the 3D model…');
        svg.classList.add('is-flying');
        ghost.style.strokeDashoffset = '0';
        const k = (t - T.fly) / T.flyFor;
        fly(total * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2), true);
      }
      if (t >= T.fly + T.flyFor && t < T.report) { fly(total, false); svg.classList.remove('is-flying'); say('Collecting what the scan found…'); }
      if (t >= T.report && t < T.hold) {
        step(4);
        reply.classList.add('is-done');
        say('Rehearsal done. Suspected water seepage marked, report ready.');
        findings.forEach((li, i) => li.classList.toggle('is-on', t > T.report + 250 + i * 220));
      }
      if (t >= T.hold) svg.classList.add('is-fading');
    };
    const frameLoop = (now) => {
      if (!running) return;
      let t = now - start;
      if (t >= T.end) { reset(); start = now; t = 0; }
      render(t);
      raf = requestAnimationFrame(frameLoop);
    };

    // ?nm-t=<ms> freezes the scene at that moment (used to check the scene frame by frame).
    const frozen = Number(new URLSearchParams(location.search).get('nm-t'));
    if (frozen) {
      reset();
      scene.classList.add('nm-still');
      for (let t = 0; t <= frozen; t += 50) render(t);
      return;
    }

    reset();
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !running) {
        running = true;
        reset();
        start = performance.now();
        raf = requestAnimationFrame(frameLoop);
      } else if (!entry.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    }).observe(scene);
  }

  /* ================= Award photo slideshow ================= */
  const carousel = document.querySelector('.nemo-carousel');
  if (carousel) {
    const track = carousel.querySelector('.nemo-track');
    const slides = [...track.children];
    const [prev, next] = carousel.querySelectorAll('button[data-dir]');
    const count = carousel.querySelector('.nemo-carousel-count');
    const dots = slides.map((slide, i) => {
      const li = document.createElement('li');
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', `Photo ${i + 1} of ${slides.length}`);
      dot.addEventListener('click', () => go(i));
      li.append(dot);
      carousel.querySelector('.nemo-dots').append(li);
      return dot;
    });

    // The adjacent photos remain visible as the strip crosses either end.
    const copyPhoto = (slide) => {
      const copy = slide.cloneNode(true);
      copy.setAttribute('aria-hidden', 'true');
      return copy;
    };
    track.prepend(...slides.slice(-2).map(copyPhoto));
    track.append(...slides.slice(0, 2).map(copyPhoto));

    const msPerPhoto = 4000;
    let step = 0;
    let firstCenter = 0;
    let current = -1;
    let inView = false;
    let touching = false;
    let timer;
    const update = () => {
      if (!step) return;
      const nearest = Math.round((track.scrollLeft - firstCenter) / step);
      const i = (nearest + slides.length) % slides.length;
      if (i === current) return;
      current = i;
      dots.forEach((dot, k) => dot.setAttribute('aria-current', String(k === i)));
      count.textContent = `${String(i + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    };
    const scheduleNext = () => {
      clearTimeout(timer);
      if (!inView || document.hidden || touching || reducedMotion.matches || !step || slides.length < 2) return;
      timer = setTimeout(() => go(current + 1), msPerPhoto);
    };
    const go = (i) => {
      scheduleNext();
      track.scrollTo({ left: firstCenter + i * step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    };
    prev.addEventListener('click', () => go(current - 1));
    next.addEventListener('click', () => go(current + 1));
    track.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
        event.preventDefault();
        go(current + (event.key === 'ArrowRight' ? 1 : -1));
      }
    });
    const handleTouch = (event) => {
      touching = event.touches.length > 0;
      scheduleNext();
    };
    track.addEventListener('touchstart', handleTouch, { passive: true });
    track.addEventListener('touchend', handleTouch);
    track.addEventListener('touchcancel', handleTouch);
    track.addEventListener('scroll', () => {
      update();
      clearTimeout(timer);
      // Once a swipe or transition settles on a copy, return to its identical original.
      timer = setTimeout(() => {
        const center = firstCenter + current * step;
        if (!touching && Math.abs(track.scrollLeft - center) > step / 2) track.scrollLeft = center;
        scheduleNext();
      }, 80);
    }, { passive: true });

    new ResizeObserver(([entry]) => {
      const first = slides[0].getBoundingClientRect();
      step = first.left - slides[0].previousElementSibling.getBoundingClientRect().left;
      const firstLeft = first.left - track.firstElementChild.getBoundingClientRect().left;
      firstCenter = firstLeft - (entry.contentRect.width - first.width) / 2;
      track.scrollLeft = firstCenter + Math.max(0, current) * step;
      update();
      scheduleNext();
    }).observe(track);
    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.25;
      scheduleNext();
    }, { threshold: 0.25 }).observe(track);
    document.addEventListener('visibilitychange', scheduleNext);
    reducedMotion.addEventListener('change', scheduleNext);
  }

  /* ================= Only one clip plays at a time ================= */
  const clips = [...document.querySelectorAll('main video')];
  clips.forEach((clip) =>
    clip.addEventListener('play', () => clips.forEach((other) => other !== clip && other.pause())),
  );
})();
