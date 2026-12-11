const collectionUrl = 'https://pan.quark.cn/s/5ba0b293fddf';
const frameAtlas = 'film-works-stills.jpg?v=1.0';
const stillSlots = new Map([
  ['painter', 0], ['cat-cafe', 1], ['sports-news', 2], ['suchao', 3], ['fifth-spring', 4],
]);
const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

export function filmCollectionLink() {
  return `<a class="film-play-link" href="${collectionUrl}" target="_blank" rel="noopener noreferrer">在夸克打开完整视频合集 <span aria-hidden="true">↗</span></a>`;
}

function frame(video) {
  const slot = stillSlots.get(video.id);
  const image = slot === undefined
    ? `<img src="${escape(video.image)}" alt="" decoding="async" style="--film-crop:${escape(video.top || '0')}">`
    : `<img src="${frameAtlas}" alt="" width="576" height="1620" decoding="async" style="--film-slot:${slot}">`;
  return `<article class="film-frame">
    <div class="film-still">${image}</div>
    <div class="film-caption">
      <p>${escape(video.type)}</p>
      <h2>${escape(video.title)}</h2>
    </div>
  </article>`;
}

export function filmWorksMarkup(videos) {
  const frames = videos.map(frame).join('');
  return `<section class="film-reel" data-film-reel aria-label="视频作品胶片">
    <div class="film-topbar"><p>作品画面预览</p>${filmCollectionLink()}</div>
    <div class="film-window">
      <div class="film-tape" data-film-tape>
        <div class="film-lane">${frames}</div>
        <div class="film-lane" aria-hidden="true">${frames}</div>
      </div>
    </div>
    <div class="film-controls" role="group" aria-label="胶片播放控制">
      <button type="button" data-film-step="-1" aria-label="上一格">←</button>
      <button type="button" data-film-toggle>继续滚动</button>
      <button type="button" data-film-step="1" aria-label="下一格">→</button>
    </div>
  </section>`;
}

export function mountFilmWorks(root) {
  const reel = root.querySelector('[data-film-reel]');
  if (!reel) return;

  const tape = reel.querySelector('[data-film-tape]');
  const lane = tape.firstElementChild;
  const count = lane.children.length;
  const toggle = reel.querySelector('[data-film-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = Math.max(1, lane.getBoundingClientRect().width / 30) * 1000;
  const frameTime = duration / count;
  const animation = tape.animate(
    [{transform:'translateX(0)'}, {transform:'translateX(-50%)'}],
    {duration, iterations:Infinity}
  );

  function setPlaying(playing) {
    if (playing) animation.play();
    else animation.pause();
    toggle.textContent = playing ? '暂停滚动' : '继续滚动';
  }

  function onClick(event) {
    const button = event.target.closest('button');
    if (button === toggle) {
      setPlaying(animation.playState !== 'running');
      return;
    }
    if (!button?.hasAttribute('data-film-step')) return;
    const step = Number(button.dataset.filmStep);
    const progress = (animation.currentTime ?? 0) / frameTime;
    const target = step > 0 ? Math.floor(progress + .001) + 1 : Math.ceil(progress - .001) - 1;
    setPlaying(false);
    animation.currentTime = ((target % count + count) % count) * frameTime;
  }

  function onMotionChange(event) {
    if (event.matches) setPlaying(false);
  }

  if (motion.matches) animation.currentTime = 0;
  setPlaying(!motion.matches);
  reel.addEventListener('click', onClick);
  motion.addEventListener('change', onMotionChange);
  return () => {
    animation.cancel();
    reel.removeEventListener('click', onClick);
    motion.removeEventListener('change', onMotionChange);
  };
}
