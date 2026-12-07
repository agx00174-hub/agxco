const lightbox = document.querySelector('.lightbox');
const fullImage = lightbox.querySelector('img');
const caption = lightbox.querySelector('.dlgcaption');

document.querySelectorAll('.zoom').forEach(button => {
  button.addEventListener('click', () => {
    const original = button.querySelector('img');
    fullImage.src = button.dataset.full;
    fullImage.alt = original.alt;
    caption.textContent = original.alt;
    lightbox.showModal();
  });
});
lightbox.addEventListener('click', event => {
  if (event.target === lightbox) lightbox.close();
});
document.querySelectorAll('video').forEach(video => {
  video.addEventListener('play', () => {
    video.classList.add('is-playing');
    document.querySelectorAll('video').forEach(other => {
      if (other !== video) other.pause();
    });
  });
  video.addEventListener('pause', () => video.classList.remove('is-playing'));
});
