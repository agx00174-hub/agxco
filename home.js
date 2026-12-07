const opening = document.querySelector('.opening');
const spread = document.querySelector('.spread');
const upperNote = document.querySelector('.upper p');
const playLink = document.querySelector('[data-play-cut]');
const studio = document.querySelector('#studio');
const studioStage = studio.querySelector('.studio-stage');
const brush = opening.querySelector('.brush-frames');
const context = brush.getContext('2d');
const frames = new Image();
frames.addEventListener('load', scheduleDraw);
const motion = matchMedia('(min-height: 520px) and (prefers-reduced-motion: no-preference)');
let frame = 0;
let displayedFrame = -1;
let start = 0;
let travel = 1;
let openingHeight = 0;
let previousProgress;
let studioStart = 0;
let studioTravel = 1;
let lastStudioPosition;

// One local sheet allows the same frame to be reached instantly in either direction.
function paintBrush(progress) {
  if (!context) return;
  if (progress === 0) {
    brush.classList.remove('has-frame');
    return;
  }
  if (!frames.src) frames.src = brush.dataset.src;
  if (!frames.complete || !frames.naturalWidth) return;
  const columns = frames.naturalWidth / brush.width;
  const total = columns * frames.naturalHeight / brush.height;
  const index = Math.round(progress * (total - 1));
  if (index !== displayedFrame) {
    const x = (index % columns) * brush.width;
    const y = Math.floor(index / columns) * brush.height;
    context.drawImage(frames, x, y, brush.width, brush.height, 0, 0, brush.width, brush.height);
    displayedFrame = index;
  }
  brush.classList.add('has-frame');
}

function draw() {
  frame = 0;
  if (!motion.matches) return;
  const scroll = window.scrollY;
  const studioPosition = Math.min(1, Math.max(0, (scroll - studioStart) / studioTravel)).toFixed(4);
  if (studioPosition !== lastStudioPosition) {
    studioStage.style.setProperty('--position', studioPosition);
    lastStudioPosition = studioPosition;
  }
  const offset = scroll - start;
  const fraction = Math.min(1, Math.max(0, offset / travel));
  const progress = fraction * fraction * (3 - 2 * fraction);
  if (offset <= openingHeight) paintBrush(progress);
  if (progress === previousProgress) return;
  previousProgress = progress;
  spread.style.setProperty('--progress', progress.toFixed(4));
  upperNote.style.opacity = Math.max(0, 1 - progress * 3);
  playLink.inert = progress > .28;
  playLink.style.opacity = Math.max(0, 1 - progress * 3);
}
function measureScenes() {
  if (!motion.matches) return;
  const bounds = opening.getBoundingClientRect();
  start = bounds.top + window.scrollY - document.querySelector('.mast').offsetHeight;
  openingHeight = bounds.height;
  travel = Math.max(1, openingHeight - spread.offsetHeight);
  const studioBounds = studio.getBoundingClientRect();
  studioStart = studioBounds.top + window.scrollY;
  studioTravel = Math.max(1, studioBounds.height - studioStage.offsetHeight);
  scheduleDraw();
}
function scheduleDraw() {
  if (motion.matches && !frame) frame = requestAnimationFrame(draw);
}
function configureMotion() {
  opening.classList.toggle('enhanced', motion.matches);
  studio.classList.toggle('enhanced', motion.matches);
  if (motion.matches) {
    measureScenes();
  } else {
    lastStudioPosition = undefined;
    studioStage.style.removeProperty('--position');
    previousProgress = undefined;
    brush.classList.remove('has-frame');
    spread.style.removeProperty('--progress');
    upperNote.style.removeProperty('opacity');
    playLink.style.removeProperty('opacity');
    playLink.inert = false;
  }
}
configureMotion();
motion.addEventListener('change', configureMotion);
window.addEventListener('scroll', scheduleDraw, { passive: true });
window.addEventListener('resize', measureScenes);
window.addEventListener('pageshow', measureScenes);
if ('ResizeObserver' in window) {
  new ResizeObserver(measureScenes).observe(document.querySelector('#work'));
}

// Each third of the cover selects a different detail from the case.
const canScrub = matchMedia('(hover: hover) and (pointer: fine)');
for (const print of document.querySelectorAll('.entry-print[data-details]')) {
  const details = print.dataset.details.split('|');
  const slide = document.createElement('span');
  const caption = document.createElement('small');
  const counter = document.createElement('b');
  slide.className = 'case-slide';
  slide.setAttribute('aria-hidden', 'true');
  slide.append(caption, counter);
  print.append(slide);
  let selected = -1;
  function selectDetail(index) {
    if (index === selected) return;
    selected = index;
    slide.style.setProperty('--frame', index);
    caption.textContent = details[index];
    counter.textContent = String(index + 1).padStart(2, '0');
  }
  selectDetail(0);
  print.addEventListener('pointermove', event => {
    if (!canScrub.matches || event.pointerType === 'touch') return;
    const rect = print.getBoundingClientRect();
    const position = (event.clientX - rect.left) / rect.width;
    selectDetail(Math.max(0, Math.min(details.length - 1, Math.floor(position * details.length))));
  });
  print.addEventListener('pointerleave', () => selectDetail(0));
}
