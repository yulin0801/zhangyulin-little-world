const home = document.getElementById('home');
const site = document.getElementById('site-content');
let homeActive = false;
let sceneActive = false;
let scenePromise;

function updateScene() {
  const visible = homeActive && !site.inert;
  if (!scenePromise && visible && !navigator.connection?.saveData) {
    scenePromise = import('./island-scene.js?v=37.0')
      .then(({setupIslandScene}) => setupIslandScene(home))
      .catch(error => console.warn('3D islands unavailable:', error.message));
  }
  scenePromise?.then(scene => {
    const shouldRun = homeActive && !site.inert;
    if (!scene || sceneActive === shouldRun) return;
    sceneActive = shouldRun;
    scene.setActive(shouldRun);
  });
}

new MutationObserver(updateScene).observe(site, {attributes:true, attributeFilter:['inert']});

export function setIslandHomeActive(value) {
  homeActive = value;
  updateScene();
}
