const sportsShare = 'https://pan.quark.cn/s/c278b1e15515';
const sportsVideos = new Set(['sports-news', 'suchao']);
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

const isSports = video => sportsVideos.has(video.id);
const orderedReel = videos => [...videos.filter(isSports), ...videos.filter(video => !isSports(video))];

export function sportsShareLink(video) {
  if (!isSports(video)) return '';
  return `<a class="film-play-link" href="${sportsShare}" target="_blank" rel="noopener noreferrer"><i aria-hidden="true"></i>在夸克打开《体育传播》 <span aria-hidden="true">↗</span></a>`;
}

function selectedFrame(video) {
  return `<div class="film-exposure">
    <div class="film-frame${video.titleStill ? ' film-frame-title' : ''}">
      <img src="${escape(video.image)}" alt="${escape(video.title)}画面" style="--film-crop:${escape(video.top || '0')}" decoding="async">
    </div>
    <div class="film-caption">
      <p class="film-genre">${escape(video.type)}</p><h2>${escape(video.title)}</h2>
      <p class="film-summary">${escape(video.summary)}</p>
      ${sportsShareLink(video) || '<span class="film-still-label">画面预览</span>'}
    </div>
  </div>`;
}

export function filmWorksMarkup(videos) {
  const reel = orderedReel(videos);
  return `<section class="film-reel" data-film-reel aria-label="视频胶卷">
    <div class="film-screen" role="region" aria-label="当前作品" aria-live="polite" aria-atomic="true" data-film-screen>${selectedFrame(reel[0])}</div>
    <div class="film-transport">
      <button type="button" class="film-step" data-film-step="-1" aria-label="上一格作品">‹</button>
      <div class="film-track" role="group" aria-label="选一格作品">${reel.map((video, index) => `<button type="button" class="film-cell" data-film-index="${index}" aria-pressed="${index === 0}">
        <span class="film-cell-genre">${escape(isSports(video) ? '体育传播' : video.type.split(' · ')[0])}</span>
        <strong>${escape(video.title)}</strong>
      </button>`).join('')}</div>
      <button type="button" class="film-step" data-film-step="1" aria-label="下一格作品">›</button>
    </div>
  </section>`;
}

export function mountFilmWorks(root, videos) {
  const reel = root.querySelector('[data-film-reel]');
  if (!reel) return;
  const items = orderedReel(videos);
  const cells = Array.from(reel.querySelectorAll('[data-film-index]'));
  const screen = reel.querySelector('[data-film-screen]');
  const track = reel.querySelector('.film-track');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;

  function select(index) {
    if (index === active) return;
    const direction = index < active ? 'backward' : 'forward';
    cells[active].setAttribute('aria-pressed', 'false');
    active = index;
    const cell = cells[active];
    cell.setAttribute('aria-pressed', 'true');
    screen.dataset.direction = direction;
    screen.innerHTML = selectedFrame(items[active]);
    const trackRect = track.getBoundingClientRect();
    const cellRect = cell.getBoundingClientRect();
    const offset = cellRect.left < trackRect.left
      ? cellRect.left - trackRect.left
      : Math.max(0, cellRect.right - trackRect.right);
    if (offset) track.scrollBy({left:offset, behavior:motion.matches ? 'instant' : 'smooth'});
  }

  reel.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.hasAttribute('data-film-index')) select(Number(button.dataset.filmIndex));
    if (button?.hasAttribute('data-film-step')) {
      select((active + Number(button.dataset.filmStep) + items.length) % items.length);
    }
  });
}
