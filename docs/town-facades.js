// Exteriors for the three cutaways. The origin is the centre of the threshold.
// All trims clear the 1.36 x 2.04 opening so the working leaves can swing.
const bronze=0xbf9050, honey=0xf1c06d, opal=0xffdc92;
const sides=[-1,1], pi=Math.PI;

export function facade(k,id){
  const {box}=k;
  const [wall,trim,edge]={
    academic:[0x885338,0x4e3026,0xb17a49],
    internships:[0x592833,0x33232b,0xc69454],
    skills:[0x96bab9,0xeed7af,0x498088]
  }[id];
  const wood=(c,x,y,z,w,h,d)=>box(c,x,y,z,w,h,d,0,0,0,'wood');
  for(const s of sides){
    box(wall,1.48*s,1.02,.044,1.6,2.04,.088);
    wood(trim,1.48*s,.085,.141,1.6,.17,.188);
    wood(edge,1.48*s,.172,.218,1.6,.024,.043);
    wood(trim,2.21*s,2,.115,.14,4,.202);
    wood(trim,.759*s,1.02,.138,.158,2.04,.226);
    wood(edge,.721*s,1.06,.255,.044,1.94,.022);
    wood(trim,.785*s,.174,.174,.21,.348,.21);
    wood(edge,.785*s,.348,.174,.21,.044,.21);
  }
  box(wall,0,2.994,.044,4.56,1.908,.088);
  wood(trim,0,2.109,.138,1.71,.138,.224);
  wood(edge,0,2.079,.255,1.54,.036,.025);
  wood(trim,0,3.932,.111,4.56,.136,.222);
  wood(edge,0,3.863,.148,4.52,.038,.195);
  if(id==='academic')bookshop(k,wood);
  if(id==='internships')cinema(k,wood);
  if(id==='skills')atelier(k,wood);
}

function bookshop(k,wood){
  const {box,ball,rod,ring,cyl}=k;
  const walnut=0x523022,cedar=0xa0663b,leaf=0x295145;
  const bindings=[0xb44b34,0x2c655c,0xe4ab56,0x825638,0x483c4e,0x7a903e,0xb88367,0x345168];
  // Luminous windows and recessed shelves, with a few books stacked flat.
  for(const s of sides){
    const x=1.49*s;
    wood(walnut,x,1.198,.121,1.25,1.982,.121);
    wood(cedar,x,.357,.19,1.083,.241,.041);
    wood(walnut,x,.357,.216,.982,.156,.023);
    box(0xf1ac59,x,1.286,.19,1.068,1.48,.022,0,0,0,'lit');
    for(const y of [.501,1.044,1.532,2.063]){
      wood(cedar,x,y,.239,1.122,.053,.116);
      box(bronze,x,y,.303,1.071,.014,.014);
    }
    for(const [row,y] of [[0,.53],[1,1.072],[2,1.559]]){
      for(let i=0;i<8;i++){
        const j=1+i*7+row*13+s*3+8;
        if(i>=5&&s===row-1){
          const h=.056+i*.003;
          wood(bindings[(j+1)%8],x+.323,y+.045+(i-5)*.078,.239,.361-i*.004,h,.086);
          box(0xfce4b1,x+.314,y+.045+(i-5)*.078,.284,.28,.035,.009);
        }else{
          const h=.22+.14*(j%11)/10;
          const u=x-.454+i*.127;
          wood(bindings[(j+4)%8],u,y+h/2,.24,.116,h,.08);
          box(0xffce85,u,y+h*.72,.282,.081,.014,.012);
          if(j%3===2)box(0xf9d898,u,y+h*.39,.282,.052,.045,.012);
        }
      }
    }
    wood(cedar,x,.5,.255,1.27,.069,.176);
    // Finials and a pair of opal shades either side of the entrance.
    const a=.798*s;
    rod(bronze,a,1.856,.21,a,1.856,.372,.024,'brass');
    cyl(bronze,a,1.826,.372,.093,.069,.037,12);
    ball(opal,a,1.72,.372,.076,.103,.076,0,0,0,'lit');
    ball(bronze,a,1.619,.372,.03);
  }
  // Amber transom, with green panes and a central open-book motif.
  wood(walnut,0,3.051,.123,4.29,1.6,.081);
  for(let i=-6;i<=6;i++){
    box(i%3?0xe6a357:0xbba054,i*.314,3.47,.172,.274,.562,.024,0,0,0,'lit');
    if(i)box(leaf,i*.314,3.47,.186,.123,.123,.028,0,pi/4);
  }
  for(const y of [3.466,3.774])wood(cedar,0,y,.217,4.24,.034,.041);
  wood(cedar,0,2.727,.189,4.56,.907,.158);
  wood(leaf,0,2.727,.274,4.41,.774,.042);
  for(const y of [2.389,3.069])box(bronze,0,y,.303,4.238,.022,.014);
  for(const y of [2.264,3.195])wood(walnut,0,y,.207,4.56,.091,.283);
  for(const s of sides){
    box(bronze,s*2.109,2.73,.303,.022,.694,.012);
    box(bronze,s*1.066,2.734,.318,.726,.015,.032);
    box(honey,s*.716,2.734,.327,.067,.067,.032,0,pi/4);
    // Curved, fanned pages.
    for(let row=0;row<3;row++){
      let x=0,y=2.52+.111*row;
      for(let j=1;j<=6;j++){
        const u=s*j*.071,v=2.52+.111*row+.073*Math.sin(j*.456);
        rod(row?honey:bronze,x,y,.33,u,v,.33,.015,'brass');
        x=u;y=v;
      }
    }
    rod(honey,s*.426,2.551,.33,s*.426,2.778,.33,.014);
  }
  rod(honey,0,2.507,.333,0,2.745,.333,.019);
  ring(bronze,0,2.947,.332,.025,.011);
  // Trails of ivy wind down the lintel.
  for(const [x0,count] of [[-2.046,18],[-1.78,10],[2.024,11]]){
    let x=x0,y=3.88;
    for(let i=0;i<count;i++){
      const u=x0+Math.sin(i*.49)*.062,v=y-.089,a=i%2?1:-1;
      rod(0x46623d,x,y,.366,u,v,.366,.012);
      ball([0x49663d,0x739751,0x668d4b,0x9ca93f][i%4],u+a*.063,v,.377,.044,.098,.026,0,a*.81);
      x=u;y=v;
    }
  }
}

function cinema(k,wood){
  const {box,ball,cyl,print}=k;
  const ink=0x20252f,ruby=0x962f36,cream=0xf9ddb6;
  const bulb=(x,y,z,r)=>ball(opal,x,y,z,r,r,r,0,0,0,'lit');
  // Two original, text-free screenprints. The moon over the city and
  // a singer's microphone pick up the colours on the set inside.
  function poster(city){
    const canvas=document.createElement('canvas');
    canvas.width=280;canvas.height=430;
    const g=canvas.getContext('2d');
    const circle=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();};
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const navy='#182a42', paper='#ffe1a6', red='#d5563f';
    rect(0,0,280,430,paper);rect(10,10,260,410,city?'#336477':red);
    if(city){
      circle(157,142,92,paper);
      for(let i=0;i<9;i++){
        const x=10+i*29;
        const y=125+Math.round(55*(Math.sin(i*2.1)+1));
        rect(x,y,29,420-y,navy);
        for(let j=0;j<6;j++)for(let b=0;b<2;b++)
          if((i*5+j*3+b)%4===1)rect(x+5+b*11,y+12+j*16,6,9,paper);
      }
      for(let i=0;i<4;i++)rect(10,352+14*i,260,6,red);
    }else{
      circle(141,195,110,paper);
      g.save();g.translate(141,202);g.rotate(.36);
      circle(0,-45,57,navy);circle(0,22,57,navy);
      rect(-57,-45,114,67,navy);rect(-8,65,16,180,navy);
      for(let i=0;i<6;i++)rect(-34,-58+i*17,68,6,paper);
      g.lineWidth=9;g.strokeStyle=navy;g.beginPath();g.arc(0,19,74,0,pi);g.stroke();
      g.restore();
    }
    return canvas;
  }
  for(const s of sides){
    const x=1.493*s;
    wood(ink,x,1.17,.122,1.233,1.89,.12);
    box(bronze,x,1.197,.19,.978,1.44,.059,0,0,0,'brass');
    box(ink,x,1.197,.221,.902,1.372,.05);
    print(poster(s<0),x,1.197,.248,.827,1.27);
    for(const a of sides)box(bronze,x+a*.563,1.154,.211,.037,1.876,.053);
    for(let i=0;i<3;i++)box(bronze,x,.28+i*.058,.229,.63-i*.137,.026,.051);
    for(let i=0;i<9;i++)bulb(s*2.21,.373+i*.205,.231,.039);
  }
  wood(ink,0,3.417,.118,4.42,.872,.104);
  for(let i=-12;i<=12;i++){
    const h=.33+.362*(1+Math.cos(i*.625))*.5;
    box(i%2?ruby:bronze,i*.171,3.047+h/2,.18,.115,h,.068);
  }
  // Projecting marquee, globe lights and a brass projector medallion.
  box(ruby,0,2.59,.234,4.52,.697,.393);
  box(cream,0,2.602,.435,4.22,.354,.032,0,0,0,'lit');
  for(const s of sides){
    box(bronze,0,2.59+s*.36,.235,4.56,.055,.422);
    for(let i=-12;i<=12;i++)bulb(i*.175,2.597+s*.265,.445,.038);
    for(let i=-1;i<=1;i++)box(ruby,1.353*s,2.602+i*.06,.455,1.29-.125*Math.abs(i),.026,.024);
  }
  const disk=(c,x,y,z,r)=>cyl(c,x,y,z,r,.023,r,30,0,0,pi/2);
  disk(bronze,0,2.74,.476,.576);disk(ink,0,2.74,.502,.518);
  for(const x of [-.221,.086]){
    disk(honey,x,2.91,.526,.146);disk(ink,x,2.91,.553,.03);
    for(let i=0;i<5;i++)disk(ink,x+Math.sin(i*1.257)*.09,2.91+Math.cos(i*1.257)*.09,.55,.033);
  }
  box(honey,-.061,2.619,.525,.459,.237,.047);
  for(let i=0;i<8;i++)
    box(honey,.184+i*.02,2.619,.53,.022,.106+i*.024,.046);
}

function atelier(k,wood){
  const {box,cyl,ball,rod,ring}=k;
  const ivory=0xf8e6c8,paint=0x4b8589,rose=0xd96865,leaf=0x346750;
  const disk=(c,x,y,z,r,mat='')=>cyl(c,x,y,z,r,.028,r,32,0,0,pi/2,mat);
  // Roman-arched top windows to the sleeping loft.
  for(const s of sides){
    const x=s*1.472;
    for(const [c,r,z] of [[ivory,.554,.109],[paint,.482,.141],[0xffc978,.435,.174]]){
      disk(c,x,3.255,z,r,z>.17?'lit':'');
      box(c,x,3.055,z,2*r,.407,.03,0,0,0,z>.17?'lit':'');
    }
    for(let i=1;i<=5;i++){
      const a=i*pi/6;
      rod(paint,x,3.241,.205,x+.461*Math.cos(a),3.241+.461*Math.sin(a),.205,.017);
    }
    wood(paint,x,3.246,.201,.949,.036,.031);
    wood(ivory,x,2.854,.188,1.155,.073,.239);
    wood(ivory,x,2.752,.18,.976,.137,.082);
    wood(paint,x,2.749,.224,.849,.062,.034);
    for(const a of sides)wood(paint,x+.159*a,3.04,.197,.025,.412,.026);
    // Workshop casements with leaded upper panes and flower boxes.
    wood(ivory,x,1.316,.119,1.103,1.529,.107);
    wood(paint,x,1.314,.18,.967,1.403,.065);
    box(0xf8ce95,x,1.316,.215,.868,1.299,.024,0,0,0,'lit');
    for(const a of sides)wood(paint,x+.145*a,1.308,.243,.036,1.304,.04);
    for(const y of [1.14,1.64])wood(paint,x,y,.243,.935,.031,.04);
    for(let j=0;j<3;j++)box(0xf1947e,x+(j-1)*.29,1.795,.237,.12,.12,.017,0,pi/4,0,'lit');
    wood(paint,x,.543,.234,1.208,.251,.31);
    wood(ivory,x,.67,.233,1.24,.055,.358);
    for(let i=0;i<8;i++){
      const a=x-.496+i*.142,h=.804+.042*Math.sin(i*2.21);
      ball(i%2?0x648b4c:leaf,a,.746,.303,.113,.107,.095);
      ball(i%2?leaf:0x96a449,a,.745,.394,.062,.096,.032,0,i%2?.672:-.89);
      for(let j=0;j<4;j++)ball([0xf49087,rose,0xeec692][i%3],a+.044*Math.cos(j*pi/2),h+.044*Math.sin(j*pi/2),.388,.049,.05,.036);
      ball(opal,a,h,.414,.027);
    }
  }
  // Fabric valance, enamel badge and open brass scissors.
  for(let i=0;i<21;i++){
    const c=i%2?0x6d9fa0:ivory,x=(i-10)*.214;
    box(c,x,2.396,.235,.214,.044,.431,0,0,.443,'cloth');
    box(c,x,2.273,.412,.214,.084,.028);
    ball(c,x,2.241,.412,.107,.074,.014);
  }
  wood(ivory,0,2.56,.11,4.56,.111,.155);
  disk(0x38646c,0,3.239,.105,.53);
  ring(bronze,0,3.239,.132,.496,.024);
  for(const s of sides){
    ring(honey,s*.135,3.056,.149,.093,.022);
    rod(ivory,s*.09,3.125,.15,-s*.186,3.545,.15,.029);
  }
  ball(bronze,0,3.258,.19,.043);
}
