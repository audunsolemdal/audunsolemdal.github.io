(function () {
  // Mobile navigation toggle
  var siteHeader = document.getElementById('site-header');
  var toggle = document.querySelector('.menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    var closeMobileNav = function () {
      toggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMobileNav);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileNav.hidden) {
        closeMobileNav();
        toggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!mobileNav.hidden && siteHeader && !siteHeader.contains(e.target)) {
        closeMobileNav();
      }
    });

    var desktopMq = window.matchMedia('(min-width: 761px)');
    if (desktopMq && desktopMq.addEventListener) {
      desktopMq.addEventListener('change', function (e) {
        if (e.matches) closeMobileNav();
      });
    }
  }

  // Dark / Light theme toggle (defaults to dark)
  document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      try {
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
          localStorage.setItem('solom-theme', 'light');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
          localStorage.setItem('solom-theme', 'dark');
        }
      } catch (e) {
        if (isDark) {
          document.documentElement.removeAttribute('data-theme');
        } else {
          document.documentElement.setAttribute('data-theme', 'dark');
        }
      }
    });
  });

  // Copy email buttons
  document.querySelectorAll('[data-copy-email]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var email = btn.getAttribute('data-copy-email');
      if (!email || !navigator.clipboard) return;
      navigator.clipboard.writeText(email).then(function () {
        var orig = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(function () { btn.textContent = orig; }, 1800);
      });
    });
  });

  // Click-to-load YouTube facades on /talks/
  document.querySelectorAll('.video-facade[data-youtube-id]').forEach(function (box) {
    var btn = box.querySelector('.video-play-btn');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var id = box.getAttribute('data-youtube-id');
      var title = box.getAttribute('data-title') || 'Presentation video';
      var start = box.getAttribute('data-start');
      var url = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1';
      if (start) {
        url += '&start=' + encodeURIComponent(start);
      }
      var iframe = document.createElement('iframe');
      iframe.src = url;
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      iframe.allowFullscreen = true;
      box.innerHTML = '';
      box.appendChild(iframe);
    });
  });

  // Show / Hide embedded CV on /external-cv
  var cvEmbedToggle = document.getElementById('cv-embed-toggle');
  var cvEmbedContainer = document.getElementById('cv-embed-container');
  if (cvEmbedToggle && cvEmbedContainer) {
    cvEmbedToggle.addEventListener('click', function () {
      var isCurrentlyHidden = cvEmbedContainer.classList.contains('is-hidden') || cvEmbedContainer.hidden;
      if (isCurrentlyHidden) {
        cvEmbedContainer.classList.remove('is-hidden');
        cvEmbedContainer.hidden = false;
        cvEmbedToggle.setAttribute('aria-expanded', 'true');
        cvEmbedToggle.textContent = 'Hide embedded cv.solom.no';
        var iframe = cvEmbedContainer.querySelector('iframe[data-src]');
        if (iframe && !iframe.getAttribute('src')) {
          iframe.setAttribute('src', iframe.getAttribute('data-src'));
        }
      } else {
        cvEmbedContainer.classList.add('is-hidden');
        cvEmbedContainer.hidden = true;
        cvEmbedToggle.setAttribute('aria-expanded', 'false');
        cvEmbedToggle.textContent = 'Show embedded cv.solom.no';
      }
    });
  }

  // CV viewer height toggle
  var cvToggle = document.getElementById('cv-height-toggle');
  var cvShell = document.getElementById('cv-frame-shell');
  if (cvToggle && cvShell) {
    cvToggle.addEventListener('click', function () {
      var isExpanded = cvToggle.getAttribute('data-expanded') === 'true';
      cvToggle.setAttribute('data-expanded', String(!isExpanded));
      cvShell.classList.toggle('is-expanded', !isExpanded);
      cvToggle.textContent = isExpanded ? 'Expand full height' : 'Compact view';
    });
  }

  // Instant blog search powered by /search.json
  var searchInput = document.getElementById('search-input');
  var resultsContainer = document.getElementById('results-container');
  if (searchInput && resultsContainer) {
    var cachedPosts = null;

    var escapeHtml = function (str) {
      return String(str || '').replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };

    var renderMatches = function (query) {
      var q = query.trim().toLowerCase();
      if (!q) {
        resultsContainer.innerHTML = '';
        return;
      }
      var matches = (cachedPosts || []).filter(function (post) {
        var hay = [post.title, post.category, post.tags].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      if (!matches.length) {
        resultsContainer.innerHTML = '<li class="search-empty">No matching articles found.</li>';
        return;
      }
      resultsContainer.innerHTML = matches.map(function (post) {
        return '<li><a href="' + escapeHtml(post.url) + '">' + escapeHtml(post.title) + '</a></li>';
      }).join('');
    };

    var loadIndex = function () {
      if (cachedPosts !== null) return Promise.resolve();
      return fetch('/search.json')
        .then(function (r) { return r.json(); })
        .then(function (data) { cachedPosts = Array.isArray(data) ? data : []; })
        .catch(function () { cachedPosts = []; });
    };

    searchInput.addEventListener('input', function () {
      var val = searchInput.value;
      loadIndex().then(function () { renderMatches(val); });
    });
  }
})();
