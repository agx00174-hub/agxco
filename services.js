{
  const list = document.querySelector('.service-select');
  const tabs = [...list.querySelectorAll('a')];
  const panels = tabs.map(tab => document.querySelector(tab.hash));
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-orientation', 'vertical');
  function select(tab) {
    tabs.forEach((item, i) => {
      const active = item === tab;
      item.tabIndex = active ? 0 : -1;
      item.setAttribute('aria-selected', String(active));
      panels[i].hidden = !active;
    });
  }
  function fromHash() { select(tabs.find(tab => tab.hash === location.hash) || tabs[0]); }
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    tab.addEventListener('pointerenter', () => {
      if (hover.matches && !document.activeElement?.closest('.service-panels')) select(tab);
    });
    tab.addEventListener('focus', () => select(tab));
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); select(tab);
      history.replaceState(history.state, '', tab.hash);
    });
    tab.addEventListener('keydown', event => {
      let next;
      if (['ArrowDown', 'ArrowRight'].includes(event.key)) next = (i + 1) % tabs.length;
      if (['ArrowUp', 'ArrowLeft'].includes(event.key)) next = (i + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next === undefined) return;
      event.preventDefault(); tabs[next].focus();
    });
  });
  fromHash();
  window.addEventListener('hashchange', fromHash);
}
