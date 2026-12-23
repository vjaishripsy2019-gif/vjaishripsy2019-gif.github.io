/* ==========================================================================
   Jaishri Vasu — Soulful Mind Nest
   Interactions & motion · vanilla JS, no dependencies
   ========================================================================== */
(() => {
  'use strict';

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

  /* ------------------------------------------------------------------------
     Year
     ------------------------------------------------------------------------ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ------------------------------------------------------------------------
     Header · scroll progress · active nav
     ------------------------------------------------------------------------ */
  const header = $('#site-header');
  const progressBar = $('#scroll-progress-bar');
  const navLinks = $$('.nav__links a[data-nav]');
  const sectionIds = navLinks
    .map((a) => a.getAttribute('href'))
    .filter((h) => h && h.startsWith('#'))
    .map((h) => h.slice(1));
  const sections = sectionIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  let scrollTicking = false;
  function onScrollFrame() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset;
    const doc = document.documentElement;

    if (header) header.classList.toggle('is-scrolled', y > 28);

    if (progressBar) {
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? clamp(y / max, 0, 1) : 0;
      progressBar.style.transform = `scaleX(${p})`;
    }

    if (sections.length) {
      let current = '';
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= window.innerHeight * 0.42) current = sec.id;
      }
      // If we're at the very top of the page, no nav item is active
      if (y < 120) current = '';
      navLinks.forEach((a) => {
        const isCurrent = a.getAttribute('href') === `#${current}`;
        a.classList.toggle('is-active', isCurrent);
        if (isCurrent) a.setAttribute('aria-current', 'location');
        else a.removeAttribute('aria-current');
      });
    }

    if (heroVisual && !prefersReduced.matches && window.innerWidth > 980) {
      const shift = clamp(y * 0.04, 0, 48);
      heroVisual.style.transform = `translate3d(0, ${shift}px, 0)`;
    }
  }
  function requestScrollFrame() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }
  const heroVisual = $('.hero__visual[data-parallax]');
  window.addEventListener('scroll', requestScrollFrame, { passive: true });
  window.addEventListener('resize', requestScrollFrame);
  onScrollFrame();

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window && !prefersReduced.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -7% 0px', threshold: 0.08 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  /* ------------------------------------------------------------------------
     Mobile menu
     ------------------------------------------------------------------------ */
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const menuLinks = $$('.mobile-menu a');
  let menuOpen = false;

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('is-open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (open) {
      window.setTimeout(() => {
        const first = $('.mobile-menu__nav a');
        if (first && menuOpen) first.focus({ preventScroll: true });
      }, 300);
    } else if (document.activeElement && mobileMenu.contains(document.activeElement)) {
      menuToggle.focus({ preventScroll: true });
    }
  }
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMenu(!menuOpen));
    menuLinks.forEach((link) => {
      link.addEventListener('click', () => {
        if (menuOpen) setMenu(false);
      });
    });
    // Close if viewport grows past breakpoint
    window.addEventListener('resize', () => {
      if (menuOpen && window.innerWidth > 1100) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------------
     Approach tabs (accessible, keyboard + click)
     ------------------------------------------------------------------------ */
  const tabs = $$('.approach-tab');
  const panels = $$('.approach-panel');
  const stage = $('.approach__stage');

  function activateTab(index, focusTab = false) {
    if (!tabs.length) return;
    const next = (index + tabs.length) % tabs.length;
    tabs.forEach((tab, i) => {
      const active = i === next;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach((panel, i) => {
      const active = i === next;
      panel.hidden = !active;
      panel.classList.remove('is-active');
      if (active) {
        // restart panel animation
        void panel.offsetWidth;
        panel.classList.add('is-active');
      }
    });
    if (stage) {
      const accent = tabs[next].dataset.accent || '#E9A987';
      stage.style.setProperty('--stage-accent', accent);
      const orb = $('.approach__orb', stage);
      if (orb && !prefersReduced.matches) {
        const offsets = ['0px, 0px', '22px, -14px', '10px, -26px', '-8px, -8px'];
        orb.style.transform = `translate(${offsets[next] || '0px, 0px'})`;
      }
    }
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activateTab(i));
    tab.addEventListener('keydown', (e) => {
      const key = e.key;
      if (key === 'ArrowDown' || key === 'ArrowRight') {
        e.preventDefault();
        activateTab(i + 1, true);
      } else if (key === 'ArrowUp' || key === 'ArrowLeft') {
        e.preventDefault();
        activateTab(i - 1, true);
      } else if (key === 'Home') {
        e.preventDefault();
        activateTab(0, true);
      } else if (key === 'End') {
        e.preventDefault();
        activateTab(tabs.length - 1, true);
      }
    });
  });
  if (tabs.length) activateTab(0);

  /* ------------------------------------------------------------------------
     Session filters
     ------------------------------------------------------------------------ */
  const filterBtns = $$('.filter');
  const sessionCards = $$('.session-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter || 'all';
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      sessionCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.remove('is-entering');
        card.classList.toggle('is-filtered-out', !show);
        if (show) {
          card.classList.add('is-in');
          void card.offsetWidth;
          card.classList.add('is-entering');
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     Feedback wall — arrows, progress, drag to scroll, keyboard
     ------------------------------------------------------------------------ */
  const wallViewport = $('#wall-viewport');
  const wallTrack = $('#wall-track');
  const wallPrev = $('#wall-prev');
  const wallNext = $('#wall-next');
  const wallProgress = $('#wall-progress');

  if (wallViewport && wallTrack) {
    const cardStep = () => {
      const first = $('.note-card', wallTrack);
      if (!first) return 320;
      const style = window.getComputedStyle(wallTrack);
      const gap = parseFloat(style.columnGap || style.gap || '16') || 16;
      return first.getBoundingClientRect().width + gap;
    };

    const updateWall = () => {
      const max = wallViewport.scrollWidth - wallViewport.clientWidth;
      const x = wallViewport.scrollLeft;
      const ratio = max > 0 ? clamp(x / max, 0, 1) : 0;
      if (wallProgress) {
        // thumb occupies 18% of the bar; travel is 82%
        wallProgress.style.transform = `scaleX(${0.18 + ratio * 0.82})`;
        wallProgress.style.transformOrigin = '0 50%';
      }
      if (wallPrev) wallPrev.disabled = x <= 2;
      if (wallNext) wallNext.disabled = x >= max - 2;
    };

    const scrollWallBy = (dir) => {
      wallViewport.scrollBy({ left: dir * cardStep(), behavior: prefersReduced.matches ? 'auto' : 'smooth' });
    };

    if (wallPrev) wallPrev.addEventListener('click', () => scrollWallBy(-1));
    if (wallNext) wallNext.addEventListener('click', () => scrollWallBy(1));
    wallViewport.addEventListener('scroll', () => window.requestAnimationFrame(updateWall), { passive: true });
    window.addEventListener('resize', updateWall);

    wallViewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        scrollWallBy(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        scrollWallBy(-1);
      }
    });

    // Pointer drag-to-scroll (desktop)
    let dragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    let dragMoved = false;

    wallViewport.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      dragging = true;
      dragMoved = false;
      dragStartX = e.clientX;
      dragStartScroll = wallViewport.scrollLeft;
      wallViewport.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 4) dragMoved = true;
      wallViewport.scrollLeft = dragStartScroll - dx;
    });
    window.addEventListener('pointerup', () => {
      if (!dragging) return;
      dragging = false;
      wallViewport.classList.remove('is-dragging');
    });
    wallViewport.addEventListener('click', (e) => {
      if (dragMoved) {
        e.preventDefault();
        e.stopPropagation();
        dragMoved = false;
      }
    }, true);

    // Initial state after layout
    requestAnimationFrame(updateWall);
    window.addEventListener('load', updateWall);
  }

  /* ------------------------------------------------------------------------
     Studio loop — lazy play when in view
     ------------------------------------------------------------------------ */
  const loopVideos = $$('[data-loop-video]');
  if (loopVideos.length) {
    const controllers = loopVideos.map((video) => {
      let loaded = false;
      const tryPlay = () => {
        if (prefersReduced.matches) return;
        if (!loaded) {
          loaded = true;
          try { video.load(); } catch (err) { /* noop */ }
        }
        const p = video.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      };
      return { video, tryPlay };
    });

    if ('IntersectionObserver' in window) {
      const loopObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const ctrl = controllers.find((c) => c.video === entry.target);
            if (!ctrl) return;
            if (entry.isIntersecting) ctrl.tryPlay();
            else if (!ctrl.video.paused) ctrl.video.pause();
          });
        },
        { threshold: 0.25 }
      );
      controllers.forEach((c) => loopObserver.observe(c.video));
    } else {
      controllers.forEach((c) => c.tryPlay());
    }
    prefersReduced.addEventListener && prefersReduced.addEventListener('change', () => {
      controllers.forEach((c) => {
        if (prefersReduced.matches) c.video.pause();
        else c.tryPlay();
      });
    });
  }

  /* ------------------------------------------------------------------------
     Breathing orb — inhale 4 · hold 2 · exhale 6, three cycles
     ------------------------------------------------------------------------ */
  const orb = $('#breathe-orb');
  const phaseEl = $('#breathe-phase');
  const countEl = $('#breathe-count');
  const hintEl = $('#breathe-hint');
  const breatheBtn = $('#breathe-toggle');
  const halo = $('#breathe-halo');
  const breatheSection = $('#breathe');

  if (orb && phaseEl && countEl && hintEl && breatheBtn) {
    const PHASES = [
      { key: 'inhale', label: 'Breathe in', secs: 4, scale: 1.16, halo: 1.26 },
      { key: 'hold', label: 'Hold softly', secs: 2, scale: 1.16, halo: 1.26 },
      { key: 'exhale', label: 'Breathe out', secs: 6, scale: 0.74, halo: 0.8 }
    ];
    const CYCLES = 3;
    const CYCLE_SECS = PHASES.reduce((sum, p) => sum + p.secs, 0);
    const TOTAL_SECS = CYCLE_SECS * CYCLES;
    const TOTAL_MS = TOTAL_SECS * 1000;
    const DEFAULT_HINT = hintEl.textContent;
    const DEFAULT_BTN = breatheBtn.textContent;

    let running = false;
    let ended = false;
    let rafId = 0;
    let startTime = 0;
    let currentKey = '';
    let currentCycle = 0;

    countEl.setAttribute('aria-hidden', 'true');

    function segmentAt(elapsedSecs) {
      const within = elapsedSecs % CYCLE_SECS;
      let acc = 0;
      for (const phase of PHASES) {
        if (within < acc + phase.secs) {
          return { phase, index: Math.floor(elapsedSecs / CYCLE_SECS), remaining: acc + phase.secs - within };
        }
        acc += phase.secs;
      }
      const last = PHASES[PHASES.length - 1];
      return { phase: last, index: Math.floor(elapsedSecs / CYCLE_SECS), remaining: 0 };
    }

    function applyPhase(phase, secs) {
      const still = prefersReduced.matches;
      if (orb) {
        orb.style.setProperty('--breath-dur', `${secs * 1000}ms`);
        orb.style.transform = still ? 'scale(1)' : `scale(${phase.scale})`;
      }
      if (halo) {
        halo.style.transitionDuration = `${secs * 1000}ms`;
        halo.style.transform = still ? 'scale(1)' : `scale(${phase.halo})`;
      }
      const cycleNote = phase.key === 'inhale' ? ` Cycle ${Math.min(currentCycle + 1, CYCLES)} of ${CYCLES}` : '';
      phaseEl.textContent = phase.label;
      breatheBtn.setAttribute('aria-label', `${phase.label} — cycle ${Math.min(currentCycle + 1, CYCLES)} of ${CYCLES}`);
    }

    function tick() {
      if (!running) return;
      const elapsedSecs = (performance.now() - startTime) / 1000;
      if (elapsedSecs >= TOTAL_SECS) {
        finish();
        return;
      }
      const seg = segmentAt(elapsedSecs);
      if (seg.phase.key !== currentKey || seg.index !== currentCycle) {
        currentKey = seg.phase.key;
        currentCycle = seg.index;
        applyPhase(seg.phase, seg.phase.secs);
      }
      countEl.textContent = `${Math.max(1, Math.ceil(seg.remaining))}`;
      rafId = window.requestAnimationFrame(tick);
    }

    function start() {
      ended = false;
      running = true;
      currentKey = '';
      currentCycle = -1;
      breatheSection && breatheSection.classList.add('is-breathing');
      // Reset to resting size instantly before the first inhale
      orb.style.setProperty('--breath-dur', '0ms');
      orb.style.transform = prefersReduced.matches ? 'scale(1)' : 'scale(0.74)';
      if (halo) {
        halo.style.transitionDuration = '0ms';
        halo.style.transform = prefersReduced.matches ? 'scale(1)' : 'scale(0.8)';
      }
      breatheBtn.textContent = 'Stop the pause';
      hintEl.textContent = 'Follow the circle: let the breath come in, rest, and leave a little slower.';
      // Force layout so the reset takes effect before the first animated phase
      void orb.offsetWidth;
      startTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }

    function stop(showIdle = true) {
      running = false;
      window.cancelAnimationFrame(rafId);
      breatheSection && breatheSection.classList.remove('is-breathing');
      orb.style.setProperty('--breath-dur', '700ms');
      orb.style.transform = 'scale(1)';
      if (halo) {
        halo.style.transitionDuration = '700ms';
        halo.style.transform = 'scale(1)';
      }
      if (showIdle) {
        ended = false;
        phaseEl.textContent = 'Ready when you are';
        countEl.textContent = '';
        hintEl.textContent = DEFAULT_HINT;
        breatheBtn.textContent = DEFAULT_BTN;
        breatheBtn.removeAttribute('aria-label');
      }
    }

    function finish() {
      stop(false);
      ended = true;
      phaseEl.textContent = 'Softly done';
      countEl.textContent = '';
      hintEl.textContent = 'However that felt, thank you for pausing. Carry it gently with you.';
      breatheBtn.textContent = 'Take one more breath';
      orb.style.setProperty('--breath-dur', '900ms');
      orb.style.transform = 'scale(1)';
    }

    breatheBtn.addEventListener('click', () => {
      if (running) {
        stop(true);
      } else {
        // If previously ended, restoring happens automatically in start()
        if (ended) ended = false;
        start();
      }
    });

    // If the visitor scrolls far away mid-breath, stop quietly to save battery
    if ('IntersectionObserver' in window) {
      const breathObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting && running) stop(true);
          });
        },
        { threshold: 0.05 }
      );
      breathObserver.observe(breatheSection || orb);
    }
  }

  /* ------------------------------------------------------------------------
     Modals — video & image
     ------------------------------------------------------------------------ */
  const modalState = {
    open: null,
    lastFocus: null,
    onClose: null
  };

  function getFocusable(root) {
    return $$(
      'a[href], button:not([disabled]), input, select, textarea, video[controls], [tabindex]:not([tabindex="-1"])',
      root
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
  }

  function openModal(modal, closeBtn, onOpen, onClose) {
    if (!modal) return;
    modalState.open = modal;
    modalState.lastFocus = document.activeElement;
    modalState.onClose = onClose || null;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (onOpen) onOpen();
    window.setTimeout(() => {
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }, 60);
  }

  function closeModal() {
    const modal = modalState.open;
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (modalState.onClose) modalState.onClose();
    const last = modalState.lastFocus;
    modalState.open = null;
    modalState.onClose = null;
    if (last && typeof last.focus === 'function') last.focus({ preventScroll: true });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (modalState.open) {
        e.preventDefault();
        closeModal();
      } else if (menuOpen) {
        e.preventDefault();
        setMenu(false);
      }
      return;
    }
    if (e.key === 'Tab' && modalState.open) {
      const focusables = getFocusable(modalState.open);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---- Video modal ---- */
  const videoModal = $('#video-modal');
  const modalVideo = $('#modal-video');
  const videoTitle = $('#video-modal-title');
  const videoDesc = $('#video-modal-desc');

  if (videoModal && modalVideo) {
    const closeVideoModal = () => {
      try {
        modalVideo.pause();
        modalVideo.removeAttribute('src');
        modalVideo.load();
      } catch (err) { /* noop */ }
    };

    $$('[data-video-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.src;
        if (!src) return;
        if (videoTitle) videoTitle.textContent = btn.dataset.title || 'A film by Jaishri Vasu';
        if (videoDesc) videoDesc.innerHTML = btn.dataset.meta || '';
        modalVideo.setAttribute('aria-label', btn.dataset.title || 'Video');
        modalVideo.src = src;
        openModal(videoModal, $('.modal__close', videoModal), () => {
          const playPromise = modalVideo.play();
          if (playPromise && typeof playPromise.catch === 'function') playPromise.catch(() => {});
        }, closeVideoModal);
      });
    });

    $$('[data-modal-close]', videoModal).forEach((el) => el.addEventListener('click', closeModal));
  }

  /* ---- Image modal ---- */
  const imageModal = $('#image-modal');
  const modalImg = $('#image-modal-img');
  const imageTitle = $('#image-modal-title');
  const imageDesc = $('#image-modal-desc');
  const defaultImageDesc = imageDesc ? imageDesc.textContent : '';

  if (imageModal && modalImg) {
    $$('[data-image-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.imageOpen;
        if (!src) return;
        modalImg.src = src;
        modalImg.alt = btn.dataset.imageAlt || btn.dataset.imageTitle || 'Photograph from a session';
        if (imageTitle) imageTitle.innerHTML = btn.dataset.imageTitle || 'From a session';
        if (imageDesc) imageDesc.innerHTML = btn.dataset.imageDesc || defaultImageDesc;
        openModal(imageModal, $('.modal__close', imageModal));
      });
    });
    $$('[data-image-close]', imageModal).forEach((el) => el.addEventListener('click', closeModal));
  }

  // Original feedback sheets — reuse image modal
  if (imageModal && modalImg) {
    $$('[data-image-open]').forEach((btn) => {
      if (!btn.dataset.imageDesc && !btn.dataset.imageTitle) return;
    });
  }

  /* ------------------------------------------------------------------------
     Contact form — validation, topic preselect, mailto compose
     ------------------------------------------------------------------------ */
  const form = $('#contact-form');
  const topicSelect = $('#topic');
  const formStatus = $('#form-status');
  const FORM_DEFAULT_NOTE =
    'This opens your email app with the message ready to send — nothing is stored on this website.';

  if (topicSelect) {
    const options = Array.from(topicSelect.options).map((o) => o.value);
    $$('[data-service]').forEach((link) => {
      link.addEventListener('click', () => {
        const wanted = link.dataset.service;
        if (wanted && options.includes(wanted)) {
          topicSelect.value = wanted;
          const wrap = topicSelect.closest('.select-wrap');
          if (wrap) {
            wrap.classList.add('is-picked');
            window.setTimeout(() => wrap.classList.remove('is-picked'), 1600);
          }
        }
      });
    });
  }

  if (form) {
    const nameInput = $('#name', form);
    const emailInput = $('#email', form);
    const messageInput = $('#message', form);

    const setStatus = (text, cls) => {
      if (!formStatus) return;
      formStatus.textContent = text;
      formStatus.classList.remove('is-success', 'is-error');
      if (cls) formStatus.classList.add(cls);
    };

    const markInvalid = (input, invalid) => {
      if (!input) return;
      input.classList.toggle('is-invalid', invalid);
      if (invalid) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    };

    [nameInput, emailInput].forEach((input) => {
      if (!input) return;
      input.addEventListener('input', () => {
        markInvalid(input, false);
        if (formStatus && formStatus.classList.contains('is-error')) setStatus(FORM_DEFAULT_NOTE, null);
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
      const nameOk = name.length >= 2;
      const topic = topicSelect ? topicSelect.value : 'General enquiry';
      const message = messageInput ? messageInput.value.trim() : '';

      markInvalid(nameInput, !nameOk);
      markInvalid(emailInput, !emailOk);

      if (!nameOk || !emailOk) {
        const firstInvalid = !nameOk ? nameInput : emailInput;
        if (firstInvalid) firstInvalid.focus();
        setStatus(
          !nameOk && !emailOk
            ? 'Please add your name and a valid email so I can reply.'
            : !nameOk
              ? 'Please add your name so I know how to address you.'
              : 'Please check your email address — it looks incomplete.',
          'is-error'
        );
        return;
      }

      const fallbackLine = message || `I'd like to know more about ${topic.toLowerCase()}.`;
      const subject = `Enquiry — ${topic} — ${name}`;
      const body = [
        'Hello Jaishri,',
        '',
        fallbackLine,
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`,
        '',
        'Thank you.'
      ].join('\r\n');

      const mailto = `mailto:vjaishripsy2019@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus(
        'Opening your email app with the message ready to send. If nothing opens, please write to vjaishripsy2019@gmail.com.',
        'is-success'
      );
      window.location.href = mailto;
    });
  }

  /* ------------------------------------------------------------------------
     Back to top
     ------------------------------------------------------------------------ */
  const backToTop = $('#back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReduced.matches ? 'auto' : 'smooth' });
    });
  }

  /* ------------------------------------------------------------------------
     Custom cursor + magnetic buttons (desktop / fine pointer only)
     ------------------------------------------------------------------------ */
  const cursorDot = $('.cursor-dot');
  const cursorRing = $('.cursor-ring');
  const magnetics = $$('.magnetic');

  function initCursor() {
    if (!cursorDot || !cursorRing || !finePointer.matches || prefersReduced.matches) return;
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let cursorRaf = 0;
    let visible = false;

    const HOVER_SELECTOR =
      'a, button, [role="tab"], select, input, textarea, label, .note-card, .session-card, .film__frame, .hero__note';
    const LIGHT_SELECTOR = '.approach, .breathe, .wall, .studio, .footer, .spaces, .modal.is-open';

    const render = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      cursorRing.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
      cursorRaf = window.requestAnimationFrame(render);
    };

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        ringX = mouseX;
        ringY = mouseY;
        cursorDot.classList.add('is-visible');
        cursorRing.classList.add('is-visible');
      }
    }, { passive: true });

    document.addEventListener('mouseover', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      if (!target) return;
      const hoverEl = target.closest(HOVER_SELECTOR);
      cursorRing.classList.toggle('is-hover', !!hoverEl);
      cursorRing.classList.toggle('is-light', !!target.closest(LIGHT_SELECTOR));
    });

    document.addEventListener('mouseleave', () => {
      visible = false;
      cursorDot.classList.remove('is-visible');
      cursorRing.classList.remove('is-visible');
    });

    document.addEventListener('mouseenter', () => {
      if (visible) {
        cursorDot.classList.add('is-visible');
        cursorRing.classList.add('is-visible');
      }
    });

    render();
    void cursorRaf;
  }

  function initMagnetics() {
    if (!finePointer.matches || prefersReduced.matches) return;
    magnetics.forEach((el) => {
      const strength = 0.24;
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        el.style.setProperty('--mx', `${(relX * strength).toFixed(1)}px`);
        el.style.setProperty('--my', `${(relY * strength * 0.8).toFixed(1)}px`);
      });
      el.addEventListener('mouseleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  const startPointerExtras = () => {
    if (!finePointer.matches || prefersReduced.matches) return;
    initCursor();
    initMagnetics();
  };
  startPointerExtras();
})();
