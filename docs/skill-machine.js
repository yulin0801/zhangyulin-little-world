import {certificateCard} from './certificates.js?v=30.0';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));
const asset = name => `assets/evidence/skill-${name}.webp`;
const groupRoute = group => `#/skills/${group.id}`;
const cardRoute = (group, card) => `${groupRoute(group)}/${card.id}`;
const link = ([route, label]) => `<a href="#/${escape(route)}">${escape(label)} <span aria-hidden="true">↗</span></a>`;

const groups = [
  {
    id: 'research', label: '研究技能', summary: '访谈、田野观察、实验与问卷',
    cards: [
      { id: 'qualitative', title: '质化研究', summary: '从访谈和观察中整理主题，把发现落到具体材料上。',
        abilities: ['设计半结构访谈提纲和追问', '做参与式观察，整理现场与访谈笔记', '用 NVivo 编码，归纳重复出现的主题'],
        practice: '在粉丝周边消费研究中做过参与式观察和半结构访谈，在匿名提问箱研究中参与访谈材料分析。',
        links: [['project/fan-consumption', '粉丝周边消费研究'], ['project/anonymous-question-box', '匿名提问箱研究']] },
      { id: 'quantitative', title: '量化研究', summary: '把研究问题转成可测量的变量，用数据检验。',
        abilities: ['设计实验分组和问卷题项', '清洗数据，检查量表与变量', '用 SPSS 和 Python 做数据整理与统计分析'],
        practice: '在数字人主播研究中比较不同身份披露条件下的信任和购买意愿。中国鲎公益传播研究结合问卷调查分析公众的认知与参与。',
        links: [['project/aejmc', '数字人主播实验'], ['project/challenge', '中国鲎公益传播研究']] },
    ],
  },
  {
    id: 'work', label: '工作技能', summary: '采访、场记、镜头与剪辑，办公与设计',
    cards: [
      { id: 'interview', shelf: '影视制作', title: '采访策划与提纲', summary: '按采访对象备题，从具体经历切入并准备追问。',
        abilities: ['做案头调查，梳理采访对象和故事线索', '写提纲和追问，按现场反馈调整顺序'],
        practice: '为《走遍重庆》的低空飞行专题和猫咖纪录片写过采访提纲，也为画家访谈准备过创作经历与作品问题。',
        links: [['project/cat-cafe', '猫咖纪录片'], ['project/painter', '画家访谈']],
        samples: [{ title: '采访提纲原稿', images: [
          ['outdoor-interview', '《走遍重庆》低空飞行专题采访提纲'],
          ['cat-interview', '猫咖纪录片采访提纲'],
        ] }] },
      { id: 'continuity', shelf: '影视制作', title: '现场场记', summary: '让画面、录音和场次能在后期一一对上。',
        abilities: ['记录场次、镜头内容和景别', '把不同机位的素材编号与录音对应起来'],
        practice: '担任中国日报微电影《小关没有超人》的场记，填写现场场记表，方便后期按场次核对画面和声音。',
        samples: [{ title: '现场场记表', images: [['field-log', '《小关没有超人》现场场记表']] }] },
      { id: 'camera', shelf: '影视制作', title: '摄影与镜头分析', summary: '在拍摄中练习构图与用光，也用拉片理解镜头组织。',
        abilities: ['用构图、光线和景别组织画面', '逐镜记录画面、景别、运镜和时长'],
        practice: '《地球上最后的照片》记录了夜景、人物和日常场景。另完成《北方的纳努克》的 35 页、245 条逐镜记录。',
        links: [['project/nanook-shot-analysis', '查阅完整拉片']],
        samples: [
          { title: '《地球上最后的照片》摄影选集', photos: true, images: [
            ['photo-1', '路灯照亮雪中的人和伞'], ['photo-2', '秋林里的阳光'], ['photo-3', '夕阳下的塔吊'],
            ['photo-4', '窗边的读书人'], ['photo-5', '夜色中亮起的古建筑'], ['photo-6', '雪幕中的街边小屋'],
          ] },
          { title: '纪录片拉片节选', images: [['shot-study', '《北方的纳努克》拉片记录节选']] },
        ] },
      { id: 'editing', shelf: '影视制作', title: '剪映', summary: '从素材筛选、粗剪到字幕和成片导出。',
        abilities: ['挑选素材，按叙事顺序粗剪', '调整段落节奏，添加字幕', '按发布需要导出视频'] },
      { id: 'office', shelf: '办公与设计', title: 'WPS', summary: '用文档、表格和演示整理工作材料。',
        abilities: ['编排采访提纲、报告和工作文档', '用表格汇总信息，整理汇报要点', '制作演示稿'],
        links: [['academic/works?format=text', '查看文字与汇报作品']] },
      { id: 'design', shelf: '办公与设计', title: '可画 Canva', summary: '将海报、图文和提案里的信息排得更清楚。',
        abilities: ['设计海报和图文版面', '安排提案中的图文顺序，统一字体与配色'],
        links: [['project/sentencing-and-media-framing', '查看小组汇报演示稿']] },
    ],
  },
  {
    id: 'language', label: '语言技能', summary: '英文阅读与选稿，中文采编与写作',
    cards: [
      { id: 'english', title: '英语阅读与内容处理', summary: '在英文内容工作中判断选题、核对原意。',
        abilities: ['阅读英文研究材料和新闻稿件', '进行英文网站选稿，核对视频翻译中的关键信息'],
        practice: '在中国日报新媒体中心独立完成 50 期英文网站选稿，并参与视频翻译审查。',
        scores: true, links: [['internships', '查看中国日报工作记录']] },
      { id: 'chinese', title: '中文采编与写作', summary: '把采访与现场素材写成适合播出的稿件。',
        abilities: ['整理采访和现场素材，提炼新闻要点', '撰写新闻稿件，参与广播栏目策划与执行'],
        practice: '在重庆广电独立撰写《晚间新闻》稿件 20 余篇，参与《走遍重庆》广播栏目策划与执行。',
        links: [['internships', '查看采编实践']] },
    ],
  },
];

const ballColors = ['rose', 'lilac', 'mint', 'sand', 'lilac', 'rose', 'mint', 'rose', 'sand'];
const drawn = new Map();
let pendingReveal = '';

function header(back, title, summary) {
  return `<a class="back-link" href="${back[0]}">← ${back[1]}</a>
    <header class="skill-intro"><h1 tabindex="-1">${title}</h1>${summary ? `<p>${summary}</p>` : ''}</header>`;
}

function entrance() {
  return `<section class="page profile-page skill-machine-page skill-entry">
    ${header(['#/home', '首页'], '技能工具', '选一台扭蛋机，抽球打开独立的技能卡。')}
    <nav class="skill-portals" aria-label="三类技能">${groups.map(group => `<a href="${groupRoute(group)}" class="skill-portal" data-skill-group="${group.id}">
      <div class="skill-portal-art" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="skill-portal-copy"><h2>${group.label}</h2><p>${group.summary}</p><span class="skill-portal-action">进入抽球 <span aria-hidden="true">↗</span></span></div>
    </a>`).join('')}</nav>
  </section>`;
}

function catalog(group) {
  const shelves = [...new Set(group.cards.map(card => card.shelf))];
  return shelves.map(shelf => `<div class="skill-shelf">${shelf ? `<h3>${shelf}</h3>` : ''}
    <ul>${group.cards.filter(card => card.shelf === shelf).map(card => `<li><a href="${cardRoute(group, card)}"><strong>${card.title}</strong><span>${card.summary}</span><span class="skill-index-arrow" aria-hidden="true">↗</span></a></li>`).join('')}</ul></div>`).join('');
}

function machine(group) {
  return `<section class="page profile-page skill-machine-page" data-skill-machine="${group.id}" data-skill-group="${group.id}">
    ${header(['#/skills', '技能工具'], group.label, group.summary)}
    <div class="skill-stage">
      <section class="skill-game" aria-label="${group.label}扭蛋机">
        <div class="skill-cabinet">
          <div class="skill-glass" aria-hidden="true">
            <div class="skill-balls">${ballColors.map((color, i) => `<i class="skill-ball ${color}" style="--ball:${i}"></i>`).join('')}</div>
            <div class="skill-glass-glow"></div>
          </div>
          <div class="skill-cabinet-body">
            <button class="skill-draw" type="button" data-skill-draw><span aria-hidden="true" class="skill-dial"></span><span>抽取技能球</span></button>
            <div class="skill-cabinet-slot" aria-hidden="true"></div>
          </div>
          <i class="skill-travel-ball" aria-hidden="true"></i>
        </div>
        <p class="skill-feedback" role="status" data-skill-status>转动旋钮，等技能球滚到出口。</p>
      </section>
      <section class="skill-index" aria-labelledby="skill-index-title">
        <h2 id="skill-index-title">本组技能</h2>
        ${catalog(group)}
      </section>
    </div>
  </section>`;
}

function sampleGroup({title, images, photos}, index) {
  return `<section class="skill-samples">${title ? `<h3>${title}</h3>` : ''}
    <div class="skill-sample-grid${photos ? ' skill-sample-photos' : ''}">${images.map(([name, caption], i) => `<button type="button" data-skill-sample="${index}" data-skill-image="${i}" aria-label="放大${escape(caption)}"><img src="${asset(name)}" alt="${escape(caption)}" loading="lazy" decoding="async"></button>`).join('')}</div>
  </section>`;
}

function scores(profile) {
  return `<section class="skill-detail-section skill-language-proof"><h2>英语成绩</h2>
    <dl>${profile.languages.map(({exam, score}) => `<div><dt>${escape(exam)}</dt><dd>${escape(score)}</dd></div>`).join('')}</dl>
    <details><summary>查看英语成绩单</summary><div class="certificate-grid">${profile.languages.map((_, index) => certificateCard('english', index)).join('')}</div></details>
  </section>`;
}

function detail(group, card, profile, revealed) {
  return `<article class="page profile-page skill-machine-page skill-detail${revealed ? ' is-revealed' : ''}" data-skill-group="${group.id}" data-skill-detail="${card.id}">
    <a class="back-link" href="${groupRoute(group)}">← 返回${group.label}抽球</a>
    <header class="skill-detail-hero">
      <div class="skill-detail-heading"><p>${revealed ? '抽到的技能 · ' : ''}${group.label}</p><h1 tabindex="-1">${card.title}</h1><p>${card.summary}</p></div>
      <div class="skill-open-ball" aria-hidden="true"><i></i><i></i><i></i></div>
    </header>
    <div class="skill-detail-grid">
      <section class="skill-detail-section"><h2>会什么</h2><ul>${card.abilities.map(ability => `<li>${ability}</li>`).join('')}</ul></section>
      ${card.practice ? `<section class="skill-detail-section"><h2>做过什么</h2><p>${card.practice}</p></section>` : ''}
    </div>
    ${card.scores ? scores(profile) : ''}
    ${card.links || card.samples ? `<section class="skill-detail-section skill-detail-works"><h2>看作品</h2>
      ${card.links ? `<div class="skill-detail-links">${card.links.map(link).join('')}</div>` : ''}
      ${card.samples?.map(sampleGroup).join('') || ''}
    </section>` : ''}
    <footer class="skill-detail-footer"><a href="${groupRoute(group)}" class="skill-return">返回${group.label}继续抽 <span aria-hidden="true">↗</span></a><a href="#/skills">查看其他类别</a></footer>
  </article>`;
}

export function skillMachinePage(profile, path = 'skills') {
  const [, category, id, extra] = path.split('/');
  const group = groups.find(item => item.id === category);
  const card = group?.cards.find(item => item.id === id);
  const revealed = Boolean(card && pendingReveal === cardRoute(group, card));
  pendingReveal = '';
  if (extra) return entrance();
  if (card) return detail(group, card, profile, revealed);
  if (group) return machine(group);
  return entrance();
}

function mountDraw(machineRoot) {
  const group = groups.find(item => item.id === machineRoot.dataset.skillMachine);
  const button = machineRoot.querySelector('[data-skill-draw]');
  const status = machineRoot.querySelector('[data-skill-status]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer = 0;
  let revealTimer = 0;

  function onDraw() {
    if (timer) return;
    const previous = drawn.get(group.id) ?? [];
    const last = previous.at(-1);
    const options = previous.length === group.cards.length
      ? group.cards.filter(card => card !== last)
      : group.cards.filter(card => !previous.includes(card));
    const selected = options[Math.floor(Math.random() * options.length)];

    function reveal() {
      const visited = previous.length === group.cards.length ? [] : previous;
      drawn.set(group.id, [...visited, selected]);
      pendingReveal = cardRoute(group, selected);
      location.hash = pendingReveal;
    }
    if (motion.matches) return reveal();

    button.setAttribute('aria-disabled', 'true');
    machineRoot.classList.add('is-drawing');
    status.textContent = '正在摇匀技能球…';
    timer = setTimeout(() => {
      status.textContent = '技能球到达出口，打开技能卡…';
      revealTimer = setTimeout(reveal, 360);
    }, 940);
  }

  button.addEventListener('click', onDraw);
  return () => {
    clearTimeout(timer);
    clearTimeout(revealTimer);
    button.removeEventListener('click', onDraw);
  };
}

export function mountSkillMachine(root, openViewer) {
  const machineRoot = root?.querySelector('[data-skill-machine]');
  if (machineRoot) return mountDraw(machineRoot);

  const article = root?.querySelector('[data-skill-detail]');
  const group = groups.find(item => item.id === article?.dataset.skillGroup);
  const card = group?.cards.find(item => item.id === article.dataset.skillDetail);
  if (!article || !card?.samples || !openViewer) return;

  function onSample(event) {
    const button = event.target.closest('[data-skill-sample]');
    if (!button) return;
    const sample = card.samples[Number(button.dataset.skillSample)];
    const images = sample.images.map(([name, caption]) => ({src: asset(name), caption}));
    openViewer(images, Number(button.dataset.skillImage), sample.title, {locationOnly: true});
  }
  article.addEventListener('click', onSample);
  return () => article.removeEventListener('click', onSample);
}
