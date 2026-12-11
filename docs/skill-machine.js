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
    id: 'research', label: '研究技能', summary: '理解经验与观点，检验变量之间的关系。',
    overviewLabel: '研究方法总览',
    overview: [
      { title: '质化研究', question: '人们怎样理解自己的经历？',
        summary: '从受访者的叙述和现场观察出发，比对不同人的经验，归纳其中反复出现的主题。粉丝周边消费研究从购买与使用的经历切入，讨论周边如何承载身份认同和情感寄托。',
        links: [['project/fan-consumption', '粉丝周边消费研究'], ['project/anonymous-question-box', '匿名提问箱研究']] },
      { title: '量化研究', question: '差异有多大，它与哪些因素有关？',
        summary: '把研究问题转化为可测量的变量，通过问卷或实验收集数据，再检验组间差异与变量关系。数字人主播实验比较了不同身份披露条件下的信任与购买意愿。',
        links: [['project/aejmc', '数字人主播实验'], ['project/challenge', '中国鲎公益传播研究']] },
    ],
    cards: [
      { id: 'spss', title: 'SPSS', summary: '掌握问卷与实验数据整理、基础统计分析。',
        abilities: ['设置变量与取值标签，检查和处理缺失数据。', '进行描述性统计与组间比较，整理统计输出。'],
        links: [['project/aejmc', '数字人主播实验']] },
      { id: 'crawler', title: '爬虫', summary: '掌握公开网页资料采集与整理。',
        abilities: ['按研究范围采集公开页面的标题、正文或评论等字段。', '对采集结果筛选去重，整理成便于分析的表格。'],
        links: [['project/pet-adoption', '平台评论分析案例']] },
      { id: 'research-interview', title: '半结构访谈', ballLabel: '访谈', summary: '掌握从研究问题出发设计、开展和整理访谈。',
        abilities: ['围绕研究问题拟定开放式问题与追问，按受访者的回答灵活调整。', '记录受访者的原话与情境，整理访谈笔记和分析材料。'],
        practice: '在粉丝周边消费研究中参与半结构访谈，围绕购买动机、收藏习惯与情感意义收集受访者经验。',
        links: [['project/fan-consumption', '粉丝周边消费研究']] },
      { id: 'nvivo', title: 'NVivo 编码分析', ballLabel: 'NVivo', summary: '掌握访谈文本编码与主题归纳。',
        abilities: ['导入和管理访谈资料，为相关段落建立编码。', '比较受访者的表述，把相近的编码整理为主题。'],
        practice: '在粉丝周边消费研究中使用 NVivo 14 辅助分析半结构访谈文本。',
        links: [['project/fan-consumption', '粉丝周边消费研究']] },
      { id: 'python', title: 'Python', summary: '使用 Python 整理表格与文本数据。',
        abilities: ['读取表格与文本数据，统一字段和格式。', '筛选、去重并导出后续分析所需的数据。'] },
    ],
  },
  {
    id: 'work', label: '工作技能', summary: '从题材构想到作品，从工作材料到清晰的表达。',
    overviewLabel: '工作能力总览',
    overview: [
      { title: '影视制作', question: '把一个选题推进到成片',
        summary: '前期梳理故事线和人物关系，现场围绕叙事重点收集可用素材，后期核对画面与声音并组织段落。实践涉及新闻专题、纪录片访谈和微电影现场。',
        links: [['internships', '查看实习作品与经历'], ['academic/works?format=video', '查看视频作品']] },
      { title: '办公与设计', question: '把分散信息变成可沟通的成果',
        summary: '先梳理资料和沟通对象的需求，再确定报告、汇报或图文的层次。根据使用场景，把过程资料整理为团队能查阅、观众能读懂的成果。',
        links: [['academic/works?format=text', '查看文字与汇报作品'], ['academic/works?format=creative', '查看影像与创意']] },
    ],
    cards: [
      { id: 'interview', title: '采访提纲', ballLabel: '提纲', summary: '能根据采访对象和选题拟定提纲、设计追问。',
        abilities: ['开展案头调查，梳理采访对象的背景和故事线索。', '按采访目标编排问题，根据现场回答调整顺序和追问。'],
        practice: '为《走遍重庆》的低空飞行专题和猫咖纪录片写过采访提纲，也为画家访谈准备过创作经历与作品问题。',
        links: [['project/cat-cafe', '猫咖纪录片'], ['project/painter', '画家访谈']],
        samples: [{ title: '采访提纲原稿', images: [
          ['outdoor-interview', '《走遍重庆》低空飞行专题采访提纲'],
          ['cat-interview', '猫咖纪录片采访提纲'],
        ] }] },
      { id: 'continuity', title: '现场场记', ballLabel: '场记', summary: '掌握场记表填写及画面、录音素材核对。',
        abilities: ['记录场次、镜号、景别和镜头内容。', '核对不同机位的素材编号与录音，为后期检索提供记录。'],
        practice: '担任中国日报微电影《小关没有超人》的场记，填写现场场记表，方便后期按场次核对画面和声音。',
        samples: [{ title: '现场场记表', images: [['field-log', '《小关没有超人》现场场记表']] }] },
      { id: 'camera', title: '摄影', summary: '掌握人物与日常场景的构图、用光和景别选择。',
        practice: '《地球上最后的照片》记录了夜景、人物和日常场景。',
        abilities: ['根据拍摄主题选择景别和视角，安排画面主体。', '利用自然光和现场光线处理人物、街景与夜景。'],
        samples: [{ title: '《地球上最后的照片》摄影选集', photos: true, images: [
          ['photo-1', '路灯照亮雪中的人和伞'], ['photo-2', '秋林里的阳光'], ['photo-3', '夕阳下的塔吊'],
          ['photo-4', '窗边的读书人'], ['photo-5', '夜色中亮起的古建筑'], ['photo-6', '雪幕中的街边小屋'],
        ] }] },
      { id: 'shot-analysis', title: '纪录片拉片', ballLabel: '拉片', summary: '掌握逐镜拆解、镜头记录与叙事分析。',
        abilities: ['按时间顺序记录每个镜头的画面内容、景别、运镜与时长。', '归纳镜头之间的衔接方式，分析它们如何组织段落。'],
        practice: '完成《北方的纳努克》35 页、245 条逐镜记录。',
        links: [['project/nanook-shot-analysis', '查阅完整拉片']],
        samples: [{ title: '纪录片拉片节选', images: [['shot-study', '《北方的纳努克》拉片记录节选']] }] },
      { id: 'editing', title: '剪映', summary: '熟练使用剪映完成素材粗剪、字幕制作与成片导出。',
        abilities: ['筛选和分割素材，按叙事顺序搭建时间线。', '调整镜头时长和段落节奏，添加并校对字幕。', '根据发布需要设置导出规格。'] },
      { id: 'office', title: 'WPS', summary: '熟练掌握 WPS 文字、表格和演示。',
        abilities: ['WPS 文字｜编排报告、采访提纲和工作文档，统一标题、段落与页面格式。', 'WPS 表格｜对资料进行排序、筛选与分类汇总，制作工作表。', 'WPS 演示｜梳理汇报结构，制作图文并茂的提案和演示稿。'],
        links: [['academic/works?format=text', '查看文字与汇报作品']] },
      { id: 'design', title: '可画 Canva', ballLabel: '可画', summary: '熟练使用可画制作海报、图文和提案页面。',
        abilities: ['根据主题设计版面，编排图片与文字。', '统一字体、配色与留白，导出分享或展示所需的成品。'],
        links: [['project/sentencing-and-media-framing', '查看小组汇报演示稿']] },
    ],
  },
  {
    id: 'language', label: '语言技能', summary: '雅思、大学英语六级与四级',
  },
];

const ballColors = ['rose', 'lilac', 'mint', 'sand', 'lilac', 'rose', 'mint'];
const ballLabel = card => card.ballLabel || card.title;
const drawn = new Map();
let pendingReveal = '';

function header(back, title, summary) {
  return `<a class="back-link" href="${back[0]}">← ${back[1]}</a>
    <header class="skill-intro"><h1 tabindex="-1">${title}</h1>${summary ? `<p>${summary}</p>` : ''}</header>`;
}

function entrance() {
  return `<section class="page profile-page skill-machine-page skill-entry">
    ${header(['#/home', '首页'], '技能工具')}
    <nav class="skill-portals" aria-label="三类技能">${groups.map(group => `<a href="${groupRoute(group)}" class="skill-portal" data-skill-group="${group.id}">
      <div class="skill-portal-art" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="skill-portal-copy"><h2>${group.label}</h2><p>${group.summary}</p><span class="skill-portal-action">${group.cards ? '进入抽球' : '查看成绩与证书'} <span aria-hidden="true">↗</span></span></div>
    </a>`).join('')}</nav>
  </section>`;
}

function overview(group) {
  return `<section class="skill-overview" aria-label="${group.overviewLabel}">${group.overview.map(topic => `<article class="skill-detail-section">
    <h2>${topic.title}</h2><p class="skill-overview-question">${topic.question}</p><p>${topic.summary}</p>
    <div class="skill-detail-links">${topic.links.map(link).join('')}</div>
  </article>`).join('')}</section>`;
}

function machine(group) {
  return `<section class="page profile-page skill-machine-page" data-skill-machine="${group.id}" data-skill-group="${group.id}">
    ${header(['#/skills', '技能工具'], group.label, group.summary)}
    <div class="skill-stage">
      ${overview(group)}
      <section class="skill-game" aria-labelledby="skill-game-title">
        <h2 id="skill-game-title">技能扭蛋机</h2>
        <div class="skill-cabinet">
          <div class="skill-glass" aria-hidden="true">
            <div class="skill-balls">${group.cards.map((_, i) => `<span class="skill-ball ${ballColors[i]}" style="--ball:${i}"></span>`).join('')}</div>
            <div class="skill-glass-glow"></div>
          </div>
          <div class="skill-cabinet-body">
            <button class="skill-draw" type="button" data-skill-draw><span aria-hidden="true" class="skill-dial"></span><span>抽取技能球</span></button>
            <div class="skill-cabinet-slot" aria-hidden="true"></div>
          </div>
          <span class="skill-travel-ball" aria-hidden="true"><span class="skill-ball-label" data-skill-ball-result></span></span>
        </div>
        <p class="skill-feedback" role="status" data-skill-status>转动旋钮，打开一项具体技能的介绍。</p>
      </section>
    </div>
  </section>`;
}

function sampleGroup({title, images, photos}, index) {
  return `<section class="skill-samples">${title ? `<h3>${title}</h3>` : ''}
    <div class="skill-sample-grid${photos ? ' skill-sample-photos' : ''}">${images.map(([name, caption], i) => `<button type="button" data-skill-sample="${index}" data-skill-image="${i}" aria-label="放大${escape(caption)}"><img src="${asset(name)}" alt="${escape(caption)}" loading="lazy" decoding="async"></button>`).join('')}</div>
  </section>`;
}

function languagePage(group, profile) {
  return `<section class="page profile-page skill-machine-page" data-skill-group="${group.id}">
    ${header(['#/skills', '技能工具'], group.label)}
    <section class="skill-detail-section skill-language-proof" aria-labelledby="skill-language-title">
      <h2 id="skill-language-title">英语成绩</h2>
      <div class="certificate-grid language-certificate-grid">${profile.languages.map((_, index) => certificateCard('english', index)).join('')}</div>
    </section>
  </section>`;
}

function detail(group, card, revealed) {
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
  const card = group?.cards?.find(item => item.id === id);
  const revealed = Boolean(card && pendingReveal === cardRoute(group, card));
  pendingReveal = '';
  if (extra || !group) return entrance();
  if (!group.cards) return languagePage(group, profile);
  if (card) return detail(group, card, revealed);
  return machine(group);
}

function mountDraw(machineRoot) {
  const group = groups.find(item => item.id === machineRoot.dataset.skillMachine);
  const button = machineRoot.querySelector('[data-skill-draw]');
  const status = machineRoot.querySelector('[data-skill-status]');
  const resultLabel = machineRoot.querySelector('[data-skill-ball-result]');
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
    resultLabel.textContent = ballLabel(selected);
    machineRoot.classList.add('is-drawing');
    status.textContent = '正在摇匀技能球…';
    timer = setTimeout(() => {
      machineRoot.classList.add('is-landed');
      status.textContent = `抽到了 ${selected.title}，正在打开技能卡…`;
      revealTimer = setTimeout(reveal, 600);
    }, 1060);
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
  const card = group?.cards?.find(item => item.id === article?.dataset.skillDetail);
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
