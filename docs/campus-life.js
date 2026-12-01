import {campusConferences} from './campus-conferences.js?v=1.0';

const campusRoot = '#/life/campus';

const swimPhotos = [
  ['五个人的泳池合影', 2048, 1201],
  ['一起扬起水花', 2048, 1201],
  ['倚在池边，向镜头比耶', 2048, 1195],
  ['扶着池沿的笑脸', 2035, 1191],
  ['泳道中的划水瞬间', 2048, 1365]
];

const swimActivity = {
  id: 'yongyao-zhongchuan',
  title: '泳耀中传',
  date: '2026-06-10',
  // The action shot sits at the front of the fan.
  cover: 4,
  photos: swimPhotos.map(([caption, width, height], index) => {
    const file = 'assets/life/campus-swim-' + String(index + 1).padStart(2, '0');
    return {src: file + '-large.webp', thumb: file + '-thumb.webp', caption, width, height};
  })
};

export const campusActivities = [swimActivity, ...campusConferences];

const latestConference = campusConferences[0];
const conferenceGroup = {
  id: 'conferences',
  title: '参加会议',
  isGroup: true,
  groupCount: campusConferences.length,
  cover: latestConference.cover,
  photos: latestConference.photos
};

export function getCampusActivity(id) {
  return id === conferenceGroup.id ? conferenceGroup : campusActivities.find(activity => activity.id === id);
}

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function dateAndCount(activity) {
  if (activity.isGroup) return `<span class="campus-meta">${activity.groupCount} 场会议</span>`;
  const date = activity.date;
  const materialCount = activity.photos.filter(photo => photo.isMaterial).length;
  const items = [`${activity.photos.length - materialCount} 张照片`];
  if (materialCount) items.push(`${materialCount} 份图文材料`);
  if (activity.documents?.length) items.push(`${activity.documents.length} 份 PDF`);
  return `<span class="campus-meta"><time datetime="${escapeHtml(date)}">${escapeHtml(date.replaceAll('-', '.'))}</time><span>${items.join(' · ')}</span></span>`;
}

function wrap(index, length) {
  return (index % length + length) % length;
}

function controls(index, count) {
  if (count < 2) return '';
  return `<div class="campus-preview-controls">
    <button type="button" data-campus-step="-1" aria-label="上一张照片">←</button>
    <output aria-live="polite" aria-atomic="true">${index + 1} / ${count}</output>
    <button type="button" data-campus-step="1" aria-label="下一张照片">→</button>
  </div>`;
}

function photoTarget(activity, index) {
  return `data-campus-activity="${escapeHtml(activity.id)}" data-campus-photo="${index}" aria-label="放大${escapeHtml(activity.title)}第 ${index + 1} 张照片 · ${escapeHtml(activity.photos[index].caption)}"`;
}

function fanLeaves(activity, center) {
  const count = activity.photos.length;
  const visible = Math.min(count, 5);
  const half = Math.floor(visible / 2);
  return Array.from({length:visible}, (_, position) => {
    const slot = position - half;
    const index = wrap(center + slot, count);
    return `<button type="button" class="campus-leaf" ${photoTarget(activity, index)} style="--slot:${slot};z-index:${5 - Math.abs(slot)}">
      <img src="${escapeHtml(activity.photos[index].thumb)}" alt="" decoding="async" draggable="false">
    </button>`;
  }).join('') + '<span class="campus-pin" aria-hidden="true"></span>';
}

function albumFan(activity) {
  const center = activity.cover ?? 0;
  return `<div class="campus-fan-stage" data-campus-preview="${escapeHtml(activity.id)}" data-campus-index="${center}" role="group" aria-label="${escapeHtml(activity.title)}照片预览">
    <div class="campus-fan" data-campus-frame>${fanLeaves(activity, center)}</div>
    ${controls(center, activity.photos.length)}
  </div>`;
}

function activityLink(activity) {
  const link = campusRoot + '/' + (activity.route || activity.id).split('/').map(encodeURIComponent).join('/');
  const action = activity.isGroup ? '查看会议' : '查看相册';
  return `<article class="campus-album-link">
    <a class="campus-album-copy" href="${link}" aria-label="${action} · ${escapeHtml(activity.title)}">
      ${dateAndCount(activity)}
      <h2>${escapeHtml(activity.title)}</h2>
      <span class="campus-open">${action} <span aria-hidden="true">↗</span></span>
    </a>
    ${albumFan(activity)}
  </article>`;
}

function lifeCover(entries, index) {
  const entry = entries[index];
  const photo = entry.activity.photos[entry.index];
  return `<button type="button" class="campus-cover-photo" ${photoTarget(entry.activity, entry.index)}>
    <img src="${escapeHtml(photo.thumb)}" alt="" decoding="async" draggable="false">
  </button>`;
}

function lifeEntries() {
  return campusActivities.flatMap(activity => activity.photos.map((_, index) => ({activity, index})));
}

export function campusLifePortal() {
  const entries = lifeEntries();
  const center = entries[0].activity.cover ?? 0;
  return `<article class="life-portal">
    <div class="life-portal-image life-campus-preview" data-campus-preview="all" data-campus-index="${center}" role="group" aria-label="校园活动照片预览">
      <div data-campus-frame>${lifeCover(entries, center)}</div>
      ${controls(center, entries.length)}
    </div>
    <div><a class="life-campus-link" href="${campusRoot}"><h2>校园生活</h2><span>校园活动与照片合集 ↗</span></a></div>
  </article>`;
}

// Keep each small offset on its own photo, even as the carousel changes its slot.
function mountFanDrag(frame, activity) {
  const key = 'yulin.campus-fan.v1.' + activity.id;
  let offsets = {};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) offsets = saved;
  } catch {}
  let drag = null;
  let suppressMouseClick = false;

  const limit = (n, max) => Math.min(max, Math.max(-max, n));
  const source = leaf => activity.photos[Number(leaf.dataset.campusPhoto)].src;
  function apply(leaf, offset) {
    if (!offset || !Number.isFinite(offset.x) || !Number.isFinite(offset.y)) return;
    leaf.style.translate = `clamp(-65px, ${limit(offset.x,42)}%, 65px) clamp(-45px, ${limit(offset.y,27)}%, 45px)`;
  }
  function restore() {
    for (const leaf of frame.querySelectorAll('.campus-leaf')) apply(leaf, offsets[source(leaf)]);
  }
  function begin(leaf, x, y, id) {
    const saved = offsets[source(leaf)];
    drag = {leaf, startX:x, startY:y, id, time:performance.now(), moved:false,
      x:Number.isFinite(saved?.x) ? limit(saved.x,42) : 0,
      y:Number.isFinite(saved?.y) ? limit(saved.y,27) : 0};
  }
  function move(dx, dy) {
    const {leaf} = drag;
    drag.offset = {
      x:limit(drag.x + 100 * dx / leaf.offsetWidth, 42),
      y:limit(drag.y + 100 * dy / leaf.offsetHeight, 27)
    };
    drag.moved = true;
    leaf.classList.add('is-dragging');
    apply(leaf, drag.offset);
  }
  function finish() {
    if (!drag) return;
    if (drag.moved) {
      offsets[source(drag.leaf)] = drag.offset;
      try { localStorage.setItem(key, JSON.stringify(offsets)); } catch {}
      drag.leaf.classList.remove('is-dragging');
    }
    drag = null;
  }

  frame.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch' || !event.isPrimary || event.button !== 0) return;
    const leaf = event.target.closest('.campus-leaf');
    suppressMouseClick = false;
    if (!leaf) return;
    begin(leaf, event.clientX, event.clientY, event.pointerId);
    leaf.setPointerCapture(event.pointerId);
  });
  frame.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.startX, dy = event.clientY - drag.startY;
    if (drag.moved || Math.hypot(dx, dy) >= 6) move(dx, dy);
  });
  function endPointer(event) {
    if (event.pointerType === 'touch' || drag?.id !== event.pointerId) return;
    suppressMouseClick = drag.moved;
    finish();
  }
  frame.addEventListener('pointerup', endPointer);
  frame.addEventListener('pointercancel', endPointer);
  frame.addEventListener('lostpointercapture', endPointer);
  frame.addEventListener('click', event => {
    if (!suppressMouseClick || event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
    suppressMouseClick = false;
  }, true);

  frame.addEventListener('touchstart', event => {
    suppressMouseClick = false;
    if (event.touches.length !== 1) { finish(); return; }
    const leaf = event.target.closest('.campus-leaf');
    if (!leaf) return;
    const point = event.touches[0];
    begin(leaf, point.clientX, point.clientY, point.identifier);
  }, {passive:true});
  frame.addEventListener('touchmove', event => {
    if (!drag || event.touches.length !== 1 || !event.cancelable) return;
    const point = event.touches[0];
    const dx = point.clientX - drag.startX, dy = point.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved && Math.abs(dy) > Math.abs(dx) && performance.now() - drag.time < 260) {
      finish();
      return;
    }
    event.preventDefault();
    move(dx, dy);
  }, {passive:false});
  frame.addEventListener('touchend', event => {
    if (!drag) return;
    const point = event.changedTouches[0];
    const dx = Math.abs(point.clientX - drag.startX), dy = Math.abs(point.clientY - drag.startY);
    if (drag.moved && dx >= 56 && dx > 1.5 * dy && performance.now() - drag.time <= 320) {
      // Let the original carousel finish a fast swipe, without moving this photo.
      drag.leaf.style.removeProperty('translate');
      apply(drag.leaf, offsets[source(drag.leaf)]);
      drag.leaf.classList.remove('is-dragging');
      drag.moved = false;
    } else if (drag.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
    finish();
  }, {passive:false});
  frame.addEventListener('touchcancel', finish);
  restore();
  return restore;
}

export function mountCampusPreviews(root) {
  for (const preview of root.querySelectorAll('[data-campus-preview]')) {
    const all = preview.dataset.campusPreview === 'all';
    const activity = all ? null : getCampusActivity(preview.dataset.campusPreview);
    const entries = all ? lifeEntries() : activity.photos;
    const frame = preview.querySelector('[data-campus-frame]');
    const restoreOffsets = all ? null : mountFanDrag(frame, activity);
    if (entries.length < 2) continue;
    const position = preview.querySelector('output');
    function step(delta) {
      const index = wrap(Number(preview.dataset.campusIndex) + delta, entries.length);
      const restore = frame.contains(document.activeElement);
      preview.dataset.campusIndex = String(index);
      frame.innerHTML = all ? lifeCover(entries, index) : fanLeaves(activity, index);
      restoreOffsets?.();
      position.textContent = `${index + 1} / ${entries.length}`;
      if (restore) {
        const active = all ? frame.querySelector('button') : frame.querySelector(`[data-campus-photo="${index}"]`);
        active.focus({preventScroll:true});
      }
    }
    preview.addEventListener('click', event => {
      const button = event.target.closest('[data-campus-step]');
      if (button) step(Number(button.dataset.campusStep));
    });
    preview.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    });
    let start;
    preview.addEventListener('touchstart', event => {
      const point = event.touches[0];
      start = event.touches.length === 1 ? {x:point.clientX,y:point.clientY} : null;
    }, {passive:true});
    preview.addEventListener('touchcancel', () => { start = null; });
    preview.addEventListener('touchend', event => {
      if (!start) return;
      const point = event.changedTouches[0];
      const x = point.clientX - start.x, y = point.clientY - start.y;
      start = null;
      if (Math.abs(x) < 45 || Math.abs(x) < 1.5 * Math.abs(y)) return;
      event.preventDefault();
      step(x < 0 ? 1 : -1);
    }, {passive:false});
  }
}

function indexPage() {
  return `<section class="page campus-page">
    <a class="back-link" href="#/life">← 返回生活足迹</a>
    <header class="campus-heading"><h1 tabindex="-1">校园生活</h1><p>${campusActivities.length} 个活动</p></header>
    <div class="campus-albums">${[swimActivity, conferenceGroup].map(activityLink).join('')}</div>
  </section>`;
}

function conferencesPage() {
  return `<section class="page campus-page">
    <a class="back-link" href="${campusRoot}">← 返回校园生活</a>
    <header class="campus-heading"><h1 tabindex="-1">参加会议</h1><p>${campusConferences.length} 场会议</p></header>
    <div class="campus-albums">${campusConferences.map(activityLink).join('')}</div>
  </section>`;
}

function photoFigure(activity, photo, index) {
  return `<figure class="campus-figure">
    <button type="button" class="campus-photo" data-campus-activity="${escapeHtml(activity.id)}" data-campus-photo="${index}" aria-label="放大第 ${index + 1} 张图片 · ${escapeHtml(photo.caption)}">
      <img src="${escapeHtml(photo.thumb)}" alt="${escapeHtml(photo.caption)}" width="${photo.width}" height="${photo.height}" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">
      <span class="campus-zoom" aria-hidden="true">＋</span>
    </button>
    <figcaption>${escapeHtml(photo.caption)}</figcaption>
  </figure>`;
}

function activityPage(activity) {
  const isConference = campusConferences.includes(activity);
  const scenes = [], materials = [];
  activity.photos.forEach((photo, index) => {
    const figures = photo.isMaterial ? materials : scenes;
    figures.push(photoFigure(activity, photo, index));
  });
  return `<section class="page campus-page campus-detail">
    <a class="back-link" href="${isConference ? campusRoot + '/conferences' : campusRoot}">← 返回${isConference ? '参加会议' : '校园生活'}</a>
    <header class="campus-heading"><h1 tabindex="-1">${escapeHtml(activity.title)}</h1>${dateAndCount(activity)}</header>
    ${isConference ? '<h2 class="campus-meeting-heading">会议现场</h2>' : ''}
    <div class="campus-gallery">${scenes.join('')}</div>
    ${materials.length ? `<section class="campus-meeting-materials"><h2 class="campus-meeting-heading">评审与录用材料</h2><div class="campus-gallery">${materials.join('')}</div></section>` : ''}
    ${activity.documents?.length ? `<section class="campus-meeting-documents"><h2 class="campus-meeting-heading">论文原文</h2>${activity.documents.map(doc => `<a class="campus-open" href="${escapeHtml(doc.href)}" target="_blank" rel="noopener">打开${escapeHtml(doc.title)}（PDF，${doc.pages} 页）<span aria-hidden="true">↗</span></a>`).join('')}</section>` : ''}
  </section>`;
}

export function campusPage(path = '') {
  if (path === conferenceGroup.id) return conferencesPage();
  const activity = campusActivities.find(entry => (entry.route || entry.id) === path);
  return activity ? activityPage(activity) : indexPage();
}
