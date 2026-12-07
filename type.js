// Split only the text chosen for an entrance. Keep the original word spacing
// and let the browser wrap each line for the available width.
{
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const titles = document.querySelectorAll('.case-front h1, .index-title h2');
  const intros = document.querySelectorAll('.brief > p');

  function prepare(element, lettering) {
    const original = element.textContent;
    const content = document.createDocumentFragment();
    let index = 0;
    for (const token of original.split(/(\s+)/)) {
      if (!token.trim()) {
        content.append(token);
        continue;
      }
      const word = document.createElement('span');
      word.className = 'type-word';
      if (lettering) {
        word.setAttribute('aria-hidden', 'true');
        for (const character of token) {
          const letter = document.createElement('span');
          letter.textContent = character;
          letter.style.setProperty('--i', index++);
          word.append(letter);
        }
      } else {
        word.textContent = token;
        word.style.setProperty('--i', index++);
      }
      content.append(word);
    }
    if (lettering) element.setAttribute('aria-label', original);
    element.replaceChildren(content);
  }

  if (!preference.matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.add('type-enter');
        observer.unobserve(target);
      }
    }, { threshold: .12 });
    titles.forEach(title => {
      prepare(title, true);
      if (title.matches('h1')) title.classList.add('type-enter');
      else observer.observe(title);
    });
    intros.forEach(intro => {
      prepare(intro, false);
      observer.observe(intro);
    });
  }
}
