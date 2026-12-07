{
  const footer = document.querySelector('.footer');
  const stage = footer.querySelector('.footer-stage');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let visible = false;
  let frame = 0;

  // Reveal the bottom edge of the imprint first. Tall footers stay in normal flow
  // so their first links are reachable even on a short landscape screen.
  function placeFooter() {
    frame = 0;
    const bounds = footer.getBoundingClientRect();
    const height = document.documentElement.clientHeight;
    const distance = Math.min(bounds.height, Math.max(0, bounds.bottom - height));
    stage.style.transform = motion.matches && bounds.height <= height && visible
      ? 'translateY(' + -distance.toFixed(1) + 'px)' : '';
  }
  function queueFooter() {
    if (visible && motion.matches && !frame) frame = requestAnimationFrame(placeFooter);
  }
  if ('IntersectionObserver' in window) {
    const footerObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      placeFooter();
    }, { rootMargin: '4px' });
    footerObserver.observe(footer);
    window.addEventListener('scroll', queueFooter, { passive: true });
    window.addEventListener('resize', queueFooter);
    window.addEventListener('pageshow', placeFooter);
    motion.addEventListener('change', placeFooter);
    if ('ResizeObserver' in window) new ResizeObserver(queueFooter).observe(footer);

    const paragraphs = document.querySelectorAll('.studio-belief .belief-line, .about-copy, .studio-practice > h2, .practice-stories article, .founders p, .service-select');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('motion-enter');
        observer.unobserve(entry.target);
      }
    }, { threshold: .12 });
    paragraphs.forEach(element => observer.observe(element));
  }
}
