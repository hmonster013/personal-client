// Run in the head so the right palette is in place before CSS loads.
const root = document.documentElement;
const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
let theme;

function readSetting(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function saveSetting(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The current page still works when the browser disallows persistence.
  }
}

function preferredLanguage() {
  const saved = readSetting('de013.language');
  if (saved === 'en' || saved === 'vi') return saved;

  const preferred = navigator.languages?.[0] || navigator.language;
  return /^vi(-|$)/i.test(preferred) ? 'vi' : 'en';
}

function applyTheme() {
  const dark = theme === 'dark' || (theme !== 'light' && systemDark.matches);
  root.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('.theme')?.setAttribute('aria-pressed', String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0b1528' : '#fff9ee';
}

// Use the section currently being read, even if the reader scrolled past a link target.
function readingAnchor() {
  if (window.scrollY < 2) return location.hash === '#about' ? '#about' : '';
  const top = document.querySelector('header').getBoundingClientRect().bottom;
  const target = document.getElementById(location.hash.slice(1));
  if (target) {
    const y = target.getBoundingClientRect().top;
    if (y >= top - 2 && y < innerHeight) return location.hash;
  }

  let anchor = '';
  const readingLine = top + Math.min(96, innerHeight * 0.25);
  let lastTop = -Infinity;
  const sections = document.querySelectorAll('main :is(section, article, h2, h3)[id], #education, footer[id]');
  for (const section of sections) {
    const y = section.getBoundingClientRect().top;
    if (y > readingLine) break;
    // Cards on the same row share a reading position. Use the first one.
    if (y <= lastTop) continue;
    lastTop = y;
    anchor = '#' + section.id;
  }
  return anchor;
}

function setupControls() {
  const button = document.querySelector('.theme');
  button.hidden = false;
  applyTheme();
  button.addEventListener('click', () => {
    theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    saveSetting('de013.theme', theme);
    applyTheme();
  });
  systemDark.addEventListener('change', applyTheme);

  const language = document.querySelector('.language');
  language.addEventListener('click', event => {
    language.search = location.search;
    language.hash = readingAnchor();
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      saveSetting('de013.language', language.hreflang);
    }
  });

  const header = document.querySelector('header');
  function updateHeader() {
    header.classList.toggle('scrolled', window.scrollY > 8);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
}

// Only neutral URLs pick a language. Shared /vi/ and /en/ URLs take precedence.
if (root.dataset.entry) {
  location.replace('/' + preferredLanguage() + root.dataset.entry + location.search + location.hash);
} else {
  theme = readSetting('de013.theme');
  applyTheme();
  document.addEventListener('DOMContentLoaded', setupControls);
  window.addEventListener('pageshow', event => {
    if (event.persisted) {
      theme = readSetting('de013.theme') || theme;
      applyTheme();
    }
  });
}
