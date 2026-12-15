import * as T from './vendor/three.module.min.js';
import {createIslandCamera} from './island-camera.js?v=32.1';
import {realms,makeKit,makePaint,buildPalace} from './castle-models.js?v=1.0';
import {createLights} from './castle-lights.js?v=1.0';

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
  const kit=makeKit(makePaint(daylight));
  const lights=createLights(scene,kit);
  const cities=realms.map((realm,i)=>{
    const {root,animate}=buildPalace(kit,realm,lights.glint);
    const link=stage.querySelector('[data-island="'+realm.id+'"]');
    const node=new T.Group();
    node.add(root);
    scene.add(node);
    node.userData.city=realm.id;
    const halo=lights.glint(node,0,1.73,-1.16,realm.color,10,.54);
    const glow=lights.glint(node,0,-.19,2.1,realm.color,4,.33);
    glow.scale.y=.9;
    const trail=lights.filament(realm.color,i);
    return {...realm,node,root,animate,trail,link,halo,glow,focus:0,sign:new V(),door:new V()};
  });
  kit.dispose();
  const pickable=cities.map(c=>c.root);
  const frame={azimuth:0,elevation:altitude,center:[0,0,0],width:1,height:19};
  const ray=new T.Raycaster(),xy=new T.Vector2(),spot=new V();
  let active=false,visible=true,lost=false,redraw=true,hover=null,focus=null;
  let width=0,height=0,raf=0,last=0,elapsed=0,trip=null;
  function pick(x,y){
    if(trip||!active)return null;
    const r=canvas.getBoundingClientRect();
    xy.set(2*(x-r.left)/width-1,1-2*(y-r.top)/height);
    ray.setFromCamera(xy,camera);
    for(const hit of ray.intersectObjects(pickable,true)){
      if(!hit.object.isMesh)continue;
      let entry=hit.object;
      while(entry&&!entry.userData.city)entry=entry.parent;
      if(entry)return entry.userData.city;
    }
    return null;
  }
  const orbit=createIslandCamera({
    THREE:T,camera,canvas,reduced,frame,onPoint:pick,
    onHover:id=>{hover=id;canvas.classList.toggle('is-picking',!!id);refresh();},
    onSelect:id=>cities.find(c=>c.id===id)?.link.click()
  });

  function arrange() {
    const aspect=width/height;
    const {narrow,h,w,plan}=map.layout(width,height);
    frame.height=h;
    frame.width=w;
    const hub=lights.hub;
    hub.position.copy(project(0,narrow?-.84:-1.35,1.4));
    hub.scale.setScalar(narrow?.64:1);
    cities.forEach((city,i)=>{
      const [px,py,s,yaw]=plan[i];
      const x=(px-.5)*w, y=(.5-py)*h;
      const node=city.node;
      node.position.copy(project(x,y,-y*(narrow?1.26:1.86)));
      node.rotation.y=yaw;
      node.scale.setScalar(s);
      node.updateMatrixWorld();
      city.sign.copy(node.localToWorld(new V(0,-1.37,1.03)));
      city.door.copy(node.localToWorld(new V(0,.54,1.70)));
      const bend=(narrow?.57:1.31)*(i%2?-1:1);
      const c1=hub.position.clone().lerp(city.door,.36);
      c1.y+=bend;
      c1.x+=y>0?1.17:-1.12;
      const c2=city.door.clone().lerp(hub.position,.24);
      c2.y-=bend*.6;
      c2.z+=2.18;
      city.trail.bend(hub.position,c1,c2,city.door);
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

  // The guide star travels first. Then a perspective camera banks around the
  // selected tower, lines up with its local doorway, and follows it inside.
  function depart(city){
    if(trip || !active)return;
    if(reduced.matches||lost){arrive(city.id);return;}
    const direction=camera.getWorldDirection(new V()).negate();
    const center=camera.position.clone().addScaledVector(direction,-45);
    const heading=Math.atan2(direction.x,direction.z);
    const startPitch=Math.asin(direction.y);
    const turn=Math.atan2(Math.sin(heading-city.node.rotation.y),Math.cos(heading-city.node.rotation.y));
    const gate=city.door.clone(), balcony=city.node.localToWorld(new V(0,1.73,.48));
    trip={city,center,heading,startPitch,turn,gate,balcony,span:camera.top*2,
      start:performance.now(),duration:1660};
    home.classList.add('in-flight');
    refresh();
  }
  const target=new V();
  function fly(t){
    const {heading,turn,startPitch,center,span,gate,balcony,city}=trip;
    const approach=smoothstep(t,.06,.70);
    const dive=smoothstep(t,.58,1);
    target.copy(center).lerp(balcony,approach).lerp(gate,dive);
    const yaw=heading-turn*approach+Math.sin(approach*Math.PI)*.16;
    const pitch=lerp(startPitch,.18,approach)-dive*.14;
    // Match the orthographic framing on frame one, then widen the field of view.
    const close=Math.max(8.2,6.7/flightCam.aspect);
    const pan=1-smoothstep(t,.0,.43);
    const distance=45*Math.pow(close/45,approach)*Math.pow(.49/close,dive);
    const angle=lerp(2*Math.atan(span/90),.74,approach);
    const extra=pan*185;
    flightCam.far=distance+extra+95;
    flightCam.fov=T.MathUtils.radToDeg(2*Math.atan(Math.tan(angle/2)*distance/(distance+extra)));
    flightCam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
      .multiplyScalar(distance+extra).add(target);
    flightCam.lookAt(target);
    flightCam.rotateZ(.056*Math.sin(approach*Math.PI)*(city.node.position.x>0?-1:1));
    flightCam.updateProjectionMatrix();
    home.style.setProperty('--arrival',smoothstep(t,.838,.99).toFixed(3));
    lights.hub.visible=t<.49;
    return flightCam;
  }

  function stop(){
    trip=null;
    home.classList.remove('in-flight');
    home.style.removeProperty('--arrival');
    lights.hub.visible=true;
    for(const c of cities){
      c.node.visible=c.trail.group.visible=true;
      c.link.classList.remove('lit');
      c.focus=0;
    }
    hover=focus=null;
    canvas.classList.remove('is-picking');
    refresh();
  }
  function refresh(){redraw=true;schedule();}
  function schedule(){
    if(active&&!lost&&visible&&!document.hidden&&!raf)raf=requestAnimationFrame(render);
  }
  function render(now){
    raf=0;
    if(!active||lost||document.hidden||!width||!height)return;
    const reducedMotion=reduced.matches;
    const dt=last?clamp((now-last)/1000,0,.08):.016;
    if(!trip&&!redraw&&!reducedMotion && dt<.026){schedule();return;}
    last=now;
    const moved=!trip&&orbit.tick(dt);
    if(moved||redraw||!reducedMotion||trip){
      if(!trip&&(moved||redraw))positionLinks();
      if(!reducedMotion)elapsed+=dt;
      const time=reducedMotion?0:elapsed;
      const u=trip?clamp((now-trip.start)/trip.duration,0,1):0;
      const selected=trip?.city.id||focus||hover;
      lights.animate(time);
      for(const city of cities){
        const lit=city.id===selected;
        const focusAmount=city.focus=lerp(city.focus,lit?1:0,reducedMotion?1:1-Math.exp(-dt*8));
        const k=lit?1:1-smoothstep(u,.22,.53);
        city.node.visible=city.trail.group.visible=k>.002;
        if(!city.node.visible)continue;
        city.root.scale.setScalar(k);
        city.root.position.y=reducedMotion?0:(.067*Math.sin(time*1.15+cities.indexOf(city)*1.6)+focusAmount*.13)*(1-smoothstep(u,0,.49));
        city.animate(time);
        city.trail.tick(focusAmount,trip&&lit?smoothstep(u,0,.67):-1);
        city.link.classList.toggle('lit',lit);
        city.halo.material.opacity=(.47+focusAmount*.47)*k;
        city.glow.material.opacity=.27+focusAmount*.35;
      }
      const lens=trip?fly(u):camera;
      lights.rushTo(lens,trip?.gate,u,trip?.city.color);
      renderer.render(scene,lens);
      stage.classList.add('is-ready');
      reset.hidden=orbit.isOverview()&&document.activeElement!==reset;
      redraw=false;
      if(trip&&(u>=1||reducedMotion)){arrive(trip.city.id);return;}
    }
    if(!reducedMotion||trip)schedule();
  }
  function resize(){
    if(!active)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    if(!w||!h)return;
    if(w!==width||h!==height){
      width=w;height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.85,Math.sqrt(2850000/(w*h))));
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
      if(link.classList.contains('beyond'))orbit.focus(city.node.position,1.25);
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
    canvas.focus({preventScroll:true});
    if(reduced.matches){orbit.tick(1/60);positionLinks();reset.hidden=true;}
    refresh();
  });
  canvas.addEventListener('pointermove',()=>{if(reduced.matches)refresh();});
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
