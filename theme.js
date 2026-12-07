// Set the palette before the stylesheets paint, including on direct case links.
(() => {
  const key = 'agx-color-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let choice;
  let button;

  function readChoice() {
    try {
      const saved = localStorage.getItem(key);
      choice = saved === 'light' || saved === 'dark' ? saved : null;
    } catch { /* The switch still works when storage is unavailable. */ }
  }

  function apply() {
    const theme = choice || (system.matches ? 'dark' : 'light');
    const dark = theme === 'dark';
    document.documentElement.dataset.theme = theme;
    themeColor.content = dark ? '#101010' : '#f5f5f5';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Switch to light theme' : 'Switch to dark theme';
    }
  }

  function restore() {
    readChoice();
    apply();
  }
  restore();
  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme-toggle');
    apply();
    button.hidden = false;
    button.addEventListener('click', () => {
      choice = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      apply();
      try { localStorage.setItem(key, choice); } catch { /* Keep the in-page choice. */ }
    });
  });
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) restore();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore();
  });
})();
