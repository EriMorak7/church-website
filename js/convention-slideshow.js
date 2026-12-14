/* ==========================================================================
   Christ Heritage Tabernacle Ministries – Convention Video Slideshow
   Plays videos from /convention sequentially as a smooth auto-advancing slideshow
   ========================================================================== */

(function () {
  'use strict';

  const CONVENTION_SLIDES = [
    {
      id: 'IMG_7679',
      filename: 'IMG_7679.mp4',
      title: 'Opening Praise & Altar Worship Ministration',
      category: 'Praise & Worship',
      duration: '0:30',
      orientation: 'landscape',
      description: 'Live worship leader, choir, and instrumentalists leading the congregation in high praise from the sanctuary altar.',
      src: 'convention/IMG_7679.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7679.mp4',
      thumbnail: 'convention/thumbnails/IMG_7679.jpg'
    },
    {
      id: 'IMG_7681',
      filename: 'IMG_7681.mp4',
      title: 'Joyful Praise with Tambourine & Lifted Hands',
      category: 'Praise & Worship',
      duration: '0:29',
      orientation: 'landscape',
      description: 'Spirit-filled celebration and joyful singing in the congregation with tambourine praise and lifted hands.',
      src: 'convention/IMG_7681.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7681.mp4',
      thumbnail: 'convention/thumbnails/IMG_7681.jpg'
    },
    {
      id: 'IMG_7690',
      filename: 'IMG_7690.mp4',
      title: 'Sisters & Mothers Rejoicing in Thanksgiving',
      category: 'Thanksgiving & Dance',
      duration: '0:24',
      orientation: 'landscape',
      description: 'Radiant joy, dancing, and thanksgiving across the congregation during the convention celebration service.',
      src: 'convention/IMG_7690.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7690.mp4',
      thumbnail: 'convention/thumbnails/IMG_7690.jpg'
    },
    {
      id: 'IMG_7696',
      filename: 'IMG_7696.mp4',
      title: 'Full Sanctuary Standing in Convention Worship',
      category: 'Congregation & Prayer',
      duration: '0:29',
      orientation: 'landscape',
      description: 'Wide sanctuary view capturing the entire church family united in worship and thanksgiving.',
      src: 'convention/IMG_7696.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7696.mp4',
      thumbnail: 'convention/thumbnails/IMG_7696.jpg'
    },
    {
      id: 'IMG_7698',
      filename: 'IMG_7698.mp4',
      title: 'Heritage Kids Convention Presentation — Reigning in Life (Part 1)',
      category: 'Children & Youth',
      duration: '3:04',
      orientation: 'landscape',
      description: 'Special Jehovah Convention ("Reigning in Life") recitation and presentation by the Children & Youth Ministry with Rev. James Morakinyo.',
      src: 'convention/IMG_7698.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7698.mp4',
      thumbnail: 'convention/thumbnails/IMG_7698.jpg'
    },
    {
      id: 'IMG_7699',
      filename: 'IMG_7699.mp4',
      title: 'Heritage Kids Scripture & Convention Ministration (Part 2)',
      category: 'Children & Youth',
      duration: '1:46',
      orientation: 'landscape',
      description: 'Inspiring scripture declaration and special ministration by the children at the Jehovah Convention altar.',
      src: 'convention/IMG_7699.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7699.mp4',
      thumbnail: 'convention/thumbnails/IMG_7699.jpg'
    },
    {
      id: 'IMG_7692',
      filename: 'IMG_7692.mp4',
      title: 'Convention Thanksgiving Procession at the Altar',
      category: 'Thanksgiving & Dance',
      duration: '0:22',
      orientation: 'landscape',
      description: 'Joyful thanksgiving procession as men, women, and families dance forward in gratitude to God.',
      src: 'convention/IMG_7692.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7692.mp4',
      thumbnail: 'convention/thumbnails/IMG_7692.jpg'
    },
    {
      id: 'IMG_7695',
      filename: 'IMG_7695.mp4',
      title: 'Pastoral Thanksgiving & Altar Celebration',
      category: 'Altar & Ministration',
      duration: '0:27',
      orientation: 'landscape',
      description: 'Rev. James Morakinyo and ministers rejoicing at the altar during the convention thanksgiving.',
      src: 'convention/IMG_7695.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7695.mp4',
      thumbnail: 'convention/thumbnails/IMG_7695.jpg'
    },
    {
      id: 'IMG_7694',
      filename: 'IMG_7694.mp4',
      title: 'Joyful Thanksgiving Dance Before the Pulpit',
      category: 'Thanksgiving & Dance',
      duration: '0:22',
      orientation: 'landscape',
      description: 'Colorful celebration and praise dance in front of the golden altar during the convention.',
      src: 'convention/IMG_7694.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7694.mp4',
      thumbnail: 'convention/thumbnails/IMG_7694.jpg'
    },
    {
      id: 'IMG_7680',
      filename: 'IMG_7680.mp4',
      title: 'Congregational Intercession & Deep Worship',
      category: 'Congregation & Prayer',
      duration: '0:16',
      orientation: 'landscape',
      description: 'Members standing across the auditorium in heartfelt prayer, reverence, and spiritual communion during the convention.',
      src: 'convention/IMG_7680.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7680.mp4',
      thumbnail: 'convention/thumbnails/IMG_7680.jpg'
    },
    {
      id: 'IMG_7686',
      filename: 'IMG_7686.mp4',
      title: 'Convention Praise Band & Worship Leader on Stage',
      category: 'Praise & Worship',
      duration: '0:15',
      orientation: 'landscape',
      description: 'Full live band—saxophone, bass guitar, drums, and keyboard—ministering alongside the worship team.',
      src: 'convention/IMG_7686.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7686.mp4',
      thumbnail: 'convention/thumbnails/IMG_7686.jpg'
    },
    {
      id: 'IMG_7693',
      filename: 'IMG_7693.mp4',
      title: 'Women of Grace Leading Praise at the Altar',
      category: 'Praise & Worship',
      duration: '0:13',
      orientation: 'landscape',
      description: 'Vibrant praise and worship led from the front of the sanctuary during the convention thanksgiving.',
      src: 'convention/IMG_7693.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7693.mp4',
      thumbnail: 'convention/thumbnails/IMG_7693.jpg'
    },
    {
      id: 'IMG_7697',
      filename: 'IMG_7697.mp4',
      title: 'Youth Music Ministry & Percussion Session',
      category: 'Children & Youth',
      duration: '0:07',
      orientation: 'landscape',
      description: 'Young instrumentalists ministering on acoustic and electronic drums during live worship.',
      src: 'convention/IMG_7697.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7697.mp4',
      thumbnail: 'convention/thumbnails/IMG_7697.jpg'
    },
    {
      id: 'IMG_7689',
      filename: 'IMG_7689.mp4',
      title: 'Heartfelt Song of Thanksgiving',
      category: 'Praise & Worship',
      duration: '0:15',
      orientation: 'portrait',
      description: 'Congregational worship and thanksgiving chorus filling the sanctuary.',
      src: 'convention/IMG_7689.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7689.mp4',
      thumbnail: 'convention/thumbnails/IMG_7689.jpg'
    },
    {
      id: 'IMG_7691',
      filename: 'IMG_7691.mp4',
      title: 'Celebration Dance in the Sanctuary',
      category: 'Thanksgiving & Dance',
      duration: '0:06',
      orientation: 'portrait',
      description: 'Members rejoicing and dancing before the Lord in unity and gratitude.',
      src: 'convention/IMG_7691.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7691.mp4',
      thumbnail: 'convention/thumbnails/IMG_7691.jpg'
    },
    {
      id: 'IMG_7687',
      filename: 'IMG_7687.mp4',
      title: 'Wholehearted Worship in the Sanctuary',
      category: 'Congregation & Prayer',
      duration: '0:06',
      orientation: 'portrait',
      description: 'Young men and women lifting up their voices and hands in passionate worship during the convention.',
      src: 'convention/IMG_7687.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7687.mp4',
      thumbnail: 'convention/thumbnails/IMG_7687.jpg'
    },
    {
      id: 'IMG_7688',
      filename: 'IMG_7688.mp4',
      title: 'Joyful Fellowship in the Auditorium',
      category: 'Thanksgiving & Dance',
      duration: '0:04',
      orientation: 'portrait',
      description: 'Warm smiles and joyful celebration among the brethren during the praise session.',
      src: 'convention/IMG_7688.mp4',
      streamSrc: '/api/convention-stream?file=IMG_7688.mp4',
      thumbnail: 'convention/thumbnails/IMG_7688.jpg'
    }
  ];

  let slides = [...CONVENTION_SLIDES];

  /**
   * Loads a video slide into an HTML5 <video> element with automatic fallback
   * to the server's live H.264 stream if the browser lacks native HEVC support.
   */
  function loadSlideVideo(videoEl, slide, shouldPlay = true) {
    if (!videoEl || !slide) return;

    let usedFallback = false;
    videoEl.poster = slide.thumbnail || 'Church/church-wide.jpg';

    function switchToFallback() {
      if (usedFallback || !slide.streamSrc) return;
      usedFallback = true;
      videoEl.src = slide.streamSrc;
      videoEl.load();
      if (shouldPlay) {
        videoEl.play().catch(() => {});
      }
    }

    const onLoadedMeta = () => {
      videoEl.removeEventListener('loadedmetadata', onLoadedMeta);
      if (videoEl.videoWidth === 0 && !usedFallback) {
        switchToFallback();
      }
    };

    const onError = () => {
      videoEl.removeEventListener('error', onError);
      if (!usedFallback) {
        switchToFallback();
      }
    };

    videoEl.addEventListener('loadedmetadata', onLoadedMeta);
    videoEl.addEventListener('error', onError);

    videoEl.src = slide.src;
    videoEl.load();
    if (shouldPlay) {
      videoEl.play().catch(() => {});
    }
  }

  /* ========================================================================
     1. HERO BACKGROUND VIDEO SLIDESHOW (5s crossfade between landscape clips)
     ======================================================================== */
  const heroVideo = document.getElementById('hero-video');
  const heroReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (heroVideo && !heroReducedMotion) {
    const HERO_SLIDE_MS = 5000;
    const FADE_MS = 1050;
    const heroSlides = slides.filter(s => s.orientation === 'landscape' && s.id !== 'IMG_7698' && s.id !== 'IMG_7699');

    if (heroSlides.length > 1) {
      // Second video layer for seamless opacity crossfade with zero black flash
      const bufferVideo = document.createElement('video');
      bufferVideo.className = 'hero-video';
      bufferVideo.muted = true;
      bufferVideo.loop = true;
      bufferVideo.playsInline = true;
      bufferVideo.setAttribute('aria-hidden', 'true');
      heroVideo.parentNode.insertBefore(bufferVideo, heroVideo.nextSibling);

      let activeVideo = heroVideo;
      let standbyVideo = bufferVideo;
      let heroIdx = 0;
      let heroTimer = null;
      let isTransitioning = false;

      const HERO_COPY = {
        IMG_7679: {
          badge: '✦ Welcome Home ✦',
          headline: 'Welcome to Christ Heritage Tabernacle Ministries',
          subline: 'Your family in faith and grace.'
        },
        IMG_7681: {
          badge: '✦ Joyful Praise ✦',
          headline: 'Lifted Hands, Grateful Hearts',
          subline: 'Entering His gates with thanksgiving and His courts with praise.'
        },
        IMG_7690: {
          badge: '✦ Thanksgiving & Joy ✦',
          headline: 'Rejoicing Together in His Presence',
          subline: 'Where faith comes alive and every heart finds renewal.'
        },
        IMG_7696: {
          badge: '✦ Sunday Worship • 8:00 AM ✦',
          headline: 'One Church Family, United in Worship',
          subline: 'Join us in Ibadan, Lagos, and New York as we exalt the Name of Jesus.'
        },
        IMG_7692: {
          badge: '✦ Celebration & Gratitude ✦',
          headline: 'Giving Glory to God for His Faithfulness',
          subline: 'Celebrating His goodness across generations.'
        },
        IMG_7695: {
          badge: '✦ Pastoral Leadership ✦',
          headline: 'Rooted in the Word, Led by the Spirit',
          subline: 'Growing in truth, prayer, and godly fellowship every week.'
        },
        IMG_7694: {
          badge: '✦ Reigning in Life ✦',
          headline: 'Victory & Freedom in Christ Jesus',
          subline: 'Experience the joy of the Lord in every season.'
        },
        IMG_7680: {
          badge: '✦ Prevailing Prayer ✦',
          headline: 'A House of Prayer for All Nations',
          subline: 'Standing together in intercession, faith, and expectation.'
        },
        IMG_7686: {
          badge: '✦ Anointed Worship ✦',
          headline: 'Singing a New Song to the Lord',
          subline: 'Spirit-filled music and worship led from the sanctuary altar.'
        },
        IMG_7693: {
          badge: '✦ Women of Grace ✦',
          headline: 'Voices Raised in Wholehearted Praise',
          subline: 'Building strong homes, steadfast faith, and loving community.'
        },
        IMG_7697: {
          badge: '✦ Next Generation ✦',
          headline: 'Raising Young Disciples for Christ',
          subline: 'Nurturing children and youth in worship, music, and the Word.'
        }
      };

      const heroBadgeEl = document.querySelector('.hero-badge');
      const heroHeadlineEl = document.querySelector('.hero-headline');
      const heroSublineEl = document.querySelector('.hero-subline');

      function blurScrollIn(els) {
        if (heroReducedMotion) return;
        els.forEach(el => {
          el.classList.remove('is-blur-out', 'is-blur-in');
          void el.offsetWidth;
          el.classList.add('is-blur-in');
        });
      }

      // Blur-scroll entrance on initial load
      if (!heroReducedMotion) {
        setTimeout(() => {
          blurScrollIn([heroBadgeEl, heroHeadlineEl, heroSublineEl].filter(Boolean));
        }, 260);
      }

      function updateHeroCopy(slideId) {
        const copy = HERO_COPY[slideId] || HERO_COPY.IMG_7679;
        const els = [heroBadgeEl, heroHeadlineEl, heroSublineEl].filter(Boolean);

        if (heroReducedMotion) {
          if (heroBadgeEl) heroBadgeEl.textContent = copy.badge;
          if (heroHeadlineEl) heroHeadlineEl.textContent = copy.headline;
          if (heroSublineEl) heroSublineEl.textContent = copy.subline;
          return;
        }

        els.forEach(el => {
          el.classList.remove('is-blur-in');
          el.classList.add('is-blur-out');
        });

        setTimeout(() => {
          if (heroBadgeEl) heroBadgeEl.textContent = copy.badge;
          if (heroHeadlineEl) heroHeadlineEl.textContent = copy.headline;
          if (heroSublineEl) heroSublineEl.textContent = copy.subline;
          blurScrollIn(els);
        }, 400);
      }

      activeVideo.loop = true;

      function scheduleNext() {
        clearTimeout(heroTimer);
        heroTimer = setTimeout(startTransition, HERO_SLIDE_MS);
      }

      function startTransition() {
        if (isTransitioning || activeVideo.paused) return;
        isTransitioning = true;
        heroIdx = (heroIdx + 1) % heroSlides.length;
        const nextSlide = heroSlides[heroIdx];

        let usedFallback = false;
        let settled = false;

        function cleanup() {
          standbyVideo.removeEventListener('playing', onPlaying);
          standbyVideo.removeEventListener('loadedmetadata', onMeta);
          standbyVideo.removeEventListener('error', onErr);
        }

        function onPlaying() {
          if (settled) return;
          settled = true;
          cleanup();

          const outgoing = activeVideo;
          const incoming = standbyVideo;

          // Keep outgoing visible underneath while incoming fades in on top
          outgoing.classList.remove('is-active');
          outgoing.classList.add('is-fading-out');
          incoming.classList.add('is-active');
          updateHeroCopy(nextSlide.id);

          activeVideo = incoming;
          standbyVideo = outgoing;

          setTimeout(() => {
            outgoing.pause();
            outgoing.classList.remove('is-fading-out');
            isTransitioning = false;
            scheduleNext();
          }, FADE_MS);
        }

        function switchFallback() {
          if (usedFallback || !nextSlide.streamSrc) return;
          usedFallback = true;
          standbyVideo.src = nextSlide.streamSrc;
          standbyVideo.load();
          standbyVideo.play().catch(() => {});
        }

        function onMeta() {
          if (standbyVideo.videoWidth === 0 && !usedFallback) switchFallback();
        }

        function onErr() {
          if (!usedFallback) {
            switchFallback();
          } else if (!settled) {
            settled = true;
            cleanup();
            isTransitioning = false;
            scheduleNext();
          }
        }

        standbyVideo.addEventListener('playing', onPlaying);
        standbyVideo.addEventListener('loadedmetadata', onMeta);
        standbyVideo.addEventListener('error', onErr);
        standbyVideo.removeAttribute('poster');
        standbyVideo.src = nextSlide.src;
        standbyVideo.load();
        standbyVideo.play().catch(() => {});
      }

      // Start the 5s timer as soon as the initial video is playing
      heroVideo.addEventListener('playing', () => {
        if (!isTransitioning && !heroTimer && activeVideo === heroVideo) {
          scheduleNext();
        }
      });
      if (!heroVideo.paused && heroVideo.readyState >= 3) {
        scheduleNext();
      }
    }
  }

  /* ========================================================================
     2. INTERACTIVE CONVENTION VIDEO SLIDESHOW COMPONENT
     ======================================================================== */
  const containers = document.querySelectorAll('[data-convention-slideshow]');

  containers.forEach((container) => {
    const videoEl = container.querySelector('.slideshow-video');
    const stageEl = container.querySelector('.slideshow-stage');
    const categoryEl = container.querySelector('.slideshow-category-pill');
    const counterEl = container.querySelector('.slideshow-counter-pill');
    const titleEl = container.querySelector('.slideshow-caption-title');
    const descEl = container.querySelector('.slideshow-caption-desc');
    const prevBtn = container.querySelector('.slideshow-btn-prev');
    const nextBtn = container.querySelector('.slideshow-btn-next');
    const playPauseBtn = container.querySelector('.slideshow-btn-playpause');
    const muteBtn = container.querySelector('.slideshow-btn-mute');
    const progressBar = container.querySelector('.slideshow-progress-fill');
    const dotsContainer = container.querySelector('.slideshow-dots');

    if (!videoEl) return;

    let currentIndex = 0;
    let isPausedByUser = false;

    function renderDots() {
      if (!dotsContainer) return;
      dotsContainer.innerHTML = '';
      slides.forEach((s, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `slideshow-dot ${idx === currentIndex ? 'active' : ''}`;
        dot.setAttribute('aria-label', `Go to slide ${idx + 1}: ${s.title}`);
        dot.title = `${idx + 1}. ${s.title}`;
        dot.addEventListener('click', () => {
          goToSlide(idx, true);
        });
        dotsContainer.appendChild(dot);
      });
    }

    function updatePlayPauseUI() {
      if (!playPauseBtn) return;
      const isPaused = videoEl.paused;
      playPauseBtn.innerHTML = isPaused
        ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><polygon points="6,4 20,12 6,20"/></svg><span>Play</span>`
        : `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg><span>Pause</span>`;
    }

    function updateMuteUI() {
      if (!muteBtn) return;
      const isMuted = videoEl.muted;
      muteBtn.innerHTML = isMuted
        ? `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/></svg><span>Unmute Audio</span>`
        : `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg><span>Mute Audio</span>`;
      muteBtn.classList.toggle('is-unmuted', !isMuted);
    }

    function goToSlide(index, forcePlay = true) {
      currentIndex = ((index % slides.length) + slides.length) % slides.length;
      const slide = slides[currentIndex];

      if (stageEl) {
        stageEl.classList.add('is-transitioning');
        setTimeout(() => stageEl.classList.remove('is-transitioning'), 280);
      }

      if (progressBar) {
        progressBar.style.width = '0%';
      }

      loadSlideVideo(videoEl, slide, forcePlay && !isPausedByUser);

      if (categoryEl) categoryEl.textContent = slide.category;
      if (counterEl) counterEl.textContent = `Slide ${currentIndex + 1} of ${slides.length}`;
      if (titleEl) titleEl.textContent = slide.title;
      if (descEl) descEl.textContent = slide.description;

      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll('.slideshow-dot');
        dots.forEach((d, idx) => d.classList.toggle('active', idx === currentIndex));
      }
    }

    // Event Listeners
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        isPausedByUser = false;
        goToSlide(currentIndex - 1, true);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        isPausedByUser = false;
        goToSlide(currentIndex + 1, true);
      });
    }

    if (playPauseBtn) {
      playPauseBtn.addEventListener('click', () => {
        if (videoEl.paused) {
          isPausedByUser = false;
          videoEl.play().catch(() => {});
        } else {
          isPausedByUser = true;
          videoEl.pause();
        }
        updatePlayPauseUI();
      });
    }

    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        videoEl.muted = !videoEl.muted;
        updateMuteUI();
      });
    }

    videoEl.addEventListener('play', updatePlayPauseUI);
    videoEl.addEventListener('pause', updatePlayPauseUI);

    videoEl.addEventListener('timeupdate', () => {
      if (progressBar && videoEl.duration && isFinite(videoEl.duration)) {
        const pct = Math.min(100, (videoEl.currentTime / videoEl.duration) * 100);
        progressBar.style.width = `${pct}%`;
      }
    });

    // Auto-advance to next slide when current video finishes
    videoEl.addEventListener('ended', () => {
      goToSlide(currentIndex + 1, true);
    });

    // Keyboard navigation when interacting with slideshow container
    container.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToSlide(currentIndex - 1, true);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToSlide(currentIndex + 1, true);
      }
    });

    renderDots();
    updateMuteUI();
    goToSlide(0, true);
  });
})();
