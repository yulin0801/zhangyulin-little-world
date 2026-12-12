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
    id: 'research', label: '研究技能',
    overviewLabel: '研究方法总览',
    overview: [
      { title: '文献检索与论文写作',
        summary: '能围绕研究问题检索、筛选中英文文献，梳理已有研究的观点与分歧。能撰写文献综述，说明研究方法、呈现和讨论结果，完成研究论文。' },
      { title: '质化研究',
        summary: '掌握半结构访谈、参与式观察与文本分析。能设计访谈提纲，整理访谈与观察记录，使用 NVivo 编码并归纳主题。' },
      { title: '量化研究',
        summary: '掌握问卷设计与基础实验设计，能把研究问题转化为可测量的变量。能使用 SPSS 清理数据、进行描述性统计和组间差异检验，并解释结果。' },
    ],
    cards: [
      { id: 'spss', title: 'SPSS', summary: '掌握问卷与实验数据整理、基础统计分析。',
        abilities: ['设置变量和取值标签，检查缺失值与异常值。', '根据研究问题选择描述性统计或组间比较，核对结果并整理为报告表格。'],
        links: [['project/aejmc', '数字人主播实验']] },
      { id: 'crawler', title: '爬虫', summary: '能采集并整理公开网页资料。',
        abilities: ['按研究范围设定所需字段，采集公开页面的标题、正文或评论。', '筛选、去重并导出结构化数据，供后续文本分析使用。'],
        links: [['project/pet-adoption', '平台评论分析案例']] },
      { id: 'research-interview', title: '半结构访谈', summary: '掌握从研究问题出发设计、开展和整理访谈。',
        abilities: ['拟定开放式问题，引导受访者描述真实经历，并根据回答追问细节。', '整理访谈文本，保留原话和语境，便于比较不同受访者的回答。'],
        links: [['project/fan-consumption', '粉丝周边消费研究']] },
      { id: 'nvivo', title: 'NVivo 编码分析', summary: '掌握访谈文本编码与主题归纳。',
        abilities: ['导入访谈资料，按研究问题对相关段落编码。', '比较不同受访者的表述，归并相近编码，并用原文核对主题。'],
        links: [['project/fan-consumption', '粉丝周边消费研究']] },
      { id: 'python', title: 'Python', summary: '使用 Python 整理表格与文本数据。',
        abilities: ['读取表格与文本数据，统一字段和格式。', '按分析需要筛选记录、处理缺失项、去重并导出。'] },
      { id: 'literature-search', title: '文献检索', summary: '能围绕研究问题查找、筛选和归纳中英文文献。',
        abilities: ['将研究问题拆成核心概念，组合关键词，并沿关键文献的参考文献继续查找。', '按相关性筛选文献，记录其问题、方法与结论，梳理文献综述的写作思路。'] },
    ],
  },
  {
    id: 'work', label: '工作技能',
    overviewLabel: '工作能力总览',
    overview: [
      { title: '用户调研与需求分析',
        summary: '能按调研目标设计访谈和问卷，结合用户反馈梳理使用场景、操作流程与痛点。能把零散意见整理成可讨论的需求，写明优先需要解决的问题与改进建议。' },
      { title: '影视策划与制作',
        summary: '能梳理选题与叙事线索，编写采访提纲，完成现场场记与视听素材核对。熟练使用剪映进行素材剪辑、字幕制作和成片导出。' },
      { title: '办公与视觉表达',
        summary: '熟练使用 WPS 完成长文档排版、表格整理与汇报演示。能用可画制作图文、海报和提案页面。' },
    ],
    cards: [
      { id: 'interview', title: '采访提纲', summary: '能根据采访对象和选题拟定提纲、设计追问。',
        abilities: ['开展案头调查，梳理采访对象的背景和故事线索。', '按采访目标编排问题，根据现场回答调整顺序和追问。'],
        links: [['project/cat-cafe', '猫咖纪录片'], ['project/painter', '画家访谈']],
        samples: [{ title: '采访提纲原稿', images: [
          ['outdoor-interview', '《走遍重庆》低空飞行专题采访提纲'],
          ['cat-interview', '猫咖纪录片采访提纲'],
        ] }] },
      { id: 'continuity', title: '现场场记', summary: '掌握场记表填写及画面、录音素材核对。',
        abilities: ['记录场次、镜号、景别和镜头内容。', '核对不同机位的素材编号与录音，为后期检索提供记录。'],
        samples: [{ title: '现场场记表', images: [['field-log', '《小关没有超人》现场场记表']] }] },
      { id: 'camera', title: '摄影', summary: '掌握人物与日常场景的构图、用光和景别选择。',
        abilities: ['根据拍摄主题选择景别和视角，安排画面主体。', '利用自然光和现场光线处理人物、街景与夜景。'],
        samples: [{ title: '《地球上最后的照片》摄影选集', photos: true, images: [
          ['photo-1', '路灯照亮雪中的人和伞'], ['photo-2', '秋林里的阳光'], ['photo-3', '夕阳下的塔吊'],
          ['photo-4', '窗边的读书人'], ['photo-5', '夜色中亮起的古建筑'], ['photo-6', '雪幕中的街边小屋'],
        ] }] },
      { id: 'shot-analysis', title: '纪录片拉片', summary: '掌握逐镜拆解、镜头记录与叙事分析。',
        abilities: ['按时间顺序记录每个镜头的画面内容、景别、运镜与时长。', '归纳镜头之间的衔接方式，分析它们如何组织段落。'],
        links: [['project/nanook-shot-analysis', '查阅完整拉片']],
        samples: [{ title: '纪录片拉片节选', images: [['shot-study', '《北方的纳努克》拉片记录节选']] }] },
      { id: 'editing', title: '剪映', summary: '熟练使用剪映完成素材粗剪、字幕制作与成片导出。',
        abilities: ['筛选和分割素材，按叙事顺序搭建时间线。', '调整镜头时长和段落节奏，添加并校对字幕。', '根据发布需要设置导出规格。'] },
      { id: 'office', title: 'WPS', summary: '熟练掌握 WPS 文字、表格和演示。',
        abilities: ['WPS 文字｜使用标题样式与目录规范长文档，统一页面格式。', 'WPS 表格｜排序、筛选与分类汇总，整理调研或项目数据。', 'WPS 演示｜组织汇报结构，用图表呈现关键发现与建议。'],
        links: [['academic/works?format=text', '查看文字与汇报作品']] },
      { id: 'design', title: '可画 Canva', summary: '熟练使用可画制作海报、图文和提案页面。',
        abilities: ['按用途安排图文层级、版式与配色。', '根据汇报、社交媒体发布等用途调整尺寸和导出格式。'],
        links: [['project/sentencing-and-media-framing', '查看小组汇报演示稿']] },
      { id: 'user-needs', title: '用户需求整理', summary: '能从访谈、问卷和公开反馈中提炼用户需求。',
        abilities: ['按使用场景归纳反馈，记录遇到问题的环节、发生频率和影响。', '整理用户原话与调研发现，写清问题、建议和下一步待验证的事项。'] },
    ],
  },
  {
    id: 'language', label: '语言技能',
  },
];

const ballColors = ['rose', 'lilac', 'mint', 'sand', 'lilac', 'rose', 'mint', 'sand'];
const drawn = new Map();
let pendingReveal = '';

function header(back, title) {
  return `<a class="back-link" href="${back[0]}">← ${back[1]}</a>
    <header class="skill-intro"><h1 tabindex="-1">${title}</h1></header>`;
}

function entrance() {
  return `<section class="page profile-page skill-machine-page skill-entry">
    ${header(['#/home', '首页'], '技能工具')}
    <nav class="skill-portals" aria-label="三类技能">${groups.map(group => `<a href="${groupRoute(group)}" class="skill-portal" data-skill-group="${group.id}">
      <div class="skill-portal-art" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="skill-portal-copy"><h2>${group.label}</h2><span class="skill-portal-arrow" aria-hidden="true">↗</span></div>
    </a>`).join('')}</nav>
  </section>`;
}

function overview(group) {
  return `<section class="skill-overview" aria-label="${group.overviewLabel}">${group.overview.map(topic => `<article class="skill-detail-section">
    <h2>${topic.title}</h2><p>${topic.summary}</p>
  </article>`).join('')}</section>`;
}

function machine(group) {
  return `<section class="page profile-page skill-machine-page" data-skill-machine="${group.id}" data-skill-group="${group.id}">
    ${header(['#/skills', '技能工具'], group.label)}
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
          <span class="skill-travel-ball" aria-hidden="true"></span>
        </div>
        <p class="skill-feedback" role="status" data-skill-status>转动旋钮，盲抽一项技能。</p>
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
    <a class="back-link" href="${groupRoute(group)}">← 返回${group.label}</a>
    <header class="skill-detail-hero">
      <div class="skill-detail-heading"><h1 tabindex="-1">${card.title}</h1><p>${card.summary}</p></div>
      <div class="skill-open-ball" aria-hidden="true"><i></i><i></i><i></i></div>
    </header>
    <section class="skill-detail-section"><h2>技能内容</h2><ul>${card.abilities.map(ability => `<li>${ability}</li>`).join('')}</ul></section>
    ${card.links || card.samples ? `<details class="skill-detail-section skill-detail-works"><summary>相关作品</summary>
      ${card.links ? `<div class="skill-detail-links">${card.links.map(link).join('')}</div>` : ''}
      ${card.samples?.map(sampleGroup).join('') || ''}
    </details>` : ''}
    <footer class="skill-detail-footer"><a href="${groupRoute(group)}" class="skill-return">继续抽取 <span aria-hidden="true">↗</span></a><a href="#/skills">查看其他类别</a></footer>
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
      status.textContent = '技能球已落下，正在打开技能卡…';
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
