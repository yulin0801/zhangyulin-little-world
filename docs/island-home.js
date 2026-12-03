const home = document.getElementById('home');
const enableButton = home.querySelector('[data-load-islands]');
const lightweight = matchMedia('(max-width: 740px), (pointer: coarse)').matches
  || Boolean(navigator.connection?.saveData);
let active = false;
let started;

async function startScene() {
  started ??= import('./island-scene.js?v=37.0')
    .then(({setupIslandScene}) => setupIslandScene(home))
    .catch(error => console.warn('3D islands unavailable:', error.message));
  const scene = await started;
  scene?.setActive(active);
  return scene;
}

export function setIslandHomeActive(value) {
  active = value;
  if (started || (active && !lightweight)) startScene();
}

enableButton.hidden = !lightweight;
enableButton.addEventListener('click', async () => {
  enableButton.disabled = true;
  enableButton.textContent = '正在加载 3D…';
  const scene = await startScene();
  if (!scene) {
    enableButton.textContent = '3D 暂不可用';
    return;
  }
  if (document.activeElement === enableButton) {
    home.querySelector('h1').focus({preventScroll: true});
  }
  enableButton.hidden = true;
});
