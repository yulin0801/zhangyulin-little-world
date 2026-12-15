import * as T from './vendor/three.module.min.js';
import {createIslandCamera} from './island-camera.js?v=41.0';
import {buildRoom} from './town-materials.js?v=42.0';
import {education} from './town-college.js?v=42.0';
import {academic} from './town-library.js';
import {internships,skills} from './town-studios.js';
import {life,contact} from './town-street.js?v=42.0';

import {createYulin} from './town-yulin.js';
import {attachEntry} from './town-doors.js';

function footing(){
  const art=document.createElement('canvas');
  art.width=art.height=384;
  const p=art.getContext('2d');
  p.translate(192,192);
  const light=p.createRadialGradient(0,0,0,0,0,191);
  for(const [r,c] of [[0,'#ffdd9990'],[.5,'#ffca7450'],[.82,'#f3b55f25'],[1,'#f5924400']])light.addColorStop(r,c);
  p.fillStyle=light;p.fillRect(-192,-192,384,384);
  p.strokeStyle='#ffda98d0';
  for(const r of [136,150]){
    p.lineWidth=r===136?1.3:2.5;
    if(r===150)p.setLineDash([3,9]);
    p.beginPath();p.arc(0,0,r,0,Math.PI*2);p.stroke();
  }
  return new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:new T.CanvasTexture(art),transparent:true,depthWrite:false
  }));
}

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
  const ground=(x,y)=>new V(x,0,-y/Math.sin(altitude));

  const stage=home.querySelector('[data-island-stage]');
  const canvas=stage.querySelector('.island-canvas');
  const reset=stage.querySelector('[data-reset-islands]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new T.WebGLRenderer({canvas,alpha:true,powerPreference:'low-power',antialias:true});
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-1,1,1,-1,.05,140);
  const tracking=new T.OrthographicCamera(-1,1,1,-1,.025,170);
  const daylight={value:0};
  const time={value:0},shadowMap=makeShadow();
  const actor=createYulin(daylight),pad=footing();
  const foot=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
    map:shadowMap,transparent:true,opacity:.87,depthWrite:false
  }));
  pad.rotation.x=foot.rotation.x=-Math.PI/2;
  const hub=new V();
  let dollSize=2;
  scene.add(pad,foot,actor.root);
  const cities=Object.entries({education,academic,internships,skills,life,contact}).map(([id,draw],i)=>{
    const room=buildRoom(draw,daylight,time,141+1341*i);
    const entry=attachEntry(room,id,daylight,time);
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
    for(const part of entry.panels)part.userData.city=id;
    return {...room,id,entry,node,link,shadow,focus:0,sign:new V()};
  });
  const pickable=cities.flatMap(c=>[c.mesh,...c.entry.panels]);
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
    const {h,w,plan,mid,doll}=map.layout(width,height);
    dollSize=doll;
    hub.copy(ground(0,(.5-mid)*h-.88*doll));
    pad.position.copy(hub);pad.position.y=-.03;
    pad.scale.setScalar(doll*2.46);
    frame.height=h;
    frame.width=w;
    cities.forEach((city,i)=>{
      const [px,py,s,yaw]=plan[i];
      const x=(px-.5)*w, y=(.5-py)*h;
      const node=city.node;
      node.position.copy(ground(x,y));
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

  const shortest=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const up=new V(0,1,0),target=new V(),person=new V(),footingPoint=new V();
  function figure(pos,yaw,size,cycles,pace,hand,lean=0){
    actor.root.position.copy(pos);
    actor.root.scale.setScalar(size);
    actor.root.rotation.set(lean,yaw,0,'YXZ');
    actor.pose(time.value,cycles,pace,hand);
    foot.position.copy(pos);foot.position.y+=.012;
    foot.scale.set(size*1.26,size*.76,1);
  }
  function waiting(){
    pad.visible=true;
    pad.material.color.set(daylight.value?0xa5733c:0xffffff);
    pad.material.opacity=daylight.value?.74:1;
    figure(hub,-.10,dollSize,0,0,0,-.155);
  }
  function depart(city){
    if(trip||!active)return;
    if(reduced.matches||lost){arrive(city.id);return;}
    const center=camera.position.clone().addScaledVector(camera.getWorldDirection(new V()),45);
    const pose={position:city.node.position.clone(),pitch:city.node.rotation.x,
      yaw:city.node.rotation.y,size:city.node.scale.x};
    const offset=hub.clone().sub(city.deck);
    const angle=Math.atan2(offset.x,offset.z);
    // Choose the shoulder from which both the handle and the visitor's hand
    // are visible. The three cutaway interiors turn to show their side door.
    const bearing=city.id==='contact'?.48:city.id==='internships'?.45:-.485;
    trip={city,pose,center,angle,length:offset.length(),bearing,span:camera.top*2,
      start:performance.now(),duration:2390};
    home.classList.add('in-flight');
    refresh();
  }

  function follow(t){
    const {city,pose,center,span,length,angle,bearing}=trip;
    const {entry:g,node,size,deck,id}=city;
    const turn=smoothstep(t,0,.099),swing=smoothstep(t,.102,.535);
    const face=smoothstep(t,.105,.53),approach=smoothstep(t,.036,.62);
    const opening=smoothstep(t,.65,.83),enter=smoothstep(t,.76,.975);
    const hand=smoothstep(t,.55,.665)*(1-smoothstep(t,.694,.829));
    const homeYaw=bearing-g.yaw;
    const orbitAngle=angle+shortest(bearing-angle)*swing;
    node.position.lerpVectors(pose.position,deck,face);
    node.rotation.set(pose.pitch*(1-face),pose.yaw+shortest(homeYaw-pose.yaw)*face,0);
    node.scale.setScalar(lerp(pose.size,size,face));
    city.entry.show(t>.02,opening);
    pad.material.opacity=(daylight.value?.74:1)*(1-smoothstep(t,.06,.23));
    pad.visible=t<.24;

    // Distances are measured on the ground. The camera circles into an
    // over-the-shoulder view while she stays on the chosen radial path.
    const fit=Math.min(g.h*.396,g.w*.88);
    const scale=lerp(dollSize,fit*size,smoothstep(t,.052,.57));
    const localX=id==='life'?-.224:id==='contact'?.063:id==='internships'?-.045:-.179;
    const standOff=fit*.435+.085;
    const forward=lerp(length,(g.z+standOff)*size,approach)-enter*(standOff+.73)*size;
    const cross=(g.x+lerp(localX,0,enter))*size*smoothstep(t,.136,.546);
    let floor=0;
    if(id==='education'){
      const dist=forward/size;
      for(let j=0;j<5;j++)floor+=.082*(1-smoothstep(dist,1.83-.173*j,2.01-.173*j));
      floor+=.064*(1-smoothstep(dist,1.04,1.23));
    }else if(id==='contact'){
      floor=.067*smoothstep(t,.44,.49)+(g.y-.067)*smoothstep(t,.55,.64);
    }else floor=g.y*smoothstep(t,.50,.605);
    person.set(cross,floor*size,forward).applyAxisAngle(up,orbitAngle).add(deck);
    const direction=-.1+shortest(angle+Math.PI+.1)*turn+shortest(bearing-angle)*swing;
    const poseYaw=direction+(id==='contact'?.16:-.19)*smoothstep(t,.472,.602)*(1-enter);
    const brisk=smoothstep(t,.012,.095)*(1-smoothstep(t,.543,.633));
    const passing=smoothstep(t,.744,.80)*(1-smoothstep(t,.946,1));
    const cycles=4.8*lerp(approach,clamp((t-.04)/.577,0,1),.67)+enter*1.74;
    figure(person,poseYaw,scale,cycles,brisk+passing,hand,-.155*(1-turn));
    foot.visible=enter<.6;
    const aspect=width/height;
    const near=smoothstep(t,.393,.709);
    const tilt=lerp(altitude,.24,near);
    const pan=smoothstep(t,.01,.438);
    // Follow the walk first, then the sill. Horizontal framing adapts to
    // narrow screens so that neither the door nor the figure leaves view.
    footingPoint.set(g.x*size,(g.y+g.h*.52)*size,g.z*size).applyAxisAngle(up,bearing).add(deck);
    target.copy(deck);target.y+=1.63*size;
    target.lerp(person,.55);target.y+=scale*.5;
    target.lerp(footingPoint,.82*near+.18*enter);
    target.lerp(center,1-pan);
    const fill=Math.max(7.65,7.05/aspect)*size;
    const view=lerp(lerp(span,fill,smoothstep(t,.03,.55)),Math.max(g.h*2.57,3.48/aspect)*size,near);
    const roomSpan=lerp(view,Math.max(g.h*1.17,1.75/aspect)*size,enter);
    const margin=(2*Math.abs(target.x-person.x)+scale*1.67)/aspect;
    const extent=Math.max(roomSpan,margin*pan);
    tracking.top=extent*.5;tracking.bottom=-tracking.top;
    tracking.right=tracking.top*aspect;tracking.left=-tracking.right;
    tracking.position.set(0,Math.sin(tilt)*48,Math.cos(tilt)*48).add(target);
    tracking.lookAt(target);
    tracking.updateProjectionMatrix();
    home.style.setProperty('--arrival',smoothstep(t,.882,.995).toFixed(3));
    return tracking;
  }

  function stop(){
    const previous=trip;
    previous?.city.entry.show(false);
    foot.visible=true;
    trip=null;
    home.classList.remove('in-flight');
    home.style.removeProperty('--arrival');
    for(const c of cities){
      c.node.visible=true;
      c.root.scale.setScalar(1);
      c.root.position.y=0;
      c.link.classList.remove('lit');
      c.focus=0;
    }
    // Restore hit geometry synchronously, even if Back is pressed and a
    // second house is tapped before the first overview frame is drawn.
    if(previous)orbit.resize(width,height);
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
        const k=lit?1:1-smoothstep(u,.052,.253);
        city.node.visible=k>.002;
        if(!city.node.visible)continue;
        city.root.scale.setScalar(k);
        city.root.position.y=reducedMotion?0:focusAmount*.12*(1-smoothstep(u,0,.4));
        city.update(focusAmount);
        city.link.classList.toggle('lit',lit);
        city.shadow.material.opacity=(daylight.value?.47:.85)*k;
      }
      if(!trip)waiting();
      const lens=trip?follow(u):camera;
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
    // A mobile toolbar can change the viewport mid-step. Finish the walk
    // with the same camera, and lay out the map again when it returns.
    if(!w||!h||trip)return;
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
  document.addEventListener('keydown',e=>{if(trip&&e.key==='Escape'){stop();resize();}});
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
