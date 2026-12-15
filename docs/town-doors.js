import * as T from './vendor/three.module.min.js';
import {buildRoom} from './town-materials.js?v=42.0';
import {facade} from './town-facades.js';

const sides={academic:-1,internships:1,skills:-1};
const doors={
  // Position at the sill, width, height, joinery, inset, number of leaves.
  education:[0,.475,.88,1.017,1.248,'#79422a','#47291f',2],
  life:[.9,.179,.65,.786,1.865,'#c9583b','#7e3227',1],
  contact:[.49,.207,.904,.778,1.68,'#ac3026','#681e22',1],
  academic:[0,.025,3.07,1.36,2.02,'#255449','#142f29',2],
  internships:[0,.025,3.07,1.36,2.02,'#852b37','#3e1720',2],
  skills:[0,.025,3.07,1.36,2.02,'#4c8c90','#21505a',2]
};

function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  return t;
}
function panels(id,wood,edge,side){
  return texture(288,768,(p,w,h)=>{
    p.fillStyle=wood;p.fillRect(0,0,w,h);
    for(let i=0;i<460;i++){
      p.fillStyle=i%2?'#fff5df08':'#12070a0c';
      p.fillRect((i*133.4)%w,(i*1167)%h,1+(i%3),-150-i%578);
    }
    function bevel(x,y,width,height){
      p.strokeStyle=edge;p.lineWidth=11;p.strokeRect(x,y,width,height);
      p.strokeStyle='#f3b56d';p.lineWidth=2;p.strokeRect(x+5,y+5,width-10,height-10);
      p.fillStyle='#ffb7742d';p.fillRect(x,y+height-7,width,8);
    }
    bevel(10,10,w-20,h-20);
    const height=id==='contact'?295:id==='internships'?344:384;
    const top=id==='contact'?77:58;
    bevel(37,top,214,height);
    const glass=p.createLinearGradient(0,top,0,height+top);
    glass.addColorStop(0,'#d38b46');glass.addColorStop(.45,'#ffdb83');glass.addColorStop(1,'#fff2be');
    p.fillStyle=glass;p.fillRect(44,top+7,200,height-14);
    p.fillStyle='#ffffff38';p.beginPath();
    p.moveTo(44,top+24);p.lineTo(227,top+7);p.lineTo(44,top+height*.66);p.fill();
    p.fillStyle=edge;p.fillRect(43,top+height*.51,202,10);
    if(id!=='internships')p.fillRect(139,top+4,10,height-7);
    else for(let j=0;j<8;j++)for(const x of [54,214])p.fillRect(x,top+16+j*40,20,26);
    bevel(38,531,212,176);bevel(55,549,178,140);
    if(id==='contact'){
      p.fillStyle='#ebb962';p.fillRect(67,416,154,48);
      p.fillStyle='#402525';p.fillRect(78,425,132,21);
    }
    if(id==='life'){
      p.save();p.translate(144,295);p.rotate(-.062);
      p.fillStyle='#17423f';p.fillRect(-89,-37,178,74);
      p.strokeStyle='#e7aa67';p.strokeRect(-82,-30,164,60);
      p.textAlign='center';p.font='bold 40px Georgia';p.fillStyle='#fff2d8';
      p.fillText('OPEN',0,14);p.restore();
    }
    p.fillStyle='#ffcf89';p.fillRect(side<0?22:w-26,29,4,710);
  });
}

const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,12,10);
function block(parent,color,x,y,z,w,h,d){
  const obj=new T.Mesh(box,new T.MeshBasicMaterial({color}));
  obj.position.set(x,y,z);obj.scale.set(w,h,d);parent.add(obj);return obj;
}
let halo,inside;
function radiance(){
  if(!halo)halo=texture(192,192,(p,w,h)=>{
    const g=p.createRadialGradient(96,96,2,96,96,96);
    for(const [t,a] of [[0,1],[.21,.58],[.5,.21],[1,0]])g.addColorStop(t,'rgba(255,201,112,'+a+')');
    p.fillStyle=g;p.fillRect(0,0,w,h);
  });
  if(!inside)inside=texture(256,384,(p,w,h)=>{
    const g=p.createRadialGradient(128,192,18,128,192,235);
    g.addColorStop(0,'#fffeec');g.addColorStop(.72,'#ffe2a1');g.addColorStop(1,'#ffc36c');
    p.fillStyle=g;p.fillRect(0,0,w,h);
  });
}

export function attachEntry(room,id,daylight,time){
  const [x,y,z,w,h,stain,trim,count]=doors[id],side=sides[id]||0;
  const yaw=side*Math.PI/2;
  const portal=new T.Group();
  portal.rotation.y=yaw;
  portal.position.set(side?side*z:x,y,side?0:z);
  portal.updateMatrix();
  room.root.add(portal);
  const uniforms=room.mesh.material.uniforms;
  uniforms.toEntry.value.makeScale(2/w,1/h,1).multiply(portal.matrix.clone().invert());

  // At rest the three interiors are cut away. Their side elevations only
  // come into view when the camera catches up with the walker.
  let front;
  if(side){
    front=buildRoom(k=>{
      facade(k,id);
      for(const s of [-1,1]){
        k.light(1.28*s,2.08,1.2,0xffc275,3,1.12);
        k.glow(1.34*s,1.66,.42,0xffbb63,1.22,.18);
      }
      k.light(.21,3.13,1.48,0xffdb9c,3.25,.85);
      return [0,0,0];
    },daylight,time);
    front.root.position.set(0,-y,-.17);
    portal.add(front.root);
    block(portal,0x936545,0,-.085,.3,1.72,.16,.89);
    block(portal,0xdeb169,0,-.018,.694,1.72,.023,.037);
  }

  // Each leaf rotates around its own hinge, with the handle inset near
  // the other edge. The coffee shop and post office have a single door.
  const leaves=[];
  for(const s of count===2?[-1,1]:[id==='life'?1:-1]){
    const pivot=new T.Group(),width=w/count;
    pivot.position.x=s*w/2;
    portal.add(pivot);
    const center=-s*width/2;
    const plank=block(pivot,trim,center,h*.5,0,width-.004,h,.062);
    const face=new T.Mesh(new T.PlaneGeometry(width-.006,h-.008),
      new T.MeshBasicMaterial({map:panels(id,stain,trim,s)}));
    face.position.set(center,h*.5,.032);pivot.add(face);
    const handle=-s*(width-.091),hy=h*(id==='contact'?.378:.39);
    block(pivot,0x804624,handle,hy,.044,.056,.179,.021);
    block(pivot,0xe6a948,handle,hy,.064,.027,.134,.027);
    const knob=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0xffda81}));
    knob.scale.setScalar(.041);knob.position.set(handle,hy,.099);pivot.add(knob);
    leaves.push({pivot,s,plank});
  }

  radiance();
  const inset=new T.Group();
  portal.add(inset);
  const pool=new T.Mesh(new T.PlaneGeometry(w+.014,h+.01),new T.MeshBasicMaterial({map:inside}));
  pool.position.set(0,h*.5,-1.035);inset.add(pool);
  for(const s of [-1,1])block(inset,0xefbc71,s*(w*.5+.022),h*.5,-.54,.05,h,1.15);
  for(const v of [-.013,h+.013])block(inset,0xf1c577,0,v,-.5,w+.02,.034,1.04);
  const glow=new T.Sprite(new T.SpriteMaterial({map:halo,transparent:true,opacity:0,
    blending:T.AdditiveBlending,depthWrite:false}));
  glow.position.set(0,h*.51,.19);glow.scale.set(w*3.1,h*1.84,1);inset.add(glow);

  function show(active,angle=0){
    if(side)portal.visible=active;
    if(front&&active)front.update(angle);
    for(const {pivot,s} of leaves)pivot.rotation.y=-s*1.515*angle;
    inset.visible=angle>.001;
    uniforms.opening.value=inset.visible?angle:0;
    glow.material.opacity=angle*.58;
  }
  show(false);
  return {yaw,x,y,z,w,h,side,show,panels:side?[]:leaves.map(leaf=>leaf.plank)};
}
