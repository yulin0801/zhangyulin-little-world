const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0,Math.min(1,value));

export function galleryTunnelMarkup(chapters) {
  return `<section class="gallery-tunnel" data-gallery-tunnel aria-label="沉浸摄影长廊">
    <div class="gallery-tunnel-stage" data-tunnel-stage>
      <div class="gallery-tunnel-poster" aria-hidden="true"></div>
      <canvas data-tunnel-canvas aria-hidden="true"></canvas>
      <div class="gallery-tunnel-matte" aria-hidden="true"></div>
      <div class="gallery-tunnel-title"><p>摄影展</p>
        <h2 aria-label="地球上最后的照片"><span>地球上</span><span>最后的照片</span></h2>
      </div>
      <p class="gallery-tunnel-arrival" aria-hidden="true">继续下滑，走进创意展厅</p>
      <div class="gallery-tunnel-chapter" data-tunnel-chapter hidden></div>
      <div class="gallery-tunnel-pair" data-tunnel-pair hidden>
        <button type="button" data-tunnel-caption data-gallery-photo="0"><span></span><i aria-hidden="true">↗</i></button>
        <button type="button" data-tunnel-caption data-gallery-photo="1"><span></span><i aria-hidden="true">↗</i></button>
      </div>
      <div class="gallery-tunnel-bar">
        <div class="gallery-tunnel-controls">
          <button type="button" class="gallery-tunnel-previous" data-tunnel-previous aria-label="上一组照片" hidden>↑</button>
          <button type="button" class="gallery-tunnel-forward" data-tunnel-forward>走进长廊 <span aria-hidden="true">↓</span></button>
          <button type="button" class="gallery-tunnel-skip" data-gallery-room="catalogue">平面图录</button>
        </div>
        <div class="gallery-tunnel-guide" data-tunnel-guide hidden>
          <select data-tunnel-jump aria-label="前往摄影章节">
            <option value="-1">选择章节</option>
            ${chapters.map((chapter,index)=>`<option value="${index}">${chapter.title}</option>`).join('')}
          </select>
          <span class="gallery-tunnel-meter" aria-hidden="true"></span>
        </div>
      </div>
    </div>
  </section>`;
}

export function mountGalleryTunnel(gallery, chapters, photographs, openCatalogue, openNextRoom) {
  const root = gallery.querySelector('[data-gallery-tunnel]');
  const stage = root.querySelector('[data-tunnel-stage]');
  const canvas = root.querySelector('[data-tunnel-canvas]');
  const forward = root.querySelector('[data-tunnel-forward]');
  const previous = root.querySelector('[data-tunnel-previous]');
  const chapterTitle = root.querySelector('[data-tunnel-chapter]');
  const pair = root.querySelector('[data-tunnel-pair]');
  const captions = [...root.querySelectorAll('[data-tunnel-caption]')];
  const guide = root.querySelector('[data-tunnel-guide]');
  const jump = root.querySelector('[data-tunnel-jump]');
  const pointer = {x:0,y:0};
  const listeners = new AbortController();
  const options = {passive:true,signal:listeners.signal};
  const stations = photographs.length/2;
  const steps = stations+1;
  root.style.setProperty('--gallery-steps',String(steps));
  let scene;
  let cursor = 0;
  let selected = -1;
  let frame = 0;
  let disposed = false;
  let inView = true;

  function updateCaptions(index) {
    if (selected === index) return;
    selected = index;
    stage.dataset.tunnelStop = index+1;
    pair.hidden = chapterTitle.hidden = index<0 || index>=stations;
    previous.hidden = index<0;
    if (pair.hidden) return;
    chapterTitle.textContent = chapters[Math.floor(index/3)].title;
    captions.forEach((button,side)=>{
      const photo = photographs[index*2+side];
      button.dataset.galleryPhoto = photo.index;
      button.toggleAttribute('data-gallery-fieldwork',photo.fieldwork===true);
      button.firstElementChild.textContent = photo.caption;
      button.setAttribute('aria-label','放大：'+photo.caption);
    });
    pair.getAnimations().forEach(animation=>animation.cancel());
    pair.animate([{opacity:.32,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'ease-out'});
  }

  function draw() {
    frame = 0;
    if (!scene || !inView || !root.classList.contains('has-tunnel-scene')) return;
    const span = root.offsetHeight-stage.offsetHeight;
    const inset = Number.parseFloat(getComputedStyle(stage).top)||0;
    const progress = span>0 ? clamp((inset-root.getBoundingClientRect().top)/span) : 0;
    cursor = progress*steps;
    updateCaptions(Math.round(cursor)-1);
    stage.style.setProperty('--walk-progress',progress.toFixed(3));
    stage.style.setProperty('--walk-entry',clamp(1-cursor*1.65).toFixed(3));
    stage.style.setProperty('--walk-arrival',clamp((cursor-stations)*1.8).toFixed(3));
    const label = cursor>=stations-.14 ? '进入创意展厅' : cursor>=.5 ? '下一组照片' : '走进长廊';
    if (forward.firstChild.nodeValue!==label+' ') forward.firstChild.nodeValue=label+' ';
    scene.render(cursor,pointer);
  }

  function schedule() {
    if (!frame && scene && inView) frame=requestAnimationFrame(draw);
  }

  function goTo(stop) {
    const inset=Number.parseFloat(getComputedStyle(stage).top)||0;
    const start=scrollY+root.getBoundingClientRect().top-inset;
    window.scrollTo({top:start+(root.offsetHeight-stage.offsetHeight)*stop/steps,behavior:'smooth'});
  }

  forward.addEventListener('click',()=>{
    if (!root.classList.contains('has-tunnel-scene')) openCatalogue();
    else if (cursor>=stations-.14) openNextRoom();
    else goTo(Math.min(stations, Math.floor(cursor+.16)+1));
  },options);
  previous.addEventListener('click',()=>goTo(Math.max(0,Math.ceil(cursor-.16)-1)),options);
  jump.addEventListener('change',()=>{
    if (Number(jump.value)>=0) goTo(Number(jump.value)*3+1);
    jump.value='-1';
  },options);

  const observer = new IntersectionObserver(([entry])=>{
    inView=entry.isIntersecting;
    schedule();
  });
  const size = new ResizeObserver(()=>{
    scene?.resize();
    schedule();
  });
  observer.observe(stage);
  size.observe(stage);
  window.addEventListener('scroll',schedule,options);
  stage.addEventListener('pointermove',event=>{
    if (event.pointerType!=='mouse' || !scene) return;
    const box=stage.getBoundingClientRect();
    pointer.x=(event.clientX-box.left)/box.width-.5;
    pointer.y=(event.clientY-box.top)/box.height-.5;
    schedule();
  },options);
  stage.addEventListener('pointerleave',()=>{
    pointer.x=pointer.y=0;
    schedule();
  },options);

  function retireScene() {
    cancelAnimationFrame(frame);
    frame=0;
    scene?.dispose();
    scene=undefined;
    root.classList.remove('has-tunnel-scene');
    gallery.classList.remove('has-gallery-walk');
    guide.hidden=true;
    updateCaptions(-1);
    stage.style.removeProperty('--walk-entry');
    stage.style.removeProperty('--walk-arrival');
    forward.firstChild.nodeValue='走进长廊 ';
  }

  async function prepare() {
    if (scene || reducedMotion.matches || navigator.connection?.saveData) return;
    try {
      const {createGalleryTunnel}=await import('./gallery-tunnel-scene.js?v=2.0');
      if (disposed || scene || reducedMotion.matches) return;
      const pending=createGalleryTunnel(canvas,photographs,schedule);
      scene=pending;
      await pending.ready;
      if (disposed || scene!==pending) return;
      root.classList.add('has-tunnel-scene');
      gallery.classList.add('has-gallery-walk');
      guide.hidden=false;
      scene.resize();
      draw();
    } catch {
      if (!disposed) retireScene();
    }
  }

  canvas.addEventListener('webglcontextlost',retireScene,options);
  reducedMotion.addEventListener('change',()=>{
    if (reducedMotion.matches) retireScene();
    else prepare();
  },options);
  prepare();

  return ()=>{
    disposed=true;
    listeners.abort();
    observer.disconnect();
    size.disconnect();
    retireScene();
  };
}
