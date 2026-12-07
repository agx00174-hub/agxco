// The short collaboration tick from https://dzinrstudio.com/sfx/tick.wav.
{
  const controls = [...document.querySelectorAll('.sound-toggle')];
  const hasWork = Boolean(document.querySelector('.work-index'));
  const key = 'agx-interaction-sound';
  const url = 'assets/interaction-tick.wav?v=pcm48';
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  // A local file can play as media even where the browser blocks fetch(file:).
  const media = hasWork && (!AudioEngine || location.protocol === 'file:') ? new Audio(url) : null;
  if (media) media.volume = .45;
  let context, gain, sample, loading, source;
  let enabled = true;
  let activeProject = null;
  let played = false;
  let mediaUnlocked = false;
  let primingMedia = false;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function render() {
    const ready = !hasWork || mediaUnlocked || context?.state === 'running';
    const text = !enabled ? 'sound off' : ready ? 'sound on' : 'enable sound';
    for (const control of controls) {
      const wasVisible = !control.hidden;
      control.hidden = false;
      control.setAttribute('aria-pressed', String(enabled && ready));
      const label = control.querySelector('span');
      if (label.textContent === text) continue;
      label.textContent = text;
      if (wasVisible && !reduceMotion.matches && label.animate) {
        label.getAnimations().forEach(animation => animation.cancel());
        label.animate([{ opacity: .35, transform: 'translateY(' + (enabled ? 4 : -4) + 'px)' },
          { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
      }
    }
  }

  function stop() {
    source?.stop();
    source = null;
    media?.pause();
  }

  function playCurrent() {
    if (!enabled || played || primingMedia || !activeProject || document.hidden || document.querySelector('dialog[open],video.is-playing')) return;
    if (media) {
      const project = activeProject;
      played = true;
      media.currentTime = 0;
      media.play().then(() => { mediaUnlocked = true; render(); }).catch(error => {
        if (error.name === 'NotAllowedError') { mediaUnlocked = false; render(); }
        if (activeProject === project) played = false;
      });
    } else if (sample && context.state === 'running') {
      played = true;
      stop();
      const voice = context.createBufferSource();
      voice.buffer = sample;
      voice.connect(gain);
      source = voice;
      voice.onended = () => { voice.disconnect(); if (source === voice) source = null; };
      voice.start();
    }
  }

  function prepare(fromGesture) {
    if (!enabled || !hasWork) return;
    if (media) {
      if (fromGesture && !activeProject && !mediaUnlocked && !primingMedia) {
        primingMedia = true;
        media.muted = true;
        media.play().then(() => { mediaUnlocked = true; }).catch(() => {}).finally(() => {
          media.pause();
          media.currentTime = 0;
          media.muted = false;
          primingMedia = false;
          render();
          playCurrent();
        });
      } else playCurrent();
      return;
    }
    if (!context) {
      context = new AudioEngine();
      gain = context.createGain();
      gain.gain.value = .45;
      gain.connect(context.destination);
      context.onstatechange = () => { render(); playCurrent(); };
    }
    // Resume within each trusted gesture if playback is suspended or interrupted.
    if (fromGesture && context.state !== 'running') context.resume().then(playCurrent).catch(render);
    if (!sample && !loading) {
      loading = fetch(url).then(response => {
        if (!response.ok) throw new Error('Tick unavailable');
        return response.arrayBuffer();
      }).then(data => context.decodeAudioData(data)).then(decoded => {
        sample = decoded;
        playCurrent();
      }).catch(() => { /* Retry loading on the next project or gesture. */ })
        .finally(() => { loading = null; });
    }
    render();
    playCurrent();
  }

  function restore() {
    try { enabled = localStorage.getItem(key) !== 'off'; } catch { /* Retain the session preference. */ }
    if (!enabled) stop();
    render();
  }
  restore();
  for (const control of controls) {
    control.addEventListener('click', () => {
      enabled = control.getAttribute('aria-pressed') !== 'true';
      try { localStorage.setItem(key, enabled ? 'on' : 'off'); } catch { /* Storage is optional. */ }
      played = false;
      if (enabled) prepare(true);
      else stop();
      render();
    });
  }
  document.addEventListener('agx:project-change', event => {
    if (activeProject === event.detail) return;
    activeProject = event.detail;
    played = false;
    if (activeProject) prepare(false);
  });
  function activate(event) {
    if (event.isTrusted && !event.repeat && !event.target.closest?.('.sound-toggle')) prepare(true);
  }
  if (hasWork) {
    document.addEventListener('pointerup', activate);
    document.addEventListener('keydown', activate);
  }
  window.addEventListener('storage', restore);
  window.addEventListener('pageshow', restore);
}
