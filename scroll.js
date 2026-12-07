{
  const ring = document.querySelector('.contact-dial img');
  const previews = [...document.querySelectorAll('.entry-print, .case-cover, .films video')];
  // A work card shares one progress value between its photograph and its title.
  const surfaces = previews.map(preview => preview.closest('.entry') || preview);
  const entries = document.querySelector('.work-index .entries');
  const motionPreference = matchMedia('(prefers-reduced-motion: no-preference)');
  let pendingFrame = 0;
  let currentProject = -1;

  function updateScrollEffects() {
    pendingFrame = 0;
    const viewport = document.documentElement.clientHeight;
    // Read the geometry together before writing styles.
    const bounds = previews.map(preview => preview.getBoundingClientRect());
    if (entries) {
      const line = viewport * .62;
      let project = -1;
      if (entries.getBoundingClientRect().bottom > line) {
        // Sticky cards overlap. The last cover to cross this line is the visible one.
        // A small dead band keeps a trackpad settling on the boundary from re-ticking.
        bounds.forEach((rect, index) => {
          if (rect.top <= line + (index === currentProject ? 8 : 0)) project = index;
        });
      }
      if (project !== currentProject) {
        currentProject = project;
        document.dispatchEvent(new CustomEvent('agx:project-change', { detail: surfaces[project]?.getAttribute('href') || null }));
      }
    }
    if (motionPreference.matches) ring.style.transform = 'rotate(' + (window.scrollY * .13) + 'deg)';
    surfaces.forEach((surface, i) => {
      if (!motionPreference.matches) return;
      // Develop the colour from the lower edge to just above the viewport centre.
      const progress = Math.min(1, Math.max(0, (.94 - bounds[i].top / viewport) / .56));
      const smooth = progress * progress * (3 - 2 * progress);
      const gray = (1 - smooth).toFixed(3);
      if (surface.style.getPropertyValue('--gray') !== gray) surface.style.setProperty('--gray', gray);
    });
  }

  function queueUpdate() {
    if ((motionPreference.matches || entries) && !pendingFrame) pendingFrame = requestAnimationFrame(updateScrollEffects);
  }

  function configureMotion() {
    cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
    if (!motionPreference.matches) {
      ring.style.removeProperty('transform');
      surfaces.forEach(surface => surface.style.removeProperty('--gray'));
    }
    updateScrollEffects();
  }

  function followOldContactLink() {
    if (location.hash === '#contact') location.replace('contact.html');
  }
  followOldContactLink();
  window.addEventListener('hashchange', followOldContactLink);
  configureMotion();
  motionPreference.addEventListener('change', configureMotion);
  window.addEventListener('scroll', queueUpdate, { passive: true });
  window.addEventListener('resize', queueUpdate);
  window.addEventListener('pageshow', queueUpdate);
  window.addEventListener('load', queueUpdate);
}
