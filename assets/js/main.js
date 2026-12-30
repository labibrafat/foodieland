/**
 * Foodieland. — Client-Side Interactivity & Accessible Progressive Enhancement
 */
(() => {
  'use strict';

  // 1. Toast / Polite Live Status Helper
  let toastEl = null;
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'fl-toast-banner';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 3000);
  };

  // 2. Favorite / Like Heart Toggle Buttons (persisted in localStorage)
  const STORAGE_KEY = 'foodieland_favorites_v1';
  let savedFavorites = {};
  try {
    savedFavorites = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    savedFavorites = {};
  }

  document.querySelectorAll('.fl-like-btn').forEach((btn) => {
    const recipeId = btn.dataset.recipeId;
    if (recipeId && Object.hasOwn(savedFavorites, recipeId)) {
      btn.setAttribute('aria-pressed', savedFavorites[recipeId] ? 'true' : 'false');
    }

    btn.addEventListener('click', () => {
      const nextState = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', nextState ? 'true' : 'false');
      if (recipeId) {
        savedFavorites[recipeId] = nextState;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(savedFavorites));
        } catch {
          // Ignore storage quota errors in private browsing
        }
      }
      const title = btn.dataset.recipeTitle || 'Recipe';
      showToast(nextState ? `Saved "${title}" to favorites` : `Removed "${title}" from favorites`);
    });
  });

  // 3. Home Page Category Filter
  const categoryButtons = document.querySelectorAll('.fl-category-card[data-filter-category]');
  const filterableRecipes = document.querySelectorAll('[data-recipe-category]');
  const viewAllCategoriesBtn = document.getElementById('view-all-categories-btn');

  if (categoryButtons.length && filterableRecipes.length) {
    const applyCategoryFilter = (category) => {
      categoryButtons.forEach((btn) => {
        const isMatch = btn.dataset.filterCategory === category;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
      });

      let visibleCount = 0;
      filterableRecipes.forEach((col) => {
        const cats = (col.dataset.recipeCategory || '').toLowerCase().split(',');
        const show = !category || category === 'all' || cats.includes(category.toLowerCase());
        col.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (category && category !== 'all') {
        showToast(`Showing ${visibleCount} ${category} recipes`);
      } else {
        showToast('Showing all recipes');
      }
    };

    categoryButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.dataset.filterCategory;
        const alreadyActive = btn.classList.contains('is-active');
        applyCategoryFilter(alreadyActive ? 'all' : chosen);
      });
    });

    if (viewAllCategoriesBtn) {
      viewAllCategoriesBtn.addEventListener('click', () => {
        applyCategoryFilter('all');
        document.getElementById('recipes-section')?.scrollIntoView({ behavior: 'smooth' });
      });
    }
  }

  // 4. Recipe Details Print, Share & Video Preview Dialog
  const printBtn = document.getElementById('print-recipe-btn');
  if (printBtn) {
    printBtn.addEventListener('click', () => {
      window.print();
    });
  }

  document.querySelectorAll('[data-share-trigger]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const shareData = {
        title: document.title,
        url: window.location.href,
      };
      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch {
          // User cancelled native share sheet
        }
      }
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(window.location.href);
          showToast('Page link copied to clipboard!');
          return;
        } catch {
          // Fallback message
        }
      }
      showToast('Share link: ' + window.location.href);
    });
  });

  const playRecipeBtn = document.getElementById('play-recipe-video-btn');
  const videoDialog = document.getElementById('recipe-video-dialog');
  if (playRecipeBtn && videoDialog && typeof videoDialog.showModal === 'function') {
    playRecipeBtn.addEventListener('click', () => {
      videoDialog.showModal();
    });
    videoDialog.addEventListener('click', (e) => {
      if (e.target === videoDialog) {
        videoDialog.close();
      }
    });
  }

  // 5. Blog List Search & Pagination
  const blogSearchForm = document.getElementById('blog-search-form');
  const blogSearchInput = document.getElementById('blog-search-input');
  const blogArticles = document.querySelectorAll('[data-blog-item]');
  const blogEmptyState = document.getElementById('blog-empty-state');

  if (blogSearchForm && blogSearchInput && blogArticles.length) {
    const filterArticles = () => {
      const q = blogSearchInput.value.trim().toLowerCase();
      let matches = 0;
      blogArticles.forEach((item) => {
        const text = item.textContent.toLowerCase();
        const visible = !q || text.includes(q);
        item.hidden = !visible;
        if (visible) matches += 1;
      });
      if (blogEmptyState) {
        blogEmptyState.hidden = matches > 0;
      }
    };

    blogSearchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      filterArticles();
    });

    blogSearchInput.addEventListener('input', filterArticles);
  }

  const pageButtons = document.querySelectorAll('.fl-page-btn[data-page]');
  if (pageButtons.length) {
    pageButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.page === 'next') {
          const current = document.querySelector('.fl-page-btn[aria-current="page"]');
          const nextNum = Math.min(5, Number(current?.dataset.page || 1) + 1);
          const target = document.querySelector(`.fl-page-btn[data-page="${nextNum}"]`);
          target?.click();
          return;
        }
        pageButtons.forEach((b) => b.removeAttribute('aria-current'));
        btn.setAttribute('aria-current', 'page');
        document.getElementById('blog-list-heading')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(`Viewing page ${btn.dataset.page}`);
      });
    });
  }

  // 6. Accessible Form Validation Sync (:user-invalid + ARIA live announcements)
  const linkError = (el, shown) => {
    const errorId = el.dataset?.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.className = 'visually-hidden';
  document.body.appendChild(announcer);

  let announceTimer;
  let announcedField;
  const flagged = new WeakSet();
  const announced = new WeakSet();
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

  const syncAria = (el, shouldAnnounce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const isInvalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : el.classList.contains('user-invalid-fallback');

    if (isInvalid) {
      if (shouldAnnounce && !announced.has(el) && el.dataset.error) {
        const errNode = document.getElementById(el.dataset.error);
        if (errNode) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
          announcedField = el;
          announceTimer = setTimeout(() => {
            announcer.textContent = errNode.textContent.trim();
          }, 450);
          announced.add(el);
        }
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  document.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

  document.addEventListener('blur', (e) => {
    if (!supportsUserInvalid && e.target.checkValidity && e.target.dataset?.touched) {
      e.target.classList.toggle('user-invalid-fallback', !e.target.validity.valid);
    }
    syncAria(e.target, true);
  }, true);

  document.addEventListener('input', (e) => {
    if (e.target.matches?.('input, select, textarea')) {
      e.target.dataset.touched = 'true';
      if (!supportsUserInvalid && e.target.classList.contains('user-invalid-fallback')) {
        e.target.classList.toggle('user-invalid-fallback', !e.target.validity.valid);
      }
      syncAria(e.target);
    }
  });

  document.addEventListener('change', (e) => syncAria(e.target, true), true);

  document.addEventListener('invalid', (e) => {
    if (!supportsUserInvalid && e.target.classList) {
      e.target.classList.add('user-invalid-fallback');
    }
    announced.add(e.target);
    syncAria(e.target);
  }, true);

  // Newsletter Subscribe Form Handler (present on all pages)
  document.querySelectorAll('.js-subscribe-form').forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.querySelector(':invalid')?.focus();
        return;
      }
      const emailInput = form.querySelector('input[type="email"]');
      const statusBox = form.parentElement.querySelector('.js-subscribe-status');
      const emailVal = emailInput ? emailInput.value.trim() : '';
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = 'fl-form-status fl-form-status--success js-subscribe-status mx-auto';
        statusBox.style.maxWidth = '480px';
        statusBox.textContent = `Thanks for subscribing! Weekly recipes will be sent to ${emailVal}.`;
      }
      form.reset();
      form.querySelectorAll('input').forEach((el) => {
        el.classList.remove('user-invalid-fallback');
        syncAria(el);
      });
    });
  });

  // Contact Form Handler
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.querySelector(':invalid')?.focus();
        return;
      }
      const nameVal = contactForm.querySelector('[name="name"]')?.value.trim() || 'there';
      const statusBox = document.getElementById('contact-form-status');
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = 'fl-form-status fl-form-status--success mt-4';
        statusBox.textContent = `Thank you, ${nameVal}! Your message has been received and our team will reply shortly.`;
      }
      contactForm.reset();
      contactForm.querySelectorAll('input, select, textarea').forEach((el) => {
        el.classList.remove('user-invalid-fallback');
        syncAria(el);
      });
    });
  }
})();
