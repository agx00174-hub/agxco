{
  const playLink = document.querySelector('[data-play-cut]');
  const cinema = document.querySelector('.cinema');
  const film = cinema.querySelector('video');
  playLink.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !cinema.showModal) return;
    event.preventDefault();
    cinema.showModal();
    film.currentTime = 0;
    film.play().catch(() => {});
  });
  cinema.addEventListener('close', () => film.pause());
  cinema.addEventListener('click', event => {
    if (event.target === cinema) cinema.close();
  });
}
