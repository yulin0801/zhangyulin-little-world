import {galleryTunnelMarkup,mountGalleryTunnel} from './gallery-tunnel.js?v=1.0';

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
];
const otherRooms = [
  {title:'拆解所见', line:'从一格镜头到一张图表，看影像和数据怎样组织信息。', ids:['nanook-shot-analysis','two-sessions-data-visualization']},
  {title:'把观众放进画面', line:'从展览动线到动物视角，想象观看者还能站在哪里。', ids:['twenty-first-century-immersive-art','vr-wildlife-camera']},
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
export const featuredPhotography = {id:'last-day-photographs', title};

const escape = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[character]));

function print(index, eager = false, isFieldwork = false) {
  const {src,caption,size:[width,height]} = (isFieldwork ? fieldwork : photographs)[index];
  return `<figure class="gallery-print">
    <button type="button" data-gallery-photo="${index}"${isFieldwork ? ' data-gallery-fieldwork' : ''} aria-label="放大：${escape(caption)}"><img src="${src}" alt="" width="${width}" height="${height}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"></button>
    <figcaption>${escape(caption)}</figcaption>
  </figure>`;
}

function photographRoom(room, index) {
  return `<section class="gallery-room gallery-photo-room" id="gallery-${room.id}" aria-labelledby="gallery-title-${room.id}">
    <header><h3 id="gallery-title-${room.id}" tabindex="-1">${room.title}</h3><p>${room.line}</p></header>
    <div class="gallery-prints">${photographs.slice(index*6,index*6+6).map((_, position)=>print(index*6+position)).join('')}</div>
  </section>`;
}

function objectRoom(room, projects) {
  const objects = room.ids.map(id => projects.find(project => project.id === id)).filter(Boolean);
  return `<section class="gallery-room gallery-object-room"><header><h3>${room.title}</h3><p>${room.line}</p></header>
    <div class="gallery-objects">${objects.map(project=>`<article class="gallery-object">
      <a href="#/project/${project.id}" aria-label="查看${escape(project.title)}"><img src="${escape(project.previewImage)}" alt="" loading="lazy" decoding="async"></a>
      <div><p class="gallery-medium">${escape(project.type)}</p><h4>${escape(project.title)}</h4><p>${escape(project.summary)}</p><a href="#/project/${project.id}">查看原作 <span aria-hidden="true">↗</span></a></div>
    </article>`).join('')}</div></section>`;
}

export function creativeGalleryMarkup(projects) {
  return `<div class="creative-gallery" data-creative-gallery>
    ${galleryTunnelMarkup()}
    <section class="gallery-hero" id="gallery-exhibit" aria-labelledby="gallery-feature-title">
      ${print(3,true)}
      <div class="gallery-hero-copy">
        <h2 id="gallery-feature-title" tabindex="-1">在最后一天之前</h2>
        <p class="gallery-credit">张渝琳、朱莹 · 24 幅摄影作品</p>
        <p class="gallery-intro">我们用二十四张照片，留下身边仍在发生的美好瞬间。沿着冬夜的灯火走下去，可以看见一起撑伞的人、雪地里的木屋和回家的路。</p>
        <button type="button" class="gallery-enter" data-gallery-room="keepsakes">开始观展 <span aria-hidden="true">↓</span></button>
      </div>
    </section>
    <nav class="gallery-route" aria-label="摄影展导航">${rooms.map(room=>`<button type="button" data-gallery-room="${room.id}">${room.title}</button>`).join('')}<button type="button" data-gallery-room="fieldwork">冬日取景</button><button type="button" data-gallery-room="objects">创意展厅</button></nav>
    <div class="gallery-photo-wing">${rooms.map(photographRoom).join('')}
      <section class="gallery-room gallery-photo-room gallery-fieldwork" id="gallery-fieldwork" aria-labelledby="gallery-title-fieldwork">
        <header><h3 id="gallery-title-fieldwork" tabindex="-1">冬日取景</h3><p>从雪后的路、树与游乐设施之间，看看同一片风景还有哪些取景方式。</p></header>
        <div class="gallery-prints">${fieldwork.map((_,index)=>print(index,false,true)).join('')}</div>
      </section>
    </div>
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
    room.querySelector('h2,h3').focus({preventScroll:true});
    const smooth = id !== 'exhibit' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    room.scrollIntoView({behavior:smooth ? 'smooth' : 'instant'});
  }
  const unmountTunnel = mountGalleryTunnel(gallery,()=>showRoom('exhibit'));

  function onClick(event) {
    const photo = event.target.closest('[data-gallery-photo]');
    if (photo) {
      const isFieldwork = photo.hasAttribute('data-gallery-fieldwork');
      openViewer(isFieldwork ? fieldwork : photographs, Number(photo.dataset.galleryPhoto), isFieldwork ? '冬日取景' : title, {loop:true});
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
