import {theatrePhotoDimensions} from './theatre-photos.js';

export const theatreActivity = {
  id: 'fifth-spring',
  title: '第五次春天',
  summary: '叙事学结课展演',
  action: '查看展演',
  coverImage: {
    src: 'assets/life/spring-cover.webp',
    width: 430, height: 608,
    alt: '《第五次春天》原海报，暖色日轮照在山峦之上',
  },
};

const videoUrl = 'https://weixin.qq.com/sph/ATSdOYmBjI';

function photo(id, caption) {
  const [width,height] = theatrePhotoDimensions[id];
  return {src: 'assets/life/spring-' + id + '.webp', width, height, caption};
}

const posters = {
  id: 'spring-posters', title: '《第五次春天》海报',
  photos: [
    photo('poster-main', '《第五次春天》演出海报'),
    photo('poster-stage', '《第五次春天》舞台纪念海报'),
  ],
};
const stage = {
  id: 'spring-stage', title: '《第五次春天》舞台现场',
  photos: [
    photo('scene-embrace', '陈念君与林承安在舞台上相拥'),
    photo('scene-doctor', '陈念君与医生周明远'),
    photo('scene-flood', '蓝色灯光下的洪水一幕'),
    photo('scene-yuejin', '陈念君与林阅今相见'),
  ],
};
const cast = {
  id: 'spring-cast', title: '《第五次春天》角色与导演',
  photos: [
    photo('cast-nianjun', '陈念君'),
    photo('cast-lin', '林承安'),
    photo('cast-zhou', '周明远'),
    photo('cast-zhang', '张建华'),
    photo('cast-xiaohua', '李小花'),
    photo('cast-yuejin', '林阅今'),
    photo('director', '导演'),
    photo('director-landscape', '导演留影'),
  ],
};
const rehearsal = {
  id: 'spring-rehearsal', title: '《第五次春天》彩排',
  photos: [
    photo('rehearsal-stage', '黑匣子剧场彩排'),
    photo('rehearsal-arts', '艺传彩排花絮'),
  ],
};
const backstage = {
  id: 'spring-backstage', title: '《第五次春天》幕后花絮',
  photos: [
    photo('behind-group-01', '全组后台合影'),
    photo('behind-lin', '陈念君与林承安'),
    photo('behind-xiaohua-02', '陈念君与李小花'),
    photo('behind-zhou', '陈念君与周明远'),
    photo('behind-yuejin', '陈念君与林阅今'),
    photo('behind-lin-02', '陈念君与林承安的另一张合影'),
    photo('behind-xiaohua', '陈念君与李小花的幕后花絮'),
    ...Array.from({length:12}, (_, i) => i + 2).map(number =>
      photo('behind-group-' + String(number).padStart(2, '0'), '剧组合影 ' + number)),
  ],
};

const galleries = new Map([posters, stage, cast, rehearsal, backstage].map(group => [group.id, group]));
export const getTheatreGallery = id => galleries.get(id);

function photoButton(group, index, {eager = false} = {}) {
  const image = group.photos[index];
  return `<button class="theatre-photo" type="button" data-campus-activity="${group.id}" data-campus-photo="${index}" aria-label="查看大图，${image.caption}">
    <img src="${image.src}" alt="${image.caption}" width="${image.width}" height="${image.height}" loading="${eager?'eager':'lazy'}" decoding="async">
    <span class="theatre-enlarge" aria-hidden="true">＋</span>
  </button>`;
}

function photoFigure(group, index, className = '') {
  return `<figure class="${className}">${photoButton(group, index)}<figcaption>${group.photos[index].caption}</figcaption></figure>`;
}

const scenes = [
  ['1938','战火'], ['1956','火场'], ['1976','地震'], ['1998','洪水'], ['当下','第五次春天'],
];

export function theatrePage() {
  return `<article class="page theatre-page">
    <a class="back-link" href="#/life/campus">← 返回校园生活</a>
    <header class="theatre-hero">
      <div class="theatre-hero-copy">
        <p class="theatre-kicker">叙事学结课展演</p>
        <h1 tabindex="-1">第五次<span>春天</span></h1>
        <p class="theatre-setting">黑匣子剧场 <span>饰演陈念君</span></p>
        <a class="theatre-watch" href="${videoUrl}" target="_blank" rel="noopener noreferrer">在微信视频号观看 <span aria-hidden="true">↗</span></a>
      </div>
      <figure class="theatre-poster">${photoButton(posters, 0, {eager:true})}</figure>
    </header>

    <section class="theatre-story" aria-labelledby="theatre-story-title">
      <div>
        <h2 id="theatre-story-title">废墟之上，春意重生</h2>
        <p>战地记者陈念君在1938年的战火里被林承安救下。此后，她带着五世的记忆，一次次踏上寻找他的旅程。火场、废墟和洪水中，她救下的人又把这份善意传给了后来的人。</p>
      </div>
      <ol class="theatre-timeline" aria-label="剧中时间线">${scenes.map(([date, name]) => `<li><strong>${date}</strong><span>${name}</span></li>`).join('')}</ol>
    </section>

    <section class="theatre-section" aria-labelledby="theatre-stage-title">
      <h2 id="theatre-stage-title">舞台现场</h2>
      <div class="theatre-stage-grid">${stage.photos.map((_,i)=>photoFigure(stage,i)).join('')}</div>
    </section>

    <section class="theatre-section theatre-cast" aria-labelledby="theatre-cast-title">
      <h2 id="theatre-cast-title">角色与导演</h2>
      <div class="theatre-cast-grid">${cast.photos.map((_,i)=>photoFigure(cast,i)).join('')}</div>
    </section>

    <section class="theatre-section" aria-labelledby="theatre-backstage-title">
      <h2 id="theatre-backstage-title">彩排与幕后</h2>
      <div class="theatre-rehearsal-grid">
        ${photoFigure(rehearsal,0)}${photoFigure(rehearsal,1)}${photoFigure(posters,1)}
      </div>
      <details class="theatre-backstage">
        <summary>查看幕后照片 <span>${backstage.photos.length} 张</span></summary>
        <div class="theatre-backstage-grid">${backstage.photos.map((_,i)=>photoFigure(backstage,i)).join('')}</div>
      </details>
    </section>
  </article>`;
}
