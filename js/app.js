/**
 * Create Ara — Main Application Controller
 */

(() => {
  const { APP_CONFIG, CATEGORIES, TEAM_MEMBERS } = window.CREATE_ARA_DATA;
  const Storage = window.CREATE_ARA_STORAGE;
  const UI = window.CREATE_ARA_UI;

  const state = {
    creations: [],
    selectedCategory: 'all',
    searchQuery: '',
    sortBy: 'newest',
    tagFilter: '',
    currentView: 'gallery',
    detailId: null,
    creatorName: null,
    adminTab: 'posts',
    uploadedPhotos: [],
    creatorAvatarDataUrl: '',
    carouselIndex: 0
  };

  let welcomeTimerId = null;
  let toastTimerId = null;

  /* ========================================================================
     Initialization
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initWelcomeModal();
    bindGlobalEvents();

    await Storage.init();
    await refreshCreations();

    renderTeam();
    renderCategoryPills();
    handleHashNavigation();

    // Keep creations, likes, and comments live across all visitors
    let syncTimer = null;
    const triggerLiveSync = () => {
      if (syncTimer) clearTimeout(syncTimer);
      syncTimer = setTimeout(async () => {
        await refreshCreations();
        if (state.currentView === 'gallery') renderGallery();
        else if (state.currentView === 'creator' && state.creatorName) openCreator(state.creatorName);
        else if (state.currentView === 'detail' && state.detailId) {
          const updated = state.creations.find((c) => c.id === state.detailId);
          if (updated) {
            const activeEl = document.activeElement;
            const typingComment =
              activeEl && (activeEl.id === 'comment-author' || activeEl.id === 'comment-text');
            if (!typingComment) {
              document.getElementById('detail-content').innerHTML = UI.renderDetailView(
                updated,
                Storage.hasLiked(updated.id)
              );
              initCarouselGestures();
            }
          }
        }
      }, 250);
    };

    if (typeof Storage.subscribeToLiveUpdates === 'function') {
      Storage.subscribeToLiveUpdates(triggerLiveSync);
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') triggerLiveSync();
    });
  });

  async function refreshCreations() {
    state.creations = await Storage.getCreations();
  }

  /* ========================================================================
     Theme (Light / Dark)
     ======================================================================== */
  function initTheme() {
    applyTheme(Storage.getTheme());
    document.getElementById('theme-toggle-btn').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      Storage.setTheme(next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const sun = document.getElementById('theme-icon-sun');
    const moon = document.getElementById('theme-icon-moon');
    if (theme === 'dark') {
      sun.classList.add('hidden');
      moon.classList.remove('hidden');
    } else {
      sun.classList.remove('hidden');
      moon.classList.add('hidden');
    }
  }

  /* ========================================================================
     Logo Welcome Popup (first visit per session)
     ======================================================================== */
  function initWelcomeModal() {
    const modal = document.getElementById('welcome-modal');
    if (Storage.hasSeenWelcome()) {
      document.documentElement.classList.remove('welcome-intro-active');
      modal.classList.add('hidden');
      return;
    }

    const enterBtn = document.getElementById('welcome-enter-btn');
    const video = document.getElementById('welcome-video');
    const videoBg = document.getElementById('welcome-video-bg');
    let isClosing = false;

    modal.classList.remove('hidden');

    const closeWelcome = () => {
      if (isClosing || modal.classList.contains('hidden')) return;
      isClosing = true;
      Storage.markWelcomeSeen();
      if (welcomeTimerId) {
        clearTimeout(welcomeTimerId);
        welcomeTimerId = null;
      }
      if (video && typeof video.pause === 'function') video.pause();
      if (videoBg && typeof videoBg.pause === 'function') videoBg.pause();
      document.documentElement.classList.remove('welcome-intro-active');
      modal.classList.add('is-closing');
      setTimeout(() => {
        modal.classList.add('hidden');
        modal.classList.remove('is-closing');
      }, 340);
    };

    if (video) {
      video.currentTime = 0;
      if (videoBg) videoBg.currentTime = 0;
      video.addEventListener('ended', () => {
        welcomeTimerId = setTimeout(closeWelcome, 320);
      });
      video.addEventListener('error', () => {
        welcomeTimerId = setTimeout(closeWelcome, 800);
      });
      const playPromise = video.play();
      if (videoBg && typeof videoBg.play === 'function') {
        videoBg.play().catch(() => {});
      }
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If browser blocks autoplay, close smoothly after fallback delay
          welcomeTimerId = setTimeout(closeWelcome, 3200);
        });
      }
      // Safety cap so popup never stays stuck
      welcomeTimerId = setTimeout(closeWelcome, 5800);
    } else {
      welcomeTimerId = setTimeout(closeWelcome, 3500);
    }

    enterBtn.addEventListener('click', closeWelcome);
    modal.addEventListener('click', (e) => {
      if (
        e.target === modal ||
        e.target === video ||
        e.target === videoBg ||
        e.target.classList.contains('welcome-stage')
      ) {
        closeWelcome();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeWelcome();
      }
    });
  }

  /* ========================================================================
     Toast Notifications
     ======================================================================== */
  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.remove('hidden');
    if (toastTimerId) clearTimeout(toastTimerId);
    toastTimerId = setTimeout(() => {
      toast.classList.add('hidden');
    }, 3200);
  }

  /* ========================================================================
     Routing & Views
     ======================================================================== */
  function navigateTo(hash) {
    window.location.hash = hash;
  }

  function handleHashNavigation() {
    const rawHash = window.location.hash || '#gallery';
    const clean = rawHash.replace(/^#/, '');

    // Close mobile drawer on route change
    const drawer = document.getElementById('mobile-nav-drawer');
    if (drawer && !drawer.classList.contains('hidden')) {
      drawer.classList.add('hidden');
      document.getElementById('mobile-menu-btn').setAttribute('aria-expanded', 'false');
    }

    if (clean === 'upload') {
      showView('upload');
    } else if (clean === 'guidelines') {
      showView('guidelines');
    } else if (clean === 'admin') {
      showView('admin');
      renderAdmin();
    } else if (clean.startsWith('detail/')) {
      const id = decodeURIComponent(clean.slice('detail/'.length));
      openDetail(id);
    } else if (clean.startsWith('creator/')) {
      const name = decodeURIComponent(clean.slice('creator/'.length));
      openCreator(name);
    } else if (clean === 'team') {
      showView('gallery');
      renderGallery();
      setTimeout(() => {
        const el = document.getElementById('team-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      showView('gallery');
      renderGallery();
    }
  }

  function showView(viewName) {
    state.currentView = viewName;
    document.querySelectorAll('.app-view').forEach((sec) => sec.classList.add('hidden'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) target.classList.remove('hidden');

    // Update active nav highlight
    const activeNav = window.location.hash === '#team' ? 'team' : viewName;
    document.querySelectorAll('.nav-link').forEach((link) => {
      const navTarget = link.getAttribute('data-nav');
      link.classList.toggle('active', navTarget === activeNav);
    });

    if (viewName !== 'gallery' || window.location.hash !== '#team') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /* ========================================================================
     Gallery, Featured, Search, Category Filter & Sort
     ======================================================================== */
  function renderCategoryPills() {
    const container = document.getElementById('category-pills');
    container.innerHTML = CATEGORIES.map(
      (cat) => `
        <button
          type="button"
          class="cat-pill ${state.selectedCategory === cat.id ? 'active' : ''}"
          data-category="${UI.escapeHtml(cat.id)}"
          role="tab"
          aria-selected="${state.selectedCategory === cat.id ? 'true' : 'false'}"
        >
          ${UI.escapeHtml(cat.label)}
        </button>
      `
    ).join('');
  }

  function renderTeam() {
    const grid = document.getElementById('team-grid');
    grid.innerHTML = UI.renderTeamGrid(TEAM_MEMBERS);
  }

  function getApprovedCreations() {
    return state.creations.filter((c) => c.status !== 'pending');
  }

  function getFilteredCreations() {
    let list = getApprovedCreations();

    if (state.selectedCategory !== 'all') {
      list = list.filter((c) => c.category === state.selectedCategory);
    }

    if (state.tagFilter) {
      const tf = state.tagFilter.toLowerCase();
      list = list.filter((c) => (c.tags || []).some((t) => t.toLowerCase() === tf));
    }

    const q = state.searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((c) => {
        const hay = [
          c.title,
          c.creatorName,
          c.category,
          c.description,
          c.materials,
          ...(c.tags || [])
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(q);
      });
    }

    if (state.sortBy === 'most-loved') {
      list.sort((a, b) => (b.likes || 0) - (a.likes || 0) || (b.createdAt || 0) - (a.createdAt || 0));
    } else {
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    }

    return list;
  }

  function renderGallery() {
    const approved = getApprovedCreations();
    const featured =
      approved.find((c) => c.featured) ||
      approved.slice().sort((a, b) => (b.likes || 0) - (a.likes || 0))[0] ||
      null;

    document.getElementById('featured-spotlight').innerHTML = UI.renderFeaturedSpotlight(
      featured,
      featured ? Storage.hasLiked(featured.id) : false
    );

    const filterBanner = document.getElementById('active-filter-banner');
    if (state.tagFilter) {
      filterBanner.classList.remove('hidden');
      filterBanner.innerHTML = `
        <span>Tag: #${UI.escapeHtml(state.tagFilter)}</span>
        <button type="button" id="clear-tag-filter" class="btn btn-ghost btn-sm" style="padding:0 0.35rem;">&times;</button>
      `;
    } else {
      filterBanner.classList.add('hidden');
    }

    const filtered = getFilteredCreations();
    const grid = document.getElementById('masonry-grid');
    const empty = document.getElementById('gallery-empty');

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
    } else {
      empty.classList.add('hidden');
      grid.innerHTML = filtered
        .map((item) => UI.renderCreationCard(item, Storage.hasLiked(item.id)))
        .join('');
    }
  }

  /* ========================================================================
     Creation Detail & Swipeable Carousel
     ======================================================================== */
  async function openDetail(id) {
    let item = state.creations.find((c) => c.id === id);
    if (!item) {
      await refreshCreations();
      item = state.creations.find((c) => c.id === id);
    }
    if (!item) {
      showToast('That creation could not be found.');
      navigateTo('#gallery');
      return;
    }
    state.detailId = id;
    state.carouselIndex = 0;
    showView('detail');

    document.getElementById('detail-content').innerHTML = UI.renderDetailView(
      item,
      Storage.hasLiked(item.id)
    );
    initCarouselGestures();

    // Fetch latest live likes and comments from Supabase in case another visitor updated them
    if (!String(id).startsWith('sample-')) {
      await refreshCreations();
      const fresh = state.creations.find((c) => c.id === id);
      if (fresh && state.currentView === 'detail' && state.detailId === id) {
        const activeEl = document.activeElement;
        const typingComment =
          activeEl && (activeEl.id === 'comment-author' || activeEl.id === 'comment-text');
        if (!typingComment) {
          document.getElementById('detail-content').innerHTML = UI.renderDetailView(
            fresh,
            Storage.hasLiked(fresh.id)
          );
          initCarouselGestures();
        }
      }
    }
  }

  function initCarouselGestures() {
    const viewport = document.getElementById('detail-carousel');
    if (!viewport) return;
    const count = Number(viewport.getAttribute('data-count') || '1');
    if (count <= 1) return;

    const goToSlide = (idx) => {
      state.carouselIndex = (idx + count) % count;
      const track = document.getElementById('carousel-track');
      if (track) {
        track.style.transform = `translateX(-${state.carouselIndex * 100}%)`;
      }
      document.querySelectorAll('#carousel-dots .carousel-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === state.carouselIndex);
      });
    };

    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(state.carouselIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(state.carouselIndex + 1));

    document.querySelectorAll('#carousel-dots .carousel-dot').forEach((dot) => {
      dot.addEventListener('click', () => {
        goToSlide(Number(dot.getAttribute('data-slide')));
      });
    });

    // Touch swipe support for phones
    let touchStartX = 0;
    let touchEndX = 0;
    viewport.addEventListener(
      'touchstart',
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    viewport.addEventListener(
      'touchend',
      (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const delta = touchEndX - touchStartX;
        if (Math.abs(delta) > 40) {
          goToSlide(delta < 0 ? state.carouselIndex + 1 : state.carouselIndex - 1);
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     Creator Page (No accounts)
     ======================================================================== */
  function openCreator(name) {
    state.creatorName = name;
    showView('creator');

    const posts = getApprovedCreations().filter(
      (c) => c.creatorName.toLowerCase() === name.toLowerCase()
    );
    document.getElementById('creator-header-card').innerHTML = UI.renderCreatorHeader(name, posts);
    const grid = document.getElementById('creator-masonry');
    grid.innerHTML =
      posts.length > 0
        ? posts.map((item) => UI.renderCreationCard(item, Storage.hasLiked(item.id))).join('')
        : '<p class="opt">No public posts found under this maker name.</p>';
  }

  /* ========================================================================
     Upload Form (Multi-photo Drag & Drop, Honeypot & Checkboxes)
     ======================================================================== */
  function initUploadHandlers() {
    const dropzone = document.getElementById('dropzone');
    const photoInput = document.getElementById('photo-input');
    const avatarInput = document.getElementById('avatar-input');
    const clearAvatarBtn = document.getElementById('clear-avatar-btn');
    const form = document.getElementById('upload-form');

    dropzone.addEventListener('click', () => photoInput.click());
    dropzone.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        photoInput.click();
      }
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      handleSelectedPhotos(e.dataTransfer.files);
    });

    photoInput.addEventListener('change', (e) => {
      handleSelectedPhotos(e.target.files);
      photoInput.value = '';
    });

    avatarInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        showToast('Profile photo must be under 2 MB. Please choose a smaller image.');
        avatarInput.value = '';
        return;
      }
      try {
        const compressed = await Storage.compressImageFile(file, 360, 0.85);
        state.creatorAvatarDataUrl = compressed;
        const circle = document.getElementById('avatar-preview-circle');
        circle.innerHTML = `<img src="${compressed}" alt="Profile preview" />`;
        clearAvatarBtn.classList.remove('hidden');
      } catch (err) {
        showToast(err.message || 'Could not load profile photo.');
      }
    });

    clearAvatarBtn.addEventListener('click', () => {
      state.creatorAvatarDataUrl = '';
      document.getElementById('avatar-preview-circle').innerHTML = '<span>You</span>';
      clearAvatarBtn.classList.add('hidden');
      avatarInput.value = '';
    });

    const ownWorkCheck = document.getElementById('own-work-check');
    const humanCheck = document.getElementById('human-check');
    const submitBtn = document.getElementById('upload-submit-btn');

    const syncSubmitState = () => {
      submitBtn.disabled = !(ownWorkCheck.checked && humanCheck.checked);
    };

    ownWorkCheck.addEventListener('change', syncSubmitState);
    humanCheck.addEventListener('change', syncSubmitState);
    syncSubmitState();

    form.addEventListener('submit', handleUploadSubmit);
  }

  async function handleSelectedPhotos(fileList) {
    const MAX_BYTES = 2 * 1024 * 1024;
    const errorBox = document.getElementById('upload-error');
    const allImages = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (allImages.length === 0) return;

    const oversized = allImages.filter((f) => f.size > MAX_BYTES);
    const validFiles = allImages.filter((f) => f.size <= MAX_BYTES);

    if (oversized.length > 0) {
      const msg = 'Only photos below 2 MB are allowed. Larger images were skipped.';
      if (errorBox) {
        errorBox.textContent = msg;
        errorBox.classList.remove('hidden');
      }
      showToast(msg);
    } else if (errorBox) {
      errorBox.classList.add('hidden');
    }

    if (validFiles.length === 0) return;

    const maxPhotos = 8;
    const availableSlots = maxPhotos - state.uploadedPhotos.length;
    if (availableSlots <= 0) {
      showToast(`You can upload up to ${maxPhotos} photos per post.`);
      return;
    }

    for (const file of validFiles.slice(0, availableSlots)) {
      try {
        const dataUrl = await Storage.compressImageFile(file, 1400, 0.84);
        state.uploadedPhotos.push(dataUrl);
      } catch (err) {
        showToast(err.message || 'Could not process one of the photos.');
      }
    }
    renderPhotoPreviews();
  }

  function renderPhotoPreviews() {
    const box = document.getElementById('photo-previews');
    if (state.uploadedPhotos.length === 0) {
      box.classList.add('hidden');
      box.innerHTML = '';
      return;
    }
    box.classList.remove('hidden');
    box.innerHTML = state.uploadedPhotos
      .map(
        (src, idx) => `
        <div class="preview-tile">
          <img src="${src}" alt="Preview ${idx + 1}" />
          ${idx === 0 ? '<span class="preview-cover-tag">Cover</span>' : ''}
          <button type="button" class="preview-remove" data-remove-photo="${idx}" aria-label="Remove photo ${idx + 1}">&times;</button>
        </div>
      `
      )
      .join('');
  }

  async function handleUploadSubmit(e) {
    e.preventDefault();
    const errorBox = document.getElementById('upload-error');
    const showErr = (msg) => {
      errorBox.textContent = msg;
      errorBox.classList.remove('hidden');
    };
    errorBox.classList.add('hidden');

    // Honeypot check (silent block if filled by a bot)
    const hp = document.getElementById('website_hp').value.trim();
    if (hp) {
      showToast('Submission blocked.');
      return;
    }

    const creatorName = document.getElementById('creator-name').value.trim();
    const socialHandle = document.getElementById('creator-social').value.trim();
    const category = document.getElementById('creation-category').value;
    const description = document.getElementById('creation-desc').value.trim();
    const materials = document.getElementById('creation-materials').value.trim();
    const timeTaken = document.getElementById('creation-time').value.trim();
    const howIMadeIt = document.getElementById('creation-notes').value.trim();
    const ownWork = document.getElementById('own-work-check').checked;
    const isHuman = document.getElementById('human-check').checked;

    if (state.uploadedPhotos.length === 0) {
      showErr('Please add at least one photo of your creation.');
      return;
    }
    if (!creatorName) {
      showErr('Please enter your name so fellow makers know who created this.');
      return;
    }
    if (!category) {
      showErr('Please pick a craft category.');
      return;
    }
    if (!ownWork) {
      showErr('Please confirm "This is my own work" before posting.');
      return;
    }
    if (!isHuman) {
      showErr('Please check the "I\'m a real maker, not a robot" box.');
      return;
    }

    const requireApproval = await Storage.getRequireApproval();

    const newCreation = {
      id: 'post-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      isSample: false,
      title: '',
      creatorName,
      socialHandle,
      creatorAvatar: state.creatorAvatarDataUrl,
      category,
      description,
      materials,
      tags: [],
      timeTaken,
      howIMadeIt,
      images: state.uploadedPhotos.slice(),
      likes: 0,
      featured: false,
      status: requireApproval ? 'pending' : 'approved',
      createdAt: Date.now(),
      comments: []
    };

    const submitBtn = document.getElementById('upload-submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Pinning...';

    try {
      const saved = await Storage.saveCreation(newCreation);
      await refreshCreations();

      // Reset form cleanly
      e.target.reset();
      state.uploadedPhotos = [];
      state.creatorAvatarDataUrl = '';
      renderPhotoPreviews();
      document.getElementById('avatar-preview-circle').innerHTML = '<span>You</span>';
      document.getElementById('clear-avatar-btn').classList.add('hidden');

      showToast('Your creation is pinned to Create Ara!');
      navigateTo(`#detail/${encodeURIComponent(saved.id)}`);
    } catch (err) {
      showErr(err && err.message ? err.message : 'Could not save your creation. Please try again.');
    } finally {
      submitBtn.textContent = 'Pin to Create Ara';
      submitBtn.disabled = !(
        document.getElementById('own-work-check').checked &&
        document.getElementById('human-check').checked
      );
    }
  }

  /* ========================================================================
     Team Admin Panel
     ======================================================================== */
  async function renderAdmin() {
    const container = document.getElementById('admin-content');
    const session = await Storage.getAdminSession();
    if (!session) {
      container.innerHTML = UI.renderAdminGate();
      return;
    }

    container.innerHTML = `<div class="admin-card"><p class="opt">Loading uploads and reports...</p></div>`;
    try {
      const [uploads, reports] = await Promise.all([
        Storage.getAdminCreations(),
        Storage.getReports()
      ]);
      container.innerHTML = UI.renderAdminDashboard({
        creations: uploads,
        reports,
        activeTab: state.adminTab,
        adminEmail: session.user ? session.user.email : ''
      });
    } catch (err) {
      container.innerHTML = `
        <div class="admin-card">
          <h1 class="page-title">Team Admin</h1>
          <div class="form-error">${UI.escapeHtml(err && err.message ? err.message : 'Could not load admin dashboard.')}</div>
          <button type="button" id="admin-logout-btn" class="btn btn-soft btn-sm">Sign Out</button>
        </div>
      `;
    }
  }

  /* ========================================================================
     Global Delegated Event Bindings
     ======================================================================== */
  function bindGlobalEvents() {
    window.addEventListener('hashchange', handleHashNavigation);

    // Mobile nav toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileDrawer = document.getElementById('mobile-nav-drawer');
    mobileMenuBtn.addEventListener('click', () => {
      const opening = mobileDrawer.classList.contains('hidden');
      mobileDrawer.classList.toggle('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
    });

    // Search & Sort
    const searchInput = document.getElementById('gallery-search');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    searchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
      if (state.currentView === 'gallery') renderGallery();
    });

    clearSearchBtn.addEventListener('click', () => {
      state.searchQuery = '';
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      renderGallery();
    });

    document.getElementById('gallery-sort').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderGallery();
    });

    document.getElementById('reset-filters-btn').addEventListener('click', () => {
      state.selectedCategory = 'all';
      state.searchQuery = '';
      state.tagFilter = '';
      searchInput.value = '';
      clearSearchBtn.classList.add('hidden');
      renderCategoryPills();
      renderGallery();
    });

    // Upload form setup
    initUploadHandlers();

    // Report Modal controls
    const reportModal = document.getElementById('report-modal');
    const closeReportModal = () => reportModal.classList.add('hidden');
    document.getElementById('report-close-btn').addEventListener('click', closeReportModal);
    document.getElementById('report-cancel-btn').addEventListener('click', closeReportModal);
    reportModal.addEventListener('click', (e) => {
      if (e.target === reportModal) closeReportModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !reportModal.classList.contains('hidden')) {
        closeReportModal();
      }
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-open-detail][tabindex]')) {
        e.preventDefault();
        navigateTo(`#detail/${encodeURIComponent(e.target.getAttribute('data-open-detail'))}`);
      }
    });

    document.getElementById('report-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const creationId = document.getElementById('report-creation-id').value;
      const reason = document.getElementById('report-reason').value;
      const details = document.getElementById('report-details').value;
      const item = state.creations.find((c) => c.id === creationId);

      try {
        await Storage.addReport({
          creationId,
          creationTitle: item ? (item.title || `${item.category} by ${item.creatorName}`) : 'Unknown post',
          creatorName: item ? item.creatorName : 'Unknown',
          reason,
          details
        });
        e.target.reset();
        closeReportModal();
        showToast('Report submitted. Thank you for helping keep Create Ara safe.');
      } catch (err) {
        showToast(err && err.message ? err.message : 'Could not submit report.');
      }
    });

    // Delegated clicks across dynamic cards, filters, likes, comments, admin
    document.addEventListener('click', async (e) => {
      // Category pill click
      const catBtn = e.target.closest('[data-category]');
      if (catBtn) {
        state.selectedCategory = catBtn.getAttribute('data-category');
        renderCategoryPills();
        renderGallery();
        return;
      }

      // Clear tag filter
      if (e.target.closest('#clear-tag-filter')) {
        state.tagFilter = '';
        renderGallery();
        return;
      }

      // Remove uploaded photo preview
      const removePhotoBtn = e.target.closest('[data-remove-photo]');
      if (removePhotoBtn) {
        const idx = Number(removePhotoBtn.getAttribute('data-remove-photo'));
        state.uploadedPhotos.splice(idx, 1);
        renderPhotoPreviews();
        return;
      }

      // Like button click (prevent opening card detail)
      const likeBtn = e.target.closest('[data-like-id]');
      if (likeBtn) {
        e.stopPropagation();
        if (likeBtn.dataset.busy === '1') return;
        likeBtn.dataset.busy = '1';
        const id = likeBtn.getAttribute('data-like-id');
        const currentItem = state.creations.find((c) => c.id === id);
        try {
          const result = await Storage.toggleLike(id, currentItem ? currentItem.likes : 0);
          if (result) {
            if (currentItem) currentItem.likes = result.likes;
            document.querySelectorAll('[data-like-id]').forEach((btn) => {
              if (btn.getAttribute('data-like-id') !== id) return;
              btn.classList.toggle('liked', result.liked);
              btn.classList.remove('pop');
              void btn.offsetWidth;
              btn.classList.add('pop');
              const svg = btn.querySelector('svg');
              if (svg) svg.setAttribute('fill', result.liked ? 'currentColor' : 'none');
              const span = btn.querySelector('span');
              if (span) {
                span.textContent =
                  btn.id === 'detail-like-btn'
                    ? `${result.likes} ${result.likes === 1 ? 'Love' : 'Loves'}`
                    : String(result.likes);
              }
            });
            if (state.currentView === 'gallery' && state.sortBy === 'most-loved') {
              renderGallery();
            }
          }
        } catch (err) {
          showToast(err && err.message ? err.message : 'Could not save like.');
        } finally {
          likeBtn.dataset.busy = '0';
        }
        return;
      }

      // Creator chip click (prevent opening card detail)
      const creatorBtn = e.target.closest('[data-open-creator]');
      if (creatorBtn) {
        e.stopPropagation();
        const name = creatorBtn.getAttribute('data-open-creator');
        navigateTo(`#creator/${encodeURIComponent(name)}`);
        return;
      }

      // Tag click from detail view
      const tagBtn = e.target.closest('[data-filter-tag]');
      if (tagBtn) {
        state.tagFilter = tagBtn.getAttribute('data-filter-tag');
        state.selectedCategory = 'all';
        renderCategoryPills();
        navigateTo('#gallery');
        return;
      }

      // Open Report modal
      const reportBtn = e.target.closest('[data-report-id]');
      if (reportBtn) {
        document.getElementById('report-creation-id').value = reportBtn.getAttribute('data-report-id');
        reportModal.classList.remove('hidden');
        return;
      }

      // Open Creation Detail
      const detailTrigger = e.target.closest('[data-open-detail]');
      if (detailTrigger) {
        const id = detailTrigger.getAttribute('data-open-detail');
        navigateTo(`#detail/${encodeURIComponent(id)}`);
        return;
      }

      // Team Admin controls (authenticated via Supabase Auth)
      if (e.target.closest('#admin-logout-btn')) {
        await Storage.signOutAdmin();
        showToast('Signed out of Team Admin.');
        renderAdmin();
        return;
      }

      const adminTabBtn = e.target.closest('[data-admin-tab]');
      if (adminTabBtn) {
        state.adminTab = adminTabBtn.getAttribute('data-admin-tab');
        renderAdmin();
        return;
      }

      const featureBtn = e.target.closest('[data-admin-feature]');
      if (featureBtn) {
        const id = featureBtn.getAttribute('data-admin-feature');
        featureBtn.disabled = true;
        try {
          await Storage.setFeaturedCreation(id);
          await refreshCreations();
          showToast('Updated Featured Creation of the Week!');
          renderAdmin();
        } catch (err) {
          featureBtn.disabled = false;
          showToast(err && err.message ? err.message : 'Could not feature upload.');
        }
        return;
      }

      const deleteBtn = e.target.closest('[data-admin-delete]');
      if (deleteBtn) {
        const id = deleteBtn.getAttribute('data-admin-delete');
        if (!window.confirm('Delete this upload permanently?')) return;
        deleteBtn.disabled = true;
        try {
          await Storage.deleteCreation(id);
          await refreshCreations();
          showToast('Upload deleted.');
          renderAdmin();
        } catch (err) {
          deleteBtn.disabled = false;
          showToast(err && err.message ? err.message : 'Could not delete upload.');
        }
        return;
      }

      const dismissReportBtn = e.target.closest('[data-admin-dismiss-report]');
      if (dismissReportBtn) {
        const repId = dismissReportBtn.getAttribute('data-admin-dismiss-report');
        dismissReportBtn.disabled = true;
        try {
          await Storage.resolveReport(repId);
          showToast('Report dismissed.');
          renderAdmin();
        } catch (err) {
          dismissReportBtn.disabled = false;
          showToast(err && err.message ? err.message : 'Could not dismiss report.');
        }
        return;
      }
    });

    // Delegated form submissions (Comments & Team Admin Sign-In)
    document.addEventListener('submit', async (e) => {
      if (e.target.id === 'comment-form') {
        e.preventDefault();
        const creationId = e.target.getAttribute('data-creation-id');
        const author = document.getElementById('comment-author').value.trim();
        const text = document.getElementById('comment-text').value.trim();
        if (!author || !text) {
          showToast('Please enter both your name and a comment.');
          return;
        }
        try {
          await Storage.addComment(creationId, author, text);
          await refreshCreations();
          showToast('Comment posted!');
          openDetail(creationId);
        } catch (err) {
          showToast(err && err.message ? err.message : 'Could not post comment.');
        }
      }

      if (e.target.id === 'admin-login-form') {
        e.preventDefault();
        const password = document.getElementById('admin-passcode').value;
        const errEl = document.getElementById('admin-login-error');
        const btn = document.getElementById('admin-login-submit');
        errEl.classList.add('hidden');
        btn.disabled = true;
        btn.textContent = 'Checking...';
        try {
          await Storage.signInAdmin(password);
          showToast('Welcome to Team Admin!');
          renderAdmin();
        } catch (err) {
          errEl.textContent = err && err.message ? err.message : 'Incorrect password.';
          errEl.classList.remove('hidden');
          btn.disabled = false;
          btn.textContent = 'Unlock Team Admin';
        }
      }
    });
  }
})();
