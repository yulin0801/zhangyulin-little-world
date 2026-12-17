import {theatreActivity, theatrePage, getTheatreGallery, mountTheatreGuide} from './theatre.js?v=2.2';
import {campusConferences} from './campus-conferences.js?v=1.2';
import {practiceEvidenceGroups} from './practice-evidence.js?v=30.0';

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

function campusPhoto(number, width, height, alt) {
  const file = 'assets/travel/beijing-' + number;
  return {src: file + '-large.webp', thumb: file + '-thumb.webp', width, height, alt};
}

const anniversary = {
  id: '70th-anniversary',
  title: '70周年校庆',
  photos: [
    campusPhoto('01', 1706, 1280, '中国传媒大学70周年校庆舞台'),
    campusPhoto('02', 1706, 1280, '校庆舞台上的大合影'),
    campusPhoto('03', 974, 1800, '校庆合影三连拍'),
    campusPhoto('04', 1001, 1800, '校庆会场里的合照'),
    campusPhoto('05', 702, 1800, '校庆典礼和舞台演出'),
    campusPhoto('06', 867, 1800, '手持小旗在校庆现场留影')
  ]
};

const militaryTraining = {
  id: 'military-training',
  title: '军训',
  photos: [
    campusPhoto('21', 1706, 1280, '穿着迷彩服在宿舍合影'),
    campusPhoto('22', 1706, 1280, '军训期间的夜间合照')
  ]
};

const photoAlbums = [swimActivity, anniversary, militaryTraining];
export const campusActivities = [...photoAlbums, ...campusConferences];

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
  return id === conferenceGroup.id ? conferenceGroup : campusActivities.find(activity => activity.id === id) || getTheatreGallery(id);
}

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

const volunteerGroup = {
  id: 'volunteer',
  title: '志愿服务',
  summary: '累计 260 小时',
  action: '查看项目',
  coverImage: {
    src: 'campus-volunteer-hours.jpg', width: 1234, height: 780,
    alt: '志愿档案截图，服务时长 260 小时',
  },
};

function dateAndCount(activity) {
  if (activity.summary) return `<span class="campus-meta">${escapeHtml(activity.summary)}</span>`;
  if (activity.isGroup) return `<span class="campus-meta">${activity.groupCount} 场会议</span>`;
  const date = activity.date;
  const displayDate = activity.dateLabel ?? date?.replaceAll('-', '.');
  const time = date ? `<time datetime="${escapeHtml(date)}">${escapeHtml(displayDate)}</time>` : '';
  const materialCount = activity.photos.filter(photo => photo.isMaterial).length;
  const items = [`${activity.photos.length - materialCount} 张照片`];
  if (materialCount) items.push(`${materialCount} 份图文材料`);
  if (activity.documents?.length) items.push(`${activity.documents.length} 份 PDF`);
  const location = activity.location ? `<span>${escapeHtml(activity.location)}</span>` : '';
  return `<span class="campus-meta">${time}${location}<span>${items.join(' · ')}</span></span>`;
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

function activityHref(activity) {
  return campusRoot + '/' + (activity.route || activity.id).split('/').map(encodeURIComponent).join('/');
}

function fanSlot(index, center, count) {
  const half = Math.floor(count / 2);
  return wrap(index - center + half, count) - half;
}

function fanStyle(slot) {
  const angleSlot = Math.max(-3, Math.min(3, slot));
  return `--slot:${angleSlot};z-index:${5 - Math.abs(angleSlot)}`;
}

function fanLeaves(activity, center) {
  const href = activityHref(activity);
  return activity.photos.map((photo, index) => {
    const slot = fanSlot(index, center, activity.photos.length);
    const visible = Math.abs(slot) <= 2;
    const action = activity.isGroup ? '查看会议' : '查看相册';
    return `<a class="campus-leaf" href="${href}" data-fan-photo="${index}" tabindex="${slot === 0 ? 0 : -1}" aria-hidden="${!visible}" style="${fanStyle(slot)}" aria-label="${action} · ${escapeHtml(activity.title)} · ${escapeHtml(photo.alt || photo.caption)}" draggable="false">
      <img ${visible ? `src="${escapeHtml(photo.thumb)}"` : ''} alt="" decoding="async" draggable="false">
    </a>`;
  }).join('') + '<span class="campus-pin" aria-hidden="true"></span>';
}

function albumFan(activity) {
  const center = activity.cover ?? 0;
  return `<div class="campus-fan-stage" data-campus-preview="${escapeHtml(activity.id)}" data-campus-index="${center}" role="group" aria-label="${escapeHtml(activity.title)}照片预览">
    <div class="campus-fan" data-campus-frame>${fanLeaves(activity, center)}</div>
    ${controls(center, activity.photos.length)}
  </div>`;
}

function activityTitle(activity, tag) {
  const title = escapeHtml(activity.title);
  const focus = tag === 'h1' ? ' tabindex="-1"' : '';
  if (!activity.titleLines) return `<${tag}${focus}>${title}</${tag}>`;
  const lines = activity.titleLines.map(words =>
    `<span>${words.map(escapeHtml).join('<wbr>')}</span>`
  ).join('');
  return `<${tag}${focus} class="campus-title-long" aria-label="${title}">${lines}</${tag}>`;
}

function activityLink(activity) {
  const link = activityHref(activity);
  const action = activity.action || (activity.isGroup ? '查看会议' : '查看相册');
  const cover = activity.coverImage;
  const preview = cover
    ? `<a class="campus-fan-stage campus-cover${cover.width < cover.height ? ' campus-cover--poster' : ''}" href="${link}" aria-label="${action} · ${escapeHtml(activity.title)}">
        <img src="${escapeHtml(cover.src)}" width="${cover.width}" height="${cover.height}" loading="lazy" decoding="async" alt="${escapeHtml(cover.alt)}">
      </a>`
    : albumFan(activity);
  return `<article class="campus-album-link">
    <a class="campus-album-copy" href="${link}" aria-label="${action} · ${escapeHtml(activity.title)}">
      ${dateAndCount(activity)}
      ${activityTitle(activity, 'h2')}
      <span class="campus-open">${action} <span aria-hidden="true">↗</span></span>
    </a>
    ${preview}
  </article>`;
}

export function campusLifePortal() {
  const photo = swimActivity.photos[swimActivity.cover];
  return `<a class="life-portal" href="${campusRoot}">
    <div class="life-portal-image">
      <img src="${escapeHtml(photo.thumb)}" srcset="${escapeHtml(photo.thumb)} 960w, ${escapeHtml(photo.src)} ${photo.width}w" sizes="(max-width: 720px) 90vw, 45vw" alt="${escapeHtml(photo.caption)}" width="${photo.width}" height="${photo.height}" decoding="async">
    </div>
    <div><h2>校园生活</h2><span>校园相册与志愿活动 ↗</span></div>
  </a>`;
}

// Select only after the pointer rests on a print. Moving prints underneath a
// stationary pointer must never trigger another turn of the fan.
function mountFanHover(frame, select) {
  let pending;
  let lastSelection;
  function cancel() {
    clearTimeout(pending);
    lastSelection = null;
  }
  frame.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || event.buttons) return;
    const {clientX: x, clientY: y} = event;
    if (lastSelection && Math.hypot(x - lastSelection.x, y - lastSelection.y) < 8) return;
    clearTimeout(pending);
    const leaf = event.target.closest('[data-fan-photo]');
    if (!leaf || leaf.tabIndex === 0 || leaf.getAttribute('aria-hidden') === 'true') return;
    pending = setTimeout(() => {
      if (!frame.isConnected) return;
      lastSelection = {x, y};
      select(Number(leaf.dataset.fanPhoto));
    }, 80);
  });
  frame.addEventListener('pointerleave', cancel);
  frame.addEventListener('pointerdown', cancel);
}

export function mountCampusPreviews(root) {
  const unmountGuide = mountTheatreGuide(root);
  for (const preview of root.querySelectorAll('[data-campus-preview]')) {
    const activity = getCampusActivity(preview.dataset.campusPreview);
    const entries = activity.photos;
    if (entries.length < 2) continue;
    const frame = preview.querySelector('[data-campus-frame]');
    const position = preview.querySelector('output');
    const leaves = Array.from(frame.querySelectorAll('[data-fan-photo]'));

    function select(index, focusCenter = false) {
      if (index === Number(preview.dataset.campusIndex)) return;
      preview.dataset.campusIndex = String(index);
      position.textContent = `${index + 1} / ${entries.length}`;
      frame.classList.add('has-selection');
      for (const [photoIndex, leaf] of leaves.entries()) {
        const slot = fanSlot(photoIndex, index, leaves.length);
        const visible = Math.abs(slot) <= 2;
        leaf.style.cssText = fanStyle(slot);
        leaf.tabIndex = slot === 0 ? 0 : -1;
        leaf.setAttribute('aria-hidden', String(!visible));
        const image = leaf.firstElementChild;
        if (visible && !image.hasAttribute('src')) image.src = entries[photoIndex].thumb;
      }
      if (focusCenter) leaves[index].focus({preventScroll: true});
    }
    function step(delta, focusCenter = false) {
      select(wrap(Number(preview.dataset.campusIndex) + delta, entries.length), focusCenter);
    }
    mountFanHover(frame, select);
    preview.addEventListener('click', event => {
      const button = event.target.closest('[data-campus-step]');
      if (button) step(Number(button.dataset.campusStep));
    });
    preview.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1, frame.contains(document.activeElement));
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
  return unmountGuide;
}

const volunteerActivities = [
  {title: '蓝信封志愿服务', description: '通信大使，与乡村儿童一对一书信陪伴。', hours: 36},
  {title: '旷野音乐节志愿服务', description: '北京音乐产业园。', hours: 24},
  {title: '校园志愿服务', description: '新闻学院志愿活动、口述历史展馆讲解及文字整理、招生宣讲。'},
];

function volunteerPage() {
  return `<section class="page campus-page campus-detail">
    <a class="back-link" href="${campusRoot}">← 返回校园生活</a>
    <header class="campus-heading">${activityTitle(volunteerGroup, 'h1')}<p>${escapeHtml(volunteerGroup.summary)}</p></header>
    <div class="campus-volunteer-list">${volunteerActivities.map((activity, index) => {
      const evidence = practiceEvidenceGroups.volunteer[index];
      const label = activity.hours ? '查看志愿证书' : '查看完整记录';
      return `<article class="campus-volunteer-card">
        <p class="campus-volunteer-period">${escapeHtml(evidence.period)}</p>
        <h3>${escapeHtml(activity.title)}</h3>
        <p>${escapeHtml(activity.description)}</p>
        ${activity.hours ? `<p class="campus-volunteer-hours">${activity.hours} 小时</p>` : ''}
        <button type="button" class="campus-open" data-certificate-group="volunteer" data-certificate-index="${index}" aria-label="${label}：${escapeHtml(evidence.title)}">${label} <span aria-hidden="true">↗</span></button>
      </article>`;
    }).join('')}</div>
  </section>`;
}

function indexPage() {
  return `<section class="page campus-page">
    <a class="back-link" href="#/life">← 返回生活足迹</a>
    <header class="campus-heading"><h1 tabindex="-1">校园生活</h1></header>
    <div class="campus-albums">${[...photoAlbums, conferenceGroup, theatreActivity, volunteerGroup].map(activityLink).join('')}</div>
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
  const alt = escapeHtml(photo.alt || photo.caption);
  return `<figure class="campus-figure">
    <button type="button" class="campus-photo" data-campus-activity="${escapeHtml(activity.id)}" data-campus-photo="${index}" aria-label="放大第 ${index + 1} 张图片 · ${alt}">
      <img src="${escapeHtml(photo.thumb)}" alt="${alt}" width="${photo.width}" height="${photo.height}" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">
      <span class="campus-zoom" aria-hidden="true">＋</span>
    </button>
    ${photo.caption ? `<figcaption>${escapeHtml(photo.caption)}</figcaption>` : ''}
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
    <header class="campus-heading">${activityTitle(activity, 'h1')}${dateAndCount(activity)}</header>
    ${isConference ? '<h2 class="campus-meeting-heading">会议现场</h2>' : ''}
    <div class="campus-gallery${activity === anniversary ? ' campus-gallery--anniversary' : ''}">${scenes.join('')}</div>
    ${materials.length ? `<section class="campus-meeting-materials"><h2 class="campus-meeting-heading">评审与录用材料</h2><div class="campus-gallery">${materials.join('')}</div></section>` : ''}
    ${activity.documents?.length ? `<section class="campus-meeting-documents"><h2 class="campus-meeting-heading">论文原文</h2>${activity.documents.map(doc => `<a class="campus-open" href="${escapeHtml(doc.href)}" target="_blank" rel="noopener">打开${escapeHtml(doc.title)}（PDF，${doc.pages} 页）<span aria-hidden="true">↗</span></a>`).join('')}</section>` : ''}
  </section>`;
}

export function campusPage(path = '') {
  if (path === theatreActivity.id) return theatrePage();
  if (path === volunteerGroup.id) return volunteerPage();
  if (path === conferenceGroup.id) return conferencesPage();
  const activity = campusActivities.find(entry => (entry.route || entry.id) === path);
  return activity ? activityPage(activity) : indexPage();
}
