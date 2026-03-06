/* ═══════════════════════════════════════════════════
   EBJ FASHION GALLERY · main.js · Performance Build
   No GSAP · No Lenis · No SplitType · No Parallax
   Pure native JS — fast on every device
═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  /* ── ICONS ─────────────────────────────────────── */
  if (typeof lucide !== 'undefined') lucide.createIcons();

  /* ── PRELOADER ──────────────────────────────────── */
  const preloader = document.getElementById('preloader');
  const fillEl    = document.getElementById('preloaderFill');
  const pctEl     = document.getElementById('preloaderPct');
  let prog = 0;

  const loader = setInterval(() => {
    prog += Math.random() * 18 + 5;
    if (prog > 100) prog = 100;
    if (fillEl) fillEl.style.width = prog + '%';
    if (pctEl)  pctEl.textContent  = Math.round(prog) + '%';
    if (prog >= 100) {
      clearInterval(loader);
      setTimeout(() => {
        preloader.classList.add('done');
        bootPage();
      }, 320);
    }
  }, 60);

  /* ── BOOT ───────────────────────────────────────── */
  function bootPage() {
    initNav();
    initReveal();
    initCounters();
    initForm();
    initMobileMenu();
    initBTT();
  }

  /* ── NAV ────────────────────────────────────────── */
  function initNav() {
    const nav     = document.getElementById('nav');
    const sections = document.querySelectorAll('section[id]');
    const links    = document.querySelectorAll('.nav__link');

    // Active link via IntersectionObserver
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(l => l.classList.remove('active'));
        const a = document.querySelector(`.nav__link[href="#${e.target.id}"]`);
        if (a) a.classList.add('active');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach(s => obs.observe(s));

    // Scrolled state
    const onScroll = () => {
      nav.classList.toggle('scrolled', window.scrollY > 50);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // Smooth-scroll anchors (native, no library)
    document.querySelectorAll('a[href^="#"]').forEach(a => {
      a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        closeMobileMenu();
        const top = target.getBoundingClientRect().top + window.scrollY - 80;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ── MOBILE MENU ────────────────────────────────── */
  const hamburger     = document.getElementById('hamburger');
  const menuClose     = document.getElementById('menuClose');
  const mobileMenu    = document.getElementById('mobileMenu');
  const mobileOverlay = document.getElementById('mobileOverlay');

  function openMobileMenu() {
    mobileMenu.classList.add('open');
    mobileOverlay.classList.add('show');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMobileMenu() {
    mobileMenu.classList.remove('open');
    mobileOverlay.classList.remove('show');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }
  function initMobileMenu() {
    hamburger.addEventListener('click', () =>
      mobileMenu.classList.contains('open') ? closeMobileMenu() : openMobileMenu()
    );
    menuClose.addEventListener('click', closeMobileMenu);
    mobileOverlay.addEventListener('click', closeMobileMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileMenu(); });
  }

  /* ── BACK TO TOP ────────────────────────────────── */
  function initBTT() {
    const btt = document.getElementById('btt');
    window.addEventListener('scroll', () => {
      btt.classList.toggle('show', window.scrollY > 500);
    }, { passive: true });
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  /* ── SCROLL REVEAL (IntersectionObserver, no GSAP) ─ */
  function initReveal() {
    const els = document.querySelectorAll('.reveal-up');
    if (!els.length) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });

    els.forEach(el => obs.observe(el));
  }

  /* ── STAT COUNTERS ──────────────────────────────── */
  function initCounters() {
    const nums = document.querySelectorAll('.hero__stat-num');
    if (!nums.length) return;

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el     = entry.target;
        const target = parseInt(el.dataset.target || 0);
        const dur    = 1400; // ms
        const start  = performance.now();

        const tick = now => {
          const t = Math.min((now - start) / dur, 1);
          // ease out cubic
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(eased * target);
          if (t < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -5% 0px' });

    nums.forEach(el => obs.observe(el));
  }

  /* ── HERO SLIDER ────────────────────────────────── */
  /* Handled entirely via CSS @keyframes reelScroll — no JS needed */

  /* ── CONTACT FORM ───────────────────────────────── */
  function initForm() {
    const form   = document.getElementById('contactForm');
    if (!form) return;

    const nameI  = document.getElementById('formName');
    const emailI = document.getElementById('formEmail');
    const msgI   = document.getElementById('formMsg');
    const nameE  = document.getElementById('nameErr');
    const emailE = document.getElementById('emailErr');
    const msgE   = document.getElementById('msgErr');
    const subBtn = document.getElementById('submitBtn');
    const btnTxt = subBtn.querySelector('.btn__text');
    const btnIco = subBtn.querySelector('.btn__icon');
    const loader = document.getElementById('btnLoader');
    const succ   = document.getElementById('formSuccess');
    const re     = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function validate() {
      let ok = true;
      const setErr = (inp, err, cond) => {
        if (cond) { inp.classList.add('error');    err.classList.add('show');    ok = false; }
        else       { inp.classList.remove('error'); err.classList.remove('show'); }
      };
      setErr(nameI,  nameE,  !nameI.value.trim());
      setErr(emailI, emailE, !re.test(emailI.value.trim()));
      setErr(msgI,   msgE,   !msgI.value.trim());
      return ok;
    }

    [nameI, emailI, msgI].forEach(inp => {
      inp.addEventListener('blur',  validate);
      inp.addEventListener('input', () => inp.classList.remove('error'));
    });

    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (!validate()) return;

      btnTxt.style.opacity = '0.4';
      btnIco.style.opacity = '0';
      loader.classList.remove('hidden');
      subBtn.disabled = true;

      await new Promise(r => setTimeout(r, 1600));

      btnTxt.style.opacity = '1';
      btnIco.style.opacity = '1';
      loader.classList.add('hidden');
      subBtn.disabled = false;
      succ.classList.remove('hidden');
      form.reset();

      setTimeout(() => succ.classList.add('hidden'), 7000);
    });
  }

});