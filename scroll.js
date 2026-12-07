{
  const ring = document.querySelector('.contact-dial img');
  const previews = [...document.querySelectorAll('.entry-print, .case-cover, .films video')];
  // A work card shares one progress value between its photograph and its title.
  const surfaces = previews.map(preview => preview.closest('.entry') || preview);
  const motionPreference = matchMedia('(prefers-reduced-motion: no-preference)');
  let pendingFrame = 0;
  let scrolled = false;
  let currentProject = -1;

  function updateScrollEffects() {
    pendingFrame = 0;
    const viewport = document.documentElement.clientHeight;
    // Read the geometry together before writing styles.
    const bounds = previews.map(preview => preview.getBoundingClientRect());
    ring.style.transform = 'rotate(' + (window.scrollY * .13) + 'deg)';
    let project = -1;
    surfaces.forEach((surface, i) => {
      // Develop the colour from the lower edge to just above the viewport centre.
      const progress = Math.min(1, Math.max(0, (.94 - bounds[i].top / viewport) / .56));
      const smooth = progress * progress * (3 - 2 * progress);
      const gray = (1 - smooth).toFixed(3);
      if (surface.style.getPropertyValue('--gray') !== gray) surface.style.setProperty('--gray', gray);
      if (surface !== previews[i] && bounds[i].top <= viewport * .62 && bounds[i].bottom > viewport * .26) project = i;
    });
    if (scrolled && project !== -1 && project !== currentProject) document.dispatchEvent(new Event('agx:project-change'));
    currentProject = project;
    scrolled = false;
  }

  function queueUpdate() {
    if (motionPreference.matches && !pendingFrame) pendingFrame = requestAnimationFrame(updateScrollEffects);
  }

  function configureMotion() {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
    if (motionPreference.matches) {
      updateScrollEffects();
    } else {
      scrolled = false;
      currentProject = -1;
      ring.style.removeProperty('transform');
      surfaces.forEach(surface => surface.style.removeProperty('--gray'));
    }
  }

  function followOldContactLink() {
    if (location.hash === '#contact') location.replace('contact.html');
  }
  followOldContactLink();
  window.addEventListener('hashchange', followOldContactLink);
  configureMotion();
  motionPreference.addEventListener('change', configureMotion);
  window.addEventListener('scroll', () => {
    scrolled = motionPreference.matches;
    queueUpdate();
  }, { passive: true });
  window.addEventListener('resize', queueUpdate);
  window.addEventListener('pageshow', queueUpdate);
  window.addEventListener('load', queueUpdate);
}
