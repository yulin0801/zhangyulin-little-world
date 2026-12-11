import {galleryTunnelMarkup,mountGalleryTunnel} from './gallery-tunnel.js?v=3.0';

const title = '地球上最后的照片';
const captions = [
  '末日墙绘，永不褪色的极致浪漫',
  '收到的牵挂，寄不出去的思念',
  '欢乐超载，童年的梦又要驶向远方',
  '雪一刻不停，我就还会与你共执伞',
  '游乐园里，既然玩耍，何不沉浸？',
  '孩子，我多想把我知道的全都教与你',
  '夜深了，天空纯粹，世界沉静',
  '枫叶杂着赭尽橡叶，一路艳烧至天边',
  '感谢你们在，身处寒冬也倍感温暖',
  '摊位简易，烤肠暖心，今天多买几根吧',
  '微笑，跨越年龄的隔阂，简单却温暖',
  '相机可以定格瞬间，我也愿意感受当下',
  '工程没有竣工日期，余晖下是缺憾的美',
  '远树近雪，湖冰懒鸭，宁静如平常',
  '沉思的背影似孤独，身后，却绿意盎然',
  '砚炬学海，最后一刻临窗，窥世界一瞥',
  '我想将时间暂停，遍历祖国风光',
  '我穿过洞穴，窥见天地的广阔',
  '雪地，寂静的树干。木屋，欢腾的人们',
  '“羁绊”，是父与子，是路灯下的你追我赶',
  '聚光灯亮，我们再唱一曲',
  '结束一天的劳累，回家之路熟悉漫长',
  '夜幕降临，城市之韵在灯海中流淌',
  '我不知道明天怎样，但当下请保持快乐吧',
];
const rooms = [
  {id:'keepsakes', title:'要带走的牵挂', line:'墙上的画、寄出的信，以及还在往前走的童年。'},
  {id:'daylight', title:'寒冬里的暖意', line:'夜色与秋叶之间，是还愿意停下来相望的人。'},
  {id:'gaze', title:'在世界的边缘眺望', line:'循着夕阳、湖面和岩壁，让视线向远处展开。'},
  {id:'returning', title:'灯亮以后', line:'木屋、舞台和回家的路，都在黑夜里亮起来。'},
  {id:'fieldwork', title:'冬日取景', line:'从雪后的路、树与游乐设施之间，看看同一片风景还有哪些取景方式。'},
];
const otherRooms = [
  {mode:'archive', title:'拆解所见', line:'从一格镜头到一张图表，看影像和数据怎样组织信息。', ids:['nanook-shot-analysis','two-sessions-data-visualization']},
  {mode:'projection', title:'把观众放进画面', line:'从展览动线到动物视角，想象观看者还能站在哪里。', ids:['twenty-first-century-immersive-art','vr-wildlife-camera']},
];
const dataCharts = [
  {src:'gallery-chart-proposals.webp',caption:'2021—2025 年提案数量对比',width:1560,height:1185},
  {src:'gallery-chart-themes.webp',caption:'政府工作报告主题树状图',width:1481,height:1428},
  {src:'gallery-chart-keywords.webp',caption:'政府工作报告高频词词云',width:1268,height:780},
];
const sizes = [
  [1440,1080],[1267,844],[952,1440],[952,1269],[1267,844],[1255,836],
  [844,1267],[665,1440],[960,1440],[962,1440],[1267,844],[1267,844],
  [1267,844],[844,1267],[1267,847],[844,1267],[844,1267],[844,1267],
  [1267,844],[1267,844],[844,1267],[844,1267],[1267,844],[1267,844],
];
const photographs = captions.map((caption, index) => ({
  caption, src:`assets/lastday-${String(index + 1).padStart(2,'0')}.jpg`, size:sizes[index],
}));
const fieldwork = ['旋转木马','雪后小径','红衣与长廊','镜头前的雪林','游乐园的彩色车厢','冬日林间'].map((caption,index)=>({
  caption, src:`assets/lastday-field-${String(index + 1).padStart(2,'0')}.jpg`, size:index === 3 ? [800,1200] : [1200,800],
}));
const corridor = [...photographs.map((photo,index)=>({...photo,index})), ...fieldwork.map((photo,index)=>({...photo,index,fieldwork:true}))];
export const featuredPhotography = {id:'last-day-photographs', title};

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function print(index, isFieldwork) {
  const {src,caption,size:[width,height]} = (isFieldwork ? fieldwork : photographs)[index];
  return `<figure class="gallery-print">
    <button type="button" data-gallery-photo="${index}"${isFieldwork ? ' data-gallery-fieldwork' : ''} aria-label="放大：${escape(caption)}"><img src="${src}" alt="" width="${width}" height="${height}" loading="lazy" decoding="async"></button>
    <figcaption>${escape(caption)}</figcaption>
  </figure>`;
}

function photographRoom(room, index) {
  const isFieldwork = room.id==='fieldwork';
  const first = isFieldwork ? 0 : index*6;
  return `<section class="gallery-room gallery-photo-room${isFieldwork ? ' gallery-fieldwork' : ''}" id="gallery-${room.id}" aria-labelledby="gallery-title-${room.id}">
    <header><h3 id="gallery-title-${room.id}" tabindex="-1">${room.title}</h3><p>${room.line}</p></header>
    <div class="gallery-prints">${(isFieldwork ? fieldwork : photographs).slice(first,first+6).map((_,position)=>print(first+position,isFieldwork)).join('')}</div>
  </section>`;
}

function displayedWork(project) {
  if (project.id==='two-sessions-data-visualization') {
    return `<div class="gallery-chart-display" aria-label="数据可视化作品截图">
      ${dataCharts.map(({src,caption,width,height},index)=>`<figure>
        <button type="button" data-gallery-chart="${index}" aria-label="放大：${escape(caption)}"><img src="${src}" alt="" width="${width}" height="${height}" loading="lazy" decoding="async"></button>
        <figcaption>${escape(caption)}</figcaption>
      </figure>`).join('')}
    </div>`;
  }
  const src=project.id==='nanook-shot-analysis' ? 'assets/evidence/skill-shot-study.webp' : project.previewImage;
  return `<a href="#/project/${project.id}" class="gallery-object-art" aria-label="查看${escape(project.title)}"><img src="${escape(src)}" alt="" loading="lazy" decoding="async"></a>`;
}

function objectRoom(room, projects) {
  const objects = room.ids.map(id => projects.find(project => project.id === id)).filter(Boolean);
  const projection = room.mode==='projection';
  return `<section class="gallery-room gallery-object-room gallery-object-room-${room.mode}"><header><h3>${room.title}</h3><p>${room.line}</p></header>
    ${projection ? `<div class="gallery-projection-selector" role="group" aria-label="选择展品">${objects.map((project,index)=>`<button data-gallery-screen="${project.id}" type="button" aria-pressed="${index===0}">${escape(project.tag)}</button>`).join('')}</div>` : ''}
    <div class="gallery-objects">${objects.map((project,index)=>`<article class="gallery-object"${projection ? ` data-gallery-projection="${project.id}"${index ? ' hidden' : ''}` : ''}>
      ${displayedWork(project)}
      <div class="gallery-object-copy"><p class="gallery-medium">${escape(project.type)}</p><h4>${escape(project.title)}</h4><p>${escape(project.summary)}</p><a href="#/project/${project.id}">查看原作 <span aria-hidden="true">↗</span></a></div>
    </article>`).join('')}</div></section>`;
}

export function creativeGalleryMarkup(projects) {
  return `<div class="creative-gallery" data-creative-gallery>
    ${galleryTunnelMarkup()}
    <section class="gallery-catalogue" id="gallery-catalogue" aria-labelledby="gallery-catalogue-title">
      <div class="gallery-catalogue-heading"><h2 id="gallery-catalogue-title" tabindex="-1">摄影图录</h2>
        <button class="gallery-back-tunnel" type="button" data-gallery-back-tunnel>返回长廊 ↑</button></div>
      <div class="gallery-photo-wing">${rooms.map(photographRoom).join('')}</div>
    </section>
    <section class="gallery-wing" id="gallery-objects" aria-labelledby="gallery-title-objects">
      <header class="gallery-wing-lead"><h2 id="gallery-title-objects" tabindex="-1">创意展厅</h2><p>沿着照片里的视线走下去，从记录眼前的世界到重新设计观看的方式。</p></header>
      ${otherRooms.map(room=>objectRoom(room,projects)).join('')}
    </section>
  </div>`;
}

export function mountCreativeGallery(view, openViewer) {
  const gallery = view.querySelector('[data-creative-gallery]');
  if (!gallery) return;

  function showRoom(id) {
    const room = document.getElementById('gallery-' + id);
    if (id==='catalogue') room.classList.add('is-open');
    room.querySelector('h2,h3').focus({preventScroll:true});
    const smooth = id !== 'catalogue' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    room.scrollIntoView({behavior:smooth ? 'smooth' : 'instant'});
  }
  const unmountTunnel = mountGalleryTunnel(gallery,rooms,corridor,()=>showRoom('catalogue'));

  function onClick(event) {
    const chart=event.target.closest('[data-gallery-chart]');
    if (chart) {
      openViewer(dataCharts,Number(chart.dataset.galleryChart),'两会数据可视化',{loop:true});
      return;
    }
    const photo = event.target.closest('[data-gallery-photo]');
    if (photo) {
      const isFieldwork = photo.hasAttribute('data-gallery-fieldwork');
      openViewer(isFieldwork ? fieldwork : photographs, Number(photo.dataset.galleryPhoto), isFieldwork ? '冬日取景' : title, {loop:true});
      return;
    }
    const screen = event.target.closest('[data-gallery-screen]');
    if (screen) {
      const room = screen.closest('.gallery-object-room');
      const id = screen.dataset.galleryScreen;
      for (const button of room.querySelectorAll('[data-gallery-screen]')) button.setAttribute('aria-pressed',String(button===screen));
      for (const object of room.querySelectorAll('[data-gallery-projection]')) object.hidden = object.dataset.galleryProjection!==id;
      return;
    }
    if (event.target.closest('[data-gallery-back-tunnel]')) {
      const back = gallery.querySelector('[data-tunnel-open]');
      gallery.querySelector('.gallery-catalogue').classList.remove('is-open');
      back.focus({preventScroll:true});
      back.closest('[data-gallery-tunnel]').scrollIntoView({behavior:'instant'});
      return;
    }
    const control = event.target.closest('[data-gallery-room]');
    if (!control) return;
    showRoom(control.dataset.galleryRoom);
  }

  gallery.addEventListener('click',onClick);
  return () => {
    unmountTunnel();
    gallery.removeEventListener('click',onClick);
  };
}
