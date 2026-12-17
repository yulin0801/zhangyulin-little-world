const tracks = [
  {file: 'bgm-sweet-nothing', title: 'Sweet Nothing', artist: 'Taylor Swift'},
  {file: 'bgm-betty', title: 'betty', artist: 'Taylor Swift'},
  {file: 'bgm-zai-jing-tao-hai-lang-li', title: '在惊涛骇浪里', artist: '汪苏泷'},
  {file: 'bgm-time-machine', title: '寄往未来的信', artist: '银河快递'},
  {file: 'bgm-yuan-yu-chou', title: '愿与愁', artist: '林俊杰'},
  {file: 'bgm-hai-kuo-tian-kong', title: '海阔天空', artist: 'Beyond'},
  {file: 'bgm-yao-yuan-de-ge', title: '遥远的歌', artist: '刘惜君'}
];

function shuffleCycle(available, previous) {
  const next = [...available];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  if (next.length > 1 && next[0] === previous) {
    const j = 1 + Math.floor(Math.random() * (next.length - 1));
    [next[0], next[j]] = [next[j], next[0]];
  }
  return next;
}

function mountMusic() {
  if (document.getElementById('site-music')) return;

  let home, content;
  const host = document.createElement('div');
  host.className = 'music-home-group';
  const player = document.createElement('div');
  player.id = 'site-music';
  player.className = 'site-music';
  player.setAttribute('role', 'group');
  player.setAttribute('aria-label', '背景音乐');
  player.innerHTML = `<span class="music-note" aria-hidden="true">♫</span>
    <span class="music-title" data-music-title><span class="music-title-strip"><span class="music-title-text"></span><span class="music-title-repeat" aria-hidden="true"></span></span></span>
    <button type="button" data-music-toggle aria-label="播放背景音乐"><span class="music-start" aria-hidden="true">轻触播放音乐</span><span class="music-symbol" aria-hidden="true"></span></button>
    <button type="button" data-music-next aria-label="下一首背景音乐" title="下一首背景音乐"><span class="music-skip" aria-hidden="true"></span></button>`;
  const title = player.querySelector('[data-music-title]');
  const titleStrip = title.firstElementChild;
  const titleText = title.querySelector('.music-title-text');
  const titleRepeat = title.querySelector('.music-title-repeat');
  const toggle = player.querySelector('[data-music-toggle]');
  const nextButton = player.querySelector('[data-music-next]');


  // The opening animation temporarily makes #site-content inert. Keep the
  // same controls available above it, then dock them next to the home link.
  function placeControls() {
    const floating = !home || content?.inert || document.body.dataset.view === 'home' || !document.body.dataset.view;
    const parent = floating ? document.body : host;
    if (player.parentNode !== parent) parent.append(player);
    player.classList.toggle('music-floating', floating);
  }
  function measureTitle() {
    if (!title.isConnected) return;
    const available = title.getBoundingClientRect().width;
    const width = titleText.getBoundingClientRect().width;
    const overflowing = available > 0 && width > available + 0.25;
    title.classList.toggle('music-title-scrolling', overflowing);
    if (overflowing) {
      title.style.setProperty('--music-title-duration', ((width + 18) / 22 + 1).toFixed(2) + 's');
    }
  }
  const audio = document.createElement('audio');
  audio.id = 'site-bgm-audio';
  audio.preload = 'auto';
  audio.muted = false;
  audio.volume = 0.24;
  audio.hidden = true;
  audio.setAttribute('playsinline', '');

  let current = null;
  let queue = [];
  let wantsMusic = true;
  let request = 0;
  let pending = false;
  let blocked = false;
  let hasForeground = false;
  let exhausted = false;
  const failed = new Set();
  let useAAC = !!audio.canPlayType('audio/mp4; codecs="mp4a.40.2"');

  function render() {
    const state = exhausted ? 'error' : !wantsMusic ? 'paused' : hasForeground ? 'foreground' : blocked ? 'blocked' : pending || audio.paused ? 'loading' : 'playing';
    const action = {error: '重试背景音乐', paused: '播放背景音乐', blocked: '播放背景音乐', foreground: '取消自动恢复背景音乐', loading: '暂停背景音乐', playing: '暂停背景音乐'}[state];
    player.dataset.state = state;
    toggle.setAttribute('aria-label', action);
    const waiting = '轻触页面即可播放背景音乐。';
    if (state === 'blocked') toggle.setAttribute('aria-description', waiting);
    else toggle.removeAttribute('aria-description');
    toggle.title = state === 'blocked' ? action + '（' + waiting + '）' : action;
  }

  function suspend() {
    request++;
    pending = false;
    audio.autoplay = false;
    audio.pause();
    render();
  }

  function skipFailed() {
    if (exhausted || !current || failed.has(current)) return;
    if (useAAC) {
      useAAC = false;
      request++;
      pending = false;
      if (wantsMusic && !hasForeground) play();
      return;
    }
    failed.add(current);
    advance();
  }

  async function play(fromGesture = false) {
    if (!wantsMusic || hasForeground || exhausted || (pending && !fromGesture)) return;
    const attempt = ++request;
    audio.autoplay = true;
    audio.preload = 'auto';
    const source = new URL(useAAC ? './' + current.file + '.m4a' : './assets/' + current.file + '.mp3', document.baseURI).href;
    if (audio.src !== source) audio.src = source;
    blocked = false;
    pending = true;
    render();
    try {
      await audio.play();
    } catch (error) {
      if (attempt !== request) return;
      if (error.name === 'NotSupportedError' || audio.error) {
        skipFailed();
        return;
      }
      // A real pointer or keyboard activation may be required by this browser.
      blocked = true;
    } finally {
      if (attempt === request) {
        pending = false;
        render();
      }
    }
  }

  function advance() {
    request++;
    pending = false;
    blocked = false;
    const available = tracks.filter(track => !failed.has(track));
    if (!available.length) {
      exhausted = true;
      suspend();
      return;
    }
    if (!queue.length) queue = shuffleCycle(available, current);
    current = queue.shift();
    titleText.textContent = current.title;
    titleRepeat.dataset.copy = current.title;
    title.title = current.title + ' · ' + current.artist;
    measureTitle();
    if (titleStrip.isConnected) for (const animation of titleStrip.getAnimations()) animation.currentTime = 0;
    render();
    if (wantsMusic && !hasForeground) play();
  }

  function resetFailed() {
    failed.clear();
    queue = [];
    exhausted = false;
  }

  toggle.addEventListener('click', () => {
    if (exhausted) {
      resetFailed();
      wantsMusic = true;
      advance();
    } else if (!wantsMusic || blocked) {
      wantsMusic = true;
      play(true);
    } else {
      wantsMusic = false;
      blocked = false;
      suspend();
    }
  });
  nextButton.addEventListener('click', () => {
    if (exhausted) resetFailed();
    advance();
  });

  function retryOnGesture(event) {
    if (!event.isTrusted || !wantsMusic || hasForeground || exhausted) return;
    if (!blocked && !(pending && audio.paused)) return;
    if (event.type === 'keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey || ['Shift', 'Control', 'Alt', 'Meta', 'Escape'].includes(event.key))) return;
    if (event.target.closest?.('[data-music-toggle], [data-music-next], audio, video')) return;
    if (event.type === 'pointerdown' && event.pointerType !== 'mouse') return;
    play(true);
  }
  for (const type of ['pointerdown', 'mousedown', 'pointerup', 'touchend', 'click', 'keydown']) {
    document.addEventListener(type, retryOnGesture, {capture: true, passive: true});
  }
  // Some in-app browsers finish initializing media after the initial play request.
  document.addEventListener('WeixinJSBridgeReady', () => {
    if (blocked && audio.paused) play();
  }, {once: true});
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && blocked) play();
  });

  audio.addEventListener('ended', () => { if (audio.ended) advance(); });
  audio.addEventListener('error', () => { if (audio.error) skipFailed(); });
  audio.addEventListener('playing', () => {
    if (!wantsMusic || hasForeground || exhausted) {
      suspend();
      return;
    }
    blocked = false;
    render();
  });
  audio.addEventListener('pause', () => {
    // Also reflect a pause sent by the operating system's media controls.
    if (audio.paused && wantsMusic && !hasForeground && !pending && !audio.ended && !audio.error && !blocked && !exhausted && audio.readyState >= 2) {
      wantsMusic = false;
      audio.autoplay = false;
    }
    render();
  });

  // Yield the speaker to a playing portfolio audio or video. The HTML audio
  // element for background music lives outside the routed content.
  function checkForeground() {
    const active = [...document.querySelectorAll('audio, video')].some(media => media !== audio && !media.paused && !media.ended && !media.muted && media.volume > 0);
    if (hasForeground === active) return;
    hasForeground = active;
    if (active) suspend();
    else if (wantsMusic) play();
    else render();
  }
  for (const type of ['play', 'pause', 'ended', 'volumechange', 'emptied']) {
    document.addEventListener(type, event => {
      if (event.target instanceof HTMLMediaElement && event.target !== audio) checkForeground();
    }, true);
  }
  // This script runs first, in <head>. Start a single track immediately,
  // without waiting for the DOM, styles, intro or scene modules.
  advance();

  function attachPlayer() {
    home = document.querySelector('.site-header .wordmark');
    content = document.getElementById('site-content');
    if (home) {
      home.before(host);
      host.append(home);
    }
    document.body.append(audio);
    placeControls();
    measureTitle();
    const titleSizes = new ResizeObserver(measureTitle);
    titleSizes.observe(title);
    titleSizes.observe(titleText);
    const placement = new MutationObserver(placeControls);
    placement.observe(document.body, {attributes: true, attributeFilter: ['data-view']});
    if (content) placement.observe(content, {attributes: true, attributeFilter: ['inert']});

    const routedView = document.getElementById('page-view');
    if (routedView) {
      new MutationObserver(records => {
        for (const record of records) {
          for (const node of record.removedNodes) {
            if (!(node instanceof Element) || node.isConnected) continue;
            const media = node.matches('audio, video') ? [node] : node.querySelectorAll('audio, video');
            for (const item of media) if (!item.paused) item.pause();
          }
        }
        checkForeground();
      }).observe(routedView, {childList: true});
    }
  }
  if (document.readyState === 'loading') {
    // 'interactive' precedes deferred modules and DOMContentLoaded.
    document.addEventListener('readystatechange', attachPlayer, {once: true});
  } else {
    attachPlayer();
  }
}

mountMusic();
