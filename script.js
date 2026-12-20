/* 3D Pointer Game Studio - interactions */
(function () {
  'use strict';

  // Mobile menu
  var toggle = document.querySelector('.nav-toggle');
  var menu = document.getElementById('nav-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Reveal on scroll
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // Lightbox
  var grid = document.getElementById('gallery-grid');
  var lb = document.getElementById('lightbox');
  if (!grid || !lb) return;
  var items = Array.prototype.slice.call(grid.querySelectorAll('.g-item'));
  var img = document.getElementById('lb-img');
  var cap = document.getElementById('lb-caption');
  var count = document.getElementById('lb-count');
  var btnClose = lb.querySelector('.lb-close');
  var btnPrev = lb.querySelector('.lb-prev');
  var btnNext = lb.querySelector('.lb-next');
  var current = 0;
  var lastFocus = null;

  function show(i) {
    current = (i + items.length) % items.length;
    var item = items[current];
    var thumb = item.querySelector('img');
    var src = item.querySelector('source');
    var useWebp = src && document.createElement('canvas').getContext && (function () {
      var c = document.createElement('canvas'); c.width = c.height = 1;
      return c.toDataURL('image/webp').indexOf('data:image/webp') === 0;
    })();
    img.src = useWebp ? src.getAttribute('srcset') : thumb.getAttribute('src');
    img.alt = thumb.alt;
    var c = item.querySelector('.g-cap');
    cap.innerHTML = c ? c.innerHTML : '';
    count.textContent = (current + 1) + ' / ' + items.length;
  }
  function open(i) {
    lastFocus = document.activeElement;
    show(i);
    lb.hidden = false;
    document.body.classList.add('lb-open');
    btnClose.focus();
  }
  function close() {
    lb.hidden = true;
    document.body.classList.remove('lb-open');
    items = galleryItems;
    lb.classList.remove('lb-single');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  items.forEach(function (item, i) { item.addEventListener('click', function () { open(i); }); });
  // Standalone showcase images (e.g. Vacant Hours concept art) open as a single-image view
  var galleryItems = items;
  Array.prototype.forEach.call(document.querySelectorAll('.lb-solo'), function (solo) {
    solo.addEventListener('click', function () {
      items = [solo];
      lb.classList.add('lb-single');
      open(0);
    });
  });

  btnClose.addEventListener('click', close);
  btnPrev.addEventListener('click', function () { show(current - 1); });
  btnNext.addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) {
    if (e.target === lb || e.target.classList.contains('lb-figure')) close();
  });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'Tab') {
      var f = [btnClose, btnPrev, btnNext];
      var idx = f.indexOf(document.activeElement);
      e.preventDefault();
      var n = e.shiftKey ? idx - 1 : idx + 1;
      f[(n + f.length) % f.length].focus();
    }
  });
  // swipe on touch
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    tx = null;
  }, { passive: true });
})();
