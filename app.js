const qs = (selector, scope = document) => scope.querySelector(selector);
const qsa = (selector, scope = document) => [...scope.querySelectorAll(selector)];
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const reducedData = window.matchMedia('(prefers-reduced-data: reduce)').matches;

class SeededRandom {
  constructor(seed = 1948) { this.seed = seed >>> 0; }
  next() {
    this.seed = (1664525 * this.seed + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  range(min, max) { return min + (max - min) * this.next(); }
}

class IntroLogo {
  constructor(canvas, onComplete) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onComplete = onComplete;
    this.start = performance.now();
    this.finished = false;
    this.skip = false;
    this.warpTriggered = false;
    this.random = new SeededRandom();
    this.progressElement = qs('#intro-progress');
    this.statusElement = qs('#intro-status');
    this.resize = this.resize.bind(this);
    this.animate = this.animate.bind(this);
    window.addEventListener('resize', this.resize, { passive: true });
    this.resize();
    this.geometry = this.createGeometry();
    requestAnimationFrame(this.animate);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  createGeometry() {
    const points = [];
    const edges = [];
    const ringIndices = [];
    const stemIndices = [];
    const gapStart = -0.78;
    const gapEnd = 0.54;
    const ringCount = 184;

    for (let i = 0; i < ringCount; i++) {
      const normalized = i / (ringCount - 1);
      const angle = gapEnd + normalized * (Math.PI * 2 - (gapEnd - gapStart));
      const wobble = Math.sin(i * 0.53) * 1.1;
      points.push(this.makePoint(Math.cos(angle) * (102 + wobble), Math.sin(angle) * (102 + wobble), 'ring', normalized));
      ringIndices.push(points.length - 1);
      if (i > 0) edges.push([ringIndices[i - 1], ringIndices[i]]);
    }

    const stemCount = 82;
    for (let i = 0; i < stemCount; i++) {
      const normalized = i / (stemCount - 1);
      points.push(this.makePoint(16 + Math.sin(i * .39) * .7, -108 + normalized * 216, 'stem', normalized));
      stemIndices.push(points.length - 1);
      if (i > 0) edges.push([stemIndices[i - 1], stemIndices[i]]);
    }

    const anchors = {
      top: stemIndices[0],
      bottom: stemIndices[stemIndices.length - 1],
      leftTop: ringIndices[Math.floor(ringIndices.length * .32)],
      leftBottom: ringIndices[Math.floor(ringIndices.length * .66)],
      rightTop: ringIndices[0],
      rightBottom: ringIndices[ringIndices.length - 1],
    };

    edges.push(
      [anchors.leftTop, anchors.top],
      [anchors.top, anchors.rightTop],
      [anchors.leftBottom, anchors.bottom],
      [anchors.bottom, anchors.rightBottom],
      [anchors.leftTop, anchors.leftBottom]
    );

    return { points, edges };
  }

  makePoint(x, y, type, order) {
    const z = this.random.range(.15, 1);
    const angle = this.random.range(0, Math.PI * 2);
    return {
      x, y, type, order, z,
      sx: Math.cos(angle) * this.random.range(330, 820),
      sy: Math.sin(angle) * this.random.range(250, 670),
      sz: this.random.range(-620, -90),
      ex: Math.cos(angle) * this.random.range(540, 1550),
      ey: Math.sin(angle) * this.random.range(420, 1220),
      ez: this.random.range(240, 1050),
      delay: this.random.range(0, .28),
      drift: this.random.range(-35, 35),
    };
  }

  easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)); }
  easeInOutCubic(t) { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  project(x, y, z, cx, cy, scale) {
    const perspective = 780;
    const factor = perspective / Math.max(80, perspective - z);
    return { x: cx + x * scale * factor, y: cy + y * scale * factor, factor };
  }

  drawPoint(x, y, radius, alpha, color = '240,238,232') {
    if (alpha <= 0) return;
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.fillStyle = `rgba(${color},${alpha})`;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  animate(now) {
    const elapsed = this.skip ? 4 : (now - this.start) / 1000;
    const ctx = this.ctx;
    const cx = this.w / 2;
    const cy = this.h / 2 - Math.min(10, this.h * .015);
    const scale = Math.min(this.w, this.h) / 540;

    ctx.clearRect(0, 0, this.w, this.h);
    ctx.fillStyle = '#040405';
    ctx.fillRect(0, 0, this.w, this.h);

    const form = this.easeInOutCubic((elapsed - .18) / 1.36);
    const lock = clamp((elapsed - 1.42) / .38);
    const warp = this.easeOutExpo((elapsed - 2.02) / .92);
    const fade = 1 - this.easeInOutCubic((elapsed - 2.62) / .95);
    const positions = [];

    if (elapsed >= 2.02 && !this.warpTriggered) {
      this.warpTriggered = true;
      qs('#intro')?.classList.add('is-warping');
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (let i = 0; i < this.geometry.points.length; i++) {
      const p = this.geometry.points[i];
      const local = this.easeInOutCubic((form - p.delay) / Math.max(.001, 1 - p.delay));
      let x = p.sx + (p.x - p.sx) * local;
      let y = p.sy + (p.y - p.sy) * local;
      let z = p.sz * (1 - local);

      if (warp > 0) {
        const radialX = p.x + p.ex * warp;
        const radialY = p.y + p.ey * warp;
        x = x + (radialX - p.x) * warp;
        y = y + (radialY - p.y) * warp + p.drift * warp;
        z = p.ez * warp;
      }

      const projected = this.project(x, y, z, cx, cy, scale);
      positions.push(projected);
      const depthAlpha = clamp(projected.factor * .72, .15, 1);
      const pointAlpha = local * fade * depthAlpha * (.45 + p.z * .55);
      const glow = lock > 0 ? 1 + Math.sin(lock * Math.PI) * .55 : 1;
      this.drawPoint(projected.x, projected.y, (.65 + p.z * 1.2) * projected.factor * glow, pointAlpha);
    }

    if (form > .38 && warp < .82) {
      const lineAlpha = clamp((form - .38) * 2) * (1 - warp) * .32 * fade;
      ctx.lineWidth = .72;
      for (const [from, to] of this.geometry.edges) {
        const a = positions[from];
        const b = positions[to];
        if (!a || !b) continue;
        ctx.beginPath();
        ctx.strokeStyle = `rgba(176,168,221,${lineAlpha})`;
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (lock > 0 && warp < .75) {
      const aperture = 116 * scale * (1 + lock * .08 + warp * 7.5);
      const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, aperture);
      gradient.addColorStop(0, `rgba(240,238,232,${.055 * (1 - warp)})`);
      gradient.addColorStop(.25, `rgba(119,112,214,${.065 * (1 - warp)})`);
      gradient.addColorStop(1, 'rgba(4,4,5,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(cx, cy, aperture, 0, Math.PI * 2);
      ctx.fill();
    }

    if (warp > .02) {
      const streakCount = this.w < 700 ? 34 : 68;
      ctx.lineWidth = .55;
      for (let i = 0; i < streakCount; i++) {
        const angle = i * 2.399 + .6;
        const inner = 85 + (i % 7) * 12;
        const outer = inner + 180 + warp * (420 + (i % 11) * 24);
        ctx.beginPath();
        ctx.strokeStyle = `rgba(${i % 3 === 0 ? '137,183,211' : '240,238,232'},${warp * fade * .09})`;
        ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
        ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
        ctx.stroke();
      }
    }
    ctx.restore();

    if (this.progressElement) this.progressElement.textContent = String(Math.min(100, Math.floor((elapsed / 3.62) * 100))).padStart(3, '0');
    if (this.statusElement) {
      if (elapsed < .52) this.statusElement.textContent = 'INITIALIZING GEOMETRY';
      else if (elapsed < 1.45) this.statusElement.textContent = 'CONNECTING SYSTEM';
      else if (elapsed < 2.02) this.statusElement.textContent = 'IDENTITY LOCKED';
      else if (elapsed < 2.72) this.statusElement.textContent = 'ENTERING PORTFOLIO';
      else this.statusElement.textContent = 'SYSTEM ONLINE';
    }

    if (elapsed >= 3.62 && !this.finished) {
      this.finished = true;
      window.removeEventListener('resize', this.resize);
      this.onComplete();
      return;
    }
    requestAnimationFrame(this.animate);
  }
}

class NetworkField {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.mouse = { x: -1000, y: -1000 };
    this.random = new SeededRandom(2026);
    this.lastFrame = 0;
    this.frameInterval = window.innerWidth < 700 ? 1000 / 30 : 1000 / 45;
    this.visible = !document.hidden;
    this.resize = this.resize.bind(this);
    this.animate = this.animate.bind(this);
    window.addEventListener('resize', this.resize, { passive: true });
    if (finePointer) {
      window.addEventListener('pointermove', event => {
        this.mouse.x = event.clientX;
        this.mouse.y = event.clientY;
      }, { passive: true });
    }
    document.addEventListener('visibilitychange', () => { this.visible = !document.hidden; });
    this.resize();
    requestAnimationFrame(this.animate);
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.45);
    this.w = window.innerWidth;
    this.h = window.innerHeight;
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.canvas.style.width = `${this.w}px`;
    this.canvas.style.height = `${this.h}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = this.w < 700 ? 22 : 38;
    this.points = Array.from({ length: count }, (_, index) => ({
      x: this.random.range(0, this.w),
      y: this.random.range(0, this.h),
      vx: this.random.range(-.045, .045),
      vy: this.random.range(-.045, .045),
      r: this.random.range(.55, 1.35),
      phase: index * .53,
    }));
  }

  animate(time) {
    if (!this.visible) { requestAnimationFrame(this.animate); return; }
    const pageActive = window.scrollY < this.h * 2.4;
    const activeInterval = pageActive ? this.frameInterval : 250;
    if (time - this.lastFrame < activeInterval) { requestAnimationFrame(this.animate); return; }
    this.lastFrame = time;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.w, this.h);
    const scroll = window.scrollY;
    const heroVisibility = clamp(1 - scroll / (this.h * 1.25));
    document.body.classList.toggle('network-paused', !pageActive);

    for (const point of this.points) {
      point.x += point.vx;
      point.y += point.vy;
      if (point.x < -30) point.x = this.w + 30;
      if (point.x > this.w + 30) point.x = -30;
      if (point.y < -30) point.y = this.h + 30;
      if (point.y > this.h + 30) point.y = -30;

      const dx = point.x - this.mouse.x;
      const dy = point.y - this.mouse.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 150 && distance > 0) {
        point.x += (dx / distance) * .18;
        point.y += (dy / distance) * .18;
      }

      const alpha = (.07 + (Math.sin(time * .00045 + point.phase) + 1) * .035) * (.55 + heroVisibility * .45);
      ctx.beginPath();
      ctx.fillStyle = `rgba(240,238,232,${alpha})`;
      ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < this.points.length; i++) {
      for (let j = i + 1; j < this.points.length; j++) {
        const a = this.points[i];
        const b = this.points[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance < 116) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(176,168,221,${(1 - distance / 116) * .045})`;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(this.animate);
  }
}

function completeIntro() {
  document.body.classList.remove('is-loading');
  document.body.classList.add('intro-done');
  const intro = qs('#intro');
  intro?.classList.add('is-complete');
  intro?.setAttribute('aria-busy', 'false');
  qs('#site-header')?.classList.add('is-visible');
  window.setTimeout(() => intro?.setAttribute('aria-hidden', 'true'), 750);
}

function initIntro() {
  if (reduceMotion) {
    completeIntro();
    return;
  }
  const canvas = qs('#intro-canvas');
  if (!canvas) {
    completeIntro();
    return;
  }
  let completed = false;
  const finish = () => { if (completed) return; completed = true; completeIntro(); };
  const intro = new IntroLogo(canvas, finish);
  const skip = () => { intro.skip = true; };
  qs('#skip-intro')?.addEventListener('click', skip);
  window.addEventListener('keydown', event => { if (event.key === 'Escape' && document.body.classList.contains('is-loading')) skip(); });
  window.setTimeout(finish, 5200);
}

function initMenu() {
  const button = qs('#menu-toggle');
  const menu = qs('#site-menu');
  const main = qs('#main-content');
  const footer = qs('.footer');
  if (!button || !menu) return;
  const label = button.querySelector('span:first-child');
  let previousFocus = null;

  const focusable = () => qsa('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])', menu);
  const setBackgroundInert = value => {
    if (main) main.inert = value;
    if (footer) footer.inert = value;
  };
  const close = ({ restoreFocus = true } = {}) => {
    button.setAttribute('aria-expanded', 'false');
    menu.classList.remove('is-open');
    menu.setAttribute('aria-hidden', 'true');
    menu.inert = true;
    setBackgroundInert(false);
    document.body.classList.remove('menu-open');
    if (label) label.textContent = 'INDEX';
    if (restoreFocus) previousFocus?.focus?.({ preventScroll: true });
  };
  const open = () => {
    previousFocus = document.activeElement;
    button.setAttribute('aria-expanded', 'true');
    menu.inert = false;
    menu.classList.add('is-open');
    menu.setAttribute('aria-hidden', 'false');
    setBackgroundInert(true);
    document.body.classList.add('menu-open');
    if (label) label.textContent = 'CLOSE';
    requestAnimationFrame(() => focusable()[0]?.focus({ preventScroll: true }));
  };

  menu.inert = true;
  button.addEventListener('click', () => button.getAttribute('aria-expanded') === 'true' ? close() : open());
  qsa('a', menu).forEach(link => link.addEventListener('click', () => close({ restoreFocus: false })));
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { event.preventDefault(); close(); }
    if (event.key !== 'Tab' || button.getAttribute('aria-expanded') !== 'true') return;
    const items = focusable();
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
}

function initObservers() {
  if (!('IntersectionObserver' in window)) { qsa('.section').forEach(section => section.classList.add('is-visible')); return; }
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: .15, rootMargin: '0px 0px -5% 0px' });
  qsa('.section').forEach(section => sectionObserver.observe(section));

  const projectObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) document.body.dataset.project = entry.target.dataset.project || '';
    });
  }, { threshold: .48 });
  qsa('.project').forEach(section => projectObserver.observe(section));
}

function initCursor() {
  if (!finePointer || reduceMotion) return;
  const cursor = qs('#cursor');
  if (!cursor) return;
  document.body.classList.add('has-pointer');
  let x = innerWidth / 2;
  let y = innerHeight / 2;
  let targetX = x;
  let targetY = y;
  window.addEventListener('pointermove', event => {
    targetX = event.clientX;
    targetY = event.clientY;
  }, { passive: true });
  const loop = () => {
    x += (targetX - x) * .17;
    y += (targetY - y) * .17;
    cursor.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  };
  loop();
  qsa('a,button').forEach(element => {
    element.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
    element.addEventListener('mouseleave', () => cursor.classList.remove('is-link'));
  });
  qsa('.project__link').forEach(element => {
    element.addEventListener('mouseenter', () => {
      cursor.classList.remove('is-link');
      cursor.classList.add('is-project');
      const label = qs('span', cursor);
      if (label) label.textContent = 'VIEW';
    });
    element.addEventListener('mouseleave', () => cursor.classList.remove('is-project'));
  });
}

function initHeroInteraction() {
  const system = qs('#hero-system');
  const hero = qs('.hero');
  if (!system || !hero || !finePointer || reduceMotion) return;
  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    system.style.setProperty('--ry', `${x * 8}deg`);
    system.style.setProperty('--rx', `${y * -7}deg`);
  }, { passive: true });
  hero.addEventListener('pointerleave', () => {
    system.style.setProperty('--ry', '0deg');
    system.style.setProperty('--rx', '0deg');
  });
}

function initParallax() {
  if (reduceMotion) return;
  let ticking = false;
  const update = () => {
    const scroll = window.scrollY;
    const title = qs('.hero__title');
    const field = qs('.hero__field');
    if (title) title.style.transform = `translate3d(0,${Math.min(scroll * .135, 170)}px,0)`;
    if (field) field.style.transform = `translate3d(0,${Math.min(scroll * .045, 70)}px,0)`;
    qsa('.project').forEach(section => {
      const rect = section.getBoundingClientRect();
      const progress = clamp((innerHeight - rect.top) / (innerHeight + rect.height));
      const visual = qs('.visual', section);
      if (visual) visual.style.translate = `0 ${(progress - .5) * 34}px`;
    });
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
  update();
}

function initPageTransitions() {
  const overlay = qs('#page-transition');
  const title = qs('#transition-title');
  if (!overlay || reduceMotion) return;
  qsa('.project__link').forEach(link => {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const project = link.closest('.project');
      const heading = qs('h2', project)?.textContent?.replace(/\s+/g, ' ').trim() || 'PROJECT';
      const rect = link.getBoundingClientRect();
      overlay.style.setProperty('--tx', `${rect.left + rect.width / 2}px`);
      overlay.style.setProperty('--ty', `${rect.top + rect.height / 2}px`);
      if (title) title.textContent = heading;
      overlay.classList.add('is-active');
      document.body.style.overflow = 'hidden';
      window.setTimeout(() => { window.location.href = link.href; }, 760);
    });
  });
}

function initLocalTime() {
  const targets = [qs('#local-time'), qs('#contact-time')].filter(Boolean);
  if (!targets.length) return;
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Cairo', hour: '2-digit', minute: '2-digit', hour12: false,
  });
  const update = () => {
    const time = formatter.format(new Date());
    targets.forEach(target => { target.textContent = `CAIRO / ${time}`; });
  };
  update();
  window.setInterval(update, 30000);
}

function initSectionProgress() {
  const current = qs('#section-current');
  const bar = qs('#section-progress-bar');
  if (!current || !bar) return;
  const chapters = [
    { selector: '.hero', value: '00' },
    { selector: '.manifesto', value: '01' },
    { selector: '.work-intro', value: '02' },
    { selector: '.capabilities', value: '03' },
    { selector: '.experience', value: '04' },
    { selector: '.about', value: '05' },
    { selector: '.contact', value: '06' },
  ].map(item => ({ ...item, element: qs(item.selector) })).filter(item => item.element);

  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bar.style.transform = `scaleY(${clamp(scrollY / max)})`;
    const marker = innerHeight * .48;
    let active = chapters[0];
    chapters.forEach(chapter => {
      if (chapter.element.getBoundingClientRect().top <= marker) active = chapter;
    });
    current.textContent = active.value;
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
  update();
}

function initMenuMotion() {
  const menu = qs('#site-menu');
  const network = qs('.site-menu__network svg');
  if (!menu || !network || !finePointer || reduceMotion) return;
  menu.addEventListener('pointermove', event => {
    const x = event.clientX / innerWidth - .5;
    const y = event.clientY / innerHeight - .5;
    network.style.transform = `translateY(-50%) rotate(${x * 8 - 13}deg) translate(${x * -18}px,${y * -18}px)`;
  }, { passive: true });
}

function initContactMotion() {
  const contact = qs('.contact');
  const field = qs('.contact__field');
  if (!contact || !field || !finePointer || reduceMotion) return;
  contact.addEventListener('pointermove', event => {
    const rect = contact.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    field.style.translate = `${x * 22}px ${y * 22}px`;
  }, { passive: true });
  contact.addEventListener('pointerleave', () => { field.style.translate = '0 0'; });
}

function initFooterNetwork() {
  const footer = qs('.footer');
  const svg = qs('.footer__network svg');
  if (!footer || !svg || reduceMotion) return;
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      svg.animate([
        { opacity: .04, transform: 'translateY(14%) scale(.94)' },
        { opacity: .22, transform: 'translateY(8%) scale(1)' },
      ], { duration: 1500, easing: 'cubic-bezier(.2,.7,.1,1)', fill: 'forwards' });
      observer.disconnect();
    });
  }, { threshold: .25 });
  observer.observe(footer);
}

function resetTransientUI() {
  document.body.style.overflow = '';
  document.body.classList.remove('menu-open');
  const overlay = qs('#page-transition');
  overlay?.classList.remove('is-active');
}
window.addEventListener('pageshow', resetTransientUI);
qs('#copyright-year')?.replaceChildren(String(new Date().getFullYear()));

const backgroundCanvas = qs('#network-canvas');
if (backgroundCanvas && !reduceMotion && !reducedData) new NetworkField(backgroundCanvas);
initIntro();
initMenu();
initObservers();
initCursor();
initHeroInteraction();
initParallax();
initPageTransitions();
initLocalTime();
initSectionProgress();
initMenuMotion();
initContactMotion();
initFooterNetwork();
