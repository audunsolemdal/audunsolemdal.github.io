(function () {
  // Mobile navigation toggle
  var toggle = document.querySelector('.menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      mobileNav.hidden = expanded;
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
