import {mountCampusWalls} from './campus-wall.js?v=1.0';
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

function wallEntries() {
  const groups = campusActivities.map(activity => {
    const photos = activity.photos.map((photo, index) => ({activity, photo, index})).filter(entry => !entry.photo.isMaterial);
    const cover = photos.findIndex(entry => entry.index === activity.cover);
    if (cover > 0) photos.unshift(photos.splice(cover, 1)[0]);
    return photos;
  });
  const entries = [];
  for (let row = 0; groups.some(group => row < group.length); row++) {
    for (const group of groups) if (group[row]) entries.push(group[row]);
  }
  return entries;
}

function photoWall(scope) {
  const entries = wallEntries();
  const compact = scope === 'life';
  const visible = compact ? entries.slice(0, 4) : entries;
  const angles = [-3, 2, -1, 3, 1, -2];
  return `<div class="campus-wall-wrap${compact ? ' campus-wall-compact' : ''}">
    <div class="campus-wall-tools">
      <p>拖动照片右上角可自由摆放，轻点照片可放大。</p>
      <button type="button" data-wall-reset hidden>恢复初始摆放</button>
    </div>
    <p class="sr-only" id="wall-keys-${scope}">键盘可用方向键移动照片，按回车查看大图。</p>
    <div class="campus-wall-board" data-campus-wall="${scope}" role="group" aria-label="可自由摆放的校园照片墙">
      ${visible.map(({activity, photo, index}, n) => `<div class="campus-wall-slot">
        <button type="button" class="campus-wall-card" ${photoTarget(activity, index)} data-wall-key="${escapeHtml(photo.src)}"
          aria-describedby="wall-keys-${scope}" style="--wall-angle:${angles[n % angles.length]}deg">
          <img src="${escapeHtml(photo.thumb)}" width="${photo.width}" height="${photo.height}" alt="" loading="${n < 4 ? 'eager' : 'lazy'}" decoding="async" draggable="false">
          <span class="campus-wall-caption">${escapeHtml(photo.caption)}</span>
          <span class="campus-wall-grip" data-wall-grip aria-hidden="true"></span>
        </button>
      </div>`).join('')}
    </div>
  </div>`;
}

export function campusLifePortal() {
  return `<article class="life-portal campus-wall-portal">
    ${photoWall('life')}
    <div><a class="life-campus-link" href="${campusRoot}"><h2>校园生活</h2><span>进入照片墙 ↗</span></a></div>
  </article>`;
}

export function mountCampusPreviews(root) {
  mountCampusWalls(root);
  for (const preview of root.querySelectorAll('[data-campus-preview]')) {
    const activity = getCampusActivity(preview.dataset.campusPreview);
    const entries = activity.photos;
    if (entries.length < 2) continue;
    const frame = preview.querySelector('[data-campus-frame]');
    const position = preview.querySelector('output');
    function step(delta) {
      const index = wrap(Number(preview.dataset.campusIndex) + delta, entries.length);
      const restore = frame.contains(document.activeElement);
      preview.dataset.campusIndex = String(index);
      frame.innerHTML = fanLeaves(activity, index);
      position.textContent = `${index + 1} / ${entries.length}`;
      if (restore) {
        const active = frame.querySelector(`[data-campus-photo="${index}"]`);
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
    <nav class="campus-wall-albums" aria-label="活动合集"><span>活动合集</span>
      <a href="${campusRoot}/${swimActivity.id}">${escapeHtml(swimActivity.title)} ↗</a>
      <a href="${campusRoot}/conferences">参加会议 ↗</a>
    </nav>
    ${photoWall('campus')}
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
