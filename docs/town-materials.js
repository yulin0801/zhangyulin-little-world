import * as T from './vendor/three.module.min.js';

// Warm practical lights and contact shadows are evaluated in room coordinates.
// A small occupancy volume per miniature keeps the soft shadows in place as
// the camera moves. It is built once and also works for the still renderer.
const bounds=[7.2,5.4,6], origin=[-3.6,-.6,-3];
function volume() {
  const [nx,ny,nz]=[96,72,80];
  const pixels=new Uint8Array(nx*ny*nz);
  const inv=new T.Matrix4(),step=.075;
  function stamp(m,shape) {
    const a=m.elements;
    const y0=(a[13]-origin[1])/step, x0=(a[12]-origin[0])/step,z0=(a[14]-origin[2])/step;
    const extent=i=>(Math.abs(a[i])+Math.abs(a[i+4])+Math.abs(a[i+8]))*(shape===0?.5:1)/step;
    const dx=extent(0), dy=extent(1), dz=extent(2);
    const loX=Math.max(0,Math.floor(x0-dx)), hiX=Math.min(nx,Math.ceil(x0+dx));
    const loY=Math.max(0,Math.floor(y0-dy)), hiY=Math.min(ny,Math.ceil(y0+dy));
    const loZ=Math.max(0,Math.floor(z0-dz)), hiZ=Math.min(nz,Math.ceil(z0+dz));
    const b=inv.copy(m).invert().elements;
    for(let z=loZ;z<hiZ;z++)for(let y=loY;y<hiY;y++){
      const Y=(y+.5-y0)*step,Z=(z+.5-z0)*step;
      const u=b[4]*Y+b[8]*Z,v=b[5]*Y+b[9]*Z,w=b[6]*Y+b[10]*Z;
      for(let x=loX;x<hiX;x++){
        const X=(x+.5-x0)*step;
        const p=u+b[0]*X,q=v+b[1]*X,r=w+b[2]*X;
        if(shape===0 ? Math.max(Math.abs(p),Math.abs(q),Math.abs(r))<.505 :
          shape===1 ? p*p+q*q+r*r<1 : p*p+r*r<.81&&Math.abs(q)<.5)
          pixels[x+nx*(y+ny*z)]=255;
      }
    }
  }
  const tex=new T.Data3DTexture(pixels,nx,ny,nz);
  tex.format=T.RedFormat;
  tex.type=T.UnsignedByteType;
  tex.generateMipmaps=true;
  tex.minFilter=T.LinearMipmapLinearFilter;
  tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return {stamp,tex};
}
let grain;
function paper(){
  if(grain)return grain;
  const n=256,bytes=new Uint8Array(n*n);
  let k=11;
  for(let i=0;i<n*n;i++)bytes[i]=(k=(Math.imul(k,1664525)+1013904223)>>>0)>>>24;
  grain=new T.DataTexture(bytes,n,n,T.RedFormat);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;
  grain.generateMipmaps=true;
  grain.needsUpdate=true;
  return grain;
}

function finishPaint(vox,lights,settings) {
  const bulbs=Array.from({length:5},()=>new T.Vector4(0,0,0,0));
  const tones=bulbs.map(()=>new T.Vector3());
  lights.slice(0,5).forEach(([x,y,z,c,r,f],i)=>{
    bulbs[i].set(x,y,z,r);
    tones[i].set((c>>16)/255,((c>>8)&255)/255,(c&255)/255).multiplyScalar(f);
  });
  return new T.ShaderMaterial({
    uniforms:{...settings,bulbs:{value:bulbs},tones:{value:tones},field:{value:vox.tex},grain:{value:paper()}},
    vertexShader:`
      attribute vec4 dye;
      attribute vec3 grainPos;
      varying vec4 paint;
      varying vec3 p,n,g,eye,vn;
      void main() {
        paint=dye; p=position; n=normal; g=grainPos;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        vn=normalMatrix*normal;
        eye=-mv.xyz;
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      precision highp sampler3D;
      uniform sampler3D field;
      uniform sampler2D grain;
      uniform float daylight, time, focus;
      uniform mat4 toEntry;
      uniform float opening;
      uniform vec4 bulbs[5];
      uniform vec3 tones[5];
      varying vec4 paint;
      varying vec3 p,n,g,eye,vn;
      float occ(vec3 loc,float lod){
        vec3 coord=(loc+vec3(3.6,.6,3.))/vec3(7.2,5.4,6.);
        return textureLod(field,coord,lod).r;
      }
      void main(){
        // Cut the existing solid wall only as the hinged leaves swing inward.
        vec3 hall=vec3(4.);
        if(opening>0.){
          hall=(toEntry*vec4(p,1.)).xyz;
          if(abs(hall.x)<1. && hall.y>-.002 && hall.y<1. && hall.z<.17 && hall.z>-1.6)discard;
        }
        vec3 N=normalize(n);
        vec3 E=normalize(eye);
        float rim=1.-clamp(dot(normalize(vn),E),0.,1.);
        vec3 base=paint.rgb;
        float mat=paint.a;
        vec2 uv=vec2(g.x+.42*g.z,g.y+.87*g.z);
        float grain1=texture2D(grain,uv*vec2(.038,.42)).r;
        float grain2=texture2D(grain,uv*vec2(.010,.102)).r;
        float fleck=texture2D(grain,uv*.61).r;
        if(mat>.5&&mat<1.5){
          float lines=sin(uv.y*138.+7.*grain2+sin(uv.x*6.+uv.y*12.));
          base*=.835+.138*grain1+.16*grain2+.062*lines;
        }else if(mat>1.5&&mat<2.5){
          base*=.85+.21*fleck+.045*sin(uv.y*252.)+.045*cos(uv.x*252.);
        }else if(mat>3.5&&mat<4.5){
          base*=.85+.15*fleck+.16*grain2;
        }
        vec3 q=p+N*.064;
        float corner=occ(q+N*.046,1.33)*.68+occ(q+N*.147,2.26)*.65+occ(q+N*.34,3.37)*.48;
        float ao=clamp(1.-corner,.38,1.);
        vec3 sun=normalize(vec3(1.25,1.6,1.1));
        float key=.5+.5*dot(N,sun);
        float shadow=1.-.65*occ(q+sun*.27,1.85)-.30*occ(q+sun*.67,2.6);
        float hemi=.65+N.y*.18+key*.22;
        vec3 sky=mix(vec3(.46,.50,.67),vec3(.86,.90,1.),daylight);
        vec3 sunColor=mix(vec3(.30,.25,.23),vec3(.64,.49,.28),daylight);
        vec3 illumination=sky*hemi+sunColor*max(0.,dot(N,sun))*shadow;
        vec3 bounce=vec3(0.);
        for(int i=0;i<5;i++){
          vec3 delta=bulbs[i].xyz-p;
          float r=length(delta);
          if(r>=bulbs[i].w)continue;
          vec3 L=delta/max(r,.001);
          float att=1.-r/bulbs[i].w;
          float direct=clamp(dot(N,L),0.,1.);
          float s=min(.67,r*.55);
          float shade=1.-.52*occ(q+L*s*.48,1.0)-.30*occ(q+L*s,1.6);
          float amount=att*att*(.34+direct*1.05)*shade;
          bounce+=tones[i]*amount;
        }
        bounce*=(1.55+.25*focus-.78*daylight)*(.99+.016*sin(time*1.31+p.y));
        vec3 col=base*(illumination*ao+bounce*(.55+.45*ao))+.089*bounce;
        col+=vec3(.10,.117,.151)*rim*rim*ao;
        if(mat>2.5&&mat<3.5){
          col+=vec3(.34,.27,.17)*pow(abs(dot(normalize(vn),normalize(vec3(-.34,.48,1.)))),14.);
          col+=.14*base+rim*.21;
        }
        if(mat>4.5){
          col=base*mix(1.26,1.02,daylight)+vec3(.095,.046,.02)*focus;
        }
        if(opening>0.){
          float spill=exp(-.83*hall.x*hall.x-.91*hall.z*hall.z);
          col+=vec3(.53,.29,.095)*spill*opening*(1.1-min(1.,abs(hall.y)));
        }
        col+=(fleck-.5)*.028;
        col=mix(col,vec3(1.)-exp(-(col-.74)*3.85)*.26,step(vec3(.74),col));
        gl_FragColor=vec4(col,1.);
      }`
  });
}

// The corners use a narrow chamfer to catch highlights on the furniture.
const casework=new T.BoxGeometry(1,1,1,3,3,3),square=new T.BoxGeometry();
const solidBall=new T.SphereGeometry(1,14,10),bead=new T.SphereGeometry(1,8,6);
const ax=new T.Vector3(0,1,0);
let lightMap;
function bulbTexture(){
  if(lightMap)return lightMap;
  const canvas=document.createElement('canvas');
  canvas.width=128;canvas.height=128;
  const ctx=canvas.getContext('2d'), gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [t,a] of [[0,1],[.12,.74],[.28,.35],[.52,.13],[.96,0]])
    gradient.addColorStop(t,'rgba(255,255,255,'+a+')');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  lightMap=new T.CanvasTexture(canvas);
  return lightMap;
}

export function buildRoom(draw,daylight,time,seed=141) {
  const root=new T.Group();
  const pos=[],norm=[],colors=[],indices=[],grain=[],lights=[],flares=[];
  const matrix=new T.Matrix4(),normal=new T.Matrix3(),vec=new T.Vector3(),n=new T.Vector3();
  const frame=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),scale=new T.Vector3();
  const vox=volume(),focus={value:0},cache=new Map();
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const memo=(id,create)=>{if(!cache.has(id))cache.set(id,create());return cache.get(id);};
  const surfaces={'':0,wood:1,cloth:2,brass:3,stone:4,lit:5};
  function transform(x,y,z,w,h,d,ry,rz,rx){
    matrix.compose(vec.set(x,y,z),ry?.isQuaternion?ry:q.setFromEuler(e.set(rx,ry,rz,'YXZ')),scale.set(w,h,d)).premultiply(frame);
  }
  function group(x,y,z,ry,rz,rx,callback) {
    const saved=frame.clone();
    transform(x,y,z,1,1,1,ry,rz,rx);
    frame.copy(matrix);
    callback();
    frame.copy(saved);
  }
  function add(geo,c,x,y,z,w,h,d,ry,rz,rx,surface,shape) {
    if(!w||!h||!d)return;
    transform(x,y,z,w,h,d,ry,rz,rx);
    const mat=surfaces[surface]||0;
    const red=(c>>16)/255,green=((c>>8)&255)/255,blue=(c&255)/255;
    const offset=pos.length/3;
    if(shape!==3 && mat!==5)vox.stamp(matrix,shape);
    normal.getNormalMatrix(matrix);
    const points=geo.attributes.position,normals=geo.attributes.normal;
    const edge=Math.min(.024,w*.139,h*.139,d*.139);
    const fillet=(v,size)=>Math.abs(v)>.4?Math.sign(v)*(.5-.28*edge/size):Math.sign(v)*(.5-edge/size);
    const seed=offset*.1734%20;
    for(let i=0;i<points.count;i++){
      vec.fromBufferAttribute(points,i);n.fromBufferAttribute(normals,i);
      if(geo===casework) {
        vec.set(fillet(vec.x,w),fillet(vec.y,h),fillet(vec.z,d));
        n.set(Math.abs(vec.x)>.5-edge*.55/w?Math.sign(vec.x)*w:0,
          Math.abs(vec.y)>.5-edge*.55/h?Math.sign(vec.y)*h:0,
          Math.abs(vec.z)>.5-edge*.55/d?Math.sign(vec.z)*d:0);
      }
      const a=vec.x*w,b=vec.y*h,f=vec.z*d;
      if(h>Math.max(w,d))grain.push(b+seed,a+seed,f);
      else if(d>w)grain.push(f+seed,b+seed,a);
      else grain.push(a+seed,b+seed,f);
      vec.applyMatrix4(matrix);n.applyNormalMatrix(normal);
      pos.push(vec.x,vec.y,vec.z);
      norm.push(n.x,n.y,n.z);
      colors.push(red,green,blue,mat);
    }
    if(geo.index)for(const j of geo.index.array)indices.push(j+offset);
    else for(let i=0;i<points.count;i++)indices.push(i+offset);
  }
  function box(c,x,y,z,w,h,d,ry=0,rz=0,rx=0,surface=''){
    const bevel=Math.min(w,h,d)>.069&&Math.max(w,h,d)>.25;
    add(bevel?casework:square,c,x,y,z,w,h,d,ry,rz,rx,surface,0);
  }
  function ball(c,x,y,z,w,h=w,d=w,ry=0,rz=0,rx=0,surface=''){
    add(Math.max(w,h,d)>.18?solidBall:bead,c,x,y,z,w,h,d,ry,rz,rx,surface,1);
  }
  function cyl(c,x,y,z,r,h,top=r,sides=16,ry=0,rz=0,rx=0,surface=''){
    const taper=Math.round(top/r*100)/100;
    const geo=memo('c'+sides+'/'+taper,()=>new T.CylinderGeometry(taper,1,1,sides));
    add(geo,c,x,y,z,r,h,r,ry,rz,rx,surface,2);
  }
  function rod(c,x,y,z,a,b,f,r,surface='') {
    const u=new T.Vector3(a-x,b-y,f-z),l=u.length();
    const angle=new T.Quaternion().setFromUnitVectors(ax,u.normalize());
    cyl(c,(a+x)/2,(b+y)/2,(f+z)/2,r,l,r,9,angle,0,0,surface);
  }
  function ring(c,x,y,z,r,t,ry=0,rz=0,rx=0,surface=''){
    const ratio=Math.round(t/r*1000)/1000;
    const geo=memo('t'+ratio,()=>new T.TorusGeometry(1,ratio,6,32));
    add(geo,c,x,y,z,r,r,r,ry,rz,rx,surface,3);
  }
  function light(x,y,z,c,r,f=1){lights.push([x,y,z,c,r,f]);}
  function glow(x,y,z,c,size,opacity=.36) {
    const lamp=new T.Sprite(new T.SpriteMaterial({map:bulbTexture(),color:c,transparent:true,
      blending:T.AdditiveBlending,depthWrite:false,opacity}));
    lamp.scale.setScalar(size);lamp.position.set(x,y,z);root.add(lamp);
    flares.push({lamp,opacity});
  }
  function steam(x,y,z){
    const mist=new T.Mesh(new T.PlaneGeometry(.36,.44),new T.ShaderMaterial({
      uniforms:{time},transparent:true,depthWrite:false,side:T.DoubleSide,
      vertexShader:`
        varying vec2 t;
        void main(){
          t=uv;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform float time;
        varying vec2 t;
        void main(){
          float h=t.y;
          float x=t.x-.5-.06*sin(h*9.-time*2.)-.07*sin(h*4.-time*1.5);
          float width=.085+h*.125;
          float a=exp(-x*x/(width*width))*smoothstep(0.,.18,h)*(1.-h);
          gl_FragColor=vec4(1.,.94,.86,a*(.29+.12*sin(h*10.-time*3.)));
        }`
    }));
    mist.position.set(x,y+.22,z);
    root.add(mist);
  }
  function print(canvas,x,y,z,w,h,ry=0,rz=0,rx=0,bright=false) {
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=4;
    const mat=new T.MeshBasicMaterial({map,transparent:true,alphaTest:.02,polygonOffset:true,polygonOffsetFactor:-1,
      color:bright?0xffffff:0xeee1c7});
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),mat);
    transform(x,y,z,1,1,1,ry,rz,rx);plane.applyMatrix4(matrix);root.add(plane);
    return plane;
  }
  function text(str,c,x,y,z,w,h,ry=0,rz=0,rx=0) {
    const canvas=document.createElement('canvas');
    canvas.width=512;canvas.height=Math.max(52,Math.min(512,Math.round(512*h/w)));
    const g=canvas.getContext('2d');
    g.fillStyle='#'+c.toString(16).padStart(6,'0');
    g.font='bold '+Math.round(canvas.height*.87)+'px "Songti SC",Georgia,serif';
    g.textAlign='center';g.textBaseline='middle';g.fillText(str,256,canvas.height*.52,499);
    print(canvas,x,y,z,w,h,ry,rz,rx,true);
  }
  function plant(x,y,z,h,pot=0xbb6b4f) {
    const r=h*.165;
    cyl(pot,x,y+h*.152,z,r*.73,h*.3,r,12);
    cyl(pot,x,y+h*.289,z,r*1.07,h*.06,r*1.06,12);
    cyl(0x402621,x,y+h*.319,z,r*.91,.012,r*.91,12);
    for(let i=0;i<9;i++){
      const a=i*2.4+rand()*.65,s=(.17+rand()*.098)*h;
      const col=[0x456742,0x87934c,0x5e8847,0x364e38,0x829957][i%5];
      ball(col,x+Math.sin(a)*r*.78,y+h*(.43+.029*i),z+Math.cos(a)*r*.78,h*.061,s,h*.026,a,0,.46+rand()*.73);
    }
  }
  const aim=draw({daylight,steam,box,ball,cyl,rod,ring,text,print,light,glow,plant,rand,group});
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.setAttribute('grainPos',new T.Float32BufferAttribute(grain,3));
  geo.setAttribute('dye',new T.Float32BufferAttribute(colors,4));
  geo.setIndex(indices);
  geo.computeBoundingBox();
  const mesh=new T.Mesh(geo,finishPaint(vox,lights,{focus,daylight,time,toEntry:{value:new T.Matrix4()},opening:{value:0}}));
  root.add(mesh);
  for(const src of cache.values())src.dispose();
  return {root,mesh,aim:new T.Vector3(...aim),focus,update(f){
    focus.value=f;
    for(const {lamp,opacity} of flares)lamp.material.opacity=opacity*(1-.65*daylight.value+.24*f);
  }};
}
