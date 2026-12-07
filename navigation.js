{
  const mast = document.querySelector('.mast');
  const trigger = mast.querySelector('.menu-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const home = document.querySelector('.opening') ? '' : 'index.html';
  const mark = '<span class="wordmark">agxmedia.co</span>';
  const links = [
    ['home', home || '#top'],
    ['work', home + '#work'],
    ['studio', home + '#studio'],
    ['services', 'services.html'],
    ['about us', 'about.html'],
    ['let’s talk', 'contact.html']
  ];
  const menu = document.createElement('dialog');
  menu.className = 'site-menu';
  menu.id = 'site-menu';
  menu.setAttribute('aria-label', 'site navigation');
  menu.innerHTML = `
    <div class="menu-bar">
      <a href="${home || '#top'}" aria-label="agxmedia.co home">${mark}</a>
      <button class="menu-dismiss" type="button" aria-label="close menu" autofocus><span></span><span></span></button>
    </div>
    <nav class="menu-destinations" aria-label="main navigation">
      ${links.map(([name, url], i) => `<div class="menu-row"><a href="${url}" style="--order:${i}">${name}</a></div>`).join('')}
    </nav>
    <div class="menu-foot"><a href="mailto:agx0084@gmail.com">agx0084@gmail.com</a><a href="https://www.instagram.com/agxmedia.co/">instagram ↗</a></div>`;
  document.body.append(menu);
  const dismiss = menu.querySelector('.menu-dismiss');
  let closing = false;
  let lastY = window.scrollY;
  let returning = false;

  function showMast() {
    lastY = window.scrollY;
    mast.classList.remove('mast-away');
  }
  window.addEventListener('scroll', () => {
    const y = Math.max(0, window.scrollY);
    if (menu.open || returning || y < 64) return showMast();
    if (Math.abs(y - lastY) < 6) return;
    mast.classList.toggle('mast-away', y > lastY);
    lastY = y;
  }, { passive: true });
  window.addEventListener('pageshow', showMast);

  function wipe(element, opening) {
    if (reduced.matches) return Promise.resolve();
    const covered = 'inset(0% 0% 0% 0%)';
    const frames = opening ? ['inset(100% 0% 0% 0%)', covered] : [covered, 'inset(0% 0% 100% 0%)'];
    const animation = element.animate(frames.map(clipPath => ({ clipPath })), {
      duration: opening ? 950 : 800, delay: opening ? 0 : 300,
      easing: 'cubic-bezier(.76,0,.2,1)', fill: 'both'
    });
    return animation.finished.catch(() => {});
  }
  function openMenu() {
    if (menu.open) return;
    const work = document.querySelector('#work');
    const studio = document.querySelector('#studio');
    let current = location.pathname.split('/').pop();
    if (studio) current = studio.getBoundingClientRect().top < innerHeight / 2 ? '#studio'
      : work.getBoundingClientRect().top < innerHeight / 2 ? '#work' : '#top';
    else if (!links.some(([, url]) => url === current)) current = home + '#work';
    menu.querySelectorAll('.menu-row a').forEach((a, i) => {
      if (links[i][1] === current) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    showMast();
    menu.classList.remove('leaving');
    trigger.setAttribute('aria-expanded', 'true');
    menu.showModal();
    wipe(menu, true);
  }
  async function closeMenu(destination) {
    if (!menu.open || closing) return;
    closing = true;
    menu.classList.add('leaving');
    // Start from the visible edge if Escape arrives during the opening wipe.
    const edge = getComputedStyle(menu).clipPath;
    menu.getAnimations().forEach(animation => animation.cancel());
    if (!reduced.matches) {
      await menu.animate([{ clipPath: edge === 'none' ? 'inset(0%)' : edge }, { clipPath: 'inset(0% 0% 100% 0%)' }], {
        duration: 820, delay: 260, easing: 'cubic-bezier(.76,0,.2,1)', fill: 'both'
      }).finished.catch(() => {});
    }
    menu.close();
    menu.getAnimations().forEach(animation => animation.cancel());
    trigger.setAttribute('aria-expanded', 'false');
    closing = false;
    showMast();
    if (destination) {
      if (destination.startsWith('#')) {
        const target = document.getElementById(destination.slice(1));
        if (location.hash !== destination) location.hash = destination;
        else target?.scrollIntoView();
        if (target) {
          target.setAttribute('tabindex', '-1');
          target.focus({ preventScroll: true });
        }
      } else location.assign(destination);
    } else trigger.focus({ preventScroll: true });
  }
  trigger.hidden = false;
  trigger.addEventListener('click', openMenu);
  dismiss.addEventListener('click', () => closeMenu());
  menu.addEventListener('cancel', event => { event.preventDefault(); closeMenu(); });
  menu.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const url = link.getAttribute('href');
    if (/^(https?:|mailto:)/.test(url)) return;
    event.preventDefault();
    closeMenu(url);
  });

  const back = document.querySelector('[data-back-top]');
  back?.addEventListener('click', async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (returning) return;
    returning = true;
    const screen = document.createElement('dialog');
    screen.className = 'return-screen';
    screen.setAttribute('aria-label', 'returning to top');
    const logo = document.createElement('span');
    logo.className = 'wordmark return-mark';
    logo.setAttribute('aria-hidden', 'true');
    for (const character of 'agxmedia.co') {
      const letter = document.createElement('span');
      letter.textContent = character;
      logo.append(letter);
    }
    screen.append(logo);
    screen.addEventListener('cancel', e => e.preventDefault());
    document.body.append(screen);
    screen.showModal();
    try {
      await wipe(screen, true);
      history.replaceState(history.state, '', '#top');
      window.scrollTo({ top: 0, behavior: 'instant' });
      showMast();
      if (!reduced.matches) {
        const red = getComputedStyle(screen).getPropertyValue('--red').trim();
        const ink = getComputedStyle(screen).color;
        await Promise.all(Array.from(logo.children, (letter, i) => letter.animate([
          { opacity: 0, transform: 'translateY(.64em)', color: i < 3 ? red : ink },
          { opacity: 1, offset: .48, color: i < 3 ? red : ink },
          { opacity: .76, offset: .62 },
          { opacity: 1, transform: 'none', color: ink }
        ], { duration: 680, delay: i * 34, easing: 'cubic-bezier(.19,.75,.23,1)', fill: 'both' }).finished));
      }
      await wipe(screen, false);
    } finally {
      screen.close();
      screen.remove();
      returning = false;
      mast.querySelector('.logo').focus({ preventScroll: true });
    }
  });
}
