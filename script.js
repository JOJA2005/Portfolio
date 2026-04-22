/* PAGE LOADER */
(function() {
  const loader = document.getElementById('loader');
  const fill   = document.getElementById('loader-fill');
  if (!loader || !fill) return;

  let progress = 0;
  const tick = setInterval(() => {
    progress += Math.random() * 18;
    if (progress >= 100) {
      progress = 100;
      clearInterval(tick);
      fill.style.width = '100%';
      setTimeout(() => {
        loader.classList.add('hidden');
        document.body.classList.remove('loading');
      }, 420);
    } else {
      fill.style.width = progress + '%';
    }
  }, 60);

  setTimeout(() => {
    if (loader) loader.classList.add('hidden');
    document.body.classList.remove('loading');
  }, 3000);
})();

document.addEventListener('DOMContentLoaded', () => {

  /* SCROLL PROGRESS BAR */
  const scrollProgress = document.getElementById('scroll-progress');
  if (scrollProgress) {
    window.addEventListener('scroll', () => {
      const scrollTop  = window.scrollY;
      const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      scrollProgress.style.width = pct + '%';
    }, { passive: true });
  }

  /* CUSTOM CURSOR */
  const cursor         = document.getElementById('cursor');
  const cursorFollower = document.getElementById('cursor-follower');
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor.style.left = mouseX + 'px';
    cursor.style.top  = mouseY + 'px';
  });

  (function animateFollower() {
    followerX += (mouseX - followerX) * 0.1;
    followerY += (mouseY - followerY) * 0.1;
    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top  = followerY + 'px';
    requestAnimationFrame(animateFollower);
  })();

  const hoverTargets = document.querySelectorAll('a, button, .nav-link, .tool-badge, .work-card, .service-card, .about-value, .contact-detail-item');
  hoverTargets.forEach(el => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  /* ACTIVE NAV LINK ON SCROLL */
  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-link');

  function updateActiveLink() {
    const scrollY = window.scrollY + window.innerHeight * 0.35;
    sections.forEach(section => {
      const sTop = section.offsetTop;
      const sH   = section.offsetHeight;
      if (scrollY >= sTop && scrollY < sTop + sH) {
        navItems.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + section.id);
        });
      }
    });
  }

  /* STICKY NAVBAR */
  const navbar = document.getElementById('navbar');

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
    updateActiveLink();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* MOBILE HAMBURGER */
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('nav-links');

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  navLinks.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', false);
    });
  });

  /* IMAGE PARALLAX */
  const heroPortrait = document.getElementById('hero-portrait');
  const heroContent = document.getElementById('hero-content');

  function onMouseParallax(e) {
    const { innerWidth, innerHeight } = window;
    const xPct = (e.clientX / innerWidth  - 0.5) * 2;
    const yPct = (e.clientY / innerHeight - 0.5) * 2;

    if (heroPortrait) {
      heroPortrait.style.transform = `scale(1.05) translate(${xPct * -8}px, ${yPct * -6}px)`;
    }
    if (heroContent) {
      heroContent.style.transform = `translate(${xPct * 4}px, ${yPct * 3}px)`;
    }
  }

  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('mousemove', onMouseParallax);
  }

  /* SMOOTH SCROLL */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'));
      const top  = target.getBoundingClientRect().top + window.scrollY - navH;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* SCROLL INDICATOR HIDE */
  const scrollIndicator = document.getElementById('scroll-indicator');
  window.addEventListener('scroll', () => {
    if (scrollIndicator) {
      scrollIndicator.style.opacity = window.scrollY > 80 ? '0' : '';
      scrollIndicator.style.pointerEvents = window.scrollY > 80 ? 'none' : '';
    }
  }, { passive: true });

  /* SCROLL REVEAL */
  const revealEls = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const siblings = Array.from(entry.target.parentElement.querySelectorAll('.reveal'));
        const idx = siblings.indexOf(entry.target);
        entry.target.style.transitionDelay = `${idx * 60}ms`;
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px 0px 0px' });

  revealEls.forEach(el => revealObserver.observe(el));

  /* ANIMATED NUMBER COUNTERS */
  const stats = document.querySelectorAll('.stat-number');
  let countersStarted = false;

  function animateCounter(el) {
    const raw    = el.textContent.trim();
    const suffix = raw.replace(/[0-9]/g, '');
    const target = parseInt(raw);
    const duration = 1400;
    const start  = performance.now();

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(2, -10 * progress);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const statsObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !countersStarted) {
      countersStarted = true;
      stats.forEach(animateCounter);
      statsObserver.disconnect();
    }
  }, { threshold: 0.5 });

  const heroStats = document.getElementById('hero-stats');
  if (heroStats) statsObserver.observe(heroStats);

  /* CONTACT FORM */
  const form        = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameEl    = document.getElementById('form-name');
      const emailEl   = document.getElementById('form-email');
      const messageEl = document.getElementById('form-message');
      let valid = true;

      [nameEl, emailEl, messageEl].forEach(el => {
        el.style.borderColor = '';
        if (!el.value.trim()) {
          el.style.borderColor = 'rgba(255,80,80,0.6)';
          valid = false;
        }
      });

      if (emailEl.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value)) {
        emailEl.style.borderColor = 'rgba(255,80,80,0.6)';
        valid = false;
      }

      if (!valid) return;

      const btn = form.querySelector('button[type=submit]');
      const originalText = btn.querySelector('span').textContent;
      btn.querySelector('span').textContent = 'Sending...';
      btn.disabled = true;

      setTimeout(() => {
        form.reset();
        btn.querySelector('span').textContent = originalText;
        btn.disabled = false;
        formSuccess.classList.add('show');
        setTimeout(() => formSuccess.classList.remove('show'), 6000);
      }, 1200);
    });

    form.querySelectorAll('input, textarea').forEach(el => {
      el.addEventListener('input', () => { el.style.borderColor = ''; });
    });
  }

  /* TOUCH DEVICE: remove custom cursor */
  if (!window.matchMedia('(pointer: fine)').matches) {
    if (cursor)         cursor.style.display = 'none';
    if (cursorFollower) cursorFollower.style.display = 'none';
    document.body.style.cursor = 'auto';
    document.querySelectorAll('a, button').forEach(el => el.style.cursor = 'pointer');
  }

  /* WORK CARD MAGNETIC EFFECT */
  document.querySelectorAll('.work-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  - 0.5) * 10;
      const y = ((e.clientY - rect.top)  / rect.height - 0.5) * 10;
      card.style.transform = `translateY(-6px) perspective(600px) rotateX(${-y * 0.4}deg) rotateY(${x * 0.4}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  console.log('%c✦ Amal Rahman Portfolio — Loaded', 'color:#00ff88; font-size:14px; font-weight:700;');
});

/* BRAND IMAGE SLIDER */
(function() {
  const sliderEl = document.getElementById('brandSlider');
  if (!sliderEl) return;

  let current = 0;
  const slides = sliderEl.querySelectorAll('.brand-slide');
  const wrap   = sliderEl.closest('.brand-slider-wrap');
  const dots   = wrap ? wrap.querySelectorAll('.brand-dot') : [];
  let timer;

  function show(n) {
    slides.forEach((s, i) => s.classList.toggle('active', i === n));
    dots.forEach((d, i)  => d.classList.toggle('active', i === n));
    current = n;
  }

  window.goBrandSlide   = n => { show(n); reset(); };
  window.nextBrandSlide = () => { show((current + 1) % slides.length); reset(); };
  window.prevBrandSlide = () => { show((current - 1 + slides.length) % slides.length); reset(); };

  function start() { timer = setInterval(() => show((current + 1) % slides.length), 4000); }
  function reset() { clearInterval(timer); start(); }

  if (wrap) {
    wrap.addEventListener('mouseenter', () => clearInterval(timer));
    wrap.addEventListener('mouseleave', start);
  }
  if (slides.length > 0) start();
})();

/* PACKAGING IMAGE SLIDER */
(function() {
  const sliderEl = document.getElementById('packagingSlider');
  if (!sliderEl) return;

  let current = 0;
  const slides = sliderEl.querySelectorAll('.brand-slide');
  const wrap   = sliderEl.closest('.brand-slider-wrap');
  const dots   = wrap ? wrap.querySelectorAll('.brand-dot') : [];
  let timer;

  function show(n) {
    slides.forEach((s, i) => s.classList.toggle('active', i === n));
    dots.forEach((d, i)  => d.classList.toggle('active', i === n));
    current = n;
  }

  window.goPackagingSlide   = n => { show(n); reset(); };
  window.nextPackagingSlide = () => { show((current + 1) % slides.length); reset(); };
  window.prevPackagingSlide = () => { show((current - 1 + slides.length) % slides.length); reset(); };

  function start() { timer = setInterval(() => show((current + 1) % slides.length), 4500); }
  function reset() { clearInterval(timer); start(); }

  if (wrap) {
    wrap.addEventListener('mouseenter', () => clearInterval(timer));
    wrap.addEventListener('mouseleave', start);
  }
  if (slides.length > 0) start();
})();

/* LIGHTBOX */
window.openLightbox = function(src, caption) {
  const lb  = document.getElementById('lightbox');
  const img = document.getElementById('lightboxImg');
  const cap = document.getElementById('lightboxCaption');
  img.src = src;
  img.alt = caption || '';
  cap.textContent = caption || '';
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
};
window.closeLightbox = function() {
  const lb = document.getElementById('lightbox');
  lb.classList.remove('open');
  document.body.style.overflow = '';
  setTimeout(() => {
    document.getElementById('lightboxImg').src = '';
  }, 350);
};
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.closeLightbox();
});