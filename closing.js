{
  const section = document.querySelector('.closing-scroll');
  const stage = section.querySelector('.closing-stage');
  const title = stage.querySelector('h2');
  const question = title.textContent;
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let letters = [];
  let width, distance, position;
  let frame = 0;

  function draw(time) {
    frame = 0;
    const target = Math.max(0, Math.min(distance, stage.offsetTop - section.offsetTop));
    const delta = Math.max(1, Math.min(64, time - lastTime));
    lastTime = time;
    position += (target - position) * (1 - Math.exp(-delta / 78));
    if (Math.abs(target - position) < .3) position = target;
    const x = width - position;
    title.style.transform = 'translate3d(' + x + 'px,0,0)';
    for (const letter of letters) {
      const remain = Math.max(0, Math.min(1, ((x + letter.left) / width - .15) / .85)) ** 2;
      if (letter.previous === remain) continue;
      letter.previous = remain;
      letter.el.style.transform = 'translateY(' + remain * letter.lift + '%) rotate(' + remain * letter.angle + 'deg)';
    }
    if (position !== target) schedule();
  }
  let lastTime = 0;
  function schedule() {
    if (motion.matches && !frame) frame = requestAnimationFrame(draw);
  }
  function measure() {
    if (!motion.matches) return;
    width = stage.clientWidth;
    distance = width + title.offsetWidth;
    for (const letter of letters) letter.left = letter.el.offsetLeft;
    section.style.setProperty('--travel', distance + 'px');
    position = Math.max(0, Math.min(distance, stage.offsetTop - section.offsetTop));
    schedule();
  }
  function configure() {
    cancelAnimationFrame(frame);
    frame = 0;
    section.classList.toggle('travelling', motion.matches);
    title.textContent = question;
    letters = [];
    if (!motion.matches) {
      title.removeAttribute('style');
      title.removeAttribute('aria-label');
      section.style.removeProperty('--travel');
      return;
    }
    title.setAttribute('aria-label', question);
    title.replaceChildren();
    Array.from(question).forEach((character, i) => {
      const el = document.createElement('span');
      el.textContent = character;
      el.setAttribute('aria-hidden', 'true');
      title.append(el);
      letters.push({ el, lift: Math.sin(i * 2.3 + 1) * 58, angle: Math.cos(i * 1.8) * 14 });
    });
    measure();
  }
  configure();
  document.fonts?.ready.then(measure);
  motion.addEventListener('change', configure);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('pageshow', measure);
}
