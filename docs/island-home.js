const home=document.getElementById('home');
const stage=home.querySelector('[data-island-stage]');
const sky=home.querySelector('.room-backdrop');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let active=false,scene,loading,timer,factory;
const site=document.getElementById('site-content');
const order=['education','academic','internships','skills','life','contact'];
const links=order.map(id=>home.querySelector('[data-island="'+id+'"]'));
const altitude=.47;
const route=home.querySelector('.round-path');
const standIn=home.querySelector('.stand-in');
const spokes=[-1,0,1,-2,3,2],sizes=[1,1.04,.95,.957,1.055,1.01];
const angles=[-.49,-.625,.55,-.59,-.49,.52];

// Six equal angles around the same hub. The slight foreshortening on
// wide screens follows the high viewpoint of the model town.
function layout(width,height){
  const aspect=width/height, narrow=aspect<.86;
  const h=Math.max(narrow?30.65:28.35,19.95/aspect);
  const w=h*aspect;
  const rx=Math.min(h*.426,(w-7.8)/Math.sqrt(3));
  const ry=narrow?Math.min(h*.269,rx*1.53):h*.286;
  const mid=height<=700&&narrow?.554:.539;
  const plan=spokes.map((spoke,i)=>{
    const angle=spoke*Math.PI/3;
    const scale=sizes[i]*(narrow?.925:1);
    return [.5+Math.sin(angle)*rx/w,mid-Math.cos(angle)*ry/h+1.29*scale/h,scale,angles[i]];
  });
  return {narrow,h,w,plan,rx,ry,mid,doll:Math.min(2.46,h*.081)};
}

function inlay(width,height,day,{rx,ry,mid,h,doll}){
  const pixelRatio=Math.min(2,devicePixelRatio||1),unit=height/h;
  route.width=Math.round(width*pixelRatio);route.height=Math.round(height*pixelRatio);
  const c=route.getContext('2d');
  c.scale(pixelRatio,pixelRatio);c.translate(width*.5,mid*height);
  c.lineCap='round';
  const ink=day?'131,81,32':'252,208,139';
  const rxp=rx*unit,ryp=ry*unit;
  c.save();
  const glow=c.createRadialGradient(0,0,0,0,0,Math.min(rxp,ryp));
  glow.addColorStop(0,'rgba(255,204,126,'+(day?.11:.10)+')');
  glow.addColorStop(.81,'rgba(252,174,91,0)');
  c.fillStyle=glow;c.fillRect(-rxp,-ryp,2*rxp,2*ryp);
  c.restore();
  for(let j=0;j<6;j++){
    const a=(j-1)*Math.PI/3;
    const start=a-Math.PI/6,end=a+Math.PI/6;
    const edge=Math.min(.29,3.26/Math.hypot(rx*Math.sin(start),ry*Math.cos(start)));
    c.beginPath();c.ellipse(0,0,rxp,ryp,0,start+edge,end-edge);
    c.strokeStyle='rgba('+ink+',.49)';c.lineWidth=1;c.setLineDash([1.3,6]);c.stroke();
    c.setLineDash([]);
    c.save();c.translate(rxp*Math.cos(a),ryp*Math.sin(a));
    c.fillStyle=day?'#a56736':'#facd8f';
    const r=Math.max(3,unit*.16);
    c.beginPath();
    c.moveTo(0,-r*1.4);c.quadraticCurveTo(.13*r,-.15*r,r,0);
    c.quadraticCurveTo(.13*r,.15*r,0,r*1.4);c.quadraticCurveTo(-.13*r,.15*r,-r,0);
    c.quadraticCurveTo(-.13*r,-.15*r,0,-r*1.4);c.fill();
    c.restore();
  }
  standIn.style.setProperty('--stand-y',(mid*height+.88*doll*unit)+'px');
  standIn.style.setProperty('--doll-size',(doll*unit*2.32)+'px');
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
  if(run&&factory&&!scene&&!timer){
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
  const day=document.documentElement.dataset.theme==='day';
  const ring=layout(width,height);
  wash(width,height,day);
  inlay(width,height,day,ring);
  const {w,h,plan}=ring;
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
  const i=links.indexOf(a);
  const tile=parseFloat(a.style.getPropertyValue('--still-width'));
  const endX=rect.left+rect.width/2+[-.05,0,0,0,.08,.09][i]*tile;
  const endY=rect.top+rect.height/2-.19*tile;
  const dx=endX-stage.clientWidth/2;
  const dy=endY-parseFloat(standIn.style.getPropertyValue('--stand-y'));
  home.style.setProperty('--to-x',endX+'px');
  home.style.setProperty('--to-y',(endY-.11*tile)+'px');
  home.classList.add('quick-trip');
  const start=performance.now();
  function walk(now){
    const ms=Math.max(0,now-start);
    const t=Math.min(1,ms/870), u=t*t*(3-2*t);
    const frame=Math.floor(32*t)%8;
    standIn.style.backgroundPosition=frame*100/7+'% '+(i+1)*100/6+'%';
    standIn.style.transform='translate(-50%,-92%) translate('+dx*u+'px,'+dy*u+'px) scale('+(1-.54*u)+')';
    if(ms>=1370)arrive(a.dataset.island);
    else timer=requestAnimationFrame(walk);
  }
  timer=requestAnimationFrame(walk);
});

function cancelPreviewFlight(){
  cancelAnimationFrame(timer);
  timer=null;
  home.classList.remove('quick-trip');
  standIn.style.removeProperty('background-position');
  standIn.style.removeProperty('transform');
}
document.addEventListener('keydown',event=>{
  if(timer&&event.key==='Escape'){
    cancelPreviewFlight();
    activate();
  }
});

export function setIslandHomeActive(value) {
  active=value;
  if(!active)cancelPreviewFlight();
  if(active&&!loading&&!navigator.connection?.saveData){
    loading=import('./island-scene.js?v=42.0')
      .then(({setupIslandScene})=>{
        factory=setupIslandScene;
        activate();
      })
      .catch(error=>console.warn('Using the prerendered room map.',error));
  }
  activate();
  repaint();
}
