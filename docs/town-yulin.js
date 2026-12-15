import * as T from './vendor/three.module.min.js';

// A small painted figure. Each moving part is a single mesh, including
// its trim, so the walking cycle can run without per-frame geometry work.
const pi=Math.PI, tau=2*pi;
const {sin,cos,sqrt,max,min,abs,pow}=Math;
const V=T.Vector3;

function chintz(){
  const cloth=document.createElement('canvas');
  cloth.width=cloth.height=512;
  const c=cloth.getContext('2d');
  c.fillStyle='#fff0cf';c.fillRect(0,0,512,512);
  function petal(r,color){
    c.beginPath();c.ellipse(0,-r*.57,r*.312,r*.53,0,0,tau);
    c.fillStyle=color;c.fill();
  }
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){
    c.save();
    c.translate(63+col*128+sin(row*3+col)*7,64+row*128+cos(col*6+row)*6);
    c.rotate(col*4+row*2-.7);
    const big=(row+col)%2===0;
    const r=big?46:29;
    c.save();c.rotate(1.53);c.translate(0,-r*.51);petal(35,'#879050');
    c.rotate(-.72);petal(38,'#95a057');c.restore();
    c.save();c.rotate(-2.6);c.translate(0,-r*.49);petal(30,'#75874c');c.restore();
    c.rotate(.21);
    for(let n=0;n<5;n++){
      c.rotate(tau/5);
      petal(r,big?(n%2?'#e3535c':'#c7364c'):(n%2?'#ed7c84':'#f09c89'));
    }
    c.fillStyle='#f8c354';c.beginPath();c.arc(0,0,r*.206,0,tau);c.fill();
    c.restore();
  }
  const tex=new T.CanvasTexture(cloth);
  tex.wrapT=tex.wrapS=T.RepeatWrapping;
  tex.anisotropy=4;
  return tex;
}

function porcelain(daylight){
  return new T.ShaderMaterial({
    uniforms:{daylight,flowers:{value:chintz()}},
    side:T.DoubleSide,
    vertexShader:`
      attribute vec4 pigment;
      varying vec3 vn,p;
      varying vec4 dye;
      varying vec2 tc;
      void main(){
        p=position;vn=normalMatrix*normal;dye=pigment;tc=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 vn,p;
      varying vec4 dye;
      varying vec2 tc;
      uniform sampler2D flowers;
      uniform float daylight;
      void main(){
        vec3 n=normalize(vn);
        if(!gl_FrontFacing)n=-n;
        float rim=pow(1.-clamp(n.z,0.,1.),2.);
        float key=dot(n,normalize(vec3(-.55,.87,.82)));
        float edge=max(0.,dot(n,normalize(vec3(.53,.85,-.15))));
        vec3 c=dye.rgb;
        float mat=dye.a;
        if(mat>.5 && mat<1.5){
          vec2 q=(vec2(abs(p.x),p.y)-vec2(.208,-.117))/vec2(.078,.048);
          c=mix(c,vec3(1.,.38,.33),.67*exp(-dot(q,q)));
          c*=1.-smoothstep(.11,.28,p.y)*.22;
        } else if(mat>1.5 && mat<2.5){
          c*=texture2D(flowers,tc).rgb;
          c*=.94+.06*clamp((p.y+.23)*10.,0.,1.);
        } else if(mat>2.5 && mat<3.5){
          c+=vec3(.116,.083,.074)*pow(max(0.,key),12.);
          c*=.97+.03*sin(52.*p.x+26.*p.z+sin(p.y*11.));
        } else if(mat>3.5 && mat<4.5){
          float ring=tc.y*6.28318;
          c*=.941+.055*cos(ring)+.058*sin(tc.x*509.+ring*.5);
        }
        vec3 fill=mix(vec3(.586,.514,.549),vec3(.684,.658,.653),daylight);
        vec3 light=fill+vec3(.559,.55,.517)*(.265+.735*key);
        vec3 outColor=c*light+vec3(.103,.076,.055)*edge*edge;
        outColor+=rim*mix(vec3(.146,.113,.121),vec3(.105,.094,.08),daylight);
        outColor+=vec3(.25,.191,.133)*pow(edge,5.);
        if(mat>4.5)outColor+=vec3(.54,.444,.263)*pow(max(0.,dot(n,normalize(vec3(-.38,.54,.96)))),16.);
        if(mat>5.5)outColor=c*(.92+.12*key);
        gl_FragColor=vec4(outColor,1.);
      }`
  });
}

export function createYulin(daylight){
  const root=new T.Group(), batches=new Map(), finish=porcelain(daylight);
  const skin=0xffbe97, cheeks=0xffc49d, hair=0x392326, curls=0x291c22,
    ink=0x2d1a21, straw=0xeeba6e, cream=0xfff4da, gold=0xf5b55d, rose=0xc73643, berry=0x8a2430;
  function part(parent,x=0,y=0,z=0){
    const pivot=new T.Group();
    parent.add(pivot);pivot.position.set(x,y,z);
    batches.set(pivot,{pos:[],norm:[],uv:[],tint:[],idx:[]});
    return pivot;
  }
  const rot=new T.Euler(),q=new T.Quaternion(),sz=new V(),offset=new V(),pt=new V(),normal=new V(),
    matrix=new T.Matrix4(),nm=new T.Matrix3();
  function add(node,geo,color,mat=0,x=0,y=0,z=0,sx=1,sy=1,sz0=1,rx=0,ry=0,rz=0){
    const {pos,norm,uv,tint,idx}=batches.get(node);
    const start=pos.length/3;
    const {position,normal:n,uv:st}=geo.attributes;
    matrix.compose(offset.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz,'YXZ')),sz.set(sx,sy,sz0));
    nm.getNormalMatrix(matrix);
    const r=(color>>16)/255,g=((color>>8)&255)/255,b=(color&255)/255;
    for(let j=0;j<position.count;j++){
      pt.fromBufferAttribute(position,j).applyMatrix4(matrix);
      normal.fromBufferAttribute(n,j).applyNormalMatrix(nm);
      pos.push(pt.x,pt.y,pt.z);norm.push(normal.x,normal.y,normal.z);
      uv.push(st.getX(j),st.getY(j));tint.push(r,g,b,mat);
    }
    for(const i of geo.index.array)idx.push(i+start);
  }
  const spheres=[new T.SphereGeometry(1,9,7),new T.SphereGeometry(1,16,12),new T.SphereGeometry(1,28,20)];
  function bead(node,color,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,mat=0){
    add(node,spheres[w>.25?2:w>.05?1:0],color,mat,x,y,z,w,h,d,rx,ry,rz);
  }
  function thread(node,color,path,r,mat=0){
    const arc=new T.CatmullRomCurve3(path.map(v=>new V(...v)));
    const geo=new T.TubeGeometry(arc,path.length*3,r,6);
    add(node,geo,color,mat);geo.dispose();
  }
  // Turn a profile on the vertical axis. UV coordinates describe the
  // length around and along each piece of fabric or braided straw.
  function turn(node,color,profile,mat=0,n=36,shape=null,repeats=1){
    const p=[],tex=[],indices=[],stride=n+1;
    profile.forEach(([y,rx,rz=rx,v=0],j)=>{
      for(let i=0;i<=n;i++){
        const a=(i/n-.5)*tau;
        const t=[rx*sin(a),y,rz*cos(a)];
        if(shape)shape(t,a,j);
        p.push(...t);tex.push(i/n*repeats,v);
        if(i<n&&j<profile.length-1){
          const h=i+j*stride;
          indices.push(h,h+1,h+stride,h+1,h+1+stride,h+stride);
        }
      }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const normals=geo.attributes.normal;
    for(let j=0;j<profile.length;j++){
      const h=j*stride;
      const v=new V().fromBufferAttribute(normals,h).add(new V().fromBufferAttribute(normals,h+n)).normalize();
      normals.setXYZ(h,v.x,v.y,v.z);normals.setXYZ(h+n,v.x,v.y,v.z);
    }
    add(node,geo,color,mat);geo.dispose();
  }
  const body=part(root,0,.645,0);
  const head=part(body,0,.813,.012);
  const eyes=part(head,0,-.044,-.005);
  const skirt=part(body),bag=part(body,.19,.082,.103);

  // Round face with slightly fuller cheeks, warm blush and glossy eyes.
  turn(head,cheeks,[
    [-.332,.014,.019],[-.322,.104,.119],[-.294,.178,.185],[-.266,.234,.227],
    [-.213,.295,.276],[-.159,.332,.303],[-.098,.35,.323],
    [-.023,.356,.329],[.044,.354,.331],[.136,.331,.307],
    [.214,.287,.267],[.291,.191,.172],[.333,.076,.069],[.339,.001,.001]
  ],1,48);
  for(const s of [-1,1]){
    const x=.139*s;
    bead(head,skin,s*.348,-.082,.005,.056,.075,.051);
    bead(head,cream,s*.369,-.133,.046,.021,.022,.02,0,0,0,5);
    bead(eyes,0x2b1820,x,.003,.299,.046,.057,.024,0,s*.387,0,6);
    bead(eyes,0x623726,x,-.016,.309,.039,.034,.015,0,s*.38,0,6);
    bead(eyes,0x24161c,x,.009,.312,.036,.043,.015,0,s*.38,0,6);
    bead(eyes,0xfff7da,x-.009,.024,.326,.014,.014,.007,0,s*.44,0,6);
    bead(eyes,0xffdaab,x+.015,-.018,.321,.006,.006,.005,0,s*.44,0,6);
    thread(eyes,ink,[[s*.107,.042,.317],[s*.146,.057,.305],[s*.179,.048,.288],[s*.198,.055,.273]],.007,6);
    thread(head,0x58312a,[[s*.094,.059,.317],[s*.14,.078,.299],[s*.183,.076,.28]],.008);
  }
  bead(head,0xf7aa86,0,-.108,.321,.019,.015,.012);
  thread(head,0x993e39,[[-.071,-.165,.293],[-.035,-.186,.292],[.001,-.191,.291],[.04,-.185,.292],[.071,-.163,.294]],.0083);
  // The hair is composed of tapered, swept locks. The long locks behind the
  // shoulders are attached to the spine so the head can move independently.
  function lock(bone,color,rows){
    const curve=new T.CatmullRomCurve3(rows.map(([y,x,z])=>new V(x,y,z)));
    const profile=[];
    const centers=[];
    for(let j=0;j<(rows.length-1)*3+1;j++){
      const i=min(rows.length-2,Math.floor(j/3)),k=j/3-i;
      const p=curve.getPoint(j/((rows.length-1)*3));
      const w=rows[i][3]*(1-k)+rows[i+1][3]*k;
      const d=rows[i][4]*(1-k)+rows[i+1][4]*k;
      profile.push([p.y,w,d]);centers.push(p);
    }
    turn(bone,color,profile,3,14,(p,a,j)=>{p[0]+=centers[j].x;p[2]+=centers[j].z;});
  }
  bead(head,curls,0,.054,-.078,.389,.36,.32,0,0,0,3);
  for(let i=-3;i<=3;i++){
    const s=i/3;
    const x=.309*s,z=-.269+.18*s*s;
    const end=.102+.049*cos(i*2.51);
    lock(body,i%2?0x301e23:0x372328,[
      [end,x+.056*sin(i*4.12),z-.173,.002,.004],
      [end+.05,x+.035*sin(i*4.12),z-.139,.073,.061],
      [.344,x-.027*s+.045*cos(i*2.27),z-.11,.106,.101],
      [.573,x+.011*s-.019*cos(i*2.61),z-.053,.131,.121],
      [.827,x,z+.021,.117,.119],
      [.986,x*.88,z+.012,.098,.068],[1.047,x*.82,z,.012,.01]
    ]);
  }
  for(const s of [-1,1]){
    thread(body,0x503031,[[.108*s,.727,-.341],[.134*s,.578,-.401],[.079*s,.36,-.462],[.116*s,.203,-.449]],.0044);
    bead(head,curls,.283*s,.078,.084,.097,.207,.147,-.058,.34*s,.35*s,3);
  }
  lock(head,0x382327,[
    [-.455,-.26,.105,.003,.004],[-.316,-.355,.146,.059,.066],
    [-.117,-.345,.146,.079,.097],[.042,-.308,.177,.095,.116],
    [.138,-.217,.233,.135,.079],[.209,-.055,.263,.145,.068],
    [.279,.032,.226,.088,.071],[.322,.076,.196,.008,.007]
  ]);
  lock(head,0x41262a,[
    [.051,-.296,.221,.002,.001],[.114,-.179,.28,.063,.047],
    [.181,-.057,.285,.087,.059],[.274,.052,.227,.048,.039],[.316,.057,.209,.002,.002]
  ]);
  lock(head,0x362024,[
    [-.407,.29,.084,.001,.002],[-.325,.365,.119,.047,.056],
    [-.097,.343,.124,.082,.089],[.05,.281,.192,.101,.091],
    [.136,.211,.224,.095,.072],[.22,.152,.25,.075,.063],
    [.29,.098,.216,.052,.052],[.32,.096,.205,.006,.003]
  ]);
  thread(head,0x653b31,[[-.346,-.14,.224],[-.36,.02,.231],[-.276,.11,.322],[-.12,.197,.337],[.021,.262,.321]],.0049);
  thread(head,0x653b31,[[.348,-.094,.191],[.321,.018,.238],[.214,.124,.293],[.167,.208,.324]],.0045);

  // Braided straw sunhat, grosgrain ribbon and a single daisy.
  const crown=part(head,0,.207,-.019);
  crown.rotation.z=-.054;
  turn(crown,straw,[
    [-.036,.371,.348,0],[-.029,.486,.452,5],[-.02,.566,.529,9],
    [-.009,.585,.554,10],[.009,.586,.555,11],[.019,.574,.538,12],
    [.008,.509,.479,15],[.006,.443,.42,18],[.013,.412,.394,21],
    [.025,.394,.385,22],[.09,.372,.359,26],[.164,.331,.316,30],
    [.222,.288,.274,33],[.271,.222,.212,36],[.296,.141,.131,39],
    [.307,.074,.071,42],[.312,.001,.001,45]
  ],4,64,(p,a,j)=>{
    if(j<8)p[1]+=.018*sin(a*2+.17)+.029*cos(a);
  });
  turn(crown,rose,[[.016,.404,.396],[.037,.397,.387],[.088,.382,.37],[.101,.374,.36],[.103,.362,.347]],0,48);
  turn(crown,berry,[[.016,.405,.398],[.027,.404,.396]],0,48);
  for(const s of [-1,1]){
    bead(crown,rose,.079*s,.072,-.386,.098,.061,.054,0,s*.085,.24*s);
    bead(crown,berry,.051*s,-.006,-.367,.036,.096,.031,.19,0,s*.41);
  }
  bead(crown,0xb22435,0,.068,-.424,.044,.048,.035);
  for(let j=0;j<7;j++){
    const a=j*tau/7;
    bead(crown,cream,.247+.037*sin(a),.089+.054*cos(a),.304-.036*sin(a),.02,.039,.018,0,.71,-a);
  }
  bead(crown,0xe69b37,.259,.089,.316,.034,.034,.025);

  bead(body,skin,0,.464,.013,.096,.108,.091);
  turn(body,0xffefd7,[
    [.095,.15,.119,0],[.231,.177,.123,.22],[.344,.2,.144,.43],
    [.403,.191,.128,.56],[.435,.154,.103,.62],[.454,.082,.081,.68]
  ],2,28,null,1.65);
  for(const s of [-1,1]){
    bead(body,cream,.053*s,.41,.104,.05,.065,.022,-.36,.23*s,-.33*s);
  }
  const fluted=(p,a,j)=>{
    const amount=.055*max(0,1-j*.124)*cos(a*12.);
    p[0]*=1+amount;p[2]*=1+amount;
    p[1]+=.008*sin(a*6+.38);
  };
  turn(skirt,0xfff6d9,[
    [-.246,.001,.001,.1],[-.249,.294,.251,.1],[-.227,.316,.267,.16],[-.195,.312,.259,.22],
    [-.084,.277,.223,.39],[.004,.239,.181,.53],[.129,.163,.127,.73],[.15,.147,.114,.78]
  ],2,64,fluted,2.25);
  turn(skirt,cream,[[-.249,.297,.253],[-.235,.315,.268],[-.219,.32,.27]],0,64,fluted);
  turn(body,rose,[[.104,.166,.131],[.142,.165,.127]],0,32);
  thread(body,berry,[[-.153,.414,.091],[-.086,.34,.146],[.018,.25,.162],
    [.138,.112,.166],[.209,.083,.16]],.018);
  thread(body,berry,[[-.153,.414,.091],[-.149,.441,-.018],[-.106,.356,-.135],[.192,.103,-.137],[.216,.03,.031]],.017);
  bead(bag,berry,.036,-.042,.052,.115,.125,.072,0,.48,-.15);
  bead(bag,0xc94739,.044,-.031,.066,.118,.113,.073,0,.48,-.16);
  bead(bag,0xe75846,.056,.008,.092,.114,.073,.053,0,.48,-.16);
  bead(bag,gold,.083,-.029,.145,.024,.021,.012,0,.48,0,5);
  thread(bag,0xeb8b5d,[[-.024,.002,.166],[.019,-.022,.165],[.077,-.037,.143],[.137,-.016,.111],[.157,.013,.075]],.004);
  const limbs=[-1,1].map(s=>{
    const arm=part(body,.187*s,.378,.012);
    const hand=part(arm,0,-.174,0);
    bead(arm,skin,0,-.087,0,.051,.127,.055);
    bead(arm,0xffefd7,0,-.001,0,.081,.086,.087,0,0,0,2);
    bead(arm,cream,0,-.067,0,.071,.021,.069);
    bead(hand,skin,0,-.072,0,.049,.116,.049);
    bead(hand,skin,0,-.182,.007,.051,.067,.049);
    bead(hand,skin,-s*.029,-.166,.04,.021,.037,.019,-.43);
    const thigh=part(body,.105*s,0,0);
    const leg=part(thigh,0,-.29,0);
    const foot=part(leg,0,-.29,0);
    bead(thigh,skin,0,-.14,0,.077,.194,.081);
    bead(leg,skin,0,-.11,0,.067,.163,.065);
    bead(leg,cream,0,-.226,0,.065,.106,.065);
    bead(leg,0xfff9e5,0,-.159,0,.071,.03,.071);
    bead(foot,0x43222a,0,-.047,.045,.083,.037,.135);
    bead(foot,0x9b322a,0,-.02,.04,.083,.048,.135);
    bead(foot,0xc54839,0,.001,.102,.079,.041,.077);
    bead(foot,0xcb4631,0,.015,.028,.081,.023,.02);
    bead(foot,gold,.075*s,.016,.034,.012,.013,.014,0,0,0,5);
    return {s,arm,hand,thigh,leg,foot};
  });
  for(const [joint,b] of batches){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(b.norm,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
    geo.setAttribute('pigment',new T.Float32BufferAttribute(b.tint,4));
    geo.setIndex(b.idx);
    joint.add(new T.Mesh(geo,finish));
  }
  batches.clear();
  spheres.forEach(g=>g.dispose());

  function pose(seconds=0,cycles=0,walking=0,reach=0){
    const a=tau*cycles,lift=sin(a),sway=cos(a);
    const rest=1-walking;
    const bounce=.041*walking*pow(abs(lift),2);
    const idle=.003*sin(seconds*2.78)*rest;
    body.position.set(-.018*lift*walking,.646-.046*walking+bounce+idle,0);
    body.rotation.y=-.091*walking*sway;
    skirt.rotation.y=.151*walking*sway;
    skirt.rotation.x=-.215*walking;
    skirt.position.z=.026*walking;
    skirt.scale.z=1+.126*walking;
    skirt.rotation.z=-.057*lift*walking;
    head.rotation.x=-.253+.191*walking+.016*rest*sin(seconds*2.78)+.122*reach;
    head.rotation.y=.113*walking*sway+.046*rest*sin(seconds*1.62);
    head.rotation.z=.027*lift*walking-.031*rest;
    crown.rotation.x=-.011+.032*walking*sin(a*2+.16);
    bag.rotation.x=-.31*walking*lift;
    bag.position.z=.114+.056*walking;
    bag.position.y=.082+.015*walking*sin(2*a-.8);
    const blink=(seconds+1.2)%3.76;
    eyes.scale.y=1-.95*max(0,1-abs(blink-.094)/.094);
    for(const {s,arm,hand,thigh,leg,foot} of limbs){
      const raise=s<0?reach:0;
      arm.rotation.z=s*(.23+.136*walking+(s>0?.047:0))*(1-.91*raise);
      arm.rotation.x=(.134+.62*walking*sway*s)*(1-raise)-1.41*raise;
      hand.rotation.x=-.23-.377*walking*(1-raise)-.11*raise;
      // The planted foot travels backwards at floor level, with a bent knee
      // and a slight toe drag on the returning step.
      const carry=max(0,-s*lift);
      const z=.209*walking*s*(.5*sway+.5*2/pi*Math.asin(sway));
      const down=body.position.y-.084-.078*carry*walking;
      const half=Math.acos(min(1,Math.hypot(z,down)/.58));
      thigh.rotation.x=-Math.atan2(z,down)-half;
      leg.rotation.x=2*half;
      foot.rotation.x=-thigh.rotation.x-leg.rotation.x+.36*carry*walking;
    }
  }
  pose();
  return {root,pose};
}
