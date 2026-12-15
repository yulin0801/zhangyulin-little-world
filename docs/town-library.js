// A small secondhand bookshop, built in metres. Front and right walls are
// open so that both the reading nook and the writing desk can be seen.
export function academic(k) {
  const {box,ball,cyl,rod,ring,print,text,light,glow,plant,rand,group}=k;
  const oak=0x875737, ash=0xb17c50, walnut=0x583627, trim=0x47281e, cream=0xeedbb8;
  const gold=0xc39a52, iron=0x42342c, paper=0xf3dec1, pi=Math.PI;
  const cloth=(c,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>box(c,x,y,z,w,h,d,ry,rz,rx,'cloth');
  const wood=(c,x,y,z,w,h,d,ry=0,rz=0,rx=0)=>box(c,x,y,z,w,h,d,ry,rz,rx,'wood');
  const metal=(x,y,z,a,b,f,r)=>rod(gold,x,y,z,a,b,f,r,'brass');
  function painter(w,h,draw) {
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    draw(canvas.getContext('2d'),w,h);return canvas;
  }
  const bookTones=[0x435459,0xa54c37,0x314b3b,0x557768,0x753735,0xbf9455,0x8c704c,0x564155,0xc8a983,0xa25635,0x364655,0x663331];
  function book(x,y,z,w,h,d,c){
    wood(c,x,y+h/2,z,w,h,d);
    box(cream,x,y+h,z,w*.77,.008,d*.88);
    for(const b of [.19,.79]) box(gold,x,y+b*h,z+d*.5+.004,w*.83,.012,.008);
    box(rand()>.55?cream:gold,x,y+.56*h,z+d*.5+.004,w*.59,.046,.008);
  }
  function stack(x,y,z,n,s=1){
    for(let j=0;j<n;j++){
      const h=(.058+rand()*.048)*s,w=(.38+rand()*.115)*s;
      group(x,y,z,rand()*.36-.18,0,0,()=>{
        const c=bookTones[Math.floor(rand()*bookTones.length)];
        box(paper,0,h*.5,0,w-.018,h*.70,w*.68);
        for(const dy of [.007,h-.007])wood(c,0,dy,0,w,.014,w*.71);
        box(c,-w*.49,h*.5,0,.02,h,w*.71);
      });y+=h;
    }
    return y;
  }
  function shelf(x,z,w,count,turn){
    group(x,0,z,turn,0,0,()=>{
      wood(trim,0,1.76,-.172,w,3.52,.065);
      wood(0x362321,0,1.96,-.133,w-.13,2.9,.023);
      for(let i=0;i<count;i++){
        const l=-w/2+i*w/count,r=l+w/count, cx=(l+r)/2;
        wood(walnut,cx,.358,.024,r-l,.68,.434);
        for(const s of [-1,1]){
          const dx=cx+s*(r-l)*.21;
          wood(oak,dx,.372,.258,(r-l)*.407,.555,.051);
          wood(walnut,dx,.372,.289,(r-l)*.336,.44,.025);
          ball(gold,cx+s*.067,.481,.326,.021);
        }
        for(let row=0;row<5;row++){
          const height=.724+row*.542;
          wood(oak,cx,height,0,r-l,.062,.489);
          wood(ash,cx,height+.013,.246,r-l,.035,.026);
          if((i*3+row)%7===3){
            stack(l+.334,height+.035,.085,3,.94);
            plant(r-.256,height+.04,.102,.474,0xb69b76);
            continue;
          }
          let xx=l+.083;
          while(xx+.087<r-.05){
            const bw=Math.min(r-.06-xx,.061+rand()*.083);
            const bh=.278+rand()*.179;
            const c=bookTones[Math.floor(rand()*bookTones.length)];
            const tilt=xx>r-.336&&xx<r-.24&&rand()<.52;
            if(tilt)xx+=.098;
            group(xx+bw/2,height+.035,.027+.04*rand(),0,tilt?.215:0,0,()=>book(0,0,0,bw,bh,.28,c));
            xx+=bw+.009;
          }
        }
      }
      for(let i=0;i<=count;i++){
        const cx=-w/2+i*w/count;
        wood(walnut,cx,1.76,0,.082,3.52,.472);
        wood(ash,cx,1.76,.245,.044,3.52,.023);
      }
      wood(walnut,0,3.473,0,w+.108,.173,.544);
      wood(ash,0,3.555,0,w+.177,.054,.622);
      wood(ash,0,3.404,.278,w+.12,.031,.026);
    });
  }
  // Flush wood floor with staggered joints and a fine brass inlay at the edges.
  wood(trim,0,-.142,0,5.8,.247,4.6);
  const planks=[0xb07549,0x99623d,0xb77f53,0xa66f4a,0x925836];
  for(let i=0;i<18;i++){
    let l=-2.89;
    for(const r of [-1.94+(i%3)*.66,.14+(i%3)*.66,2.89]){
      wood(planks[(rand()*5)|0],(l+r)/2,-.017,-2.16+i*.254,r-l-.006,.042,.246);l=r;
    }
  }
  wood(walnut,0,-.105,2.295,5.8,.218,.061);
  wood(walnut,2.89,-.105,0,.057,.218,4.61);
  box(gold,0,-.082,2.328,5.78,.014,.008);
  box(gold,2.921,-.082,0,.008,.014,4.56);
  wood(0x78664b,-2.841,1.995,0,.12,3.99,4.6);
  box(0x80816a,0,1.995,-2.237,5.8,3.99,.128);
  wood(walnut,0,4.0,-2.218,5.87,.122,.206);
  wood(walnut,-2.84,4,0,.197,.122,4.59);
  for(const [x,z] of [[2.82,-2.207],[-2.82,2.245]])wood(oak,x,2,z,.133,4,.153);
  wood(oak,0,3.86,-2.13,5.8,.065,.071);
  wood(walnut,0,.526,-2.133,5.73,1.052,.101);
  for(let i=0;i<29;i++)wood(oak,-2.79+i*.194,.526,-2.075,.026,1.052,.039);
  wood(ash,0,1.04,-2.052,5.77,.085,.18);
  shelf(-2.529,.273,3.77,3,pi/2);
  shelf(-1.31,-1.907,2.009,2,0);
  // A brass rail and a rolling library ladder.
  metal(-2.14,3.38,-1.67,-2.14,3.38,2.047,.027);
  for(const z of [1.048,1.579]){
    rod(ash,-1.59,.067,z,-2.14,3.41,z,.043,'wood');
    ring(gold,-2.132,3.37,z,.071,.019);
    cyl(iron,-1.59,.059,z,.066,.052,.066,12,0,0,pi/2);
  }
  for(let i=0;i<10;i++)wood(ash,-1.618-i*.053,.254+i*.318,1.317,.15,.037,.566);
  for(const [x,y,z,h] of [[-2.507,3.58,-.9,.455],[-2.5,3.58,1.83,.454],[-1.81,3.58,-1.954,.46],[-1.17,3.58,-1.954,.378]])plant(x,y,z,h,0x8e6344);
  for(let i=0;i<24;i++){
    const t=i/24;
    ball(i%2?0x547238:0x879651,-2.218+.04*Math.sin(i*1.2),3.726-t*.832,1.839+.08*Math.sin(i*.98),.038,.074,.05,0,Math.sin(i),0);
  }

  // A deep-set arched casement. Paint the distant roofs in the glass only.
  const windowX=1.276;
  const scenery=day=>painter(480,512,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,day?'#70add7':'#142643');grad.addColorStop(.52,day?'#d1e6ef':'#446294');grad.addColorStop(1,day?'#fcdfab':'#ecac8e');
    let seed=72555;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let i=0;i<115;i++){
      g.globalAlpha=day?0:1;g.fillStyle='rgba(255,247,201,'+(rand()*.81+.11)+')';g.fillRect(rand()*w,rand()*h*.54,1+rand()*2,2);
    }
    g.globalAlpha=1;g.fillStyle='#ffedc0';g.shadowColor='#efcbac';g.shadowBlur=32;
    g.beginPath();g.arc(287,92,21,0,2*pi);g.fill();g.shadowBlur=0;
    for(let layer=0;layer<3;layer++){
      for(let x=-20;x<w;x+=47){
        const y=226+layer*89+rand()*92;
        g.fillStyle=day?['#afc6ce','#99aebb','#678297'][layer]:['#394568','#28324b','#16253b'][layer];
        g.fillRect(x,y,52,h);
        g.beginPath();g.moveTo(x-3,y);g.lineTo(x+21,y-34);g.lineTo(x+56,y);g.fill();
        g.fillRect(x+6,y-33,10,22);
        for(let r=0;r<4;r++)for(let j=0;j<2;j++){
          g.fillStyle=rand()<.31?(day?'#cee5e8':'#ffcd85'):(day?'#7f99ad':'#253653');
          g.fillRect(x+9+j*18,y+12+r*28,8,13);
        }
      }
    }
    g.globalCompositeOperation='destination-in';
    g.beginPath();g.moveTo(0,h);g.lineTo(0,211);g.bezierCurveTo(0,-43,w,-43,w,211);g.lineTo(w,h);g.closePath();g.fill();
  });
  const windowPane=print(scenery(false),windowX,2.43,-2.145,2.599,2.687,0,0,0,true);
  let litByDay=false;
  // Keep the same roofs in the window when the sun comes out.
  windowPane.onBeforeRender=()=>{
    const day=!!k.daylight.value;
    if(day===litByDay)return;
    litByDay=day;
    const map=windowPane.material.map;
    map.image=scenery(day);
    map.needsUpdate=true;
  };
  for(const r of [1.306,1.228]){
    const color=r>1.25?walnut:ash;
    for(let i=0;i<32;i++){
      const a=i*pi/32,b=(i+1)*pi/32;
      rod(color,windowX+Math.cos(a)*r,2.654+Math.sin(a)*r*.82,-2.07,
        windowX+Math.cos(b)*r,2.654+Math.sin(b)*r*.82,-2.07,.057,'wood');
    }
    for(const k of [-1,1])wood(color,windowX+k*r,1.882,-2.072,.11,1.609,.129);
  }
  for(let i=-1;i<=1;i++)wood(walnut,windowX+i*.637,1.889,-2.079,.049,1.565,.068);
  for(const y of [1.877,2.636])wood(walnut,windowX,y,-2.076,2.583,.066,.088);
  for(let i=1;i<=5;i++)rod(walnut,windowX,2.628,-2.084,windowX+1.22*Math.cos(i*pi/6),2.654+Math.sin(i*pi/6),-2.084,.024,'wood');
  wood(ash,windowX,1.092,-1.953,2.8,.09,.401);
  plant(2.32,1.137,-1.908,.613,0xe2cfad);
  stack(.256,1.137,-1.941,3,.86);
  // A woven medallion rug with a block-printed border.
  const carpet=painter(576,416,(g,w,h)=>{
    g.fillStyle='#873d32';g.fillRect(0,0,w,h);
    const diamond=(x,y,r,c)=>{
      g.fillStyle=c;g.beginPath();g.moveTo(x-r,y);g.lineTo(x,y+r);g.lineTo(x+r,y);g.lineTo(x,y-r);g.fill();
    };
    for(const [i,c] of [[5,'#daac74'],[13,'#402f37'],[18,'#dfb07d'],[24,'#3c5051'],[46,'#dda464'],[53,'#7b312a']]){
      g.strokeStyle=c;g.lineWidth=i===24?16:4;g.strokeRect(i,i,w-i*2,h-i*2);
    }
    for(let j=16;j<h;j+=24)for(let i=16;i<w;i+=24){
      const d=Math.min(i,j,w-i,h-j);
      if(d>14&&d<45)diamond(i,j,7,'#d6b477');
      if(d>54)diamond(i,j,rand()*2+2,'#e29b60');
    }
    for(const [r,c] of [[144,'#daaa62'],[134,'#59342f'],[123,'#234646'],[84,'#d6b37d'],[75,'#9f4932'],[51,'#ddb26b'],[25,'#453b31']])
      diamond(w/2,h/2,r,c);
    for(const i of [111,465])for(const j of [111,305]){
      diamond(i,j,43,'#d69256');diamond(i,j,36,'#374844');diamond(i,j,14,'#f2bd76');
    }
    for(let i=0;i<12500;i++){
      g.fillStyle=rand()<.5?'#ffe4c21c':'#12000925';g.fillRect(rand()*w,rand()*h,1,4);
    }
  });
  cloth(0x8e3f2f,.341,.025,.557,3.45,.033,2.32);
  print(carpet,.341,.045,.557,3.43,2.30,0,0,-pi/2);
  for(const s of [-1,1])for(let i=0;i<47;i++)
    rod(cream,.34+s*1.73,.026,-.56+i*.048,.34+s*(1.8+.043*rand()),.021,-.56+i*.048,.012,'cloth');

  // Window desk and its pool of lamplight.
  wood(ash,1.31,.906,-1.454,2.53,.094,.96);
  wood(walnut,1.31,.805,-1.458,2.401,.135,.867);
  for(const dx of [-1.117,1.117])for(const dz of [-.35,.35])
    cyl(oak,1.31+dx,.405,-1.45+dz,.046,.81,.073,12);
  for(let i=0;i<3;i++){
    wood(oak,.546+i*.765,.764,-1.012,.717,.201,.074);
    ball(gold,.546+i*.765,.764,-.944,.034);
  }
  group(1.286,.969,-1.327,-.18,0,0,()=>{
    for(const s of [-1,1]){
      box(0x48392e,s*.205,.004,0,.403,.03,.512,0,s*.095);
      box(0xf9e7be,s*.201,.044,0,.379,.063,.492,0,s*.104);
      // A pair of handwritten pages, with marginalia and a tiny ink drawing.
      const ink=painter(315,414,(g,w,h)=>{
        const pen='#694435';
        g.strokeStyle=pen;g.fillStyle=pen;g.lineCap='round';
        g.lineWidth=3;
        g.font='bold 32px "Kaiti SC",serif';
        if(s<0){
          g.fillText('读书笔记',31,46);
          g.fillStyle='#bb6641';g.fillRect(32,56,132,4);
        }else{
          g.save();g.translate(195,72);g.rotate(.08);
          g.stroke(new Path2D('M-58 -13L-53 -49L-33 -31Q0 -42 27 -30L49 -49L55 -12C93 51 -82 51 -58 -13ZM-39 -6Q-31 1 -22 -6M13 -6Q22 1 30 -6M-11 6L-6 10L-1 6M-6 10Q-10 19 -16 15M-6 10Q-3 19 4 15M-48 4L-73 -1M-48 11L-73 15M38 4L65 -1M38 11L65 15'));
          g.restore();
        }
        const notes=s<0?[
          '叙事的视角','谁在讲述？','换一个人，故事会','怎样改变？','',
          '从一段访谈开始','留意语气与停顿，','记下那些没有说完','的话。'
        ]:[
          '时间与记忆','', '倒叙、插叙、留白','', '同一个瞬间，','有人记得声音，','有人记得光。'
        ];
        g.font='26px "Kaiti SC",serif';
        notes.forEach((line,i)=>{
          g.fillStyle=i===0?'#ac5037':pen;
          g.fillText(line,27,(s<0?110:171)+i*32);
        });
        g.strokeStyle='#c05539';g.lineWidth=2;
        g.beginPath();g.moveTo(41,290);g.lineTo(210,287);g.stroke();
      });
      group(s*.201,.044,0,0,s*.104,0,()=>{
        print(ink,0,.033,0,.363,.479,0,0,-pi/2);
      });
    }
    box(0xa22728,.116,.079,.14,.029,.008,.305,0,.106);
  });
  // Brass green glass banker's lamp.
  cyl(iron,.564,.993,-1.462,.167,.065,.146,22);
  cyl(gold,.564,1.028,-1.462,.116,.023,.09,22);
  metal(.564,1.034,-1.462,.564,1.55,-1.462,.022);
  for(const s of [-1,1])metal(.564,1.487,-1.462,.564+s*.243,1.607,-1.368,.016);
  ball(0x196348,.564,1.646,-1.368,.275,.121,.143,0,0,0,'brass');
  ball(0xffd385,.564,1.591,-1.365,.199,.064,.117,0,0,0,'lit');
  glow(.572,1.545,-1.28,0xffaa43,.87,.47);
  light(.664,1.39,-1.212,0xffbc67,1.742,1.62);
  stack(2.253,.965,-1.437,3,1.012);
  cyl(cream,1.915,1.063,-1.389,.079,.198,.096,21);
  cyl(0x4f3020,1.915,1.165,-1.389,.081,.007,.081,21);
  ring(cream,2.011,1.083,-1.389,.055,.015);
  k.steam(1.915,1.17,-1.389);
  // Bentwood desk chair.
  group(1.516,.012,-.533,-.415,0,0,()=>{
    cyl(walnut,0,.493,0,.335,.082,.336,27);
    cyl(0x57705c,0,.552,0,.302,.054,.308,27);
    for(const a of [-1,1])for(const b of [-1,1])rod(oak,.18*a,.49,.18*b,.245*a,0,.245*b,.033,'wood');
    for(let i=-2;i<=2;i++)rod(walnut,i*.119,.51,.279,i*.128,1.174,.331,.024,'wood');
    wood(oak,0,1.157,.33,.602,.129,.067);
  });
  // A worn, buttoned moss-green reading chair and cushion.
  group(-.994,.038,-.326,.62,0,0,()=>{
    const moss=0x406654,edge=0x304b39;
    for(const x of [-.49,.49])for(const z of [-.417,.417])cyl(walnut,x,.132,z,.055,.247,.082,10);
    cloth(edge,0,.329,0,1.327,.303,1.167);
    cloth(moss,0,.921,-.429,1.286,1.292,.315,0,0,-.148);
    ball(moss,0,1.488,-.531,.64,.211,.153,0,0,0,'cloth');
    for(const s of [-1,1]){
      cloth(moss,s*.571,.552,.03,.227,.59,1.103);
      cyl(moss,s*.569,.855,.071,.153,1.162,.153,16,0,0,pi/2,'cloth');
      ball(0x50775d,s*.569,.859,.646,.121,.121,.061);
      for(let i=0;i<6;i++)ball(gold,s*.564,.386+i*.057,.589,.013);
    }
    cloth(0x55725c,0,.576,.153,.981,.233,.936);
    for(let j=0;j<3;j++)for(let i=-1;i<=1;i++)
      ball(edge,i*.306,.91+.221*j,-.216-j*.04,.041);
    cloth(0xcc9550,.173,.947,-.009,.571,.522,.199,.081,-.206,-.26);
    for(let i=-2;i<=2;i++)
      cloth(0xf6d5a2,.183+i*.103,.94-i*.021,.104,.017,.505,.012,.081,-.206,-.26);
  });
  // Floor lamp, pleated linen shade and an idle cat on the ottoman.
  cyl(iron,-1.841,.051,-1.031,.248,.072,.197,24);
  metal(-1.84,.072,-1.031,-1.84,1.879,-1.031,.029);
  cyl(0xffce87,-1.84,2.021,-1.031,.423,.473,.243,28,0,0,0,'lit');
  for(let i=0;i<28;i++){
    const a=i*pi/14,x=Math.cos(a),z=Math.sin(a);
    rod(0xe4ab65,-1.84+.422*x,1.783,-1.031+.422*z,-1.84+.242*x,2.257,-1.031+.242*z,.008);
  }
  for(const [r,y] of [[.426,1.785],[.246,2.256]])ring(gold,-1.84,y,-1.031,r,.018,0,0,pi/2);
  glow(-1.759,2.038,-.788,0xffaf49,2.086,.51);
  light(-1.586,1.871,-.683,0xffb863,2.881,1.38);
  light(-1.651,2.523,.873,0xffce8c,2.452,1.16);
  light(1.229,2.431,-1.754,0x91caff,2.27,.61);
  const cx=-.13,cz=1.06;
  cyl(walnut,cx,.164,cz,.444,.239,.467,36);
  cyl(0xb27546,cx,.314,cz,.526,.19,.526,36,0,0,0,'cloth');
  ring(0xe6b580,cx,.383,cz,.519,.013,0,0,pi/2);
  ball(0xd89357,cx,.512,cz,.406,.148,.299);
  ball(0xe6c8a5,cx+.22,.554,cz+.132,.168,.139,.146);
  for(const s of [-1,1]){
    cyl(0xab7550,cx+.22+s*.087,.686,cz+.136,.061,.129,.004,6,0,s*-.12);
    ball(0x41281d,cx+.216+s*.067,.565,cz+.261,.029,.008,.009);
  }
  ball(0xcd9d76,cx+.215,.531,cz+.274,.018,.013,.011);
  for(let i=0;i<21;i++){
    const a=i*.142;
    ball(i>16?0xf8d3aa:i%6<2?0xad673d:0xce814c,cx-.342*Math.sin(a),.489+.03*Math.sin(a),cz+.264*Math.cos(a),.067,.057,.063);
  }
  for(let i=0;i<3;i++)ball(0xb76a36,cx-.034-i*.083,.643-i*.008,cz-.032,.021,.016,.074,0,-.02);
  stack(-1.961,.014,1.863,4,1.22);
  plant(2.452,.005,.516,1.52,0x905232);
  plant(-1.388,.012,1.923,.676,0xb89d6f);
  // The reading light hanging over the rug.
  rod(iron,.84,3.88,-2.196,.84,3.88,.395,.025);
  rod(gold,.84,3.636,-2.193,.84,3.88,-1.58,.019);
  rod(iron,.84,3.88,.395,.84,3.28,.395,.016);
  cyl(0x416455,.84,3.161,.395,.343,.202,.084,24);
  ring(gold,.84,3.064,.395,.341,.015,0,0,pi/2);
  ball(0xffeaaa,.84,3.039,.395,.121,.102,.121,0,0,0,'lit');
  glow(.84,3,.395,0xffae47,1.46,.46);
  light(.84,2.83,.39,0xffc578,3.658,.883);
  return [1.22,1.04,-1.31];
}
