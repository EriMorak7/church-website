/* ==========================================================================
   Christ Heritage Tabernacle Ministries – Video Gallery & YouTube Auto-Sync
   Channel: https://youtube.com/@chtmibadanhq
   ========================================================================== */

(function () {
  'use strict';

  // Base video collection from curated archive
  const baseVideos = Array.isArray(window.CHURCH_VIDEOS) ? window.CHURCH_VIDEOS : [];
  const archiveOrder = new Map(baseVideos.map((v, idx) => [v.id, idx]));
  let videos = [...baseVideos];

  // Helper: extract exact timestamp in ms for dated videos (returns null for relative labels like "2 weeks ago")
  function getVideoTimestamp(v) {
    if (!v) return null;
    if (v.publishedISO) {
      const t = Date.parse(v.publishedISO);
      if (!Number.isNaN(t)) return t;
    }
    if (v.published && !/ago$/i.test(v.published.trim())) {
      const t = Date.parse(v.published);
      if (!Number.isNaN(t)) return t;
    }
    return null;
  }

  // Comparator for "Newest First": dated YouTube uploads descending, then curated archive order
  function compareNewestFirst(a, b) {
    const tsA = getVideoTimestamp(a);
    const tsB = getVideoTimestamp(b);
    if (tsA !== null && tsB !== null && tsA !== tsB) {
      return tsB - tsA;
    }
    if (tsA !== null && tsB === null) return -1;
    if (tsA === null && tsB !== null) return 1;

    const idxA = archiveOrder.has(a.id) ? archiveOrder.get(a.id) : Number.MAX_SAFE_INTEGER;
    const idxB = archiveOrder.has(b.id) ? archiveOrder.get(b.id) : Number.MAX_SAFE_INTEGER;
    return idxA - idxB;
  }

  // LocalStorage keys for live sync persistence
  const STORAGE_KEY_VIDEOS = 'chtm_synced_videos_v2';
  const STORAGE_KEY_SYNC_TIME = 'chtm_last_sync_time';

  // Merge cached videos from localStorage if available
  try {
    const cachedData = localStorage.getItem(STORAGE_KEY_VIDEOS);
    if (cachedData) {
      const parsed = JSON.parse(cachedData);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const existingIds = new Set(videos.map(v => v.id));
        const newFromCache = parsed.filter(v => !existingIds.has(v.id));
        videos = [...newFromCache, ...videos];
      }
    }
  } catch (err) {
    console.warn('Could not read cached videos:', err);
  }

  videos.sort(compareNewestFirst);

  /* ========================================================================
     MESSAGES PAGE: GALLERY, SEARCH, FILTERS, PAGINATION, MODAL
     ======================================================================== */
  const galleryGrid = document.getElementById('messages-video-grid');
  const searchInput = document.getElementById('messages-search-input');
  const filterChips = document.querySelectorAll('.filter-chip[data-category]');
  const sortSelect = document.getElementById('messages-sort-select');
  const countDisplay = document.getElementById('messages-count-display');
  const loadMoreBtn = document.getElementById('load-more-btn');
  const noResultsBox = document.getElementById('no-results-box');
  const resetSearchBtn = document.getElementById('reset-search-btn');

  // Auto-Sync elements
  const syncStatusText = document.getElementById('sync-status-text');
  const btnSyncRefresh = document.getElementById('btn-sync-refresh');
  const btnSyncLabel = document.getElementById('btn-sync-label');

  // Modal elements
  const modalOverlay = document.getElementById('video-modal-overlay');
  const modalCloseBtn = document.getElementById('video-modal-close');
  const modalIframe = document.getElementById('video-modal-iframe');
  const modalTitle = document.getElementById('modal-video-title');
  const modalMeta = document.getElementById('modal-video-meta');
  const modalYtLink = document.getElementById('modal-yt-link');

  if (galleryGrid) {
    let currentCategory = 'all';
    let currentSearch = '';
    let currentSort = 'newest';
    let visibleCount = 12;
    const PAGE_SIZE = 12;

    // Helper: parse duration string into seconds for sorting
    function parseDuration(durStr) {
      if (!durStr) return 0;
      const parts = durStr.split(':').map(Number);
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      return 0;
    }

    // Helper: parse view count string into number
    function parseViews(viewStr) {
      if (!viewStr) return 0;
      const m = viewStr.match(/(\d+[\d,]*)/);
      if (m) return parseInt(m[1].replace(/,/g, ''), 10);
      return 0;
    }

    // Filter & sort videos
    function getFilteredVideos() {
      let filtered = videos.filter(v => {
        // Category filter
        if (currentCategory !== 'all') {
          if (v.category !== currentCategory) return false;
        }

        // Search query filter
        if (currentSearch) {
          const q = currentSearch.toLowerCase();
          const matchTitle = (v.title || '').toLowerCase().includes(q);
          const matchCat = (v.category || '').toLowerCase().includes(q);
          const matchDesc = (v.description || '').toLowerCase().includes(q);
          if (!matchTitle && !matchCat && !matchDesc) return false;
        }

        return true;
      });

      // Sorting
      if (currentSort === 'longest') {
        filtered.sort((a, b) => parseDuration(b.duration) - parseDuration(a.duration));
      } else if (currentSort === 'most-viewed') {
        filtered.sort((a, b) => parseViews(b.views) - parseViews(a.views));
      } else {
        filtered.sort(compareNewestFirst);
      }

      return filtered;
    }

    // Update Category Chip Counts
    function updateChipCounts() {
      filterChips.forEach(chip => {
        const cat = chip.getAttribute('data-category');
        const countSpan = chip.querySelector('.chip-count');
        if (!countSpan) return;

        if (cat === 'all') {
          countSpan.textContent = `(${videos.length})`;
        } else {
          const c = videos.filter(v => v.category === cat).length;
          countSpan.textContent = `(${c})`;
        }
      });
    }

    // Render video cards
    function renderGallery() {
      const filtered = getFilteredVideos();
      const total = filtered.length;
      const toShow = filtered.slice(0, visibleCount);

      galleryGrid.innerHTML = '';

      if (total === 0) {
        galleryGrid.style.display = 'none';
        if (noResultsBox) noResultsBox.style.display = 'block';
        if (loadMoreBtn && loadMoreBtn.parentElement) loadMoreBtn.parentElement.style.display = 'none';
        if (countDisplay) countDisplay.textContent = '0 messages found';
        return;
      }

      galleryGrid.style.display = 'grid';
      if (noResultsBox) noResultsBox.style.display = 'none';

      // Update counter
      if (countDisplay) {
        countDisplay.textContent = `Showing ${toShow.length} of ${total} message${total === 1 ? '' : 's'}`;
      }

      // Render cards
      toShow.forEach(v => {
        const card = document.createElement('div');
        card.className = 'video-grid-card';
        card.innerHTML = `
          <div class="video-thumb-container" tabindex="0" role="button" aria-label="Play ${escapeHtml(v.title)}">
            <img src="${v.thumbnail || ('https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg')}" alt="${escapeHtml(v.title)}" loading="lazy" />
            <span class="video-category-tag">${escapeHtml(v.category || 'Message')}</span>
            ${v.duration && v.duration !== 'Full Service' ? `<span class="video-duration-tag">${escapeHtml(v.duration)}</span>` : ''}
            <div class="play-button-overlay" aria-hidden="true">
              <svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20" /></svg>
            </div>
          </div>
          <div class="video-card-content">
            <h3 class="video-card-title" title="${escapeHtml(v.title)}">${escapeHtml(v.title)}</h3>
            <div class="video-card-stats">
              <span>${escapeHtml(v.published || 'Recent')}</span>
              ${v.views ? `<span>&bull;</span><span>${escapeHtml(v.views)}</span>` : ''}
            </div>
            <div class="video-card-actions">
              <button type="button" class="btn-card-watch" aria-label="Watch ${escapeHtml(v.title)}">
                <svg viewBox="0 0 24 24"><polygon points="6,4 20,12 6,20" /></svg>
                Watch
              </button>
              <a href="${v.url || ('https://www.youtube.com/watch?v=' + v.id)}" target="_blank" rel="noopener noreferrer" class="btn-card-yt" title="Open on YouTube" aria-label="Open on YouTube">
                <svg viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
            </div>
          </div>
        `;

        // Card click triggers modal
        const thumbBtn = card.querySelector('.video-thumb-container');
        const titleEl = card.querySelector('.video-card-title');
        const watchBtn = card.querySelector('.btn-card-watch');

        [thumbBtn, titleEl, watchBtn].forEach(el => {
          if (el) {
            el.addEventListener('click', () => openModal(v));
          }
        });

        if (thumbBtn) {
          thumbBtn.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openModal(v);
            }
          });
        }

        galleryGrid.appendChild(card);
      });

      // Update load more button
      if (loadMoreBtn && loadMoreBtn.parentElement) {
        if (visibleCount >= total) {
          loadMoreBtn.parentElement.style.display = 'none';
        } else {
          loadMoreBtn.parentElement.style.display = 'block';
          const remaining = total - visibleCount;
          loadMoreBtn.textContent = `Load More Messages (${remaining} remaining)`;
        }
      }
    }

    function escapeHtml(str) {
      if (!str) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    // Modal Handlers
    function openModal(video) {
      if (!modalOverlay || !modalIframe) return;
      modalIframe.src = `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`;
      if (modalTitle) modalTitle.textContent = video.title;
      if (modalMeta) {
        const parts = [];
        if (video.category) parts.push(`<span class="badge-tag">${escapeHtml(video.category)}</span>`);
        if (video.published) parts.push(`<span>${escapeHtml(video.published)}</span>`);
        if (video.duration && video.duration !== 'Full Service') parts.push(`<span>${escapeHtml(video.duration)}</span>`);
        if (video.views) parts.push(`<span>${escapeHtml(video.views)}</span>`);
        modalMeta.innerHTML = parts.join(' &bull; ');
      }
      if (modalYtLink) {
        modalYtLink.href = video.url || `https://www.youtube.com/watch?v=${video.id}`;
      }
      modalOverlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (modalCloseBtn) modalCloseBtn.focus();
    }

    function closeModal() {
      if (!modalOverlay || !modalIframe) return;
      modalOverlay.classList.remove('is-open');
      modalIframe.src = '';
      document.body.style.overflow = '';
    }

    if (modalCloseBtn) {
      modalCloseBtn.addEventListener('click', closeModal);
    }
    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOverlay && modalOverlay.classList.contains('is-open')) {
        closeModal();
      }
    });

    // Event Listeners for Filters
    filterChips.forEach(chip => {
      chip.addEventListener('click', () => {
        filterChips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        currentCategory = chip.getAttribute('data-category');
        visibleCount = PAGE_SIZE;
        renderGallery();
      });
    });

    if (searchInput) {
      let timeout = null;
      searchInput.addEventListener('input', () => {
        clearTimeout(timeout);
        timeout = setTimeout(() => {
          currentSearch = searchInput.value.trim();
          visibleCount = PAGE_SIZE;
          renderGallery();
        }, 200);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        currentSort = sortSelect.value;
        renderGallery();
      });
    }

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        visibleCount += PAGE_SIZE;
        renderGallery();
      });
    }

    if (resetSearchBtn) {
      resetSearchBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        currentSearch = '';
        currentCategory = 'all';
        filterChips.forEach(c => {
          c.classList.toggle('active', c.getAttribute('data-category') === 'all');
        });
        visibleCount = PAGE_SIZE;
        renderGallery();
      });
    }

    // Initial render
    updateChipCounts();
    renderGallery();

    /* ========================================================================
       YOUTUBE LIVE AUTO-UPDATE ENGINE
       ======================================================================== */
    const YOUTUBE_CHANNEL_ID = 'UCRfzy_S2xXFXR_eZXDZjDBw';

    async function syncWithYouTube(force = false) {
      if (btnSyncRefresh) {
        btnSyncRefresh.classList.add('is-syncing');
      }
      if (btnSyncLabel) {
        btnSyncLabel.textContent = 'Syncing...';
      }
      if (syncStatusText) {
        syncStatusText.textContent = 'Fetching latest uploads from YouTube...';
      }

      let fetchedVideos = [];

      // 1. Try local server API endpoint first
      try {
        const apiUrl = force ? '/api/youtube-videos?force=1' : '/api/youtube-videos';
        const res = await fetch(apiUrl, { cache: force ? 'no-cache' : 'default' });
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.videos) && json.videos.length > 0) {
            fetchedVideos = json.videos;
          }
        }
      } catch (e) {
        // Local server API might not be reachable if running on static CDN
      }

      // 2. Client-side fallback if server API was not available
      if (fetchedVideos.length === 0) {
        try {
          const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
          const proxyUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
          const res = await fetch(proxyUrl);
          if (res.ok) {
            const data = await res.json();
            if (data.status === 'ok' && Array.isArray(data.items)) {
              fetchedVideos = data.items.map(item => {
                const vid = item.guid ? item.guid.replace(/^.*:/, '') : (item.link.match(/v=([^&]+)/) ? item.link.match(/v=([^&]+)/)[1] : '');
                let category = 'Sermons & Teachings';
                const title = item.title || '';
                if (/prayer|praise|intercession|siege|vigil|deliverance|healing|night|warfare/i.test(title)) {
                  category = 'Prevailing Prayer';
                } else if (/sunday|communion|celebration|worship|thanksgiving/i.test(title)) {
                  category = 'Sunday Services';
                } else if (/convention|conference|assembly|eschatology|summit|seminar/i.test(title)) {
                  category = 'Conferences & Conventions';
                }

                const pubDate = item.pubDate ? new Date(item.pubDate) : new Date();
                const publishedISO = !Number.isNaN(pubDate.getTime()) ? pubDate.toISOString() : null;
                const formattedPublished = pubDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

                return {
                  id: vid,
                  title: title,
                  category: category,
                  published: formattedPublished,
                  publishedISO: publishedISO,
                  duration: 'Full Service',
                  views: '',
                  description: item.description || '',
                  thumbnail: `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`,
                  url: item.link || `https://www.youtube.com/watch?v=${vid}`
                };
              }).filter(v => Boolean(v.id));
            }
          }
        } catch (rssErr) {
          console.warn('Fallback RSS fetch failed:', rssErr);
        }
      }

      // Process newly fetched videos
      if (fetchedVideos.length > 0) {
        const existingMap = new Map();
        videos.forEach(v => existingMap.set(v.id, v));

        let newCount = 0;
        const brandNewItems = [];

        fetchedVideos.forEach(fetched => {
          if (existingMap.has(fetched.id)) {
            // Always update views, duration, and exact ISO publish timestamp from YouTube
            const existing = existingMap.get(fetched.id);
            if (fetched.views) existing.views = fetched.views;
            if (fetched.duration && fetched.duration !== 'Full Service') existing.duration = fetched.duration;
            if (fetched.publishedISO) existing.publishedISO = fetched.publishedISO;
            if (fetched.published && !existing.published) existing.published = fetched.published;
          } else {
            // Brand new video uploaded to YouTube!
            brandNewItems.push(fetched);
            newCount++;
          }
        });

        // Merge brand new videos and keep newest-first chronological order
        if (brandNewItems.length > 0) {
          videos = [...brandNewItems, ...videos];
        }
        videos.sort(compareNewestFirst);

        // Cache combined list in localStorage
        try {
          localStorage.setItem(STORAGE_KEY_VIDEOS, JSON.stringify(videos));
          localStorage.setItem(STORAGE_KEY_SYNC_TIME, Date.now().toString());
        } catch (cacheErr) {
          console.warn('Could not save to localStorage:', cacheErr);
        }

        // Re-render gallery & chip counts
        updateChipCounts();
        renderGallery();

        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (syncStatusText) {
          if (newCount > 0) {
            syncStatusText.textContent = `Auto-synced with YouTube: ${newCount} new upload${newCount === 1 ? '' : 's'} added (Checked ${timeStr})`;
          } else {
            syncStatusText.textContent = `Auto-synced with YouTube: All ${videos.length} videos are up to date (Checked ${timeStr})`;
          }
        }
      } else {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        if (syncStatusText) {
          syncStatusText.textContent = `Live catalog active: ${videos.length} messages loaded (Checked ${timeStr})`;
        }
      }

      if (btnSyncRefresh) {
        btnSyncRefresh.classList.remove('is-syncing');
      }
      if (btnSyncLabel) {
        btnSyncLabel.textContent = 'Sync Now';
      }
    }

    // Attach manual refresh click handler
    if (btnSyncRefresh) {
      btnSyncRefresh.addEventListener('click', () => {
        syncWithYouTube(true);
      });
    }

    // Auto-trigger sync on load
    setTimeout(() => {
      syncWithYouTube(false);
    }, 400);

    // Periodic auto-check in background every 5 minutes while user has page open
    setInterval(() => {
      syncWithYouTube(false);
    }, 5 * 60 * 1000);
  }

})();
