(function () {
  document.querySelectorAll('.f-grid').forEach(function (grid) {
    var socialLinks = grid.querySelector('.footer-socials');
    if (!socialLinks) return;

    var landmarkColumn = Array.prototype.find.call(grid.children, function (column) {
      return /landmark/i.test(column.textContent);
    });

    if (landmarkColumn && !landmarkColumn.contains(socialLinks)) {
      landmarkColumn.appendChild(socialLinks);
    }
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var supportsMotion = !reduceMotion && 'IntersectionObserver' in window;

  if (supportsMotion) {
    document.documentElement.classList.add('motion-ready');

    [
      '.services .sec-head',
      '.svc-info > div',
      '.step',
      '.listings > .container > h2',
      '.feat',
      '.projects > .container > h2',
      '.projects-intro',
      '.project-card',
      '.why-grid > div',
      '.faq-grid > div',
      '.about-story-copy',
      '.about-fact',
      '.contact-info',
      '.contact-form',
      '.dyuloka-overview-copy',
      '.dyuloka-overview-image',
      '.dyuloka-section-heading',
      '.dyuloka-approval-card',
      '.dyuloka-news-card',
      '.f-grid > div'
    ].forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el, index) {
        if (el.classList.contains('reveal')) return;
        el.classList.add('reveal');
        el.style.setProperty('--d', Math.min(index, 3) * 80 + 'ms');
      });
    });

    var targets = document.querySelectorAll('.reveal, .banner');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el) { io.observe(el); });
  }

  document.querySelectorAll('.home-why-cards').forEach(function (group) {
    var cards = group.querySelectorAll('.home-why-card');
    cards.forEach(function (card) {
      card.addEventListener('toggle', function () {
        if (!card.open) return;
        cards.forEach(function (other) {
          if (other !== card) other.open = false;
        });
      });
    });
  });

  document.querySelectorAll('.faq-list, .contact-faq-list').forEach(function (group) {
    var items = group.querySelectorAll('details');
    items.forEach(function (item) {
      item.addEventListener('toggle', function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item) other.open = false;
        });
      });
    });
  });

  document.querySelectorAll('[data-testimonial-slider]').forEach(function (slider) {
    var pages = Array.prototype.slice.call(slider.querySelectorAll('.home-testimonial-page'));
    var dots = Array.prototype.slice.call(slider.querySelectorAll('[data-testimonial-page]'));
    var status = slider.querySelector('.testimonial-status');
    if (!pages.length) return;
    var activeIndex = pages.findIndex(function (page) { return page.classList.contains('is-active'); });
    var totalTestimonials = pages.reduce(function (total, page) {
      return total + page.querySelectorAll('.home-testimonial-card').length;
    }, 0);

    function showPage(index) {
      activeIndex = (index + pages.length) % pages.length;
      pages.forEach(function (page, pageIndex) {
        var isActive = pageIndex === activeIndex;
        page.classList.toggle('is-active', isActive);
        page.setAttribute('aria-hidden', String(!isActive));
      });
      dots.forEach(function (dot, dotIndex) {
        var isActive = dotIndex === activeIndex;
        dot.classList.toggle('is-active', isActive);
        dot.setAttribute('aria-pressed', String(isActive));
      });
      var firstNumber = activeIndex * 3 + 1;
      var lastNumber = Math.min(firstNumber + 2, totalTestimonials);
      status.textContent = 'Testimonials ' + firstNumber + '-' + lastNumber + ' of ' + totalTestimonials;
    }

    slider.querySelector('[data-testimonial-prev]').addEventListener('click', function () {
      showPage(activeIndex - 1);
    });
    slider.querySelector('[data-testimonial-next]').addEventListener('click', function () {
      showPage(activeIndex + 1);
    });
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showPage(Number(dot.dataset.testimonialPage));
      });
    });
  });

  document.querySelectorAll('.burger').forEach(function (button) {
    var links = button.closest('.nav-in').querySelector('.links');
    button.addEventListener('click', function () {
      var isOpen = links.classList.toggle('open');
      button.setAttribute('aria-expanded', String(isOpen));
    });
  });

  document.querySelectorAll('.links a').forEach(function (link) {
    link.addEventListener('click', function () {
      var links = link.closest('.links');
      var button = link.closest('.nav').querySelector('.burger');
      links.classList.remove('open');
      if (button) button.setAttribute('aria-expanded', 'false');
    });
  });

  function hideUnavailableMedia(media) {
    media.hidden = true;
    if (media.parentElement) media.parentElement.classList.add('media-unavailable');
  }

  document.querySelectorAll('img').forEach(function (image) {
    image.addEventListener('error', function () {
      hideUnavailableMedia(image);
    });
    if (image.complete && image.naturalWidth === 0) {
      hideUnavailableMedia(image);
    }
  });

  document.querySelectorAll('video').forEach(function (video) {
    video.addEventListener('error', function () {
      hideUnavailableMedia(video);
    });
    video.querySelectorAll('source').forEach(function (source) {
      source.addEventListener('error', function () {
        hideUnavailableMedia(video);
      });
    });
    if (video.error) {
      hideUnavailableMedia(video);
    }
    window.setTimeout(function () {
      if (video.currentSrc && video.networkState === 3) hideUnavailableMedia(video);
    }, 500);
  });

  var lightbox = document.querySelector('#gallery-lightbox');
  var videoModal = document.querySelector('#video-modal');
  var galleryItems = Array.prototype.slice.call(document.querySelectorAll('.gallery-item'));
  var activeModal = null;
  var previousFocus = null;
  var activeGalleryItems = [];
  var activeGalleryIndex = 0;

  function showModal(modal) {
    previousFocus = document.activeElement;
    activeModal = modal;
    modal.hidden = false;
    document.body.classList.add('modal-open');
    var closeButton = modal.querySelector('.modal-close');
    if (closeButton) closeButton.focus();
  }

  function hideModal() {
    if (!activeModal) return;
    var modalToClose = activeModal;
    activeModal.hidden = true;
    activeModal = null;
    if (!document.querySelector('.media-modal:not([hidden])')) document.body.classList.remove('modal-open');
    if (modalToClose === videoModal) {
      var modalVideo = videoModal.querySelector('video');
      modalVideo.pause();
      modalVideo.removeAttribute('src');
      modalVideo.load();
    }
    if (previousFocus && typeof previousFocus.focus === 'function') previousFocus.focus();
  }

  function showGalleryItem(index) {
    if (!lightbox || !activeGalleryItems.length) return;
    activeGalleryIndex = (index + activeGalleryItems.length) % activeGalleryItems.length;
    var item = activeGalleryItems[activeGalleryIndex];
    var source = item.querySelector('img');
    var image = lightbox.querySelector('figure img');
    image.hidden = false;
    image.src = source.currentSrc || source.src;
    image.alt = source.alt;
    lightbox.querySelector('figcaption').textContent = source.alt;
  }

  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () {
      activeGalleryItems = galleryItems.filter(function (candidate) { return !candidate.hidden; });
      showGalleryItem(activeGalleryItems.indexOf(item));
      showModal(lightbox);
    });
  });

  document.querySelectorAll('[data-gallery-filter]').forEach(function (button) {
    button.addEventListener('click', function () {
      var selected = button.dataset.galleryFilter;
      document.querySelectorAll('[data-gallery-filter]').forEach(function (tab) {
        var isActive = tab === button;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-pressed', String(isActive));
      });
      galleryItems.forEach(function (item) {
        item.hidden = selected !== 'All' && item.dataset.category !== selected;
      });
    });
  });

  document.querySelectorAll('.video-card').forEach(function (card) {
    card.addEventListener('click', function () {
      var video = videoModal.querySelector('video');
      video.hidden = false;
      video.src = card.dataset.video;
      video.poster = card.dataset.poster;
      showModal(videoModal);
      window.setTimeout(function () {
        if (video.currentSrc && video.networkState === 3) hideUnavailableMedia(video);
      }, 500);
    });
  });

  document.querySelectorAll('.modal-close').forEach(function (button) {
    button.addEventListener('click', hideModal);
  });

  document.querySelectorAll('.media-modal').forEach(function (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) hideModal();
    });
  });

  if (lightbox) {
    lightbox.querySelector('.modal-prev').addEventListener('click', function () {
      showGalleryItem(activeGalleryIndex - 1);
    });
    lightbox.querySelector('.modal-next').addEventListener('click', function () {
      showGalleryItem(activeGalleryIndex + 1);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (!activeModal) return;
    if (event.key === 'Escape') hideModal();
    if (activeModal === lightbox && event.key === 'ArrowRight') showGalleryItem(activeGalleryIndex + 1);
    if (activeModal === lightbox && event.key === 'ArrowLeft') showGalleryItem(activeGalleryIndex - 1);
  });

  if (!document.querySelector('.fixed-actions')) {
    var fixedActions = document.createElement('div');
    fixedActions.className = 'fixed-actions';
    fixedActions.setAttribute('aria-label', 'Quick actions');

    var whatsapp = document.createElement('a');
    whatsapp.className = 'fixed-whatsapp';
    whatsapp.href = 'https://wa.me/919742588833';
    whatsapp.target = '_blank';
    whatsapp.rel = 'noopener noreferrer';
    whatsapp.setAttribute('aria-label', 'Chat on WhatsApp');
    whatsapp.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16.04 3A12.78 12.78 0 0 0 5.1 22.38L3.12 29l6.79-1.94A12.93 12.93 0 1 0 16.04 3Zm0 23.17a10.17 10.17 0 0 1-5.19-1.42l-.37-.22-4.02 1.15 1.18-3.92-.25-.4A10.24 10.24 0 1 1 16.04 26.17Zm5.63-7.68c-.31-.16-1.83-.9-2.11-1-.28-.1-.49-.16-.7.16-.21.31-.8 1-.98 1.21-.18.21-.36.23-.67.08-.31-.16-1.31-.48-2.49-1.53a9.27 9.27 0 0 1-1.72-2.13c-.18-.31-.02-.48.13-.63.14-.14.31-.36.46-.54.16-.18.21-.31.31-.52.1-.21.05-.39-.02-.54-.08-.16-.7-1.69-.96-2.31-.25-.61-.51-.52-.7-.53h-.6c-.21 0-.54.08-.82.39-.28.31-1.08 1.05-1.08 2.57 0 1.51 1.11 2.98 1.26 3.19.16.21 2.18 3.33 5.28 4.67.74.32 1.32.51 1.77.65.74.24 1.42.21 1.95.13.59-.09 1.83-.75 2.08-1.47.26-.72.26-1.34.18-1.47-.08-.13-.28-.21-.59-.36Z"/></svg>';

    var backToTop = document.createElement('button');
    backToTop.className = 'back-to-top';
    backToTop.type = 'button';
    backToTop.setAttribute('aria-label', 'Back to top');
    backToTop.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });

    function updateBackToTop() {
      backToTop.classList.toggle('visible', window.scrollY > 300);
    }
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    updateBackToTop();

    fixedActions.appendChild(whatsapp);
    fixedActions.appendChild(backToTop);
    document.body.appendChild(fixedActions);
  }
})();
