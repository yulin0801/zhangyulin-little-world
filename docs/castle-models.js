// Each building is assembled in its own local coordinates, looking towards +Z.
// Bake its parts into a single vertex-coloured mesh, except the moving ornaments.
import * as T from './vendor/three.module.min.js';

const tau=Math.PI*2, gold=0xffba54, ivory=0xffebad, lamp=0xffed96, ink=0x281851;
export const realms=[
  {id:'education',   color:0xff883a, trim:0xffd36d, roof:0xe24433, shade:0x851d54, wall:0xffab65, leaves:0xff7250},
  {id:'academic',    color:0xaa77ff, trim:0xffacd9, roof:0x8645f5, shade:0x441aa6, wall:0xe8befd, leaves:0xff68cb},
  {id:'internships', color:0x39ceff, trim:0x91faff, roof:0x2966ef, shade:0x162a94, wall:0x74d9ff, leaves:0x46e8ff},
  {id:'skills',      color:0x22f6cc, trim:0x9bffe6, roof:0x04b8a4, shade:0x105674, wall:0x72ffcf, leaves:0x28e4bf},
  {id:'life',        color:0xff63a3, trim:0xffda63, roof:0xff3764, shade:0x9e2464, wall:0xffbc79, leaves:0x90de54},
  {id:'contact',     color:0xff6593, trim:0xffadbe, roof:0xed2664, shade:0x9c195c, wall:0xff9cbe, leaves:0xfc6493},
];

export function makePaint(daylight) {
  return new T.ShaderMaterial({
    uniforms:{daylight},
    // The palette and lighting here are specified in display space.
    vertexShader:`
      attribute vec4 pigment;
      varying vec4 paint;
      varying vec3 n;
      varying vec3 eye;
      void main(){
        paint=pigment;
        n=normalMatrix*normal;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec4 paint;
      varying vec3 n;
      varying vec3 eye;
      uniform float daylight;
      void main(){
        vec3 N=normalize(n);
        vec3 V=normalize(eye);
        vec3 L=normalize(vec3(-.65,.85,.65));
        float diffuse=max(0.,dot(N,L));
        float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
        float bounce=max(0.,dot(N,normalize(vec3(.75,.24,-.50))));
        float spec=pow(max(dot(N,normalize(L+V)),0.),22.);
        vec3 color=paint.rgb;
        vec3 shadow=mix(vec3(.50,.37,.70),vec3(.64,.57,.78),daylight);
        vec3 lit=color*(shadow+vec3(.64,.68,.42)*diffuse);
        lit+=vec3(.12,.08,.29)*bounce+vec3(.12,.073,.05)*spec;
        lit+=rim*(vec3(.32,.29,.44)+color*.16)*(.6+.4*N.y);
        lit+=max(0.,-N.y)*vec3(.07,.018,.095);
        gl_FragColor=vec4(mix(lit,color,paint.a),1.);
      }`
  });
}

export function makeKit(paint){
  const cache=new Map();
  const memo=(id,make)=>{
    if(!cache.has(id)) cache.set(id,make());
    return cache.get(id);
  };
  const boxGeo=new T.BoxGeometry();
  const globeGeo=new T.SphereGeometry(1,14,9);
  const beadGeo=new T.SphereGeometry(1,8,5);
  const rockGeo=new T.IcosahedronGeometry(1,0);
  const matrix=new T.Matrix4(), normal=new T.Matrix3(), a=new T.Vector3(), b=new T.Vector3();
  const q=new T.Quaternion(), e=new T.Euler(), sc=new T.Vector3();
  function batch(parent,build,x=0,y=0,z=0) {
    const pos=[],norm=[],colors=[],indices=[];
    const add=(geo,c,x,y,z,sx=1,sy=1,sz=1,ry=0,rz=0,rx=0,glow=0)=>{
      const r=(c>>16)/255,g=((c>>8)&255)/255,blue=(c&255)/255;
      const offset=pos.length/3;
      matrix.compose(a.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),sc.set(sx,sy,sz));
      normal.getNormalMatrix(matrix);
      const p=geo.attributes.position,n=geo.attributes.normal;
      for(let i=0;i<p.count;i++){
        a.fromBufferAttribute(p,i).applyMatrix4(matrix);
        b.fromBufferAttribute(n,i).applyNormalMatrix(normal);
        pos.push(a.x,a.y,a.z);
        norm.push(b.x,b.y,b.z);
        colors.push(r,g,blue,glow);
      }
      if(geo.index) for(const i of geo.index.array) indices.push(i+offset);
      else for(let i=0;i<p.count;i++) indices.push(i+offset);
    };
    function cyl(c,x,y,z,r,h,t=r,sides=16,glow=0) {
      const taper=Math.round(t/r*100)/100;
      add(memo('c'+sides+'/'+taper,()=>new T.CylinderGeometry(taper,1,1,sides)),c,x,y,z,r,h,r,0,0,0,glow);
    }
    function band(c,x,y,z,r,t,rx=Math.PI/2,rz=0,glow=0){
      const ratio=Math.round(t/r*1000)/1000;
      add(memo('b'+ratio,()=>new T.TorusGeometry(1,ratio,6,32)),c,x,y,z,r,r,r,0,rz,rx,glow);
    }
    function ball(c,x,y,z,r,h=r,d=r,glow=0){
      add(Math.max(r,h,d)<.16?beadGeo:globeGeo,c,x,y,z,r,h,d,0,0,0,glow);
    }
    const box=(...args)=>add(boxGeo,...args);
    const rock=(...args)=>add(rockGeo,...args);
    function plaque(kind,c,x,y,z,w,h,d,ry=0,rz=0,glow=0){
      const geo=memo(kind,()=>{
        const s=new T.Shape();
        if(kind==='star'){
          for(let i=0;i<10;i++){
            const radius=i%2?.235:.5, angle=i*tau/10+Math.PI/2;
            s[i?'lineTo':'moveTo'](radius*Math.cos(angle),radius*Math.sin(angle));
          }
        }else if(kind==='heart'){
          s.moveTo(0,-.47);
          s.bezierCurveTo(-.9,.13,-.33,.70,0,.29);
          s.bezierCurveTo(.33,.70,.9,.13,0,-.47);
        }else if(kind==='gable'){
          s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(0,.5);
        }else{
          s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,.21);
          s.bezierCurveTo(.5,.35,.28,.44,0,.5);
          s.bezierCurveTo(-.28,.44,-.5,.35,-.5,.21);
        }
        s.closePath();
        const arch=kind==='arch';
        return new T.ExtrudeGeometry(s,{depth:1,steps:1,bevelEnabled:!arch,bevelSegments:2,bevelSize:.018,bevelThickness:.1,curveSegments:arch?4:6});
      });
      add(geo,c,x,y,z,w,h,d,ry,rz,0,glow);
    }
    build({box,cyl,ball,rock,band,plaque});
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geo.setAttribute('pigment',new T.Float32BufferAttribute(colors,4));
    geo.setIndex(indices);
    const mesh=new T.Mesh(geo,paint);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  }
  return {batch,dispose(){for(const geo of cache.values())geo.dispose();cache.clear();}};
}

export function buildPalace(kit,p,glint){
  const root=new T.Group(), animated=[];
  const {color,shade,wall,roof,trim,leaves,id}=p;
  let seed=0x123abcd + realms.indexOf(p)*99;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const addMoving=(mesh,f)=>{animated.push(t=>f(t,mesh));return mesh;};
  function light(x,y,z,c,size,power=.6){glint(root,x,y,z,c,size,power);}
  function spark(x,y,z,c=gold,size=.6){
    light(x,y,z,c,size*2,.52);
    glint(root,x,y,z,c,size,.96,true);
  }
  const {batch}=kit;
  batch(root,({box,cyl,ball,rock,band,plaque})=>{
    function windowRow(x,y,z,r,h,count,start=0) {
      for(let i=0;i<count;i++) {
        const a=i*tau/count+start, ux=Math.sin(a),uz=Math.cos(a);
        const w=Math.min(h*.48,r*3.1/count);
        plaque('arch',shade,x+r*ux,y,z+r*uz,w*1.44,h*1.18,.022,a);
        plaque('arch',i%3?lamp:0xffbb50,x+(r+.024)*ux,y,z+(r+.024)*uz,w,h,.014,a,0,1);
      }
    }
    function flag(x,y,z,c){
      cyl(gold,x,y+.19,z,.018,.4);
      ball(lamp,x,y+.40,z,.047);
      plaque('gable',c,x+.198,y+.28,z,.21,.42,.025,0,-Math.PI/2);
    }
    function cap(x,y,z,r,h,c=roof,finial=true){
      cyl(shade,x,y,z,r*1.04,.085);
      cyl(gold,x,y+.055,z,r*1.045,.048,r*1.05,24,.34);
      cyl(c,x,y+h*.175+.07,z,r*1.07,h*.35,r*.54,24);
      cyl(c,x,y+h*.675+.07,z,r*.54,h*.65,r*.026,24);
      cyl(trim,x,y+h*.352+.068,z,r*.563,.043,r*.527,20,.5);
      ball(gold,x,y+h+.075,z,.071);
      if(finial)flag(x,y+h+.09,z,id==='life'?0x39fff7:0xff406f);
    }
    function tower(x,z,r,h,top,options={}){
      const {c=roof,base=wall,finial=true,y=0,dome=false}=options;
      cyl(base,x,y+h*.50,z,r,h,r*.91,20);
      cyl(shade,x,y+h*.89,z,r*.932,.15,r*1.07);
      cyl(gold,x,y+h*.91,z,r*1.077,.045);
      cyl(base,x,y+h*.96,z,r*1.064,h*.116);
      cyl(shade,x,y+.16,z,r*1.14,.30,r);
      const n=r>.41?9:6;
      windowRow(x,y+h*.715,z,r*.935,Math.min(h*.21,.52),n);
      if(h>=1.65) {
        cyl(gold,x,y+h*.52,z,r*.987,.05);
        cyl(shade,x,y+h*.49,z,r,.06);
        windowRow(x,y+h*.34,z,r*.97,Math.min(h*.18,.46),n,Math.PI/n);
      }
      if(dome) {
        ball(c,x,y+h,z,r*1.15,top,r*1.15);
        cyl(gold,x,y+h,z,r*1.19,.09);
        cyl(gold,x,y+h+top,z,.075,.49,.02);
        ball(lamp,x,y+h+top+.25,z,.073);
      } else cap(x,y+h,z,r*1.2,top,c,finial);
    }
    function hedge(x,y,z,size,c) {
      ball(c,x,y+size*.52,z,size,size*.98,size);
      ball(c,x+size*.74,y+size*.42,z+.035,size*.72);
      ball(trim,x-size*.18,y+size,z+size*.58,size*.13);
    }
    function tree(x,z,h,c){
      cyl(0x7f3265,x,h*.32,z,h*.052,h*.63,h*.024,7);
      ball(c,x,h*.71,z,h*.3,h*.45,h*.29);
      ball(c,x+.11*h,h*.55,z+.07,h*.26,h*.28,h*.24);
      ball(trim,x-.06,h*.75,z+h*.25,.056);
    }
    // Floating terraced gardens. The pendant crystals continue the silhouette below.
    cyl(0x381870,0,-.56,0,1.00,.78,2.23,12);
    cyl(shade,0,-.245,0,2.10,.37,2.34,18);
    cyl(gold,0,-.224,0,2.267,.049,2.28,24,.45);
    cyl(roof,0,-.087,0,2.32,.17,2.28,24);
    cyl(trim,0,-.008,0,2.31,.05,2.29,24,.35);
    cyl(0x4c3877,0,.013,0,2.18,.05,2.14,20);
    for(let i=0;i<24;i++){
      const a=i*tau/24, r=1.24+rnd()*.62, h=.32+rnd()*.62, x=r*Math.sin(a), z=r*Math.cos(a);
      rock([shade,0x4a267c,0x341767,roof][i%4],x,-.53,z,.40,h,.44,a,(rnd()-.5)*.46);
      if(i%3===0)rock(color,x,-.72-h*.84,z,.064,.15,.064,0,.1,0,.99);
      if(Math.abs(Math.sin(a))>.31||Math.cos(a)<0) {
        const s=.14+rnd()*.19;
        hedge(2.08*Math.sin(a),.08,2.08*Math.cos(a),s,i%3?leaves:roof);
      }
      if(i%2===0) ball(lamp,2.315*Math.sin(a),-.12,2.315*Math.cos(a),.043,.043,.043,1);
    }
    for(const k of [-1,1]){
      tree(k*1.88,-.32,1.04+rnd()*.68,leaves);
      tree(k*2.03,.35,.64+rnd()*.40,trim);
      tree(k*1.73,.81,.68,leaves);
      for(let i=0;i<3;i++){
        const xx=k*(2.53+i*.21), yy=.21-i*.43+(rnd()-.5)*.75;
        rock(i===0?roof:trim,xx,yy,-.55,.118,.255,.118,0,-k*.32,0,.58);
      }
    }

    if(id==='education') {
      // Book stacks, stained glass clock and a bell tower.
      for(let i=0;i<3;i++) {
        const y=.24+i*.3, angle=[-.09,.045,-.035][i], c=[0x4b3ccc,0xdd2740,0x196e91][i];
        box(c,0,y,-.04,3.43,.31,1.59,angle);
        box(ivory,0,y,-.01,3.29,.19,1.64,angle);
        box(c,-1.61,y,.22,.19,.28,1.45,angle);
      }
      tower(-1.16,-.19,.47,1.84,.93,{c:0x3d479a});
      tower(1.12,-.43,.50,2.14,1.04);
      tower(-.58,-.76,.33,2.77,.76,{finial:false});
      box(wall,0,1.54,0,1.24,3.1,1.12);
      for(const k of [-1,1]){
        box(roof,k*.551,1.91,.55,.12,2.27,.12);
        plaque('arch',shade,k*.25,1.73,.56,.273,.78,.04);
        plaque('arch',lamp,k*.25,1.73,.605,.16,.62,.02,0,0,1);
      }
      for(const y of [2.11,3.17])box(gold,0,y,0,1.43,.105,1.25);
      box(shade,0,2.64,.57,1.12,.96,.09);
      ball(0xffdf8f,0,2.64,.68,.475,.475,.05,.92);
      band(gold,0,2.64,.727,.458,.062,0);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        box(0x9b4340,Math.sin(a)*.346,2.64+Math.cos(a)*.346,.745,.026,.068,.022,0,-a);
      }
      box(ink,-.074,2.702,.76,.045,.229,.029,0,.88);
      box(ink,.075,2.755,.76,.034,.306,.029,0,-.58);
      ball(roof,0,2.64,.79,.052);
      cap(0,3.22,0,.79,1.09);
      light(0,2.64,.86,0xff9a28,2,.37);
    } else if(id==='academic') {
      // Multiple spires around an astronomical observatory.
      tower(-1.32,-.20,.45,2.05,1.01,{c:0x4563fa});
      tower(1.23,-.16,.49,2.26,1.16,{c:0xcb37ac});
      tower(-.82,-.72,.39,2.99,1.12,{finial:false,c:0xd34bcb});
      tower(.77,-.70,.40,3.17,1.12,{c:0x485cfa,finial:false});
      tower(0,0,.78,3.18,.96,{dome:true});
      for(let i=0;i<10;i++){
        const a=i*tau/10;
        ball(gold,Math.cos(a)*.68,3.78,Math.sin(a)*.68,.062);
      }
      band(gold,0,3.63,0,1.28,.032,1.23,.41,.9);
      band(0x87fffd,0,3.62,0,1.12,.018,1.16,-.22,.92);
      for(const k of [-1,1]) tower(k*.79,.73,.35,1.62,.97,{finial:false,c:0x6437ee});
      plaque('star',0xffda64,0,4.68,0,.84,.84,.10,0,.08,.89);
      spark(0,4.73,.14,0xffb437,1.18);
    } else if(id==='internships') {
      // Projector palace with paired reels, striped marquee and an art deco skyline.
      for(const k of [-1,1]){
        tower(k*1.36,-.1,.38,2.32,.40,{dome:true,c:0x13c8f4});
        for(let i=0;i<3;i++){
          const x=k*(1.04-i*.30), h=2.57+i*.62;
          box(shade,x,h/2,-.70,.40,h,.77);
          box(roof,x,h/2,-.28,.31,h+.07,.16);
          box(trim,x,h/2,-.191,.05,h-.14,.02,0,0,0,.93);
          box(gold,x,h,-.63,.37,.09,.83);
        }
      }
      cyl(roof,0,2.07,-.65,.32,4.13,.21,8);
      cyl(gold,0,4.28,-.65,.084,.89,.016);
      spark(0,4.71,-.65,trim,.61);
      box(0x3655cf,0,1.27,.24,2.43,2.41,1.08);
      for(const y of [1.41,2.31]){
        box(ink,0,y,.88,2.61,.33,.22);
        for(let i=-6;i<=6;i++)box(0xffedc4,i*.19,y,1,.11,.15,.03,0,0,0,1);
        for(const k of [-1,1])box(gold,0,y+k*.165,.90,2.68,.04,.28);
      }
      for(let i=-4;i<=4;i++)box(i%2?trim:roof,i*.234,1.85,.80,.174,.56,.06,0,0,0,.56);
      for(const k of [-1,1]){
        const reel=batch(root,({ball,band})=>{
          ball(0xffb33e,0,0,0,.55,.55,.11);
          band(ivory,0,0,.09,.51,.035,0);
          ball(ink,0,0,.116,.087);
          for(let i=0;i<6;i++)ball(shade,Math.sin(i*tau/6)*.314,Math.cos(i*tau/6)*.314,.103,.117,.117,.028);
        },k*.55,2.99,.54);
        addMoving(reel,(t,m)=>m.rotation.z=t*.44);
      }
    }
    else if(id==='skills'){
      // Copper gears and a rotating four-sail windmill.
      tower(-1.21,-.22,.47,1.64,.73,{dome:true});
      tower(1.24,-.37,.45,2.02,1.03,{c:0xff7735});
      tower(.56,-.90,.38,2.72,.54,{dome:true,c:0xffb927});
      tower(-.12,0,.75,2.99,1.14);
      for(const k of [-1,1]){
        const gear=batch(root,({band,box,ball})=>{
          band(gold,0,0,0,.392,.116,0);
          for(let i=0;i<10;i++){
            const a=tau*i/10;
            box(gold,Math.sin(a)*.50,Math.cos(a)*.50,0,.136,.193,.17,0,-a);
          }
          for(let i=0;i<3;i++)box(gold,0,0,0,.065,.76,.12,0,i*Math.PI/3);
          ball(trim,0,0,.08,.126);
        },k*1.19,1.04,1.16);
        addMoving(gear,(t,m)=>m.rotation.z=k*t*.56);
      }
      const sails=batch(root,({box,ball,band})=>{
        for(let i=0;i<4;i++){
          const a=tau*i/4, x=Math.sin(a),y=Math.cos(a);
          box(gold,x*.79,y*.79,0,.094,1.58,.11,0,-a);
          box(ivory,x*.98-y*.16,y*.98+x*.16,.017,.302,1.09,.042,0,-a);
          for(const r of [1.28,1.39])box(roof,x*r-y*.16,y*r+x*.16,.05,.30,.054,.044,0,-a);
        }
        band(gold,0,0,.02,.24,.067,0);
        ball(0xff582f,0,0,.055,.213);
      },-.1,2.68,.91);
      addMoving(sails,(t,m)=>m.rotation.z=t*.35+.68);
    } else if(id==='life'){
      // A fairground with a moving observation wheel and a striped balloon.
      tower(-1.36,.09,.44,1.51,1.03,{c:0xff9d29});
      tower(1.32,-.03,.43,1.68,.94,{c:0x13cbbf});
      for(const k of [-1,1])box(gold,k*.42,1.24,-.55,.137,2.64,.17,0,k*.34);
      const wheel=batch(root,({band,box,ball})=>{
        band(roof,0,0,0,1.49,.083,0);
        band(lamp,0,0,.036,1.46,.021,0,0,1);
        band(0xff9c33,0,0,0,1.27,.038,0);
        for(let i=0;i<12;i++){
          const a=tau*i/12,x=Math.sin(a),y=Math.cos(a);
          box(ivory,x*.75,y*.75,-.03,.034,1.50,.036,0,-a,0,.82);
          ball([0xff485e,0xffb527,0x24e6e2,0xff74cf][i%4],x*1.49,y*1.49,.12,.197,.209,.18);
          ball(lamp,x*1.49,y*1.49,.274,.103,.094,.052,.95);
        }
        ball(gold,0,0,0,.38,.38,.12);
      },-.24,2.63,-.60);
      addMoving(wheel,(t,m)=>m.rotation.z=-t*.18);
      plaque('star',lamp,-.24,2.63,-.43,.54,.54,.08,0,0,1);
      spark(-.24,2.63,-.30,0xffae3a,.66);
      const balloon=batch(root,({cyl,ball})=>{
        for(let i=0;i<10;i++) {
          const a=i*tau/10;
          ball(i%2?0xff494f:ivory,Math.sin(a)*.28,0,Math.cos(a)*.28,.208,.619,.208);
        }
        cyl(roof,0,-.55,0,.205,.19,.291);
        cyl(gold,0,-.89,0,.108,.18,.151);
        for(const k of [-1,1])cyl(gold,k*.086,-.703,0,.014,.217);
      },1.83,3.86,-.39);
      addMoving(balloon,(t,m)=>{m.position.y=3.91+Math.sin(t*.87)*.197;m.rotation.z=Math.cos(t*.64)*.118;});
      for(let i=0;i<14;i++){
        const a=i*tau/14;
        cyl(i%2?0xff3170:ivory,.895*Math.sin(a),1.17,.15+.78*Math.cos(a),.215,1,.112,8);
      }
      cap(0,1.56,.17,1.16,.51,roof,false);
    } else {
      // A heart-shaped beacon and a winged letter for the post office.
      tower(-1.27,-.26,.51,1.91,.63,{dome:true,c:0xff6ca4});
      tower(1.29,-.33,.43,2.36,.94,{c:0xff9e39});
      tower(-.6,-.73,.395,2.67,1.10,{c:0xe7357c});
      tower(.30,-.48,.588,2.96,.72,{dome:true});
      plaque('heart',0xff3465,.3,4.1,-.4,.95,.94,.14,0,0,.48);
      plaque('heart',0xffc672,.3,4.13,-.224,.51,.51,.071,0,0,1);
      light(.30,4.13,-.2,0xff3961,1.93,.53);
      box(shade,0,1.24,.22,1.91,2.4,1.18);
      box(gold,0,1.99,.90,2.08,1.32,.12);
      box(0xffe2c7,0,1.99,.98,1.99,1.21,.076);
      plaque('gable',0xff9991,0,2.27,1.03,1.88,.62,.044,0,Math.PI);
      plaque('gable',ivory,0,2.34,1.076,1.88,.52,.038,0,Math.PI);
      plaque('heart',roof,0,2.045,1.134,.46,.437,.06);
      for(const k of [-1,1]){
        for(let i=0;i<3;i++){
          const len=.91-i*.126;
          box(ivory,k*(1+.39*len),2.24-.23*i,.972,len,.137,.18,0,k*.312);
          ball(ivory,k*(1+.84*len),2.37-.23*i,.972,.075);
        }
      }
    }

    // The end of every light path is the actual illuminated door in the model.
    for(const k of [-1,1]){
      tower(k*.90,1.21,.21,.975,.405,{finial:false});
      light(k*.90,1.69,1.32,gold,.53);
    }
    box(wall,0,.628,1.09,1.34,1.26,.68);
    box(shade,0,1.22,1.14,1.515,.13,.806);
    box(gold,0,1.30,1.14,1.56,.05,.817);
    plaque('gable',roof,0,1.49,1.33,1.39,.526,.19);
    plaque('star',ivory,0,1.463,1.54,.211,.211,.041,0,0,1);
    plaque('arch',shade,0,.623,1.434,1.13,1.231,.054);
    plaque('arch',gold,0,.592,1.502,.962,1.15,.04,0,0,.65);
    plaque('arch',0xff9344,0,.559,1.55,.82,1.06,.024,0,0,1);
    plaque('arch',0xfff5bb,0,.512,1.58,.731,.954,.018,0,0,1);
    for(let i=0;i<4;i++)box(i%2?ivory:gold,0,.046+i*.039,2.25-i*.19,1.32-i*.13,.080,.211);
    light(0,.54,1.74,0xff9f22,2.19,.63);
    for(const k of [-1,1]){
      cyl(gold,k*.773,.283,1.79,.029,.56);
      ball(lamp,k*.773,.63,1.79,.078,.109,.078,1);
      light(k*.773,.63,1.79,gold,.53);
    }
  });
  return {root,animate(t){for(const move of animated)move(t);}};
}
