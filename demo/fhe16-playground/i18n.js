'use strict';
(function () {
  // English first. The key holds a language the visitor picked (toggle or ?lang=),
  // shared with the main site; a page load by itself stores nothing.
  const LANG_KEY = 'walllnut-lang';

  function remember(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* ignore */ }
  }

  function applyLang(lang) {
    var isKo = lang === 'ko';
    document.documentElement.classList.toggle('lang-ko', isKo);
    document.documentElement.lang = isKo ? 'ko' : 'en';

    // Update toggle button labels
    document.querySelectorAll('.lang-toggle').forEach(function (btn) {
      btn.textContent = isKo ? 'EN' : '한국어';
    });

    // Update <title> if it has data-en/data-ko
    var titleEl = document.querySelector('title[data-en]');
    if (titleEl) document.title = isKo ? (titleEl.dataset.ko || document.title) : titleEl.dataset.en;

    // Update elements with data-en / data-ko (for textContent-only elements like option, button, label)
    document.querySelectorAll('[data-en][data-ko]').forEach(function (el) {
      var tag = el.tagName.toLowerCase();
      // Skip title (handled above), skip elements that use span-pair approach
      if (tag === 'title') return;
      el.textContent = isKo ? el.dataset.ko : el.dataset.en;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.lang-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var next = document.documentElement.classList.contains('lang-ko') ? 'en' : 'ko';
        remember(next);
        applyLang(next);
      });
    });
    // init
    var isKo = document.documentElement.classList.contains('lang-ko');
    document.querySelectorAll('.lang-toggle').forEach(function (btn) {
      btn.textContent = isKo ? 'EN' : '한국어';
    });
    // Apply data-en/data-ko attributes on load
    applyLang(isKo ? 'ko' : 'en');
  });

  // ?lang=en / ?lang=ko in the URL is treated as an explicit choice and stored.
  try {
    var fromUrl = new URLSearchParams(window.location.search).get('lang');
    if (fromUrl === 'en' || fromUrl === 'ko') remember(fromUrl);
  } catch (e) { /* ignore */ }

  // Apply the visitor's choice immediately (before DOMContentLoaded) to avoid a flash.
  var stored = null;
  try { stored = localStorage.getItem(LANG_KEY); } catch (e) { /* ignore */ }
  if (stored === 'ko') {  // English unless the visitor picked Korean
    document.documentElement.classList.add('lang-ko');
  }
}());
