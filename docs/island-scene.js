import * as T from './vendor/three.module.min.js';
import {createIslandCamera} from './island-camera.js?v=41.0';
import {buildRoom} from './town-materials.js';
import {education} from './town-college.js';
import {academic} from './town-library.js';
import {internships,skills} from './town-studios.js';
import {life,contact} from './town-street.js';

// Soft pooled shadow under the wood and paving. It stays with the base
// instead of being baked into a background at a particular screen size.
function makeShadow(){
  const tile=document.createElement('canvas');
  tile.width=320;tile.height=256;
  const g=tile.getContext('2d');
  for(const [blur,alpha] of [[30,.5],[11,.48]]){
    g.filter='blur('+blur+'px)';
    g.fillStyle='rgba(19,10,9,'+alpha+')';g.fillRect(69,57,182,142);
  }
  return new T.CanvasTexture(tile);
}

const V=T.Vector3;
const {clamp,lerp,smoothstep}=T.MathUtils;
export function setupIslandScene(home,arrive,map){
  const {altitude}=map;
  const project=(x,y,z)=>new V(x,(y+z*Math.sin(altitude))/Math.cos(altitude),z);

  const stage=home.querySelector('[data-island-stage]');
  const canvas=stage.querySelector('.island-canvas');
  const reset=stage.querySelector('[data-reset-islands]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,powerPreference:'low-power',antialias:true});
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.05,140);
  const flightCam=new T.PerspectiveCamera(38,1,.025,145);
  const daylight={value:0};
  const time={value:0},shadowMap=makeShadow();
  const cities=Object.entries({education,academic,internships,skills,life,contact}).map(([id,draw],i)=>{
    const room=buildRoom(draw,daylight,time,141+1341*i);
    const link=stage.querySelector('[data-island="'+id+'"]');
    const node=new T.Group();
    const shadow=new T.Mesh(new T.PlaneGeometry(10.4,8.32),new T.MeshBasicMaterial({
      map:shadowMap,transparent:true,depthWrite:false
    }));
    shadow.rotation.x=-Math.PI*.5;
    shadow.position.set(-.06,-.29,.17);
    node.add(shadow,room.root);
    scene.add(node);
    room.mesh.userData.city=id;
    return {...room,id,node,link,shadow,focus:0,sign:new V()};
  });
  const pickable=cities.map(c=>c.mesh);
  const frame={azimuth:0,elevation:altitude,center:[0,0,0],width:1,height:19};
  const ray=new T.Raycaster(),xy=new T.Vector2(),spot=new V();
  let active=false,visible=true,lost=false,redraw=true,hover=null,focus=null;
  let width=0,height=0,raf=0,last=0,elapsed=0,trip=null,settle=0;
  function pick(x,y){
    if(trip||!active)return null;
    const r=canvas.getBoundingClientRect();
    xy.set(2*(x-r.left)/width-1,1-2*(y-r.top)/height);
    ray.setFromCamera(xy,camera);
    return ray.intersectObjects(pickable,false)[0]?.object.userData.city??null;
  }
  function turnTables(azimuth,elevation,zoom){
    const delta=elevation-altitude;
    const shrink=1-Math.max(0,delta)*.55;
    home.classList.toggle('inspecting',zoom>1.16);
    for(const city of cities){
      if(!city.deck)continue;
      const node=city.node;
      node.rotation.set(delta,city.yaw-azimuth,0,'XYZ');
      node.position.copy(city.deck);
      node.position.y+=city.size*delta*1.9;
      node.scale.setScalar(city.size*shrink);
      node.updateMatrixWorld();
    }
  }
  const orbit=createIslandCamera({
    onOrbit:turnTables,
    THREE:T,camera,canvas,reduced,frame,onPoint:pick,
    onHover:id=>{hover=id;canvas.classList.toggle('is-picking',!!id);refresh();},
    onSelect:id=>cities.find(c=>c.id===id)?.link.click()
  });

  function arrange() {
    const aspect=width/height;
    const {narrow,h,w,plan}=map.layout(width,height);
    frame.height=h;
    frame.width=w;
    cities.forEach((city,i)=>{
      const [px,py,s,yaw]=plan[i];
      const x=(px-.5)*w, y=(.5-py)*h;
      const node=city.node;
      node.position.copy(project(x,y,-y*(narrow?1.35:1.78)));
      city.deck=node.position.clone();
      city.yaw=yaw;
      city.size=s;
      node.rotation.y=yaw;
      node.scale.setScalar(s);
      node.updateMatrixWorld();
      city.sign.copy(node.position);
      city.sign.y-=2.35*s/Math.cos(altitude);
    });
    orbit.resize(width,height);
    flightCam.aspect=aspect;
    reset.hidden=orbit.isOverview();
  }

  function positionLinks(){
    for(const city of cities){
      spot.copy(city.sign).project(camera);
      const link=city.link;
      link.style.transform='translate('+((spot.x+1)*width*.5).toFixed(1)+'px,'+
        ((1-spot.y)*height*.5).toFixed(1)+'px) translate(-50%,-50%)';
      link.classList.toggle('beyond',Math.abs(spot.x)>1||Math.abs(spot.y)>1);
    }
  }

  // A continuous move from the map into an individual diorama. Frame the
  // whole room first, then ease down to the chosen object inside it.
  function depart(city){
    if(trip || !active)return;
    if(reduced.matches||lost){arrive(city.id);return;}
    const direction=camera.getWorldDirection(new V()).negate();
    const center=camera.position.clone().addScaledVector(direction,-45);
    const heading=Math.atan2(direction.x,direction.z);
    const startPitch=Math.asin(direction.y);
    const pose={position:city.node.position.clone(),pitch:city.node.rotation.x,
      yaw:city.node.rotation.y,size:city.node.scale.x};
    const gate=city.aim.clone().applyAxisAngle(new V(0,1,0),city.yaw).multiplyScalar(city.size).add(city.deck);
    const balcony=city.deck.clone().add(new V(0,1.55*city.size,0));
    trip={city,pose,center,heading,startPitch,gate,balcony,span:camera.top*2,
      start:performance.now(),duration:2020};
    home.classList.add('in-flight');
    refresh();
  }
  const target=new V();
  function fly(t){
    const {heading,startPitch,center,span,gate,balcony,city}=trip;
    const approach=smoothstep(t,0,.575);
    const dive=smoothstep(t,.624,1);
    const {pose}=trip;
    city.node.position.lerpVectors(pose.position,city.deck,approach);
    city.node.rotation.set(pose.pitch*(1-approach),lerp(pose.yaw,city.yaw,approach),0);
    city.node.scale.setScalar(lerp(pose.size,city.size,approach));
    const turn=city.yaw<0?1:-1;
    target.copy(center).lerp(balcony,approach).lerp(gate,dive);
    const yaw=heading*(1-approach)+turn*(.112*Math.sin(Math.PI*approach)-.22*dive);
    const pitch=lerp(startPitch,.47,approach)+dive*(city.id==='academic'?.15:-.23);
    const close=Math.max(11.4,11.45/flightCam.aspect)*city.node.scale.x;
    const distance=45*Math.pow(close/45,approach)*Math.pow(2.22/close,dive);
    const angle=lerp(2*Math.atan(span/90),.734,approach);
    // Extend the lens for near-orthographic projection at the start of the move.
    const extra=(1-smoothstep(t,0,.485))*380;
    flightCam.far=distance+extra+115;
    flightCam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(angle/2)*distance/(distance+extra)));
    flightCam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
      .multiplyScalar(distance+extra).add(target);
    flightCam.lookAt(target);
    flightCam.rotateZ(.027*Math.sin(approach*Math.PI)*turn);
    flightCam.updateProjectionMatrix();
    home.style.setProperty('--arrival',smoothstep(t,.848,.998).toFixed(3));
    return flightCam;
  }

  function stop(){
    if(trip)orbit.resize(width,height);
    trip=null;
    home.classList.remove('in-flight');
    home.style.removeProperty('--arrival');
    for(const c of cities){
      c.node.visible=true;
      c.link.classList.remove('lit');
      c.focus=0;
    }
    hover=focus=null;
    canvas.classList.remove('is-picking');
    refresh();
  }
  function refresh(){redraw=true;settle=performance.now()+1080;schedule();}
  function schedule(){
    if(active&&!lost&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(render);
  }
  function render(now){
    raf=0;
    if(!active||lost||document.hidden||!width||!height)return;
    const reducedMotion=reduced.matches;
    const dt=last?clamp((now-last)/1000,0,.08):.016;
    if(!trip&&!redraw&&!reducedMotion && now>settle && dt<.041){schedule();return;}
    last=now;
    const moved=!trip&&orbit.tick(dt);
    if(moved||redraw||!reducedMotion||trip){
      if(!trip&&(moved||redraw))positionLinks();
      if(!reducedMotion)elapsed+=dt;
      time.value=reducedMotion?0:elapsed;
      const u=trip?clamp((now-trip.start)/trip.duration,0,1):0;
      const selected=trip?.city.id||focus||hover;
      for(const city of cities){
        const lit=city.id===selected;
        const focusAmount=city.focus=lerp(city.focus,lit?1:0,reducedMotion?1:1-Math.exp(-dt*8));
        const k=lit?1:1-smoothstep(u,.12,.36);
        city.node.visible=k>.002;
        if(!city.node.visible)continue;
        city.root.scale.setScalar(k);
        city.root.position.y=reducedMotion?0:focusAmount*.12*(1-smoothstep(u,0,.4));
        city.update(focusAmount);
        city.link.classList.toggle('lit',lit);
        city.shadow.material.opacity=(daylight.value?.47:.85)*k;
      }
      const lens=trip?fly(u):camera;
      renderer.render(scene,lens);
      stage.classList.add('is-ready');
      reset.hidden=orbit.isOverview()&&document.activeElement!==reset;
      redraw=false;
      if(trip&&(u>=1||reducedMotion)){arrive(trip.city.id);return;}
    }
    // Let the GPU sleep on an untouched overview, especially on phones.
    if(trip||(!reducedMotion&&(moved||now<settle||hover||focus||home.classList.contains('inspecting'))))schedule();
  }
  function resize(){
    if(!active)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,2,Math.sqrt(2350000/(w*h))));
      renderer.setSize(w,h,false);
      arrange();
    }
    refresh();
  }
  for(const city of cities){
    const link=city.link;
    function light(){focus=city.id;refresh();}
    function dim(){if(focus===city.id){focus=null;refresh();}}
    link.addEventListener('pointerenter',light);
    link.addEventListener('pointerleave',dim);
    link.addEventListener('focus',()=>{
      light();
      if(link.classList.contains('beyond'))orbit.reset();
    });
    link.addEventListener('blur',dim);
    link.addEventListener('click',e=>{
      if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!stage.classList.contains('is-ready'))return;
      e.preventDefault();
      depart(city);
    });
  }
  reset.addEventListener('click',()=>{
    orbit.reset();
    canvas.focus({preventScroll:true});refresh();
    if(reduced.matches){orbit.tick(1/60);positionLinks();reset.hidden=true;}
    refresh();
  });
  canvas.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')refresh();});
  for(const key of ['wheel','keydown'])canvas.addEventListener(key,refresh);
  document.addEventListener('keydown',e=>{if(trip&&e.key==='Escape')stop();});
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)refresh();}).observe(stage);
  reduced.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',()=>{last=0;refresh();});
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault();
    lost=true;stage.classList.remove('is-ready');
    if(trip)arrive(trip.city.id);
  });
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;refresh();});
  function recolor(){daylight.value=Number(document.documentElement.dataset.theme==='day');refresh();}
  document.addEventListener('site-theme-change',recolor);
  recolor();

  return {setActive(value){
    active=value;
    if(active){last=0;orbit.reset();resize();refresh();}
    else{cancelAnimationFrame(raf);raf=0;stop();}
  }};
}
