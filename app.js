(function () {
  'use strict';

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Mobile Navigation Panel */
  const menuToggle = document.getElementById('menu-toggle');
  const mobilePanel = document.getElementById('mobile-panel');
  const mobileLinks = mobilePanel ? mobilePanel.querySelectorAll('a') : [];

  function setMenuState(isOpen) {
    if (!menuToggle || !mobilePanel) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    mobilePanel.classList.toggle('is-open', isOpen);
    mobilePanel.setAttribute('aria-hidden', String(!isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  if (menuToggle && mobilePanel) {
    menuToggle.addEventListener('click', function () {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!expanded);
    });

    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuState(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });
  }

  /* 2. Scroll Reveals via IntersectionObserver (B7) */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* 3. Tagline Word by Word Reveal (B11, rAF throttled) */
  const taglineEl = document.getElementById('tagline-reveal');
  if (taglineEl) {
    const rawText = taglineEl.textContent.trim();
    const words = rawText.split(/\s+/);
    taglineEl.textContent = '';

    const wordSpans = words.map(function (word, idx) {
      const span = document.createElement('span');
      span.className = 'tagline-word';
      span.textContent = word;
      taglineEl.appendChild(span);
      if (idx < words.length - 1) {
        taglineEl.appendChild(document.createTextNode(' '));
      }
      return span;
    });

    if (prefersReduced) {
      wordSpans.forEach(function (span) {
        span.classList.add('is-active');
      });
    } else {
      let ticking = false;

      function updateTaglineWords() {
        ticking = false;
        const rect = taglineEl.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        const start = vh * 0.85;
        const end = vh * 0.25;
        const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
        const activeCount = Math.round(progress * wordSpans.length);

        wordSpans.forEach(function (span, index) {
          span.classList.toggle('is-active', index < activeCount);
        });
      }

      window.addEventListener(
        'scroll',
        function () {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateTaglineWords);
          }
        },
        { passive: true }
      );

      updateTaglineWords();
    }
  }

  /* 4. Catalog Filter Tabs */
  const tabButtons = document.querySelectorAll('.tab-btn');
  const productCards = document.querySelectorAll('.product-card');
  const catalogCount = document.getElementById('catalog-count');
  const catalogEmpty = document.getElementById('catalog-empty');

  function applyCategoryFilter(category) {
    let visibleCount = 0;
    productCards.forEach(function (card) {
      const cardCat = card.getAttribute('data-category');
      const matches = category === 'all' || cardCat === category;
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    if (catalogCount) {
      catalogCount.textContent = 'Показано моделей: ' + visibleCount;
    }

    if (catalogEmpty) {
      catalogEmpty.hidden = visibleCount > 0;
    }
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabButtons.forEach(function (other) {
        other.setAttribute('aria-selected', 'false');
      });
      btn.setAttribute('aria-selected', 'true');
      applyCategoryFilter(btn.getAttribute('data-filter') || 'all');
    });
  });

  /* Pre-fill Estimator from Product Card */
  const selectButtons = document.querySelectorAll('[data-select-model]');
  const modelSelect = document.getElementById('project-model');
  const orderSection = document.getElementById('order');

  selectButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const chosen = btn.getAttribute('data-select-model');
      if (modelSelect && chosen) {
        modelSelect.value = chosen;
      }
      if (orderSection) {
        orderSection.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      }
      const nameInput = document.getElementById('client-name');
      if (nameInput) {
        setTimeout(function () {
          nameInput.focus();
        }, prefersReduced ? 0 : 450);
      }
    });
  });

  /* 5. FAQ Accordion */
  const faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      const panelId = trigger.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;

      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) {
        panel.hidden = isExpanded;
      }
    });
  });

  /* 6. Active Nav Link Indicator */
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  const trackedSections = document.querySelectorAll('section[data-nav]');
  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('id');
            navLinks.forEach(function (link) {
              const href = link.getAttribute('href');
              if (href === '#' + id) {
                link.setAttribute('aria-current', 'page');
              } else {
                link.removeAttribute('aria-current');
              }
            });
          }
        });
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 }
    );

    trackedSections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });
  }

  /* 7. Project Estimator Form Validation & Submission */
  const form = document.getElementById('estimator-form');
  const formFields = document.getElementById('form-fields');
  const formSkeleton = document.getElementById('form-skeleton');
  const formStatus = document.getElementById('form-status');

  function setFieldError(inputEl, errorId, message) {
    const errorEl = document.getElementById(errorId);
    if (inputEl) {
      inputEl.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (errorEl) {
      errorEl.textContent = message || '';
    }
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const nameEl = document.getElementById('client-name');
      const emailEl = document.getElementById('client-email');
      const sizeEl = document.getElementById('room-size');

      const nameVal = nameEl ? nameEl.value.trim() : '';
      const emailVal = emailEl ? emailEl.value.trim() : '';
      const sizeVal = sizeEl ? sizeEl.value.trim() : '';

      let hasError = false;

      if (nameVal.length < 2) {
        setFieldError(nameEl, 'error-name', 'Укажите имя не короче двух символов.');
        hasError = true;
      } else {
        setFieldError(nameEl, 'error-name', '');
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(emailVal)) {
        setFieldError(emailEl, 'error-email', 'Введите корректный адрес электронной почты.');
        hasError = true;
      } else {
        setFieldError(emailEl, 'error-email', '');
      }

      if (sizeVal.length < 2) {
        setFieldError(sizeEl, 'error-size', 'Укажите ориентировочные размеры или площадь комнаты.');
        hasError = true;
      } else {
        setFieldError(sizeEl, 'error-size', '');
      }

      if (hasError) {
        if (formStatus) {
          formStatus.hidden = false;
          formStatus.className = 'form-status body-5 is-error';
          formStatus.textContent = 'Проверьте выделенные поля и повторите отправку.';
        }
        return;
      }

      if (formStatus) {
        formStatus.hidden = true;
      }

      if (formFields && formSkeleton) {
        formFields.hidden = true;
        formSkeleton.classList.add('is-visible');
      }

      setTimeout(function () {
        if (formFields && formSkeleton) {
          formSkeleton.classList.remove('is-visible');
          formFields.hidden = false;
        }
        if (formStatus) {
          formStatus.hidden = false;
          formStatus.className = 'form-status body-5 is-success';
          formStatus.textContent = 'Заявка принята. Смету и образцы отделки отправим на ' + emailVal + ' в течение рабочего дня.';
        }
        form.reset();
      }, 650);
    });
  }
})();
