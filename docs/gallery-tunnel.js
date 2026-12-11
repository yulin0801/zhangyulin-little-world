const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = value => Math.max(0, Math.min(1, value));
const stops = [.33, .65, .95];

export function galleryTunnelMarkup() {
  return `<section class="gallery-tunnel" data-gallery-tunnel aria-label="摄影展入口">
    <div class="gallery-tunnel-stage" data-tunnel-stage>
      <div class="gallery-tunnel-poster" aria-hidden="true"></div>
      <canvas data-tunnel-canvas aria-hidden="true"></canvas>
      <div class="gallery-tunnel-matte" aria-hidden="true"></div>
      <div class="gallery-tunnel-title">
        <p>张渝琳、朱莹 · 摄影展</p>
        <h2 aria-label="地球上最后的照片"><span>地球上</span><span>最后的照片</span></h2>
      </div>
      <div class="gallery-tunnel-interlude" aria-hidden="true"><span>如果明天就是最后一天</span><span>今天还想再看一眼什么？</span></div>
      <div class="gallery-tunnel-arrival" aria-hidden="true">展厅就在前方</div>
      <div class="gallery-tunnel-bar">
        <div class="gallery-tunnel-controls">
          <button type="button" class="gallery-tunnel-forward" data-tunnel-forward>走进展厅 <span aria-hidden="true">↓</span></button>
          <button type="button" class="gallery-tunnel-skip" data-gallery-room="exhibit">直接看作品</button>
        </div>
        <div class="gallery-tunnel-guide" aria-hidden="true">
          <span>滚动向前</span><i></i>
        </div>
      </div>
    </div>
  </section>`;
}

export function mountGalleryTunnel(gallery, showExhibit) {
  const root = gallery.querySelector('[data-gallery-tunnel]');
  const stage = root.querySelector('[data-tunnel-stage]');
  const canvas = root.querySelector('[data-tunnel-canvas]');
  const forward = root.querySelector('[data-tunnel-forward]');
  const pointer = {x:0, y:0};
  const listeners = new AbortController();
  const options = {passive:true, signal:listeners.signal};
  let scene;
  let progress = 0;
  let frame = 0;
  let disposed = false;
  let inView = true;

  function draw() {
    frame = 0;
    if (!scene || !inView || !root.classList.contains('has-tunnel-scene')) return;
    const span = root.offsetHeight - stage.offsetHeight;
    const inset = Number.parseFloat(getComputedStyle(stage).top) || 0;
    progress = span > 0 ? clamp((inset - root.getBoundingClientRect().top) / span) : 0;
    stage.style.setProperty('--walk-progress',progress.toFixed(3));
    stage.style.setProperty('--walk-entry',clamp(1 - progress * 5).toFixed(3));
    stage.style.setProperty('--walk-interlude',clamp(1 - Math.abs(progress - .48) * 6).toFixed(3));
    stage.style.setProperty('--walk-arrival',clamp((progress - .78) * 7).toFixed(3));
    const label = progress >= .9 ? '进入展厅' : progress > .08 ? '继续前行' : '走进展厅';
    if (forward.firstChild.nodeValue !== label + ' ') forward.firstChild.nodeValue = label + ' ';
    scene.render(progress,pointer);
  }

  function schedule() {
    if (!frame && scene && inView) frame = requestAnimationFrame(draw);
  }

  function step() {
    if (!scene || reducedMotion.matches || progress >= .9) {
      showExhibit();
      return;
    }
    const next = stops.find(stop => stop > progress + .075);
    if (!next) {
      showExhibit();
      return;
    }
    const inset = Number.parseFloat(getComputedStyle(stage).top) || 0;
    const start = scrollY + root.getBoundingClientRect().top - inset;
    window.scrollTo({top:start + (root.offsetHeight - stage.offsetHeight) * next, behavior:'smooth'});
  }

  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  });
  const size = new ResizeObserver(() => {
    scene?.resize();
    schedule();
  });
  observer.observe(stage);
  size.observe(stage);
  window.addEventListener('scroll',schedule,options);
  forward.addEventListener('click',step,options);
  stage.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse' || !scene) return;
    const box = stage.getBoundingClientRect();
    pointer.x = (event.clientX - box.left) / box.width - .5;
    pointer.y = (event.clientY - box.top) / box.height - .5;
    schedule();
  },options);
  stage.addEventListener('pointerleave',() => {
    pointer.x = pointer.y = 0;
    schedule();
  },options);

  function retireScene() {
    cancelAnimationFrame(frame);
    frame = 0;
    scene?.dispose();
    scene = undefined;
    root.classList.remove('has-tunnel-scene');
    forward.firstChild.nodeValue = '走进展厅 ';
  }

  async function prepare() {
    if (scene || reducedMotion.matches || navigator.connection?.saveData) return;
    try {
      const {createGalleryTunnel} = await import('./gallery-tunnel-scene.js?v=1.0');
      if (disposed || scene || reducedMotion.matches) return;
      const pending = createGalleryTunnel(canvas);
      scene = pending;
      await pending.ready;
      if (disposed || scene !== pending) return;
      root.classList.add('has-tunnel-scene');
      scene.resize();
      draw();
    } catch {
      if (!disposed) retireScene();
    }
  }

  canvas.addEventListener('webglcontextlost',retireScene,options);
  reducedMotion.addEventListener('change',() => {
    if (reducedMotion.matches) retireScene();
    else prepare();
  },options);
  prepare();

  return () => {
    disposed = true;
    listeners.abort();
    observer.disconnect();
    size.disconnect();
    retireScene();
  };
}
