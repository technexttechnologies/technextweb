/**
 * TECHNEXT TECHNOLOGIES — script.js  v3.0
 * Premium Corporate Website — Production JavaScript
 * Features: FormSubmit, Touch Ripples, Desktop Cursor,
 *           Hero Canvas, Scroll Reveal, Counters, Nav Indicator
 */
'use strict';

/* ════════════════════════════════════════════
   PAGE LOADER
════════════════════════════════════════════ */
(function initLoader() {
  const loader = document.createElement('div');
  loader.className = 'page-loader';
  loader.innerHTML = `
    <div class="loader-logo">
      <img class="loader-logo-img"
        src="https://res.cloudinary.com/dwzerbhuj/image/upload/q_auto/f_auto/v1776917252/Untitled-2_gx7mta.png"
        alt="TECHNEXT TECHNOLOGIES" />
    </div>
    <div class="loader-track"><div class="loader-bar" id="loaderBar"></div></div>
  `;
  document.body.prepend(loader);
  document.body.classList.add('loading');

  let pct = 0;
  const bar = loader.querySelector('#loaderBar');

  const tick = setInterval(() => {
    pct += Math.random() * 22 + 10;
    if (pct > 92) pct = 92;
    if (bar) bar.style.width = pct + '%';
  }, 130);

  const finish = () => {
    clearInterval(tick);
    if (bar) bar.style.width = '100%';
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.classList.remove('loading');
      setTimeout(() => loader.remove(), 700);
    }, 280);
  };

  if (document.readyState === 'complete') {
    finish();
  } else {
    window.addEventListener('load', finish, { once: true });
    // Safety fallback
    setTimeout(finish, 3500);
  }
})();

/* ════════════════════════════════════════════
   DOMContentLoaded init
════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {

  /* ────────────────────────────────────────
     SMOOTH SCROLL — anchor links
  ──────────────────────────────────────── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const navH = document.getElementById('mainNav')?.offsetHeight || 72;
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - navH, behavior: 'smooth' });
    });
  });

  /* ────────────────────────────────────────
     NAVIGATION — scroll state + active indicator
  ──────────────────────────────────────── */
  const nav       = document.getElementById('mainNav');
  const navLinks  = document.querySelectorAll('.nav-link[data-nav]');
  const sections  = document.querySelectorAll('section[id]');
  const indicator = document.getElementById('navIndicator');

  // Move the active-section indicator pill under the matching link
  const moveIndicator = (linkEl) => {
    if (!indicator || !linkEl) return;
    const navRect  = nav.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    indicator.style.left  = (linkRect.left - navRect.left) + 'px';
    indicator.style.width = linkRect.width + 'px';
  };

  const onScroll = () => {
    const y = window.scrollY;

    // Glassmorphism state
    if (y > 50) nav?.classList.add('scrolled');
    else        nav?.classList.remove('scrolled');

    // Active section detection
    let current = '';
    sections.forEach(s => {
      if (y >= s.offsetTop - 110) current = s.id;
    });

    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', isActive);
      if (isActive) moveIndicator(link);
    });
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ────────────────────────────────────────
     MOBILE MENU
  ──────────────────────────────────────── */
  const toggle  = document.getElementById('navToggle');
  const overlay = document.getElementById('mobileOverlay');

  const openMenu = () => {
    toggle?.classList.add('open');
    toggle?.setAttribute('aria-expanded', 'true');
    overlay?.classList.add('open');
    overlay?.removeAttribute('aria-hidden');
    document.body.style.overflow = 'hidden';
  };
  const closeMenu = () => {
    toggle?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
    overlay?.classList.remove('open');
    overlay?.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  toggle?.addEventListener('click', () =>
    toggle.classList.contains('open') ? closeMenu() : openMenu()
  );
  document.querySelectorAll('[data-mobile-nav]').forEach(l => l.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ────────────────────────────────────────
     HERO VIDEO — mobile & desktop autoplay reliability
  ──────────────────────────────────────── */
  const heroVideo = document.getElementById('heroVideo');
  if (heroVideo) {
    heroVideo.muted = true;
    heroVideo.defaultMuted = true;
    heroVideo.playsInline = true;
    heroVideo.setAttribute('muted', '');
    heroVideo.setAttribute('playsinline', '');
    heroVideo.setAttribute('webkit-playsinline', '');

    const playHeroVideo = () => {
      if (!heroVideo.paused) return;
      const p = heroVideo.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    };

    playHeroVideo();
    heroVideo.addEventListener('loadedmetadata', playHeroVideo, { once: true });
    heroVideo.addEventListener('canplay', playHeroVideo, { once: true });
    document.addEventListener('touchstart', playHeroVideo, { once: true, passive: true });
    document.addEventListener('pointerdown', playHeroVideo, { once: true, passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) playHeroVideo();
    });
  }

  /* ────────────────────────────────────────
     HERO CANVAS — particle constellation network
  ──────────────────────────────────────── */
  const heroCanvas = document.getElementById('heroCanvas');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroCanvas && !prefersReduced) {
    const ctx = heroCanvas.getContext('2d');
    const heroSection = heroCanvas.closest('.hero');
    let width = 0, height = 0, dpr = 1;
    let particles = [];
    let animId = null;
    let isHeroVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    const getCount = () => (window.innerWidth < 768 ? 38 : 62);
    const getMaxDist = () => (window.innerWidth < 768 ? 115 : 135);

    class Particle {
      constructor(initial) {
        this.reset(initial);
      }
      reset(initial = false) {
        this.x  = Math.random() * width;
        this.y  = initial ? Math.random() * height : height + 8;
        this.r  = window.innerWidth < 768 ? (Math.random() * 1.6 + 0.85) : (Math.random() * 1.5 + 0.6);
        this.vx = (Math.random() - 0.5) * 0.36;
        this.vy = -(Math.random() * 0.34 + 0.12);
        this.phase = Math.random() * Math.PI * 2;
        this.alpha = 0.3;
        this.color = Math.random() > 0.35 ? '#93C5FD' : '#22D3EE';
      }
      step() {
        this.x += this.vx;
        this.y += this.vy;
        this.phase += 0.016;
        this.alpha = 0.24 + (Math.sin(this.phase) * 0.5 + 0.5) * 0.38;

        if (this.x < -10) this.x = width + 10;
        if (this.x > width + 10) this.x = -10;
        if (this.y < -10) this.reset(false);
      }
      draw() {
        ctx.globalAlpha = this.alpha;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
      }
    }

    const resizeCanvas = () => {
      const parent = heroCanvas.parentElement;
      if (!parent) return;
      width  = parent.offsetWidth  || window.innerWidth;
      height = parent.offsetHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width  = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getCount();
      if (particles.length === 0) {
        for (let i = 0; i < targetCount; i++) particles.push(new Particle(true));
      } else if (particles.length < targetCount) {
        while (particles.length < targetCount) particles.push(new Particle(true));
      } else if (particles.length > targetCount) {
        particles.length = targetCount;
      }
    };

    resizeCanvas();
    if ('ResizeObserver' in window && heroCanvas.parentElement) {
      new ResizeObserver(resizeCanvas).observe(heroCanvas.parentElement);
    } else {
      window.addEventListener('resize', resizeCanvas);
    }

    if (heroSection && window.matchMedia('(pointer: fine)').matches) {
      heroSection.addEventListener('mousemove', e => {
        const rect = heroCanvas.getBoundingClientRect();
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      }, { passive: true });
      heroSection.addEventListener('mouseleave', () => {
        pointer.active = false;
      }, { passive: true });
    }

    const drawConnections = () => {
      const maxDist = getMaxDist();
      ctx.lineWidth = 0.7;
      for (let i = 0; i < particles.length; i++) {
        const p1 = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            ctx.globalAlpha = (1 - dist / maxDist) * 0.16;
            ctx.strokeStyle = '#60A5FA';
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
        if (pointer.active) {
          const dx = p1.x - pointer.x;
          const dy = p1.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 160) {
            ctx.globalAlpha = (1 - dist / 160) * 0.24;
            ctx.strokeStyle = '#38BDF8';
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }
    };

    const renderFrame = () => {
      if (document.hidden || !isHeroVisible) {
        animId = null;
        return;
      }
      ctx.clearRect(0, 0, width, height);
      drawConnections();
      for (let i = 0; i < particles.length; i++) {
        particles[i].step();
        particles[i].draw();
      }
      animId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (!animId && !document.hidden && isHeroVisible) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    if ('IntersectionObserver' in window && heroSection) {
      new IntersectionObserver(entries => {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible) startLoop();
      }, { threshold: 0.01 }).observe(heroSection);
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    startLoop();
  }

  /* ────────────────────────────────────────
     SCROLL REVEAL — IntersectionObserver
  ──────────────────────────────────────── */
  const revEls = document.querySelectorAll('.reveal-up,.reveal-left,.reveal-right');

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('revealed'); io.unobserve(e.target); }
      });
    }, { threshold: .1, rootMargin: '0px 0px -50px 0px' });
    revEls.forEach(el => io.observe(el));
  } else {
    revEls.forEach(el => el.classList.add('revealed'));
  }

  /* ────────────────────────────────────────
     ANIMATED COUNTERS
  ──────────────────────────────────────── */
  const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

  const animCount = (el, target, dur = 1800) => {
    const start = performance.now();
    const tick  = now => {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.round(easeOutCubic(p) * target);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  if ('IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          animCount(e.target, parseInt(e.target.dataset.count, 10));
          cio.unobserve(e.target);
        }
      });
    }, { threshold: .6 });
    document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));
  }

  /* ────────────────────────────────────────
     DETECT touch vs pointer device
  ──────────────────────────────────────── */
  const isTouchDevice =
    ('ontouchstart' in window) ||
    (navigator.maxTouchPoints > 0) ||
    window.matchMedia('(hover: none)').matches;

  /* ────────────────────────────────────────
     DESKTOP CURSOR — dot + trailing ring
  ──────────────────────────────────────── */
  if (!isTouchDevice) {
    const dot  = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    if (dot && ring) {
      let mx = -120, my = -120, rx = -120, ry = -120;

      document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
      document.addEventListener('mouseleave', () => {
        dot.style.opacity = '0'; ring.style.opacity = '0';
      });
      document.addEventListener('mouseenter', () => {
        dot.style.opacity = '1'; ring.style.opacity = '1';
      });

      const interactables = 'a,button,[role="button"],input,textarea,.service-card,.why-pillar,.why-cta';
      document.querySelectorAll(interactables).forEach(el => {
        el.addEventListener('mouseenter', () => ring.classList.add('is-hover'));
        el.addEventListener('mouseleave', () => ring.classList.remove('is-hover'));
      });

      const RAF = () => {
        if (dot)  dot.style.transform  = `translate(${mx - 2.5}px,${my - 2.5}px)`;
        rx += (mx - rx) * .11;
        ry += (my - ry) * .11;
        if (ring) ring.style.transform = `translate(${rx - 17}px,${ry - 17}px)`;
        requestAnimationFrame(RAF);
      };
      RAF();
    }
  } else {
    // Remove cursor elements on touch
    document.getElementById('cursorDot')?.remove();
    document.getElementById('cursorRing')?.remove();
  }

  /* ────────────────────────────────────────
     MOBILE TOUCH RIPPLE
  ──────────────────────────────────────── */
  if (isTouchDevice) {
    const spawnRipple = (x, y, size = 100) => {
      const el = document.createElement('div');
      el.className = 'touch-ripple';
      el.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
      document.body.appendChild(el);
      el.addEventListener('animationend', () => el.remove(), { once: true });
    };

    // Ripple on tap start
    document.addEventListener('touchstart', e => {
      const t = e.touches[0];
      spawnRipple(t.clientX, t.clientY, 80);
    }, { passive: true });

    // Larger ripple on buttons / links
    document.querySelectorAll('.touch-target,.btn-primary,.btn-outline,.btn-ghost,.mobile-cta,.nav-cta').forEach(el => {
      el.addEventListener('touchstart', e => {
        const r = el.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const cy = r.top  + r.height / 2;
        spawnRipple(cx, cy, Math.max(r.width, r.height) * 1.6);
      }, { passive: true });
    });
  }

  /* ────────────────────────────────────────
     CONTACT FORM — FormSubmit + validation
  ──────────────────────────────────────── */
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('formSubmit');
  const successEl  = document.getElementById('formSuccess');
  const errorEl    = document.getElementById('formError');

  const fName    = document.getElementById('fName');
  const fEmail   = document.getElementById('fEmail');
  const fMessage = document.getElementById('fMsg');
  const errName  = document.getElementById('errName');
  const errEmail = document.getElementById('errEmail');
  const errMsg   = document.getElementById('errMsg');

  if (form && submitBtn) {

    const validEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

    const clearFieldError = (input, errEl) => {
      input?.classList.remove('error');
      if (errEl) errEl.textContent = '';
    };

    const setFieldError = (input, errEl, msg) => {
      input?.classList.add('error');
      if (errEl) errEl.textContent = msg;
    };

    const clearAll = () => {
      [fName, fEmail, fMessage].forEach((f, i) =>
        clearFieldError(f, [errName, errEmail, errMsg][i])
      );
    };

    const validate = () => {
      let ok = true; clearAll();
      if (!fName?.value.trim())                              { setFieldError(fName,    errName,  'Please enter your full name.');         ok = false; }
      if (!fEmail?.value.trim() || !validEmail(fEmail.value)){ setFieldError(fEmail,   errEmail, 'Please enter a valid email address.');  ok = false; }
      if (!fMessage?.value.trim())                           { setFieldError(fMessage, errMsg,   'Please write your message.');           ok = false; }
      return ok;
    };

    // Real-time blur validation
    fName?.addEventListener('blur',    () => { if (fName.value.trim())          clearFieldError(fName, errName);    });
    fEmail?.addEventListener('blur',   () => { if (validEmail(fEmail.value))    clearFieldError(fEmail, errEmail);  });
    fMessage?.addEventListener('blur', () => { if (fMessage.value.trim())       clearFieldError(fMessage, errMsg);  });

    // Track submission state (prevent double-submit)
    let isSubmitting = false;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      if (!validate()) { fName.focus(); return; }

      // Loading state
      isSubmitting = true;
      submitBtn.disabled = true;
      submitBtn.classList.add('loading');
      if (successEl) successEl.hidden = true;
      if (errorEl)   errorEl.hidden   = true;

      try {
        const data     = new FormData(form);
        const response = await fetch(form.action, {
          method: 'POST',
          body:   data,
          headers: { Accept: 'application/json' }
        });

        if (response.ok) {
          // Success
          form.reset(); clearAll();
          if (successEl) {
            successEl.hidden = false;
            successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            setTimeout(() => { successEl.hidden = true; }, 8000);
          }
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
      } catch (err) {
        console.error('Form submission error:', err);
        if (errorEl) {
          errorEl.hidden = false;
          errorEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
      }
    });
  }

  /* ────────────────────────────────────────
     FOOTER BACK-TO-TOP
  ──────────────────────────────────────── */
  document.querySelector('.footer-totop')?.addEventListener('click', e => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ────────────────────────────────────────
     SECTION DIVIDER — staggered line entrance
  ──────────────────────────────────────── */
  if ('IntersectionObserver' in window) {
    const dividerIO = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const line = e.target.querySelector('.divider-line');
          if (line) { line.style.transform = 'scaleX(1)'; line.style.opacity = '1'; }
          dividerIO.unobserve(e.target);
        }
      });
    }, { threshold: .5 });
    document.querySelectorAll('.section-divider').forEach(el => {
      const line = el.querySelector('.divider-line');
      if (line) { line.style.transform = 'scaleX(.3)'; line.style.opacity = '0'; line.style.transition = 'transform .8s var(--ease-out), opacity .8s ease'; }
      dividerIO.observe(el);
    });  }

  /* ────────────────────────────────────────
     SERVICE CARD 3D CINEMATIC ANIMATION
  ──────────────────────────────────────── */
  const svcCards = document.querySelectorAll('.svc-card');
  svcCards.forEach(card => {
    const inner = card.querySelector('.svc-inner');
    if (!inner) return;

    // Detect mobile touch devices to disable 3D on them
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    if (isTouch) return;

    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      
      // Calculate rotation (-12 to 12 degrees)
      const rotateX = ((y - centerY) / centerY) * -12;
      const rotateY = ((x - centerX) / centerX) * 12;
      
      inner.style.transition = 'none';
      inner.style.transform = `scale3d(1.02, 1.02, 1.02) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      inner.style.transition = 'transform 0.6s cubic-bezier(0.25, 1, 0.5, 1)';
      inner.style.transform = 'scale3d(1, 1, 1) rotateX(0) rotateY(0)';
    });
    
    card.addEventListener('mouseenter', () => {
      inner.style.transition = 'transform 0.2s cubic-bezier(0.25, 1, 0.5, 1)';
    });
  });

}); // end DOMContentLoaded
