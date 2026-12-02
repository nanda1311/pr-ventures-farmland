(function () {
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
      '.f-grid > div',
      '.copy'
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
})();
