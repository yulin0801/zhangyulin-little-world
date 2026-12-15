import * as T from './vendor/three.module.min.js';

function softLight(star) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const ctx=canvas.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for(const [stop,alpha] of [[0,1],[.1,.81],[.27,.4],[.56,.112],[1,0]])
    grad.addColorStop(stop,'rgba(255,255,255,'+alpha+')');
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,128,128);
  if(star){
    ctx.translate(64,64);
    ctx.fillStyle='#fff';
    ctx.beginPath();
    ctx.moveTo(0,-64);
    for(let i=0;i<4;i++){
      ctx.quadraticCurveTo(4,-3,64,0);
      ctx.rotate(Math.PI/2);
    }
    ctx.fill();
  }
  return new T.CanvasTexture(canvas);
}

export function createLights(scene,kit){
  const soft=softLight(false), star=softLight(true);
  function glint(parent,x,y,z,color,size,opacity,sharp=false){
    const mat=new T.SpriteMaterial({map:sharp?star:soft,color,blending:T.AdditiveBlending,
      transparent:true,opacity,depthWrite:false});
    const s=new T.Sprite(mat);
    s.position.set(x,y,z);
    s.scale.setScalar(size);
    parent.add(s);
    return s;
  }
  const hub=new T.Group();
  scene.add(hub);
  const crown=kit.batch(hub,({band,plaque,ball})=>{
    plaque('star',0xffbb45,0,0,0,1.23,1.23,.103,0,.14,.66);
    plaque('star',0xfff3a2,0,0,.13,.95,.95,.053,0,.14,.97);
    band(0xffcd71,0,0,0,.90,.025,1.40,.31,.87);
    band(0xfff5bb,0,0,0,1.19,.012,1.52,.31,1);
    ball(0xffefac,-.84,-.26,.10,.085);
  });
  const flame=glint(hub,0,.03,.21,0xff9e28,4.1,.81);
  glint(hub,0,.04,.28,0xfffdbd,.89,1,true);
  const count=260,pts=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    pts[i*3]=(Math.random()-.5)*44;
    pts[i*3+1]=(Math.random()-.5)*24;
    pts[i*3+2]=(Math.random()-.5)*42;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(pts,3));
  const motes=new T.Points(geo,new T.PointsMaterial({map:star,size:.17,color:0xffeda7,
    transparent:true,opacity:.83,blending:T.AdditiveBlending,depthWrite:false}));
  scene.add(motes);

  // Thin ribbons follow cubic splines in world space. Each has a moving
  // white core, a broader translucent fringe and a separate travelling spark.
  const time={value:0};
  function filament(color,index){
    const group=new T.Group();
    scene.add(group);
    const strength={value:0}, pulse={value:-1};
    const mat=new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,
      uniforms:{time,strength,pulse,offset:{value:index*.17},tint:{value:new T.Color(color).convertLinearToSRGB()}},
      vertexShader:`
        varying vec2 coords;
        attribute vec3 tangentDir;
        uniform float strength;
        void main(){
          coords=uv;
          vec4 p=modelViewMatrix*vec4(position,1.);
          vec2 axis=(modelViewMatrix*vec4(tangentDir,0.)).xy;
          vec2 normal=normalize(vec2(-axis.y,axis.x));
          p.xy+=normal*(uv.y-.5)*(.64+strength*.42);
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying vec2 coords;
        uniform vec3 tint;
        uniform float strength,pulse,time,offset;
        void main(){
          float t=coords.x;
          float distance=abs(coords.y-.5)*2.;
          float shell=pow(max(0.,1.-distance),3.);
          float streak=1.-smoothstep(.0,.087+strength*.02,distance);
          float line=1.-smoothstep(.0,.032,abs(distance-.25));
          float bead=pow(.5+.5*cos(58.*t-time*3.+offset*8.),25.);
          float speed=exp(-abs(t-pulse)*7.)*step(0.,pulse);
          float a=shell*(.3+.5*strength+speed)+streak*.57+line*.38+bead*shell*.50;
          vec3 c=mix(tint,vec3(1.,.95,.75),min(1.,streak*.78+speed));
          gl_FragColor=vec4(c,a*(.83+.19*strength));
        }`
    });
    const segments=96;
    const strip=new T.PlaneGeometry(1,1,segments,1);
    strip.setAttribute('tangentDir',new T.BufferAttribute(new Float32Array((segments+1)*6),3));
    const path=new T.Mesh(strip,mat);
    group.add(path);
    const fire=glint(group,0,0,0,color,1,.63);
    const tip=glint(group,0,0,0,0xfffcd3,.50,1,true);
    const curve=new T.CubicBezierCurve3();
    const v=new T.Vector3(),a=new T.Vector3();
    function bend(from,mid1,mid2,to){
      curve.v0.copy(from);curve.v1.copy(mid1);curve.v2.copy(mid2);curve.v3.copy(to);
      const {position,tangentDir}=strip.attributes;
      for(let i=0;i<=segments;i++){
        curve.getPoint(i/segments,v);
        curve.getTangent(i/segments,a);
        for(const j of [i,i+segments+1]){
          position.setXYZ(j,v.x,v.y,v.z);
          tangentDir.setXYZ(j,a.x,a.y,a.z);
        }
      }
      position.needsUpdate=tangentDir.needsUpdate=true;
      strip.computeBoundingSphere();
    }
    function tick(focus,progress=-1){
      strength.value=focus;
      pulse.value=progress;
      const u=progress<0 ? (index*.317+time.value*.134)%1 : progress;
      curve.getPoint(u,tip.position);
      fire.position.copy(tip.position);
      tip.scale.setScalar(.39+.53*focus);
      fire.scale.setScalar(1+1.16*focus);
    }
    return {group,bend,tick};
  }
  function animate(t){
    time.value=t;
    motes.rotation.y=t*.011;
    motes.position.y=Math.sin(t*.45)*.54;
    crown.rotation.set(.14,Math.sin(t*.79)*.38,Math.cos(t)*.085);
    flame.material.opacity=.77+Math.sin(t*2)*.13;
  }
  // Starlight through the lens. Each ray starts at the projected vanishing
  // point of the entrance and stretches as the camera speeds up.
  const speedLines=new T.BufferGeometry(), coords=[], uv=[];
  for(let i=0;i<108;i++){
    const angle=2.39996*i;
    const offset=(i*.347+i*i*.067)%1;
    for(const [x,y] of [[0,-1],[0,1],[1,-1],[1,-1],[0,1],[1,1]]){
      coords.push(Math.cos(angle),Math.sin(angle),offset);
      uv.push(x,y);
    }
  }
  speedLines.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  speedLines.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const vanishing=new T.Vector3();
  const rush={phase:{value:0},origin:{value:vanishing},aspect:{value:1},tint:{value:new T.Color()}};
  const sparks=new T.Mesh(speedLines,new T.ShaderMaterial({
    uniforms:rush,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide,
    blending:T.AdditiveBlending,
    vertexShader:`
      uniform vec3 origin;
      uniform float aspect,phase;
      varying vec2 point;
      varying float opacity;
      void main(){
        float f=fract(position.z+phase*1.82);
        float d=.10+1.88*f*f;
        vec2 axis=position.xy;
        float r=.0016+.0028*position.z;
        vec2 side=vec2(-axis.y,axis.x)*uv.y*r;
        vec2 offset=axis*(d+.17*f*f*uv.x)+side;
        gl_Position=vec4(origin.xy+vec2(offset.x/aspect,offset.y),0.,1.);
        point=uv;
        opacity=smoothstep(.22,.75,f)*smoothstep(.13,.48,phase)*(1.-smoothstep(.78,.92,phase));
      }`,
    fragmentShader:`
      varying vec2 point;
      varying float opacity;
      uniform vec3 tint;
      void main(){
        float fade=opacity*point.x*(1.-abs(point.y));
        gl_FragColor=vec4(mix(tint,vec3(1.,.92,.62),point.x),fade*.86);
      }`
  }));
  sparks.frustumCulled=false;
  sparks.renderOrder=8;
  scene.add(sparks);
  function rushTo(camera,gate,u,color){
    sparks.visible=u>0 && u<.94;
    if(!sparks.visible)return;
    camera.updateMatrixWorld();
    vanishing.copy(gate).project(camera);
    rush.tint.value.set(color);
    rush.aspect.value=camera.aspect;
    rush.phase.value=u;
  }
  return {glint,hub,filament,animate,rushTo};
}
