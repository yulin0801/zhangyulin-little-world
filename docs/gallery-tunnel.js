const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0,Math.min(1,value));

export function galleryTunnelMarkup() {
  const title = `<div class="gallery-tunnel-title"><p>摄影展</p>
    <h2 aria-label="地球上最后的照片"><span>地球上</span><span>最后的照片</span></h2>
  </div>`;
  return `<section class="gallery-tunnel" data-gallery-tunnel aria-label="沉浸摄影长廊">
    <div class="gallery-tunnel-cover gallery-tunnel-stage">
      <div class="gallery-tunnel-poster" aria-hidden="true"></div>
      <div class="gallery-tunnel-matte" aria-hidden="true"></div>
      ${title}
      <div class="gallery-tunnel-bar">
        <div class="gallery-tunnel-controls">
          <button type="button" class="gallery-tunnel-forward" data-tunnel-open aria-haspopup="dialog">走进长廊 <span aria-hidden="true">↗</span></button>
          <button type="button" class="gallery-tunnel-skip" data-gallery-room="catalogue">平面图录</button>
        </div>
      </div>
    </div>
    <dialog class="gallery-tunnel-dialog" data-tunnel-dialog aria-label="地球上最后的照片 · 摄影长廊">
      <div class="gallery-tunnel-stage" data-tunnel-stage>
        <div class="gallery-tunnel-poster" aria-hidden="true"></div>
        <canvas data-tunnel-canvas aria-hidden="true"></canvas>
        <div class="gallery-tunnel-matte" aria-hidden="true"></div>
        <button type="button" class="gallery-tunnel-exit" data-tunnel-exit autofocus>离开长廊 <span aria-hidden="true">×</span></button>
        <div class="gallery-tunnel-title" aria-hidden="true"><p>摄影展</p>
          <h2><span>地球上</span><span>最后的照片</span></h2>
        </div>
        <p class="gallery-tunnel-arrival" data-tunnel-arrival hidden>已到出口，离开长廊后可继续下滑看其他展厅。</p>
        <div class="gallery-tunnel-chapter" data-tunnel-chapter hidden></div>
        <div class="gallery-tunnel-pair" data-tunnel-pair hidden>
          <button type="button" data-tunnel-caption data-gallery-photo="0"><span></span><i aria-hidden="true">↗</i></button>
          <button type="button" data-tunnel-caption data-gallery-photo="1"><span></span><i aria-hidden="true">↗</i></button>
        </div>
        <div class="gallery-tunnel-bar">
          <div class="gallery-tunnel-controls">
            <button type="button" class="gallery-tunnel-previous" data-tunnel-previous aria-label="上一组照片" hidden>↑</button>
            <button type="button" class="gallery-tunnel-forward" data-tunnel-forward disabled>下一组照片 <span aria-hidden="true">↓</span></button>
          </div>
          <div class="gallery-tunnel-guide">
            <span data-tunnel-hint>滚动或上下滑动，一次看一组</span>
            <span class="gallery-tunnel-meter" data-tunnel-meter role="progressbar" aria-label="长廊观展进度" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></span>
          </div>
        </div>
      </div>
    </dialog>
  </section>`;
}

export function mountGalleryTunnel(gallery, chapters, photographs, openCatalogue) {
  const root = gallery.querySelector('[data-gallery-tunnel]');
  const dialog = root.querySelector('[data-tunnel-dialog]');
  const stage = root.querySelector('[data-tunnel-stage]');
  const canvas = root.querySelector('[data-tunnel-canvas]');
  const entrance = root.querySelector('[data-tunnel-open]');
  const forward = root.querySelector('[data-tunnel-forward]');
  const previous = root.querySelector('[data-tunnel-previous]');
  const chapterTitle = root.querySelector('[data-tunnel-chapter]');
  const pair = root.querySelector('[data-tunnel-pair]');
  const arrival = root.querySelector('[data-tunnel-arrival]');
  const hint = root.querySelector('[data-tunnel-hint]');
  const meter = root.querySelector('[data-tunnel-meter]');
  const captions = [...root.querySelectorAll('[data-tunnel-caption]')];
  const pointer = {x:0,y:0};
  const listeners = new AbortController();
  const options = {passive:true,signal:listeners.signal};
  const stations = photographs.length/2;
  const last = stations+1;
  let scene;
  let sceneReady = false;
  let load;
  let cursor = 0;
  let destination = 0;
  let selected = -1;
  let transition;
  let gesture;
  let frame = 0;
  let disposed = false;
  let unavailable = false;
  let wheelTime = -Infinity;
  let wheelDirection = 0;
  let wheelDistance = 0;
  let usedWheelGesture = false;

  function updateCaptions(index) {
    if (selected===index) return;
    selected=index;
    stage.dataset.tunnelStop=index+1;
    pair.hidden=chapterTitle.hidden=index<0 || index>=stations;
    if (pair.hidden) return;
    chapterTitle.textContent=chapters[Math.floor(index/3)].title;
    captions.forEach((button,side)=>{
      const photo=photographs[index*2+side];
      button.dataset.galleryPhoto=photo.index;
      button.toggleAttribute('data-gallery-fieldwork',photo.fieldwork===true);
      button.firstElementChild.textContent=photo.caption;
      button.setAttribute('aria-label','放大：'+photo.caption);
    });
    pair.getAnimations().forEach(animation=>animation.cancel());
    pair.animate([{opacity:.36,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:190,easing:'ease-out'});
  }

  function draw(now) {
    frame=0;
    if (!scene || !dialog.open || !dialog.classList.contains('is-tunnel-ready')) return;
    if (transition) {
      const elapsed=clamp((now-transition.started)/560);
      const eased=elapsed*elapsed*(3-2*elapsed);
      cursor=transition.from+(destination-transition.from)*eased;
      if (elapsed===1) transition=undefined;
    }
    updateCaptions(Math.round(cursor)-1);
    stage.style.setProperty('--walk-progress',(cursor/last).toFixed(3));
    stage.style.setProperty('--walk-entry',clamp(1-cursor*1.65).toFixed(3));
    arrival.hidden=cursor<last-.36;
    scene.render(cursor,pointer);
    if (transition) schedule();
  }

  function schedule() {
    if (!frame && scene && dialog.open) frame=requestAnimationFrame(draw);
  }

  function step(direction) {
    if (!dialog.classList.contains('is-tunnel-ready')) return;
    const next=Math.max(0,Math.min(last,destination+direction));
    if (next===destination) return;
    destination=next;
    transition={from:cursor,started:performance.now()};
    previous.hidden=next===0;
    forward.firstChild.nodeValue=next===last ? '离开长廊 ' : '下一组照片 ';
    meter.setAttribute('aria-valuenow',String(Math.round(next/last*100)));
    schedule();
  }

  function onWheel(event) {
    if (event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    const direction=Math.sign(event.deltaY);
    if (!direction || Math.abs(event.deltaY)<Math.abs(event.deltaX)) return;
    if (event.timeStamp-wheelTime>155 || direction!==wheelDirection) {
      wheelDistance=0;
      usedWheelGesture=false;
    }
    wheelTime=event.timeStamp;
    wheelDirection=direction;
    wheelDistance+=Math.abs(event.deltaY)*(event.deltaMode===1 ? 16 : event.deltaMode===2 ? stage.clientHeight : 1);
    if (usedWheelGesture || wheelDistance<32) return;
    usedWheelGesture=true;
    step(direction);
  }

  dialog.addEventListener('wheel',onWheel,{passive:false,signal:listeners.signal});
  dialog.addEventListener('keydown',event=>{
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (['ArrowDown','PageDown','ArrowUp','PageUp'].includes(event.key)) {
      event.preventDefault();
      if (!event.repeat) step(event.key==='ArrowDown'||event.key==='PageDown' ? 1 : -1);
    }
  },{signal:listeners.signal});
  stage.addEventListener('pointerdown',event=>{
    if (event.pointerType==='touch' && event.isPrimary && !event.target.closest('button')) {
      gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
      stage.setPointerCapture(event.pointerId);
    }
  },options);
  stage.addEventListener('pointerup',event=>{
    if (gesture?.id!==event.pointerId) return;
    const distance=gesture.y-event.clientY;
    const sideways=gesture.x-event.clientX;
    gesture=undefined;
    if (Math.abs(distance)>35 && Math.abs(distance)>Math.abs(sideways)) step(Math.sign(distance));
  },options);
  stage.addEventListener('pointercancel',()=>{gesture=undefined;},options);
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
  forward.addEventListener('click',()=>destination===last ? dialog.close() : step(1),options);
  previous.addEventListener('click',()=>step(-1),options);
  root.querySelector('[data-tunnel-exit]').addEventListener('click',()=>dialog.close(),options);
  dialog.addEventListener('close',()=>{
    cancelAnimationFrame(frame);
    frame=0;
    gesture=undefined;
  },options);

  function renderReady() {
    if (disposed || !sceneReady || !dialog.open) return;
    dialog.classList.add('is-tunnel-ready');
    forward.disabled=false;
    hint.textContent='滚动或上下滑动，一次看一组';
    scene.resize();
    schedule();
  }

  function useCatalogue() {
    if (dialog.open) dialog.close();
    openCatalogue();
  }

  async function prepare() {
    if (unavailable || scene || reducedMotion.matches || navigator.connection?.saveData) return;
    try {
      const {createGalleryTunnel}=await import('./gallery-tunnel-scene.js?v=2.0');
      if (disposed || scene || reducedMotion.matches) return;
      const pending=createGalleryTunnel(canvas,photographs,schedule);
      scene=pending;
      await pending.ready;
      if (disposed || scene!==pending) return;
      sceneReady=true;
      if (reducedMotion.matches) return;
      gallery.classList.add('has-gallery-walk');
      renderReady();
    } catch {
      if (disposed) return;
      unavailable=true;
      scene?.dispose();
      scene=undefined;
      sceneReady=false;
      if (dialog.open) useCatalogue();
    }
  }

  entrance.addEventListener('click',()=>{
    if (unavailable || reducedMotion.matches || navigator.connection?.saveData) {
      openCatalogue();
      return;
    }
    dialog.showModal();
    transition=undefined;
    cursor=destination=0;
    wheelTime=-Infinity;
    updateCaptions(-1);
    previous.hidden=true;
    arrival.hidden=true;
    forward.firstChild.nodeValue='下一组照片 ';
    meter.setAttribute('aria-valuenow','0');
    if (gallery.classList.contains('has-gallery-walk')) renderReady();
    else {
      hint.textContent='正在打开长廊…';
      load??=prepare();
    }
  },options);

  const size=new ResizeObserver(()=>{
    if (dialog.open && dialog.classList.contains('is-tunnel-ready')) {
      scene?.resize();
      schedule();
    }
  });
  size.observe(stage);
  canvas.addEventListener('webglcontextlost',()=>{
    unavailable=true;
    gallery.classList.remove('has-gallery-walk');
    if (dialog.open) useCatalogue();
  },options);
  reducedMotion.addEventListener('change',()=>{
    if (reducedMotion.matches) {
      gallery.classList.remove('has-gallery-walk');
      if (dialog.open) useCatalogue();
    } else if (sceneReady && !unavailable) {
      gallery.classList.add('has-gallery-walk');
    } else {
      load=prepare();
    }
  },options);
  load=prepare();

  return ()=>{
    disposed=true;
    listeners.abort();
    size.disconnect();
    cancelAnimationFrame(frame);
    if (dialog.open) dialog.close();
    scene?.dispose();
  };
}
