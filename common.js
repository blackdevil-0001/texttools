/* ===== TextTools shared script ===== */
(function () {
  'use strict';

  var THEME_KEY = 'tt-theme';

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    var btn = document.getElementById('theme-btn');
    if (btn) {
      var label = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.title = label;
      btn.setAttribute('aria-label', label);
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#16181d' : '#f4f4f9');
  }

  function currentTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  window.ttSetTheme = function (theme) {
    applyTheme(theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) {}
  };

  /* ---------- Storage ---------- */
  window.ttStore = {
    get: function (key, fallback) {
      try {
        var v = localStorage.getItem('tt-' + key);
        return v === null ? fallback : v;
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('tt-' + key, value); } catch (e) {}
    },
    remove: function (key) {
      try { localStorage.removeItem('tt-' + key); } catch (e) {}
    }
  };

  /* ---------- Toast ---------- */
  var toastEl = null;
  var toastTimer = null;
  window.ttToast = function (message) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  };

  /* ---------- Clipboard with fallback ---------- */
  window.ttCopy = function (text, okMessage) {
    function done(ok) {
      window.ttToast(ok ? (okMessage || 'Copied to clipboard') : 'Could not copy');
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      done(ok);
    }
  };

  /* ---------- Download ---------- */
  window.ttDownload = function (filename, text, mime) {
    var blob = new Blob([text], { type: (mime || 'text/plain') + ';charset=utf-8' });
    var a = document.createElement('a');
    a.download = filename;
    a.href = URL.createObjectURL(blob);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    // Revoke on the next tick so the click has started the download
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  };

  /* ---------- Share links (base64url in the hash, no server) ---------- */
  window.ttEncodeShare = function (text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };

  window.ttDecodeShare = function (encoded) {
    try {
      var b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    } catch (e) { return null; }
  };

  /* ---------- Grapheme-aware length (correct for Devanagari) ---------- */
  window.ttLength = function (text) {
    try {
      if (window.Intl && Intl.Segmenter) {
        var seg = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
        var n = 0;
        var it = seg.segment(text)[Symbol.iterator]();
        while (!it.next().done) n++;
        return n;
      }
    } catch (e) {}
    return Array.from(text).length;
  };

  /* ---------- Init ---------- */
  applyTheme(currentTheme());

  document.addEventListener('DOMContentLoaded', function () {
    var btn = document.getElementById('theme-btn');
    if (btn) {
      btn.addEventListener('click', function () {
        window.ttSetTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
      });
    }

    // Mark the current page in the nav
    var here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      var href = a.getAttribute('href');
      if (href === here) a.classList.add('active');
    });

    // Keyboard: Ctrl/Cmd+B toggles the theme
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        window.ttSetTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
      }
    });

    // Service worker (only works over http/https)
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  });
})();
