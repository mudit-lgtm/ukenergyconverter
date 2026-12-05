/* Mobile menu and cookie consent, shared by every page */
(function () {
  // Put the real AdSense publisher ID here (format: ca-pub- followed by 16 digits).
  // While it is empty, no advertising script is loaded at all.
  var ADSENSE_CLIENT = '';
  var KEY = 'ec-cookie-consent';
  var MAX_AGE = 180 * 24 * 60 * 60 * 1000; // ask again after about six months
  var memory = null;
  var adsLoaded = false;

  var button = document.querySelector('.site-header .hamburger');
  var nav = document.getElementById('site-nav');
  if (button && nav) {
    button.addEventListener('click', function () {
      button.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
    });
  }

  function read() {
    var saved = memory;
    try { saved = JSON.parse(localStorage.getItem(KEY)) || memory; } catch (e) {}
    return saved && Date.now() - saved.at < MAX_AGE ? saved.choice : null;
  }
  function save(choice) {
    memory = { choice: choice, at: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch (e) {}
  }
  function loadAds() {
    if (adsLoaded || !/^ca-pub-\d{16}$/.test(ADSENSE_CLIENT)) return;
    adsLoaded = true;
    var s = document.createElement('script');
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + ADSENSE_CLIENT;
    document.head.appendChild(s);
  }
  function showBanner() {
    if (document.querySelector('.cookie-banner')) return;
    var box = document.createElement('div');
    box.className = 'cookie-banner';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie choices');
    box.innerHTML = '<p>We save your choice in your browser. Advertising cookies from Google AdSense are only allowed if you accept. The calculators work either way. <a href="/cookie-policy">Cookie Policy</a></p>' +
      '<div class="cookie-actions"><button type="button" data-choice="accepted">Accept</button><button type="button" data-choice="rejected">Reject</button></div>';
    box.addEventListener('click', function (e) {
      var choice = e.target.getAttribute('data-choice');
      if (!choice) return;
      save(choice);
      box.remove();
      if (choice === 'accepted') loadAds();
      else if (adsLoaded) location.reload();
    });
    document.body.appendChild(box);
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-cookie-settings]')) showBanner();
  });
  var choice = read();
  if (choice === 'accepted') loadAds();
  else if (!choice) showBanner();
})();
