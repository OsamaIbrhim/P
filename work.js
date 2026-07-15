import { projects } from './data/projects.js';

const params = new URLSearchParams(window.location.search);
const requestedSlug = params.get('project') || 'bold';
const slug = projects[requestedSlug] ? requestedSlug : 'bold';
const project = projects[slug];
const nextProject = projects[project.next];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const clamp = value => Math.max(0, Math.min(1, value));

const qs = (selector, root = document) => root.querySelector(selector);
const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

document.title = `${project.title} — Osama Ibrahim`;
const metaDescription = document.querySelector('meta[name="description"]');
if (metaDescription) metaDescription.content = project.overview;
const ogTitle = qs('#case-og-title');
const ogDescription = qs('#case-og-description');
const canonical = qs('#case-canonical');
const ogUrl = qs('#case-og-url');
const twitterTitle = qs('#case-twitter-title');
const twitterDescription = qs('#case-twitter-description');
if (ogTitle) ogTitle.content = `${project.title} — Osama Ibrahim`;
if (ogDescription) ogDescription.content = project.overview;
const caseUrl = `https://osamaibrhim.github.io/OsamaIbrahim/work.html?project=${encodeURIComponent(slug)}`;
if (canonical) canonical.href = caseUrl;
if (ogUrl) ogUrl.content = caseUrl;
if (twitterTitle) twitterTitle.content = `${project.title} — Osama Ibrahim`;
if (twitterDescription) twitterDescription.content = project.overview;
if (requestedSlug !== slug) history.replaceState(null, '', './work.html?project=bold');
document.body.dataset.theme = project.theme;
qs('#case-header-meta').textContent = `CASE / ${project.index}`;

const systemNodes = project.system.map((item, index) => `
  <div class="system-node" style="--i:${index}">
    <span>${String(index + 1).padStart(2, '0')}</span><b>${item}</b>
  </div>`).join('');

const capabilities = project.capabilities.map((item, index) => `<li><span>${String(index + 1).padStart(2, '0')}</span>${item}</li>`).join('');
const stack = project.stack.map(item => `<span>${item}</span>`).join('');
const facts = project.facts.map(item => `<div><span class="mono">${item.label}</span><b>${item.value}</b></div>`).join('');
const interfaces = project.interfaces.map((item, index) => `
  <article class="interface-scene${index === 0 ? ' is-active' : ''}" data-interface-scene="${index}">
    <div class="interface-scene__copy">
      <span class="mono">${item.label}</span>
      <h3>${item.title}</h3>
      <p>${item.copy}</p>
    </div>
    <div class="interface-scene__visual" aria-hidden="true">
      <div class="interface-screen">
        <span class="interface-screen__label mono">${project.title} / ${item.label.split('/').pop().trim()}</span>
        <span class="interface-screen__signal"></span>
        <div class="interface-screen__grid"><i></i><i></i><i></i><i></i><i></i></div>
      </div>
    </div>
  </article>`).join('');
const decisions = project.decisions.map((item, index) => `
  <div class="decision-row">
    <span class="mono">${String(index + 1).padStart(2, '0')}</span>
    <div><h3>${item.title}</h3><p>${item.copy}</p></div>
  </div>`).join('');

function renderCaseVisual(theme) {
  if (theme === 'bold') return `
    <div class="case-project-visual case-project-visual--bold" aria-hidden="true">
      <div class="bold-dashboard ui-plane"><div class="ui-plane__top"><b>BOLD / ADMIN</b><span>LIVE OPERATIONS</span></div><div class="chart-lines"><i></i><i></i><i></i><i></i><i></i></div><div class="metric-row"><span>SALES<br><b>128.4K</b></span><span>ORDERS<br><b>1,842</b></span><span>STOCK<br><b>94.2%</b></span></div></div>
      <div class="bold-pos ui-plane"><div class="ui-plane__top"><b>POS / 04</b><span>OFFLINE READY</span></div><div class="pos-grid"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="pos-total"><span>TOTAL</span><b>EGP 1,284</b></div></div>
      <svg class="data-path" viewBox="0 0 900 500"><path d="M120 370 C310 180 500 430 790 130"/></svg><div class="bold-sync mono"><span class="pulse"></span>LOCAL → SYNCED</div>
    </div>`;
  if (theme === 'nook') return `
    <div class="case-project-visual case-project-visual--nook" aria-hidden="true">
      <div class="product-orb product-orb--one"><span>PRODUCT / 01</span></div><div class="product-orb product-orb--two"><span>PRODUCT / 02</span></div>
      <div class="nook-store ui-plane"><div class="ui-plane__top"><b>NOOK</b><span>STORE / COLLECTION</span></div><div class="store-grid"><i></i><i></i><i></i></div><div class="checkout-line mono">CART → CHECKOUT → PAID</div></div><div class="payment-signal mono">WEBHOOK / VERIFIED</div>
    </div>`;
  if (theme === 'trust') return `
    <div class="case-project-visual case-project-visual--trust" aria-hidden="true">
      <svg class="trust-network" viewBox="0 0 900 620"><g class="links"><path d="M100 340L300 150L500 300L730 140"/><path d="M100 340L340 500L500 300L780 460"/><path d="M300 150L340 500"/><path d="M730 140L780 460"/></g><g class="nodes"><circle cx="100" cy="340" r="14"/><circle cx="300" cy="150" r="20"/><circle cx="500" cy="300" r="31"/><circle cx="730" cy="140" r="18"/><circle cx="340" cy="500" r="17"/><circle cx="780" cy="460" r="22"/></g><g class="labels mono"><text x="60" y="385">STUDENT</text><text x="245" y="110">INSTITUTION</text><text x="455" y="360">RECORD</text><text x="690" y="98">CONTRACT</text><text x="285" y="555">CERTIFICATE</text><text x="730" y="520">VERIFIER</text></g></svg><div class="hash mono">0x8F…A19 / VERIFIED</div>
    </div>`;
  return `
    <div class="case-project-visual case-project-visual--lifeline" aria-hidden="true">
      <div class="radar"><i></i><i></i><i></i><span class="request-dot"></span><span class="donor-dot donor-dot--one"></span><span class="donor-dot donor-dot--two"></span><span class="donor-dot donor-dot--three"></span></div><div class="lifeline-status mono"><span>REQUEST #A-104</span><b>SEARCHING → MATCHED → CONTACTED</b></div><svg class="match-line" viewBox="0 0 600 500"><path d="M90 280 C220 90 365 390 535 170"/></svg>
    </div>`;
}

qs('#work-detail').innerHTML = `
  <article class="case-study case-study--${project.theme}">
    <section class="case-hero section">
      <div class="case-hero__meta mono"><span>${project.index}</span><span>${project.type}</span><span>${project.year}</span></div>
      <h1>${project.title.replaceAll(' ', '<br />')}</h1>
      <p>${project.subtitle}</p>
      <div class="case-facts">${facts}</div>
      ${renderCaseVisual(project.theme)}
      <div class="case-hero__scroll mono"><span>SCROLL TO INSPECT</span><i></i></div>
    </section>

    <section class="case-overview section">
      <div class="section-index mono">OVERVIEW</div>
      <h2>${project.overview}</h2>
    </section>

    <section class="case-challenge section">
      <div class="section-index mono">CHALLENGE</div>
      <div><h2>BUILDING THE SYSTEM AROUND THE REAL OPERATION.</h2><p>${project.challenge}</p></div>
    </section>

    <section class="case-system section">
      <div class="section-index mono">SYSTEM</div>
      <h2>CONNECTED BY DESIGN.</h2>
      <div class="system-map">${systemNodes}</div>
    </section>

    <section class="case-interface section" id="interface-sequence">
      <div class="case-interface__sticky">
        <span class="case-interface__title mono">INTERFACE SEQUENCE</span>
        <span class="case-interface__counter mono" id="interface-counter">01 / ${String(project.interfaces.length).padStart(2, '0')}</span>
        ${interfaces}
      </div>
    </section>

    <section class="case-capabilities section">
      <div class="section-index mono">CAPABILITIES</div>
      <ul>${capabilities}</ul>
    </section>

    <section class="case-decisions section">
      <div class="section-index mono">ENGINEERING DECISIONS</div>
      <div class="case-decisions__content"><h2>THE PRODUCT SHAPES THE TECHNICAL CHOICES.</h2>${decisions}</div>
    </section>

    <section class="case-engineering section">
      <div class="section-index mono">TECHNOLOGY</div>
      <h2>TOOLS CHOSEN TO SUPPORT THE SYSTEM.</h2>
      <div class="case-stack">${stack}</div>
      <a href="${project.repository}" target="_blank" rel="noreferrer">OPEN REPOSITORY <span>↗</span></a>
    </section>

    <a class="next-project section" href="./work.html?project=${project.next}" data-next-project>
      <span class="mono">NEXT PROJECT / ${nextProject.index}</span>
      <strong>${nextProject.title}</strong>
      <i>→</i>
    </a>
  </article>`;

function initObservers() {
  if (!('IntersectionObserver' in window)) { qsa('.section, .system-node').forEach(el => el.classList.add('is-visible')); return; }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) entry.target.classList.add('is-visible');
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  qsa('.section, .system-node').forEach(el => observer.observe(el));
}

function initInterfaceSequence() {
  const section = qs('.case-interface');
  const scenes = qsa('.interface-scene');
  const counter = qs('#interface-counter');
  if (!section || !scenes.length) return;
  let active = -1;
  const update = () => {
    const rect = section.getBoundingClientRect();
    const travel = Math.max(1, rect.height - innerHeight);
    const progress = clamp(-rect.top / travel);
    const index = Math.min(scenes.length - 1, Math.floor(progress * scenes.length));
    if (index === active) return;
    active = index;
    scenes.forEach((scene, sceneIndex) => scene.classList.toggle('is-active', sceneIndex === index));
    if (counter) counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(scenes.length).padStart(2, '0')}`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

function initProgress() {
  const bar = qs('#case-progress-bar');
  if (!bar) return;
  let ticking = false;
  const update = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bar.style.transform = `scaleX(${clamp(scrollY / max)})`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

function initCursor() {
  if (!finePointer || reduceMotion) return;
  const cursor = qs('#cursor');
  if (!cursor) return;
  document.body.classList.add('has-pointer');
  let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y;
  window.addEventListener('pointermove', event => { tx = event.clientX; ty = event.clientY; }, { passive: true });
  const loop = () => {
    x += (tx - x) * .17; y += (ty - y) * .17;
    cursor.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    requestAnimationFrame(loop);
  };
  loop();
  qsa('a').forEach(link => {
    link.addEventListener('mouseenter', () => cursor.classList.add('is-link'));
    link.addEventListener('mouseleave', () => cursor.classList.remove('is-link', 'is-project'));
  });
  const next = qs('[data-next-project]');
  next?.addEventListener('mouseenter', () => {
    cursor.classList.remove('is-link'); cursor.classList.add('is-project');
    qs('span', cursor).textContent = 'NEXT';
  });
}

function initNextTransition() {
  const link = qs('[data-next-project]');
  const overlay = qs('#page-transition');
  const title = qs('#transition-title');
  if (!link || !overlay || reduceMotion) return;
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const rect = link.getBoundingClientRect();
    overlay.style.setProperty('--tx', `${rect.left + rect.width / 2}px`);
    overlay.style.setProperty('--ty', `${rect.top + rect.height / 2}px`);
    title.textContent = nextProject.title;
    overlay.classList.add('is-active');
    document.body.style.overflow = 'hidden';
    window.setTimeout(() => { location.href = link.href; }, 760);
  });
}

function initVisualParallax() {
  const visual = qs('.case-project-visual');
  if (!visual || reduceMotion) return;
  const update = () => {
    const y = Math.min(scrollY * .08, 95);
    visual.style.translate = `0 ${y}px`;
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
}

window.addEventListener('pageshow', () => {
  document.body.style.overflow = '';
  qs('#page-transition')?.classList.remove('is-active');
});

initObservers();
initInterfaceSequence();
initProgress();
initCursor();
initNextTransition();
initVisualParallax();
