const home = document.getElementById('home');
const site = document.getElementById('site-content');
const windowDialog = document.getElementById('island-window');
const windowTitle = windowDialog.querySelector('h2');
const windowImage = windowDialog.querySelector('img');
const windowText = windowDialog.querySelector('[data-window-text]');
const windowEnter = windowDialog.querySelector('[data-window-enter]');
const windows = {
  academic: ['assets/challenge-cover.webp', '从传播研究、课程作品到影像创作。'],
  internships: ['assets/evidence/skill-field-log.webp', '从新闻采编到内容策划，看看我参与的项目。'],
  skills: ['assets/evidence/skill-photo-2.webp', '转一下旋钮，抽到一项具体技能。'],
  education: ['assets/education/cuc.jpg', '从重庆到北京，记录一路走过的校园。'],
  life: ['assets/travel/aosen-20261103/aosen-k0a3723-thumb.webp', '沿途的风景、校园生活和舞台记忆。'],
  contact: ['assets/profile/zhang-yulin-contact.jpg', '有想聊的作品或合作，欢迎来找我。'],
};
const labels = new Map(Array.from(home.querySelectorAll('[data-island]'), label => [label.dataset.island, label]));
let homeActive = false;
let sceneActive = false;
let scenePromise;

function updateScene() {
  const visible = homeActive && !site.inert;
  if (!scenePromise && visible && !navigator.connection?.saveData) {
    scenePromise = import('./island-scene.js?v=37.2')
      .then(({setupIslandScene}) => setupIslandScene(home, openWindow))
      .catch(error => console.warn('3D islands unavailable:', error.message));
  }
  scenePromise?.then(scene => {
    const shouldRun = homeActive && !site.inert;
    if (!scene || sceneActive === shouldRun) return;
    sceneActive = shouldRun;
    scene.setActive(shouldRun);
  });
}

function openWindow(id) {
  const entry = Object.hasOwn(windows,id) ? windows[id] : null;
  const label = labels.get(id);
  if (!homeActive || !entry || !label || windowDialog.open) return;
  const [src, description] = entry;
  const name = label.textContent.trim();
  windowDialog.dataset.windowIsland = id;
  windowTitle.textContent = name;
  windowImage.src = src;
  windowText.textContent = description;
  windowEnter.href = label.href;
  windowEnter.textContent = '进入' + name + ' ↗';
  windowDialog.showModal();
}

home.addEventListener('click', event => {
  const label = event.target.closest('[data-island]');
  if (!label || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  openWindow(label.dataset.island);
});
windowDialog.addEventListener('click', event => {
  if (event.target === windowDialog || event.target.closest('[data-window-close]')) windowDialog.close();
});

new MutationObserver(updateScene).observe(site, {attributes:true, attributeFilter:['inert']});

export function setIslandHomeActive(value) {
  homeActive = value;
  if (!homeActive && windowDialog.open) windowDialog.close();
  updateScene();
}
