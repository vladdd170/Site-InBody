/* =================================================================
   InBody RVA — main.js (logica comună tuturor paginilor)
   ================================================================= */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {

    var navbar    = document.getElementById('navbar');
    var navToggle = document.getElementById('navToggle');
    var navLinks  = document.getElementById('navLinks');
    var scrollTop = document.getElementById('scrollTop');

    /* Navbar mereu solid pe paginile fără hero (produs / comparativ).
       Marcaj: body.page-inner sau lipsa elementului .hero */
    var hasHero = !!document.querySelector('.hero');
    var forceSolid = document.body.classList.contains('page-inner') || !hasHero;

    if (forceSolid && navbar) {
      navbar.classList.add('navbar--solid');
    }

    /* ---------- 1. Navbar scroll effect + scroll-to-top ---------- */
    function onScroll() {
      var y = window.scrollY || window.pageYOffset;
      if (navbar && !forceSolid) {
        navbar.classList.toggle('scrolled', y > 50);
      }
      if (scrollTop) {
        scrollTop.classList.toggle('visible', y > window.innerHeight / 2);
      }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* ---------- 2. Smooth scroll pentru link-uri interne (#...) ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      a.addEventListener('click', function (e) {
        var target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    /* ---------- 3. Hamburger menu toggle ---------- */
    if (navToggle && navLinks) {
      navToggle.addEventListener('click', function () {
        var open = navLinks.classList.toggle('open');
        navToggle.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        navToggle.setAttribute('aria-label', open ? 'Închide meniul' : 'Meniu');
      });

      navLinks.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          navLinks.classList.remove('open');
          navToggle.classList.remove('open');
          navToggle.setAttribute('aria-expanded', 'false');
        });
      });
    }

    /* ---------- 4. Scroll to top ---------- */
    if (scrollTop) {
      scrollTop.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    /* ---------- 5. Accordion FAQ (un singur item deschis odată) ---------- */
    var faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(function (item) {
      var btn    = item.querySelector('.faq-question');
      var answer = item.querySelector('.faq-answer');
      if (!btn || !answer) return;

      btn.addEventListener('click', function () {
        var isOpen = item.classList.contains('open');

        faqItems.forEach(function (other) {
          other.classList.remove('open');
          var oBtn = other.querySelector('.faq-question');
          var oAns = other.querySelector('.faq-answer');
          if (oBtn) oBtn.setAttribute('aria-expanded', 'false');
          if (oAns) oAns.style.maxHeight = null;
        });

        if (!isOpen) {
          item.classList.add('open');
          btn.setAttribute('aria-expanded', 'true');
          answer.style.maxHeight = answer.scrollHeight + 'px';
        }
      });
    });

    /* ---------- 5b. Formular contact: trimitere AJAX + popup succes ---------- */
    var contactForm = document.getElementById('contactForm');
    var successModal = document.getElementById('successModal');
    var modalClose = document.getElementById('modalClose');

    function openModal() {
      if (!successModal) return;
      successModal.hidden = false;
      // forțăm reflow ca tranziția să pornească
      void successModal.offsetWidth;
      successModal.classList.add('visible');
    }
    function closeModal() {
      if (!successModal) return;
      successModal.classList.remove('visible');
      setTimeout(function () { successModal.hidden = true; }, 300);
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (successModal) {
      successModal.addEventListener('click', function (e) {
        if (e.target === successModal) closeModal();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !successModal.hidden) closeModal();
      });
    }

    if (contactForm) {
      contactForm.addEventListener('submit', function (e) {
        e.preventDefault();

        var submitBtn = contactForm.querySelector('button[type="submit"]');
        var originalText = submitBtn ? submitBtn.textContent : '';
        if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Se trimite…'; }

        var action = contactForm.getAttribute('action') || '';
        var data = new FormData(contactForm);

        fetch(action, {
          method: 'POST',
          body: data,
          headers: { 'Accept': 'application/json' }
        })
        .then(function (response) {
          if (response.ok) {
            contactForm.reset();
            openModal();
          } else {
            return response.json().then(function (json) {
              var msg = (json && json.errors)
                ? json.errors.map(function (x) { return x.message; }).join(', ')
                : 'A apărut o eroare. Te rugăm să încerci din nou sau să ne scrii direct la office@doconsult.ro.';
              alert(msg);
            });
          }
        })
        .catch(function () {
          alert('Conexiune eșuată. Te rugăm să încerci din nou sau să ne scrii direct la office@doconsult.ro.');
        })
        .finally(function () {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }
        });
      });
    }

    /* ---------- 6. Intersection Observer: active nav link (doar index) ---------- */
    if (hasHero && 'IntersectionObserver' in window) {
      var sections = document.querySelectorAll('section[id], header[id]');
      var linkMap = {};
      if (navLinks) {
        navLinks.querySelectorAll('a[href*="#"]').forEach(function (a) {
          var hash = a.getAttribute('href').split('#')[1];
          if (hash) linkMap[hash] = a;
        });
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            Object.keys(linkMap).forEach(function (k) { linkMap[k].classList.remove('active'); });
            if (linkMap[id]) linkMap[id].classList.add('active');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

      sections.forEach(function (s) { observer.observe(s); });
    }

  });
})();
