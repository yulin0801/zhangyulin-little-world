import {certificateCard} from './certificates.js?v=30.0';

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));
const asset = name => `assets/evidence/skill-${name}.webp`;

const groups = [
  { id: 'research', label: '研究技能', mark: '研', cards: [
    { id: 'qualitative', title: '质化研究', description: '先从访谈和现场观察中收集材料，再用编码整理反复出现的主题。在粉丝周边消费研究中做过参与式观察与半结构访谈，在匿名提问箱研究中参与了访谈材料分析。',
      tags: ['半结构访谈', '参与式观察', '主题编码', 'NVivo'], links: [['project/fan-consumption', '粉丝周边消费研究'], ['project/anonymous-question-box', '匿名提问箱研究']] },
    { id: 'quantitative', title: '量化研究', description: '把研究问题拆成可测量的变量，设计实验或问卷，清洗数据并检验结果。数字人主播研究比较了不同身份披露条件下的信任和购买意愿。',
      tags: ['实验设计', '问卷调查', '统计分析', 'SPSS', 'Python'], links: [['project/aejmc', '数字人主播实验'], ['project/challenge', '中国鲎公益传播研究']] },
  ] },
  { id: 'work', label: '工作技能', mark: '做', cards: [
    { id: 'interview', title: '采访策划与提纲', description: '根据采访对象准备问题和追问，给受访者留出讲具体经历的空间。为低空飞行专题和猫咖纪录片写过提纲，也为画家访谈准备过创作经历与作品问题。',
      tags: ['案头准备', '提纲撰写', '人物采访'], links: [['project/cat-cafe', '猫咖纪录片'], ['project/painter', '画家访谈']], evidence: 'outlines' },
    { id: 'continuity', title: '现场场记', description: '担任中国日报微电影《小关没有超人》的场记。拍摄时记录镜头内容、景别、机位素材编号和对应录音，方便后期按场次核对画面和声音。',
      tags: ['场记表', '机位编号', '音画核对'], evidence: 'continuity' },
    { id: 'camera', title: '摄影与镜头分析', description: '用构图、光线和景别组织画面。在《地球上最后的照片》中练习夜景与人物拍摄，也完成过 35 页、245 条的纪录片逐镜记录。',
      tags: ['构图与用光', '景别', '运镜', '纪录片拉片'], links: [['project/nanook-shot-analysis', '查看完整拉片']], evidence: 'photography' },
    { id: 'editing', title: '剪映', description: '用于挑选素材、粗剪、调整段落节奏、添加字幕，以及按发布需要导出视频。',
      tags: ['基础剪辑', '字幕', '视频导出'] },
    { id: 'office', title: 'WPS', description: '用文字文档整理提纲、报告和资料，用表格汇总信息，再把要点编排成汇报演示稿。',
      tags: ['文档', '表格', '演示'], links: [['academic/works?format=text', '文字与汇报作品']] },
    { id: 'design', title: '可画 Canva', description: '用于制作海报、图文版面和提案页面，安排图文顺序，统一字体和配色。',
      tags: ['海报', '图文排版', '提案视觉'], links: [['project/sentencing-and-media-framing', '汇报演示稿']] },
  ] },
  { id: 'language', label: '语言技能', mark: '言', cards: [
    { id: 'english', title: '英语阅读与内容处理', description: '在中国日报新媒体中心独立完成 50 期英文网站选稿，并参与视频翻译审查。可以阅读英文研究材料，并在内容工作中核对原意和关键信息。',
      scores: true, links: [['internships', '查看中国日报工作记录']] },
    { id: 'chinese', title: '中文采编与写作', description: '在重庆广电独立撰写《晚间新闻》稿件 20 余篇，参与《走遍重庆》广播栏目策划与执行。能把采访与现场素材整理成适合播出的稿件。',
      tags: ['新闻写作', '采访整理', '广播稿件'], links: [['internships', '查看采编实践']] },
  ] },
];

const photos = [
  ['photo-1', '路灯照亮雪中的人和伞'],
  ['photo-2', '秋林里的阳光'],
  ['photo-3', '夕阳下的塔吊'],
  ['photo-4', '窗边的读书人'],
  ['photo-5', '夜色中亮起的古建筑'],
  ['photo-6', '雪幕中的街边小屋'],
];

const examples = [
  { id: 'outlines', title: '采访提纲', text: '低空飞行专题围绕航线设计与飞行安全备题，猫咖纪录片从开店经过与店主的学业安排切入。', images: [
    ['outdoor-interview', '《走遍重庆》低空飞行专题采访提纲'],
    ['cat-interview', '猫咖纪录片采访提纲'],
  ] },
  { id: 'continuity', title: '现场场记', text: '《小关没有超人》拍摄期间填写的场记表，记录了镜头与录音素材的对应关系。', images: [
    ['field-log', '《小关没有超人》现场场记表'],
  ] },
  { id: 'shot-study', title: '镜头拆解', text: '逐镜记录《北方的纳努克》的画面、景别、运镜和时长。', images: [
    ['shot-study', '《北方的纳努克》拉片记录节选'],
  ], link: ['project/nanook-shot-analysis', '查看完整拉片'] },
];

const link = ([route, label]) => `<a href="#/${escape(route)}">${escape(label)} <span aria-hidden="true">↗</span></a>`;
const ballColors = ['rose', 'lilac', 'mint', 'sand', 'lilac', 'rose', 'mint', 'rose', 'sand'];

function result(group, card, languages) {
  return `<p class="skill-result-category"><span aria-hidden="true"></span>${group.label}</p>
    <h2>${card.title}</h2><p class="skill-result-description">${card.description}</p>
    ${card.tags ? `<ul class="skill-terms" aria-label="方法与工具">${card.tags.map(tag => `<li>${tag}</li>`).join('')}</ul>` : ''}
    ${card.scores ? `<dl class="skill-scores">${languages.map(({exam, score}) => `<div><dt>${escape(exam)}</dt><dd>${escape(score)}</dd></div>`).join('')}</dl>
      <details class="skill-certificates"><summary>查看英语成绩单</summary><div class="certificate-grid">${languages.map((_, index) => certificateCard('english', index)).join('')}</div></details>` : ''}
    <div class="skill-result-links">${card.links?.map(link).join('') ?? ''}${card.evidence ? `<button type="button" data-skill-jump="${card.evidence}">查看实践样本 <span aria-hidden="true">↓</span></button>` : ''}</div>`;
}

function imageButton([name, caption], extra = '') {
  return `<button type="button" class="skill-sample-image ${extra}" data-skill-image="${name}" aria-label="放大${escape(caption)}"><img src="${asset(name)}" alt="${escape(caption)}" decoding="async" loading="lazy"></button>`;
}

function practice() {
  return `<section class="skill-practice" aria-labelledby="skill-practice-title">
    <header><h2 id="skill-practice-title">影视实践</h2><p>采访原稿、场记和镜头练习</p></header>
    <div class="skill-examples">${examples.map(example => `<article id="skill-example-${example.id}" tabindex="-1">
      <h3>${example.title}</h3><p>${example.text}</p>
      <div class="skill-example-images">${example.images.map(image => imageButton(image)).join('')}</div>
      ${example.link ? `<div class="skill-result-links">${link(example.link)}</div>` : ''}
    </article>`).join('')}</div>
    <section class="skill-photography" id="skill-example-photography" tabindex="-1" aria-labelledby="skill-photo-title">
      <h3 id="skill-photo-title">《地球上最后的照片》</h3><p>摄影作品选集</p>
      <div class="skill-photographs">${photos.map(image => imageButton(image, 'skill-photo')).join('')}</div>
    </section>
  </section>`;
}

export function skillMachinePage(profile) {
  const group = groups[0];
  return `<section class="page profile-page skill-machine-page" data-skill-machine data-skill-group="${group.id}">
    <a class="back-link" href="#/home">← 首页</a>
    <header class="skill-intro"><h1 tabindex="-1">技能工具<span aria-hidden="true">.</span></h1><p>选一个类别，抽出一张技能卡。也可以直接点选技能。</p></header>
    <div class="skill-stage">
      <div class="skill-cabinet" aria-label="技能扭蛋机">
        <div class="skill-glass" aria-hidden="true">
          <div class="skill-balls">${ballColors.map((color, i) => `<i class="skill-ball ${color}" style="--ball:${i}"></i>`).join('')}</div>
          <div class="skill-glass-glow"></div>
        </div>
        <div class="skill-cabinet-body">
          <div class="skill-cabinet-slot" aria-hidden="true"><i></i></div>
          <button class="skill-draw" type="button" data-skill-draw><span aria-hidden="true" class="skill-dial"></span><span>抽取技能球</span></button>
        </div>
      </div>
      <div class="skill-console">
        <div class="skill-groups" role="group" aria-label="技能类别">${groups.map(item => `<button type="button" data-skill-category="${item.id}" aria-pressed="${item === group}"><span aria-hidden="true">${item.mark}</span>${item.label}</button>`).join('')}</div>
        <article class="skill-result" data-skill-result>${result(group, group.cards[0], profile.languages)}</article>
        <div class="skill-card-picker" role="group" aria-label="直接点选技能" data-skill-picker>${picker(group, group.cards[0])}</div>
        <p class="skill-announcement" role="status" data-skill-status></p>
      </div>
    </div>
    ${practice()}
  </section>`;
}

function picker(group, current) {
  return group.cards.map(card => `<button type="button" data-skill-card="${card.id}" aria-pressed="${card === current}">${card.title}</button>`).join('');
}

export function mountSkillMachine(root, profile, openViewer) {
  const machine = root?.querySelector('[data-skill-machine]');
  if (!machine) return;
  const draw = machine.querySelector('[data-skill-draw]');
  const display = machine.querySelector('[data-skill-result]');
  const direct = machine.querySelector('[data-skill-picker]');
  const status = machine.querySelector('[data-skill-status]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const trays = new Map(groups.map(group => [group.id, {current: group.cards[0], seen: new Set([group.cards[0]])}]));
  const controller = new AbortController();
  let group = groups[0], timer = 0;

  function stopDraw() {
    clearTimeout(timer);
    timer = 0;
    draw.removeAttribute('aria-disabled');
    machine.classList.remove('is-drawing');
  }

  function show(card, announce = true) {
    const tray = trays.get(group.id);
    tray.current = card;
    tray.seen.add(card);
    display.innerHTML = result(group, card, profile.languages);
    for (const button of direct.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.skillCard === card.id));
    }
    status.textContent = announce ? `${group.label}，${card.title}` : '';
  }

  function changeGroup(id) {
    const next = groups.find(item => item.id === id);
    if (!next || next === group) return;
    stopDraw();
    group = next;
    machine.dataset.skillGroup = group.id;
    machine.classList.remove('has-capsule');
    for (const button of machine.querySelectorAll('[data-skill-category]')) {
      button.setAttribute('aria-pressed', String(button.dataset.skillCategory === group.id));
    }
    direct.innerHTML = picker(group, trays.get(group.id).current);
    show(trays.get(group.id).current);
  }

  function drawCard() {
    if (timer) return;
    const {current, seen} = trays.get(group.id);
    let options = group.cards.filter(card => !seen.has(card));
    if (!options.length) {
      seen.clear();
      seen.add(current);
      options = group.cards.filter(card => card !== current);
    }
    const next = options[Math.floor(Math.random() * options.length)];
    machine.classList.remove('has-capsule');
    const finish = () => {
      stopDraw();
      machine.classList.add('has-capsule');
      show(next);
      const bounds = display.getBoundingClientRect();
      if (bounds.top >= innerHeight - 90) {
        display.scrollIntoView({block: 'nearest', behavior: motion.matches ? 'instant' : 'smooth'});
      }
    };
    if (motion.matches) {
      finish();
      return;
    }
    draw.setAttribute('aria-disabled', 'true');
    machine.classList.add('is-drawing');
    status.textContent = '正在抽取技能球';
    timer = setTimeout(finish, 650);
  }

  machine.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {skillCategory, skillCard, skillJump, skillImage} = button.dataset;
    if (button === draw) drawCard();
    if (skillCategory) changeGroup(skillCategory);
    if (skillCard && !timer) {
      const card = group.cards.find(item => item.id === skillCard);
      if (card) show(card);
    }
    if (skillJump) {
      const target = machine.querySelector(`#skill-example-${skillJump}`);
      target?.focus({preventScroll: true});
      target?.scrollIntoView({block: 'start', behavior: motion.matches ? 'instant' : 'smooth'});
    }
    if (skillImage && openViewer) {
      const set = examples.find(example => example.images.some(([name]) => name === skillImage));
      const images = (set?.images || photos).map(([name, caption]) => ({src: asset(name), caption}));
      const selected = images.findIndex(image => image.src === asset(skillImage));
      if (selected >= 0) openViewer(images, selected, set?.title || '《地球上最后的照片》', {locationOnly:true});
    }
  }, {signal: controller.signal});

  return () => {
    stopDraw();
    controller.abort();
  };
}
