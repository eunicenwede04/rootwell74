(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------------------------------------------------
     Mobile rail toggle
  --------------------------------------------------------- */
  var railToggle = document.getElementById('railToggle');
  var rail = document.querySelector('.rail');

  if (railToggle && rail) {
    railToggle.addEventListener('click', function () {
      var isOpen = rail.classList.toggle('open');
      railToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    rail.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        rail.classList.remove('open');
        railToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------------------------------------------------------
     Active section highlight in rail nav
  --------------------------------------------------------- */
  var sections = document.querySelectorAll('main section[id], main header[id]');
  var railLinks = document.querySelectorAll('.rail-list a');

  function setActiveLink(id) {
    railLinks.forEach(function (link) {
      var match = link.getAttribute('href') === '#' + id;
      link.classList.toggle('active', match);
    });
  }

  if (sections.length && railLinks.length && 'IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  /* ---------------------------------------------------------
     Reveal-on-scroll
  --------------------------------------------------------- */
  var revealTargets = document.querySelectorAll(
    '.section-inner > *, .brief-copy > *, .brief-stats, .objective, .persona, ' +
    '.platform-card, .format-card, .tier, .tactic, .workflow-step, .calendar-day, ' +
    '.pillar, .contact-title, .contact-copy, .contact-row'
  );

  revealTargets.forEach(function (el) {
    el.classList.add('reveal');
  });

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
    );

    revealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealTargets.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ---------------------------------------------------------
     Animated stat counters (data-count / data-decimal / data-suffix)
  --------------------------------------------------------- */
  var statEls = document.querySelectorAll('.stat-num[data-count]');

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    var decimals = parseInt(el.getAttribute('data-decimal'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var start = null;

    if (prefersReducedMotion) {
      el.textContent = formatNumber(target, decimals) + suffix;
      return;
    }

    function step(timestamp) {
      if (start === null) start = timestamp;
      var progress = Math.min((timestamp - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var current = target * eased;
      el.textContent = formatNumber(current, decimals) + suffix;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = formatNumber(target, decimals) + suffix;
      }
    }
    window.requestAnimationFrame(step);
  }

  function formatNumber(num, decimals) {
    if (decimals > 0) {
      return num.toFixed(decimals);
    }
    return Math.round(num).toLocaleString('en-US');
  }

  // Static HTML already shows the correct final values (works without JS,
  // e.g. in the print/PDF export). JS users get a count-up animation instead.
  if (statEls.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    var statObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            statObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    statEls.forEach(function (el) {
      statObserver.observe(el);
    });
  }

  /* ---------------------------------------------------------
     KPI bar fills (data-target = target width %)
  --------------------------------------------------------- */
  var kpiFills = document.querySelectorAll('.kpi-fill[data-target]');

  if (kpiFills.length && 'IntersectionObserver' in window) {
    // Reset to 0 at runtime only (JS users get the fill animation;
    // no-JS / print contexts keep the static CSS width already in place).
    kpiFills.forEach(function (el) {
      el.style.width = '0%';
    });

    var kpiObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var target = entry.target.getAttribute('data-target');
            entry.target.style.width = target + '%';
            kpiObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    kpiFills.forEach(function (el) {
      kpiObserver.observe(el);
    });
  }
})();