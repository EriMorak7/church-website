/* ==========================================================================
   Christ Heritage Tabernacle Ministries – Main JavaScript
   ==========================================================================
   All editable text, paths and timing values are in the CONFIG object below.
   ========================================================================== */

(function () {
  'use strict';

  /* -----------------------------------------------------------------------
     CONFIG – edit these values to change content / behavior
     ----------------------------------------------------------------------- */
  const CONFIG = {
    // Paths (relative to site root)
    logoWhite:      'logo-white.png',
    logoColor:      'logo.jpg',
    videoSrc:       'convention/IMG_7679.mp4',
    posterSrc:      'convention/thumbnails/IMG_7679.jpg',

    // Text content
    churchName:     'Christ Heritage Tabernacle Ministries',
    headline:       'Welcome to Church!',
    subline:        'Christ Heritage Tabernacle Ministries. Your family in faith.',
    serviceTimes:   'Sundays: 8:00 AM • Mon Prayers: 5:30pm • Wed Bible Study: 5:30 PM • 1st Sat Transformation Hour',
    metaTitle:      'Welcome Home – Christ Heritage Tabernacle Ministries',
    metaDescription:'Join Christ Heritage Tabernacle Ministries — a warm, welcoming community of faith. Plan your visit and experience powerful worship every Sunday.',

    // Timing (ms)
    heroDelay:      250,    // prompt entrance so welcome text shows without long wait
    sublineDelay:   200,    // smooth gap between headline and subline
    buttonsDelay:   200,    // gap between subline and buttons
    scrollThreshold: 80,    // px before header turns solid

    // Nav links (lead to dedicated pages)
    navLinks: [
      { label: 'Give',     href: 'give.html'     },
      { label: 'Visit',    href: 'visit.html'    },
      { label: 'Messages', href: 'messages.html' },
      { label: 'About',    href: 'about.html'    },
    ],
  };

  /* -----------------------------------------------------------------------
     DOM REFERENCES
     ----------------------------------------------------------------------- */
  const header        = document.getElementById('site-header');
  const hamburger     = document.getElementById('hamburger');
  const overlay       = document.getElementById('mobile-menu');
  const heroVideo     = document.getElementById('hero-video');
  const videoToggle   = document.getElementById('video-toggle');
  const heroBadge     = document.querySelector('.hero-badge');
  const heroHeadline  = document.querySelector('.hero-headline');
  const heroSubline   = document.querySelector('.hero-subline');
  const heroButtons   = document.querySelector('.hero-buttons');
  const heroTimes     = document.querySelector('.hero-service-times');

  /* -----------------------------------------------------------------------
     HEADER SCROLL — toggle "scrolled" class (throttled by rAF)
     ----------------------------------------------------------------------- */
  let ticking = false;

  function onScroll() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        if (window.scrollY > CONFIG.scrollThreshold) {
          header.classList.add('scrolled');
        } else {
          header.classList.remove('scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  // Run once on load in case the page is already scrolled
  onScroll();


  /* -----------------------------------------------------------------------
     HAMBURGER MENU
     ----------------------------------------------------------------------- */
  if (hamburger && overlay) {
    function setMenuOpen(isOpen) {
      hamburger.classList.toggle('active', isOpen);
      overlay.classList.toggle('open', isOpen);
      document.body.classList.toggle('menu-open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      hamburger.setAttribute('aria-expanded', String(isOpen));
      hamburger.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    }

    // Add a dedicated close (X) button inside the mobile menu overlay
    let closeBtn = overlay.querySelector('.mobile-menu-close');
    if (!closeBtn) {
      closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'mobile-menu-close';
      closeBtn.setAttribute('aria-label', 'Close navigation menu');
      closeBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
      overlay.insertBefore(closeBtn, overlay.firstChild);
    }

    closeBtn.addEventListener('click', function () {
      setMenuOpen(false);
    });

    hamburger.addEventListener('click', function () {
      setMenuOpen(!overlay.classList.contains('open'));
    });

    // Close overlay when a link is clicked
    overlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    // Close overlay on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) {
        setMenuOpen(false);
      }
    });
  }


  /* -----------------------------------------------------------------------
     HERO TEXT ANIMATION SEQUENCE
     Respects prefers-reduced-motion: if the user prefers reduced motion,
     all text is visible immediately (handled via CSS), and the video does
     not autoplay.
     ----------------------------------------------------------------------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (heroVideo && !prefersReducedMotion) {
    let heroFallbackUsed = false;
    heroVideo.addEventListener('loadedmetadata', function () {
      if (heroVideo.videoWidth === 0 && !heroFallbackUsed) {
        heroFallbackUsed = true;
        heroVideo.src = '/api/convention-stream?file=IMG_7679.mp4';
        heroVideo.load();
        heroVideo.play().catch(function () {});
      }
    }, { once: true }); // only for the initial clip; later clips handle their own fallback
  }

  if (prefersReducedMotion) {
    // Show everything immediately
    if (heroBadge)    heroBadge.classList.add('visible');
    if (heroHeadline) heroHeadline.classList.add('visible');
    if (heroSubline)  heroSubline.classList.add('visible');
    if (heroButtons)  heroButtons.classList.add('visible');
    if (heroTimes)    heroTimes.classList.add('visible');

    // Pause video — show poster only
    if (heroVideo) {
      heroVideo.pause();
      heroVideo.removeAttribute('autoplay');
    }
    // Show the toggle as paused
    if (videoToggle) videoToggle.classList.add('paused');

  } else {
    // Normal animation sequence
    setTimeout(function () {
      if (heroBadge) heroBadge.classList.add('visible');
      if (heroHeadline) heroHeadline.classList.add('visible');

      setTimeout(function () {
        if (heroSubline) heroSubline.classList.add('visible');

        setTimeout(function () {
          if (heroButtons) heroButtons.classList.add('visible');
          if (heroTimes)   heroTimes.classList.add('visible');
        }, CONFIG.buttonsDelay);
      }, CONFIG.sublineDelay);
    }, CONFIG.heroDelay);
  }


  /* -----------------------------------------------------------------------
     VIDEO PAUSE / PLAY TOGGLE
     ----------------------------------------------------------------------- */
  if (videoToggle && heroVideo) {
    videoToggle.addEventListener('click', function () {
      if (heroVideo.paused) {
        heroVideo.play();
        videoToggle.classList.remove('paused');
        videoToggle.setAttribute('aria-label', 'Pause background video');
      } else {
        heroVideo.pause();
        videoToggle.classList.add('paused');
        videoToggle.setAttribute('aria-label', 'Play background video');
      }
    });
  }


  /* -----------------------------------------------------------------------
     CHURCH FORMS SUBMISSION (FormSubmit AJAX -> christheritagetabernacle@gmail.com)
     ----------------------------------------------------------------------- */
  const FORM_AJAX_ENDPOINT = 'https://formsubmit.co/ajax/christheritagetabernacle@gmail.com';
  const FORM_POST_ENDPOINT = 'https://formsubmit.co/christheritagetabernacle@gmail.com';

  document.querySelectorAll('form[data-church-form]').forEach(function (form) {
    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const alertId = form.getAttribute('data-alert-id');
      const successAlert = alertId ? document.getElementById(alertId) : null;
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalBtnText = submitBtn ? submitBtn.textContent : '';

      let errorAlert = form.parentNode.querySelector('.form-error-alert');
      if (!errorAlert) {
        errorAlert = document.createElement('div');
        errorAlert.className = 'form-error-alert';
        errorAlert.setAttribute('role', 'alert');
        form.parentNode.insertBefore(errorAlert, form);
      }

      if (successAlert) successAlert.style.display = 'none';
      errorAlert.style.display = 'none';

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      const formData = new FormData(form);
      const subject = form.getAttribute('data-form-subject');
      if (subject) formData.set('_subject', subject);

      const emailField = form.querySelector('input[type="email"]');
      if (emailField && emailField.value.trim()) {
        formData.set('_replyto', emailField.value.trim());
      }

      const payload = {};
      formData.forEach(function (value, key) {
        payload[key] = value;
      });

      const controller = new AbortController();
      const timeoutId = setTimeout(function () { controller.abort(); }, 10000);

      try {
        const response = await fetch(FORM_AJAX_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(payload),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        const result = await response.json().catch(function () { return {}; });
        if (!response.ok || (result.success !== true && result.success !== 'true')) {
          throw new Error(result.message || 'AJAX blocked or form not yet activated');
        }

        if (successAlert) {
          successAlert.style.display = 'block';
          successAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        form.reset();
      } catch (err) {
        clearTimeout(timeoutId);
        // Fall back to standard FormSubmit POST (required for first-time activation / reCAPTCHA)
        if (!form.querySelector('input[name="_next"]')) {
          const nextInput = document.createElement('input');
          nextInput.type = 'hidden';
          nextInput.name = '_next';
          nextInput.value = window.location.href;
          form.appendChild(nextInput);
        }
        if (subject && !form.querySelector('input[name="_subject"]')) {
          const subjInput = document.createElement('input');
          subjInput.type = 'hidden';
          subjInput.name = '_subject';
          subjInput.value = subject;
          form.appendChild(subjInput);
        }
        form.action = FORM_POST_ENDPOINT;
        form.method = 'POST';
        form.submit();
        return;
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  });

})();
