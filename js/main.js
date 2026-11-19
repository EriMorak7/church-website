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
    videoSrc:       '01_congregation-wide.mp4',
    posterSrc:      'hero-poster.jpg',

    // Text content
    churchName:     'Christ Heritage Tabernacle Ministries',
    headline:       'Welcome to Church!',
    subline:        'Christ Heritage Tabernacle Ministries. Your family in faith.',
    serviceTimes:   'Sundays: 8:00 AM to 12:00pm • Mon Prayers: 5:30pm • Wed Bible Study: 6:30 PM • 1st Sat Transformation Hour',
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
    hamburger.addEventListener('click', function () {
      const isOpen = hamburger.classList.toggle('active');
      overlay.classList.toggle('open', isOpen);
      document.body.style.overflow = isOpen ? 'hidden' : '';
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close overlay when a link is clicked
    overlay.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        hamburger.classList.remove('active');
        overlay.classList.remove('open');
        document.body.style.overflow = '';
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close overlay on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay.classList.contains('open')) {
        hamburger.classList.remove('active');
        overlay.classList.remove('open');
        document.body.style.overflow = '';
        hamburger.setAttribute('aria-expanded', 'false');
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

})();
