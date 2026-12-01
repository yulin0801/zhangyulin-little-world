const campusRoot = '#/life/campus';

const swimPhotos = [
  ['五个人的泳池合影', 2048, 1201],
  ['一起扬起水花', 2048, 1201],
  ['倚在池边，向镜头比耶', 2048, 1195],
  ['扶着池沿的笑脸', 2035, 1191],
  ['泳道中的划水瞬间', 2048, 1365]
];

export const campusActivities = [{
  id: 'yongyao-zhongchuan',
  title: '泳耀中传',
  date: '2026-06-10',
  // The action shot sits at the front of the fan.
  cover: 4,
  photos: swimPhotos.map(([caption, width, height], index) => {
    const file = 'assets/life/campus-swim-' + String(index + 1).padStart(2, '0');
    return {src: file + '-large.webp', thumb: file + '-thumb.webp', caption, width, height};
  })
}];

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);

function dateAndCount(activity) {
  const date = activity.date;
  return `<span class="campus-meta"><time datetime="${escapeHtml(date)}">${escapeHtml(date.replaceAll('-', '.'))}</time><span>${activity.photos.length} 张照片</span></span>`;
}

function albumFan(activity) {
  const cover = activity.photos[activity.cover] || activity.photos[0];
  const otherPhotos = activity.photos.filter(photo => photo !== cover).slice(0, 4);
  const half = Math.ceil(otherPhotos.length / 2);
  const leaves = [...otherPhotos.slice(0, half), cover, ...otherPhotos.slice(half)];
  return `<span class="campus-fan-stage" aria-hidden="true">
    <span class="campus-fan">
      ${leaves.map((photo, index) => {
        const slot = index - half;
        return `<span class="campus-leaf" style="--slot:${slot};z-index:${5 - Math.abs(slot)}"><img src="${escapeHtml(photo.thumb)}" alt="" decoding="async" draggable="false"></span>`;
      }).join('')}
      <span class="campus-pin"></span>
    </span>
  </span>`;
}

function activityLink(activity) {
  const link = campusRoot + '/' + encodeURIComponent(activity.id);
  return `<a class="campus-album-link" href="${link}" aria-label="打开${escapeHtml(activity.title)}相册，共 ${activity.photos.length} 张照片">
    ${albumFan(activity)}
    <div class="campus-album-copy">
      ${dateAndCount(activity)}
      <h2>${escapeHtml(activity.title)}</h2>
      <span class="campus-open">查看相册 <span aria-hidden="true">↗</span></span>
    </div>
  </a>`;
}

function indexPage() {
  return `<section class="page campus-page">
    <a class="back-link" href="#/life">← 返回生活足迹</a>
    <header class="campus-heading"><h1 tabindex="-1">校园生活</h1><p>${campusActivities.length} 个活动</p></header>
    <div class="campus-albums">${campusActivities.map(activityLink).join('')}</div>
  </section>`;
}

function activityPage(activity) {
  const figures = activity.photos.map((photo, index) => `
    <figure class="campus-figure">
      <button type="button" class="campus-photo" data-campus-activity="${escapeHtml(activity.id)}" data-campus-photo="${index}" aria-label="放大第 ${index + 1} 张照片 · ${escapeHtml(photo.caption)}">
        <img src="${escapeHtml(photo.thumb)}" alt="${escapeHtml(photo.caption)}" width="${photo.width}" height="${photo.height}" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async">
        <span class="campus-zoom" aria-hidden="true">＋</span>
      </button>
      <figcaption>${escapeHtml(photo.caption)}</figcaption>
    </figure>`).join('');
  return `<section class="page campus-page campus-detail">
    <a class="back-link" href="${campusRoot}">← 返回校园生活</a>
    <header class="campus-heading"><h1 tabindex="-1">${escapeHtml(activity.title)}</h1>${dateAndCount(activity)}</header>
    <div class="campus-gallery">${figures}</div>
  </section>`;
}

export function campusPage(activityId = '') {
  const activity = campusActivities.find(entry => entry.id === activityId);
  return activity ? activityPage(activity) : indexPage();
}
