import { paintSky } from './castle-sky.js?v=1.0';

const home=document.getElementById('home');
const stage=home.querySelector('[data-island-stage]');
const sky=home.querySelector('.castle-sky');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=false,scene,loading,timer,factory;
const site=document.getElementById('site-content');
const order=['education','academic','internships','skills','life','contact'];
const links=order.map(id=>home.querySelector('[data-island="'+id+'"]'));
const altitude=.344;
// Normalised deck positions, then scales and the angle towards the central star.
const landscape=[
  [.186,.403,.99,.30], [.492,.397,1.052,-.08], [.756,.385,1.0,-.30],
  [.23,.798,1.04,.30], [.52,.853,1.04,-.16], [.812,.777,1.02,-.32]
];
const portrait=[
  [.251,.355,.931,.26],[.737,.334,.951,-.25],[.743,.607,.914,-.21],
  [.235,.625,.919,.22],[.269,.883,.94,.16],[.747,.866,.922,-.27]
];


function layout(width,height){
  const aspect=width/height, narrow=aspect<.97;
  const h=narrow?Math.max(25.6,12.3/aspect):Math.max(19.7,19/aspect);
  const w=Math.min(h*aspect,narrow?18:34);
  const plan=narrow?portrait:landscape;
  return {narrow,h,w,plan};
}
function activate(){
  const run=active&&!site.inert;
  // Download modules during the greeting, but leave GPU initialisation and
  // shader compilation until the opening has actually left the screen.
  if(run&&factory&&!scene){
    const create=factory;
    factory=null;
    try{scene=create(home,arrive,{layout,altitude});}
    catch(error){console.warn('Using the illustrated castle map.',error);}
  }
  scene?.setActive(run);
}
new MutationObserver(activate).observe(site,{attributeFilter:['inert']});


function repaint(){
  const width=stage.clientWidth,height=stage.clientHeight;
  if(!active||!height||!width)return;
  paintSky(sky,width,height,document.documentElement.dataset.theme==='day');
  const {w,h,plan}=layout(width,height);
  const step=height/h;
  plan.forEach(([px,py,scale],i)=>{
    const x=width/2+(px-.5)*w*step;
    const y=py*height;
    const link=links[i];
    link.style.setProperty('--still-x',x+'px');
    link.style.setProperty('--still-y',(y+1.5*scale*step)+'px');
    link.style.setProperty('--still-width',(7*step*scale)+'px');
  });
}
new ResizeObserver(repaint).observe(stage);
document.addEventListener('site-theme-change',repaint);

function arrive(id) {
  if(!active)return;
  if(!reduced.matches) {
    const veil=document.createElement('div');
    veil.className='castle-dissolve';
    veil.setAttribute('aria-hidden','true');
    document.body.append(veil);
    veil.addEventListener('animationend',()=>veil.remove(),{once:true});
    setTimeout(()=>veil.remove(),700);
  }
  location.hash='/'+id;
}

// The small pre-rendered castles are also links when data saver is enabled,
// if WebGL is unavailable, and while the 3D modules are in transit.
stage.addEventListener('click',event=>{
  const a=event.target.closest('a[data-island]');
  if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||reduced.matches)return;
  event.preventDefault();
  if(timer)return;
  const rect=a.getBoundingClientRect();
  home.style.setProperty('--to-x',(rect.left+rect.width/2)+'px');
  home.style.setProperty('--to-y',(rect.top+rect.height/2-rect.width*.53)+'px');
  home.classList.add('quick-trip');
  timer=setTimeout(()=>arrive(a.dataset.island),580);
});

function cancelPreviewFlight(){
  clearTimeout(timer);
  timer=null;
  home.classList.remove('quick-trip');
}
document.addEventListener('keydown',event=>{
  if(timer&&event.key==='Escape')cancelPreviewFlight();
});

export function setIslandHomeActive(value) {
  active=value;
  if(!active)cancelPreviewFlight();
  if(active&&!loading&&!navigator.connection?.saveData){
    loading=import('./island-scene.js?v=40.0')
      .then(({setupIslandScene})=>{
        factory=setupIslandScene;
        activate();
      })
      .catch(error=>console.warn('Using the illustrated castle map.',error));
  }
  activate();
  repaint();
}
