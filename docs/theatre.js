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
  {
    year: '1938', title: '战火里的约定',
    text: '战地记者陈念君在战火中被战士林承安救下。承安的牺牲和他留下的嘱托，成为她此后反复寻找的起点。',
  },
  {
    year: '1956', title: '工厂大火',
    text: '陈念君救出被困在火场的工友张建华。后来，张建华以自己的方式继续回馈社会。',
  },
  {
    year: '1976', title: '唐山地震',
    text: '她从废墟下救出年幼的周明远。这个孩子后来成为医生，也在第五世成为她的主治医师。',
  },
  {
    year: '1998', title: '洪水中的课堂',
    text: '成为支教老师的陈念君救下学生李小花。多年后，小花回到家乡任教，把得到的善意延续给更多孩子。',
  },
  {
    year: '当下', title: '第五次春天',
    text: '医生周明远从日记里读到过去，和被救者及其后人一同寻找林承安的线索。陈念君终于有机会放下自责，为自己生活。',
  },
];

const roles = [
  {relation:'寻找与救助', description:'五世记忆的承载者。她的寻找一次次被灾难打断，也由此改变了其他人的命运。'},
  {relation:'故事的起点', description:'在1938年的战火里救下陈念君。他的牺牲与嘱托贯穿了此后四世。'},
  {relation:'读懂日记的人', description:'地震中的获救者，后来成为陈念君的主治医生，串联起分散在不同年代的故事。'},
  {relation:'把善意传下去', description:'在工厂火灾中获救。到了当下，由孙女带着家里的回忆来到病房。'},
  {relation:'成为老师的人', description:'洪水中被救下的学生，长大后回乡任教，延续了念君老师的选择。'},
  {relation:'带来军章的人', description:'林承安的曾孙女。她带来的祖辈遗物，为多年的寻找提供了答案。'},
];

const analysis = [
  ['创伤与执念','1938年的救援与牺牲让陈念君背负自责，形成了她执意寻找林承安的动机。'],
  ['轮回与行动','相同的寻找在不同年代重演。日记把火灾、地震和洪水中的救助串在一起，也交代了每次行动的后果。'],
  ['回归与转折','被救者及其后人主动回应陈念君。原本由她传出的善意，在当下重新回到她身边。'],
  ['相认与释怀','军章和梦中的重逢解开身份之谜，最后一幕把戏剧冲突落到陈念君如何与自己和解。'],
];

const guideSections = [
  ['theatre-intro','展览前言'],
  ['theatre-story','五世叙事'],
  ['theatre-cast','人物展签'],
  ['theatre-stage','演出图录'],
  ['theatre-backstage','幕后手记'],
];

function guide() {
  return `<nav class="theatre-guide" aria-label="展览导览">
    ${guideSections.map(([id,label])=>`<button type="button" data-theatre-jump="${id}" aria-controls="${id}">${label}</button>`).join('')}
  </nav>`;
}

export function mountTheatreGuide(root) {
  const navigation = root.querySelector('.theatre-guide');
  if (!navigation) return;

  navigation.addEventListener('click', event => {
    const jump = event.target.closest('[data-theatre-jump]');
    if (!jump) return;
    const section = document.getElementById(jump.dataset.theatreJump);
    if (!section) return;
    section.querySelector('h2').focus({preventScroll: true});
    section.scrollIntoView({block: 'start', behavior: 'instant'});
  });
}

function roleCard(role,index) {
  const character=cast.photos[index];
  return `<figure class="theatre-role">
    ${photoButton(cast,index)}
    <figcaption>
      <h3>${character.caption}</h3>
      <p class="theatre-role-relation">${role.relation}</p>
      <p>${role.description}</p>
    </figcaption>
  </figure>`;
}

export function theatrePage() {
  const hero=stage.photos[0];
  return `<article class="page theatre-page" aria-labelledby="theatre-title">
    <div class="theatre-breadcrumb"><a class="back-link" href="#/life/campus">← 返回校园生活</a><span>叙事学结课展演</span></div>
    <header class="theatre-hero">
      <img class="theatre-hero-image" src="${hero.src}" alt="" width="${hero.width}" height="${hero.height}" fetchpriority="high" decoding="async">
      <div class="theatre-hero-copy">
        <p class="theatre-kicker">黑匣子剧场</p>
        <h1 id="theatre-title" tabindex="-1">第五次春天</h1>
        <p class="theatre-hero-deck">一场关于轮回、寻找与生命接力的戏。</p>
        <p class="theatre-role-credit">张渝琳饰陈念君</p>
        <a class="theatre-watch" href="${videoUrl}" target="_blank" rel="noopener noreferrer">在微信视频号观看 <span aria-hidden="true">↗</span></a>
      </div>
      <p class="theatre-hero-caption">舞台现场 · 陈念君与林承安重逢</p>
    </header>

    ${guide()}

    <section class="theatre-exhibit theatre-intro" id="theatre-intro" aria-labelledby="theatre-intro-title">
      <div class="theatre-intro-copy">
        <p class="theatre-kicker">展览前言</p>
        <h2 id="theatre-intro-title" tabindex="-1">废墟之上，春意重生</h2>
        <p class="theatre-lead">陈念君带着五世的记忆寻找救过她的林承安。每当她以为快要找到答案，火场、废墟或洪水里，又有人需要她伸手。</p>
        <p>结课报告把这条线索读成一次生命接力。早年被救下的人长大后成为医生、教师，或选择回馈社会。等他们和后人重新走到陈念君面前，她才看清这场寻找给其他人留下了什么。</p>
        <blockquote class="theatre-quote">
          <p>“你救的每一个人，都是我想救的世界。”</p>
          <footer>林承安 · 剧中台词</footer>
        </blockquote>
      </div>
      ${photoFigure(posters,0,'theatre-poster')}
    </section>

    <section class="theatre-exhibit theatre-story" id="theatre-story" aria-labelledby="theatre-story-title">
      <header class="theatre-exhibit-head">
        <h2 id="theatre-story-title" tabindex="-1">陈念君的五世</h2>
        <p>周明远翻开日记，原本分散的往事一点点连了起来。以下是剧中的时间。</p>
      </header>
      <ol class="theatre-timeline">${scenes.map(scene=>`<li>
        <span class="theatre-year">${scene.year}</span>
        <div><h3>${scene.title}</h3><p>${scene.text}</p></div>
      </li>`).join('')}</ol>
      <details class="theatre-disclosure theatre-analysis">
        <summary>选读结课报告中的叙事功能分析 <span aria-hidden="true"></span></summary>
        <dl>${analysis.map(([name,text])=>`<div><dt>${name}</dt><dd>${text}</dd></div>`).join('')}</dl>
      </details>
    </section>

    <section class="theatre-exhibit theatre-cast" id="theatre-cast" aria-labelledby="theatre-cast-title">
      <header class="theatre-exhibit-head">
        <h2 id="theatre-cast-title" tabindex="-1">人物展签</h2>
        <p>从陈念君寻找的那个人，到把往事带回病房的人。角色小传据结课报告整理。</p>
      </header>
      <div class="theatre-cast-grid">${roles.map(roleCard).join('')}</div>
      <details class="theatre-disclosure">
        <summary>查看导演留影 <span aria-hidden="true"></span></summary>
        <div class="theatre-director-grid">${photoFigure(cast,6)}${photoFigure(cast,7)}</div>
      </details>
    </section>

    <section class="theatre-exhibit theatre-stage" id="theatre-stage" aria-labelledby="theatre-stage-title">
      <header class="theatre-exhibit-head">
        <h2 id="theatre-stage-title" tabindex="-1">演出图录</h2>
        <p>从病房、洪水到梦中重逢，灯光把相隔数十年的场景放进了同一个黑匣子。</p>
      </header>
      <div class="theatre-stage-grid">${[1,2,3,0].map(i=>photoFigure(stage,i)).join('')}</div>
    </section>

    <section class="theatre-exhibit theatre-notes" id="theatre-backstage" aria-labelledby="theatre-backstage-title">
      <header class="theatre-exhibit-head">
        <h2 id="theatre-backstage-title" tabindex="-1">幕后的最后一次彩排</h2>
        <p>演出手记 · 摘自结课报告</p>
      </header>
      <div class="theatre-note-layout">
        ${photoFigure(rehearsal,0,'theatre-rehearsal-lead')}
        <blockquote class="theatre-quote theatre-personal-note">
          <p>“排练已是晚上十点过，当《海鸥》响起，陈念君和林承安拥抱时，我也掉下了眼泪，一是感动于他们梦中的重逢，二是在深夜大家还在共同奋斗，独属于学生时代的美好。”</p>
          <footer>张渝琳 · 饰陈念君</footer>
        </blockquote>
      </div>
      <details class="theatre-disclosure theatre-backstage">
        <summary>展开彩排、纪念海报与幕后相册 <span aria-hidden="true"></span></summary>
        <div class="theatre-backstage-grid">
          ${photoFigure(rehearsal,1)}${photoFigure(posters,1)}
          ${backstage.photos.map((_,i)=>photoFigure(backstage,i)).join('')}
        </div>
      </details>
    </section>
    <footer class="theatre-colophon">
      <dl aria-label="制作分工">
        <div><dt>导演与旁白</dt><dd>盛秀瑜</dd></div>
        <div><dt>舞台灯光</dt><dd>盛秀瑜、朱莹</dd></div>
        <div><dt>宣传海报</dt><dd>崔天琴</dd></div>
      </dl>
      <p>展览文字据《叙事学结课报告》选编。</p>
    </footer>
  </article>`;
}
