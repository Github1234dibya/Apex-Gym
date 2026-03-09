/* ═══════════════════════════════════════════════════════════
   APEX FITNESS GYM — script.js (Multi-Page)
   Handles: cinematic opening (home only), navbar, hamburger,
            scroll-reveal, parallax, contact form, counters
═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const isHomePage = document.body.classList.contains('page-home');
  const isInnerPage = document.body.classList.contains('page-inner');

  /* ─────────────────────────────────────────────
     1. CINEMATIC OPENING (home page only)
  ───────────────────────────────────────────── */
  if (isHomePage) {
    const overlay = document.getElementById('intro-overlay');
    const hero = document.getElementById('hero');

    document.body.classList.add('no-scroll');

    // Phase 2: open panels
    setTimeout(() => {
      if (overlay) overlay.classList.add('panels-open');
    }, 900);

    // Phase 4: remove overlay, unlock scroll, trigger hero zoom
    setTimeout(() => {
      overlay.style.pointerEvents = 'none';
      if (!document.body.classList.contains('page-home')) {
        overlay.style.display = 'none';
      }
      if (overlay) overlay.classList.add('done');
      document.body.classList.remove('no-scroll');
      if (hero) hero.classList.add('revealed');
    }, 1800);
  }

  // Admin Auth Nav Check
  if (localStorage.getItem('adminLoggedIn') === 'true') {
    document.querySelectorAll('.admin-only').forEach(el => el.style.display = 'block');
  }

  /* ─────────────────────────────────────────────
     2. NAVBAR — scroll-based styling
        Inner pages start already "scrolled"
  ───────────────────────────────────────────── */
  const navbar = document.getElementById('navbar');

  const handleNavScroll = () => {
    if (window.scrollY > 40 || isInnerPage) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  // Immediately apply on inner pages
  if (isInnerPage && navbar) navbar.classList.add('scrolled');

  window.addEventListener('scroll', handleNavScroll, { passive: true });

  /* ─────────────────────────────────────────────
     3. HAMBURGER MENU
  ───────────────────────────────────────────── */
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      hamburger.classList.toggle('active');
    });
    navMenu.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        hamburger.classList.remove('active');
      });
    });
  }

  /* ─────────────────────────────────────────────
     4. SCROLL-REVEAL ANIMATIONS
  ───────────────────────────────────────────── */
  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        animObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  // Stagger grid children
  const staggerSelectors = [
    '.program-card', '.pricing-card', '.value-card',
    '.trainer-card', '.program-full-card', '.faq-item',
    '.strip-item'
  ];

  staggerSelectors.forEach(sel => {
    document.querySelectorAll(sel).forEach((el, i) => {
      if (!el.hasAttribute('data-anim')) {
        el.setAttribute('data-anim', 'fade-up');
      }
      el.style.transitionDelay = `${i * 70}ms`;
    });
  });

  // Apply animation to remaining [data-anim] elements
  document.querySelectorAll('[data-anim]').forEach(el => {
    animObserver.observe(el);
  });

  /* ─────────────────────────────────────────────
     5. HERO PARALLAX (home only)
  ───────────────────────────────────────────── */
  if (isHomePage) {
    const heroImg = document.querySelector('.hero-img');
    const hero = document.getElementById('hero');

    if (heroImg && hero) {
      window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        if (scrolled < hero.offsetHeight) {
          heroImg.style.transform = `scale(1) translateY(${scrolled * 0.22}px)`;
        }
      }, { passive: true });
    }
  }

  /* ─────────────────────────────────────────────
     6. CONTACT FORM
  ───────────────────────────────────────────── */
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('form-submit');

  if (form && submitBtn) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      submitBtn.textContent = 'Sending…';
      submitBtn.disabled = true;

      setTimeout(() => {
        submitBtn.textContent = '✓ Message Sent!';
        submitBtn.style.background = '#2a7a3a';
        submitBtn.style.color = '#fff';
        form.reset();

        setTimeout(() => {
          submitBtn.textContent = 'Send Message';
          submitBtn.style.background = '';
          submitBtn.style.color = '';
          submitBtn.disabled = false;
        }, 3000);
      }, 1400);
    });
  }

  /* ─────────────────────────────────────────────
     7. STAT COUNTER ANIMATION (home only)
  ───────────────────────────────────────────── */
  if (isHomePage) {
    const statNums = document.querySelectorAll('.stat-num');

    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const raw = el.textContent;
        const num = parseInt(raw.replace(/\D/g, ''));
        const suffix = raw.replace(/[0-9]/g, '');
        let start = 0;
        const duration = 1200;

        const step = (timestamp) => {
          if (!start) start = timestamp;
          const progress = Math.min((timestamp - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(eased * num) + suffix;
          if (progress < 1) requestAnimationFrame(step);
        };

        requestAnimationFrame(step);
        counterObserver.unobserve(el);
      });
    }, { threshold: 0.8 });

    statNums.forEach(el => counterObserver.observe(el));
  }

  /* ─────────────────────────────────────────────
     8. PAGE HERO PARALLAX (inner pages)
  ───────────────────────────────────────────── */
  if (isInnerPage) {
    const pageHeroImg = document.querySelector('.page-hero-img');
    if (pageHeroImg) {
      window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        if (scrolled < 500) {
          pageHeroImg.style.transform = `translateY(${scrolled * 0.3}px)`;
        }
      }, { passive: true });
    }
  }

  /* ─────────────────────────────────────────────
     9. BENTO 3D TILT (all pages with .bento-card)
  ───────────────────────────────────────────── */
  const bentoCards = document.querySelectorAll('.bento-card');

  // Scroll-reveal stagger for bento cards
  if (typeof animObserver !== 'undefined') {
    bentoCards.forEach((card, i) => {
      card.setAttribute('data-anim', 'fade-up');
      card.style.transitionDelay = `${i * 80}ms`;
      animObserver.observe(card);
    });
  }

  // 3D tilt on mouse move
  bentoCards.forEach(card => {
    let animFrame;

    card.addEventListener('mousemove', e => {
      cancelAnimationFrame(animFrame);
      animFrame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const cx = r.width / 2;
        const cy = r.height / 2;
        const tiltX = ((y - cy) / cy) * -9;
        const tiltY = ((x - cx) / cx) * 11;

        card.style.transform =
          `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.025,1.025,1.025)`;

        // Shimmer follows cursor
        const shimmer = card.querySelector('.card-shimmer');
        if (shimmer) {
          shimmer.style.background =
            `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.11) 0%, transparent 62%)`;
        }

        // Colored glow shadow from --glow custom property
        const glow = getComputedStyle(card).getPropertyValue('--glow').trim() || '200,169,81';
        card.style.boxShadow =
          `0 28px 70px rgba(${glow}, 0.22), 0 0 0 1px rgba(255,255,255,0.07)`;
      });
    });

    card.addEventListener('mouseleave', () => {
      cancelAnimationFrame(animFrame);
      card.style.transform =
        'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
      const shimmer = card.querySelector('.card-shimmer');
      if (shimmer) shimmer.style.background = 'none';
      card.style.boxShadow = '';
    });
  });

})();

