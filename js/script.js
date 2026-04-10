/* ── Barre de progression de lecture ── */
  const progressBar = document.getElementById('readingProgress');
  const header = document.getElementById('guideHeader');
  const btnTop = document.getElementById('btnTop');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = progress + '%';

    /* Header shadow */
    header.classList.toggle('scrolled', scrollTop > 30);

    /* Bouton retour en haut */
    btnTop.classList.toggle('show', scrollTop > 400);
  });

  /* ── Sidebar TOC active state ── */
  const tocLinks = document.querySelectorAll('.toc a');
  const sections = document.querySelectorAll('.guide-section');

  const observerOptions = { rootMargin: '-100px 0px -60% 0px', threshold: 0 };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        tocLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  /* ── Fade-up animation ── */
  const fadeObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-up').forEach(el => fadeObserver.observe(el));

  /* ── Active nav link on scroll ── */
  const navLinks = document.querySelectorAll('.guide-nav .nav-link');
  const navObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { rootMargin: '-100px 0px -70% 0px', threshold: 0 });

  sections.forEach(section => navObserver.observe(section));

  /* ── Fermer le menu mobile au clic ── */
  document.querySelectorAll('.guide-nav .nav-link').forEach(link => {
    link.addEventListener('click', () => {
      const navCollapse = document.getElementById('guideNav');
      const bsCollapse = bootstrap.Collapse.getInstance(navCollapse);
      if (bsCollapse) bsCollapse.hide();
    });
  });

  // Bouton retour en haut
  (() => {
  const btn = document.getElementById('btnTop');
  let audioCtx = null;
  let isScrollingToTop = false;

  /* --- Lazy AudioContext (contourne autoplay policy) --- */
  function getCtx() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  /* --- Son DÉPART : ding ascendant --- */
  function playDeparture() {
    const ctx = getCtx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(600, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(1400, ctx.currentTime + .25);
    g.gain.setValueAtTime(.35, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + .4);
    o.connect(g).connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + .4);
  }

  /* --- Son ARRIVÉE : double ding cristallin --- */
  function playArrival() {
    const ctx = getCtx();
    [0, .12].forEach((delay, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = i === 0 ? 1200 : 1600;
      g.gain.setValueAtTime(.3, ctx.currentTime + delay);
      g.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + delay + .5);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + delay);
      o.stop(ctx.currentTime + delay + .5);
    });
  }

  /* --- Afficher / masquer le bouton --- */
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);

    /* Détection arrivée en haut */
    if (isScrollingToTop && window.scrollY === 0) {
      isScrollingToTop = false;
      playArrival();
    }
  }, { passive: true });

  /* --- Clic --- */
  btn.addEventListener('click', () => {
    playDeparture();
    isScrollingToTop = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();

/* ══════ HORLOGE TEMPS RÉEL ══════ */
(() => {
  const el = document.getElementById('navClock');
  const jours = ['Dimanche','Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'];
  const mois = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];

  function maj() {
    const d = new Date();
    const jour = jours[d.getDay()];
    const num = d.getDate();
    const m = mois[d.getMonth()];
    const h = String(d.getHours()).padStart(2,'0');
    const mn = String(d.getMinutes()).padStart(2,'0');
    const s = String(d.getSeconds()).padStart(2,'0');
    el.textContent = `${jour} ${num} ${m} · ${h}:${mn}:${s}`;
  }
  maj();
  setInterval(maj, 1000);
})();