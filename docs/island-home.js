const home=document.getElementById('home');
const stage=home.querySelector('[data-island-stage]');
const sky=home.querySelector('.room-backdrop');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=false,scene,loading,timer,factory;
const site=document.getElementById('site-content');
const order=['education','academic','internships','skills','life','contact'];
const links=order.map(id=>home.querySelector('[data-island="'+id+'"]'));
const altitude=.47;
// Position the floor of each room. The reading room has extra breathing space.
const landscape=[
  [.204,.374,.987,-.49], [.5,.407,1.092,-.625], [.798,.376,.931,.55],
  [.202,.795,.958,-.59], [.493,.825,1.03,-.49], [.798,.792,.976,.52]
];
const portrait=[
  [.246,.318,.917,-.49],[.748,.328,1.003,-.625],[.751,.598,.919,.55],
  [.246,.6,.942,-.59],[.248,.874,.938,-.49],[.748,.872,.924,.52]
];

function layout(width,height){
  const aspect=width/height,narrow=aspect<.97;
  const h=narrow?Math.max(30.5,16.15/aspect):Math.max(20.9,26/aspect);
  const w=Math.min(h*aspect,narrow?21:36);
  return {narrow,h,w,plan:narrow?portrait:landscape};
}

// A grainy paper wash, drawn only when the window or the theme changes.
function wash(width,height,day){
  sky.width=width;sky.height=height;
  const g=sky.getContext('2d');
  let n=63693;
  const random=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
  if(day){
    g.save();
    g.rotate(-.52);
    g.filter='blur('+Math.round(width*.016)+'px)';
    g.fillStyle='#93674815';
    for(let j=-1;j<=5;j++)g.fillRect(-height,width*j*.275,2*width+height,width*.051);
    g.fillRect(width*.7,-height,width*.056,height*4);
    g.restore();
  }
  const grain=document.createElement('canvas');
  grain.width=grain.height=192;
  const ink=grain.getContext('2d'),pixels=ink.createImageData(192,192);
  for(let i=0;i<pixels.data.length;i+=4){
    const color=(random()>.5?255:0);
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=color;
    pixels.data[i+3]=Math.round(random()*(day?10:5));
  }
  ink.putImageData(pixels,0,0);
  g.fillStyle=g.createPattern(grain,'repeat');
  g.fillRect(0,0,width,height);
  if(!day){
    for(let i=0;i<Math.min(170,width*height/8550);i++){
      const x=random()*width,y=random()*height,r=.3+random()**3*1.1;
      g.fillStyle='rgba(255,225,171,'+(.1+.44*random())+')';
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    }
  }
}
function activate(){
  const run=active&&!site.inert;
  // Download modules during the greeting, but leave GPU initialisation and
  // shader compilation until the opening has actually left the screen.
  if(run&&factory&&!scene){
    const create=factory;
    factory=null;
    try{scene=create(home,arrive,{layout,altitude});}
    catch(error){console.warn('Using the prerendered room map.',error);}
  }
  scene?.setActive(run);
}
new MutationObserver(activate).observe(site,{attributeFilter:['inert']});


function repaint(){
  const width=stage.clientWidth,height=stage.clientHeight;
  if(!active||!height||!width)return;
  wash(width,height,document.documentElement.dataset.theme==='day');
  const {w,h,plan}=layout(width,height);
  const step=height/h;
  plan.forEach(([px,py,scale],i)=>{
    const x=width/2+(px-.5)*w*step;
    const y=py*height;
    const link=links[i];
    link.style.setProperty('--still-x',x+'px');
    link.style.setProperty('--still-y',(y+2.35*scale*step)+'px');
    link.style.setProperty('--still-width',(8*step*scale)+'px');
  });
}
new ResizeObserver(repaint).observe(stage);
document.addEventListener('site-theme-change',repaint);

function arrive(id) {
  if(!active)return;
  if(!reduced.matches) {
    const veil=document.createElement('div');
    veil.className='room-dissolve';
    veil.setAttribute('aria-hidden','true');
    document.body.append(veil);
    veil.addEventListener('animationend',()=>veil.remove(),{once:true});
    setTimeout(()=>veil.remove(),700);
  }
  location.hash='/'+id;
}

// The small pre-rendered rooms are also links when data saver is enabled,
// if WebGL is unavailable, and while the 3D modules are in transit.
stage.addEventListener('click',event=>{
  const a=event.target.closest('a[data-island]');
  if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||reduced.matches)return;
  event.preventDefault();
  if(timer)return;
  const rect=a.getBoundingClientRect();
  home.style.setProperty('--to-x',(rect.left+rect.width/2)+'px');
  home.style.setProperty('--to-y',(rect.top+rect.height/2-parseFloat(a.style.getPropertyValue('--still-width'))*.5)+'px');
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
    loading=import('./island-scene.js?v=41.0')
      .then(({setupIslandScene})=>{
        factory=setupIslandScene;
        activate();
      })
      .catch(error=>console.warn('Using the prerendered room map.',error));
  }
  activate();
  repaint();
}
