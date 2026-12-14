/* Scripture verse slideshow (homepage) */
(function () {
  'use strict';

  const INTERVAL_MS = 6000;

  function init(root) {
    const slides = Array.from(root.querySelectorAll('.scripture-slide'));
    const dotsWrap = root.querySelector('.scripture-dots');
    if (slides.length < 2) return;

    let current = slides.findIndex(s => s.classList.contains('is-active'));
    if (current < 0) current = 0;
    let timer = null;

    const dots = slides.map((slide, i) => {
      const ref = slide.querySelector('.scripture-ref');
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'scripture-dot';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', 'Show ' + (ref ? ref.textContent.trim() : 'verse ' + (i + 1)));
      dot.addEventListener('click', () => {
        show(i);
        restart();
      });
      dotsWrap.appendChild(dot);
      return dot;
    });

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === current;
        s.classList.toggle('is-active', active);
        s.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      dots.forEach((d, i) => {
        const active = i === current;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', active ? 'true' : 'false');
        d.tabIndex = active ? 0 : -1;
      });
    }

    // Always auto-advance; manual navigation just resets the timer
    function start() {
      stop();
      timer = setInterval(() => show(current + 1), INTERVAL_MS);
    }
    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }
    function restart() { start(); }

    document.addEventListener('visibilitychange', () => {
      document.hidden ? stop() : start();
    });

    // Arrow-key navigation between dots
    dotsWrap.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      show(current + (e.key === 'ArrowRight' ? 1 : -1));
      dots[current].focus();
    });

    // Swipe support on touch devices
    let touchX = null;
    root.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', (e) => {
      if (touchX === null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) {
        show(current + (dx < 0 ? 1 : -1));
        restart();
      }
      touchX = null;
    });

    show(current);
    start();
  }

  function boot() {
    document.querySelectorAll('.scripture-slideshow').forEach(init);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
