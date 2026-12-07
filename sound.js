// The collaboration tick from https://dzinrstudio.com/sfx/tick.wav.
{
  const control = document.querySelector('.sound-toggle');
  const key = 'agx-interaction-sound';
  const tick = new Audio('assets/interaction-tick.wav');
  tick.preload = 'auto';
  tick.volume = .24;
  let enabled = true;
  let lastPlayed = -Infinity;

  function restore() {
    try { enabled = localStorage.getItem(key) !== 'off'; } catch { /* Keep the session choice. */ }
    control.hidden = false;
    control.setAttribute('aria-pressed', String(enabled));
    control.querySelector('span').textContent = enabled ? 'sound on' : 'sound off';
  }
  function play() {
    if (!enabled || document.hidden || performance.now() - lastPlayed < 650) return;
    if (document.querySelector('dialog[open],video.is-playing')) return;
    lastPlayed = performance.now();
    tick.currentTime = 0;
    tick.play().catch(() => {}); // The browser may still be awaiting a user gesture.
  }
  restore();
  control.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch { /* Storage is optional. */ }
    restore();
    if (enabled) play();
    else tick.pause();
  });
  document.addEventListener('agx:project-change', play);
  window.addEventListener('storage', restore);
  window.addEventListener('pageshow', restore);
}
