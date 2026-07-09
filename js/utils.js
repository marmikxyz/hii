const STORAGE_KEYS = {
  theme: 'quizverse-theme',
  language: 'quizverse-language',
  fontSize: 'quizverse-font-size',
  progress: 'quizverse-progress',
  bookmarks: 'quizverse-bookmarks',
  resume: 'quizverse-resume',
  analysis: 'quizverse-analysis'
};

function $(selector) { return document.querySelector(selector); }
function $$(selector) { return [...document.querySelectorAll(selector)]; }

function showToast(message) {
  const toast = $('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.theme, theme);
  const toggle = $('#theme-toggle');
  if (toggle) toggle.textContent = theme === 'dark' ? '🌙' : '☀️';
}

function getStoredTheme() {
  return localStorage.getItem(STORAGE_KEYS.theme) || 'dark';
}

function setFontSize(size) {
  document.documentElement.style.setProperty('--quiz-font-size', `${size}px`);
  localStorage.setItem(STORAGE_KEYS.fontSize, String(size));
}

function getFontSize() {
  return Number(localStorage.getItem(STORAGE_KEYS.fontSize) || 18);
}

function safeParseJSON(value) {
  try { return JSON.parse(value); } catch { return null; }
}

function debounce(fn, delay = 180) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), delay);
  };
}

function toggleLoader(show) {
  const loader = $('#loader');
  if (!loader) return;
  loader.classList.toggle('hidden', !show);
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function storeProgress(progress) {
  localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify(progress));
}

function loadProgress() {
  return safeParseJSON(localStorage.getItem(STORAGE_KEYS.progress)) || null;
}

function storeResume(data) {
  localStorage.setItem(STORAGE_KEYS.resume, JSON.stringify(data));
}

function loadResume() {
  return safeParseJSON(localStorage.getItem(STORAGE_KEYS.resume)) || null;
}

function storeBookmarks(bookmarks) {
  localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(bookmarks));
}

function loadBookmarks() {
  return safeParseJSON(localStorage.getItem(STORAGE_KEYS.bookmarks)) || [];
}

function storeAnalysis(data) {
  localStorage.setItem(STORAGE_KEYS.analysis, JSON.stringify(data));
}

function loadAnalysis() {
  return safeParseJSON(localStorage.getItem(STORAGE_KEYS.analysis)) || [];
}
