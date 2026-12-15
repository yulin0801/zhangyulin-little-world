// Two street corners. All measurements are in local model coordinates.
const pi=Math.PI, brass=0xc99551, iron=0x343c41, milk=0xffedcb, bulb=0xffdd95;
const wood='wood', metal='brass', stone='stone', lit='lit', cloth='cloth';

function vine({rod,ball,rand},x,y,z,n,length){
  for(let i=0;i<n;i++){
    const a=x+i*.105,b=y-length*(.45+rand()*.55);
    rod(0x667546,a,y,z,a,b,z+.07,.012);
    for(let j=0;j<7;j++){
      ball([0x355842,0x748246,0x65804b,0x9da85c][(i+j)%4],a+(j%2?.047:-.041),
           y+(b-y)*j/6,z+.022+.087*j/6,.089,.047,.052,0,j%2?-.44:.41);
    }
  }
}

export function life(k) {
  const {box,ball,cyl,rod,ring,group,text,plant,rand,light,glow}=k;
  const mint=0x5c998c, deep=0x2c5a57, salmon=0xd16042, custard=0xefcb98,
        cake=0xf3ce9b, coffee=0x5d3729, oak=0xa36946, cream=0xffe9bd;
  // Pale sidewalk, a rounded kerb and a narrow piece of a zebra crossing.
  box(0x414550,0,-.155,0,5.8,.17,4.6,0,0,0,stone);
  box(0x545460,0,-.069,0,5.8,.026,4.59,0,0,0,stone);
  for(let i=0;i<7;i++) box(0xece5cb,1.80,-.054,i*.31-.60,1.64,.009,.162);
  box(0xf3b46b,2.687,-.054,0,.037,.009,4.46);
  for(let i=0;i<11;i++)box(i%2?0xc3aea0:0xd4b9a5,-2.635+i*.471,-.034,1.663,.462,.084,.18,0,0,0,stone);
  for(let i=0;i<8;i++)box(0xe4d0b7,-2.57+i*.658,-.028,1.18,.644,.055,.785,0,0,0,stone);
  box(0xc6b6a9,-.288,-.035,-.755,5.205,.07,3.10,0,0,0,stone);
  for(let i=0;i<9;i++)box(i%2?0xc8b6a1:0xe6d0ad,2.21,-.032,i*.434-2.075,.183,.074,.423,0,0,0,stone);
  for(let i=0;i<4;i++)box(milk,-2.45+.78*i,-.05,2.137,.44,.01,.048);

  // Wraparound shop windows and the dark wooden pastry counter.
  box(oak,-.493,.071,-.784,4.08,.14,2.76,0,0,0,wood);
  box(custard,-.49,1.31,-2.075,4.06,2.62,.135);
  box(0xecaf85,-2.461,1.31,-.73,.15,2.62,2.75);
  box(custard,-.494,2.365,-.75,4.075,.544,2.775);
  for(const x of [-2.42,.365,1.441]){
    box(mint,x,1.07,.542,.178,2.14,.192,0,0,0,wood);
    box(deep,x,.167,.554,.201,.335,.22);
  }
  for(const z of [-1.982,-.856])box(mint,1.46,1.07,z,.175,2.14,.14,0,0,0,wood);
  box(mint,-1.04,.355,.491,2.737,.57,.24,0,0,0,wood);
  box(mint,1.432,.355,-.761,.22,.57,2.58,0,0,0,wood);
  for(let j=0;j<4;j++){
    const x=-2.006+.64*j;
    box(deep,x,.339,.62,.54,.345,.033);
    box(0x6dafa0,x,.34,.64,.493,.302,.019);
  }
  box(coffee,-1.04,.65,.55,2.824,.084,.32,0,0,0,wood);
  box(coffee,1.472,.65,-.715,.302,.084,2.64,0,0,0,wood);
  for(const x of [-1.527,-.626])box(mint,x,1.38,.53,.056,1.42,.085);
  box(mint,-1.02,1.757,.53,2.74,.063,.087);
  box(mint,1.46,1.757,-.726,.087,.063,2.575);
  box(deep,.903,1.093,.503,.904,2.068,.119,0,0,0,wood);
  box(0x9b482e,.9,1.092,.58,.825,1.994,.06,0,0,0,wood);
  box(salmon,.9,1.099,.623,.757,1.923,.051,0,0,0,wood);
  box(0x8b442f,.9,1.385,.659,.623,1.025,.042);
  box(0xffc578,.9,1.401,.689,.549,.94,.02,0,0,0,lit);
  box(salmon,.90,1.592,.704,.58,.04,.032);
  box(0x7b392b,.90,.478,.654,.66,.50,.027);
  box(salmon,.90,.478,.673,.59,.43,.026);
  ball(brass,.63,.919,.73,.054,.054,.054,0,0,0,metal);
  box(deep,.9,1.38,.716,.411,.178,.042,0,.088);
  text('OPEN',milk,.9,1.384,.741,.32,.116,0,.088);
  box(oak,.909,.08,.825,1,.162,.357,0,0,0,wood);
  for(let i=0;i<8;i++)box(0x8b583e,.502+i*.115,.17,.82,.105,.023,.31,0,0,0,wood);

  // The back wall is visible from both sides of the vitrine.
  box(0x81492c,-.38,.51,-1.533,3.75,.766,.743,0,0,0,wood);
  box(cream,-.38,.919,-1.515,3.85,.095,.836,0,0,0,stone);
  for(const y of [1.34,1.795]){
    box(coffee,-.69,y,-1.802,2.795,.072,.358,0,0,0,wood);
    for(let i=0;i<11;i++){
      const x=-1.897+i*.231,h=.125+.166*rand();
      cyl([mint,0xad4534,0x713f26,cream][i%4],x,y+.04+h/2,-1.78,.077,h);
      cyl(brass,x,y+.055+h,-1.78,.082,.033);
      box(cream,x,y+.022+h/2,-1.706,.091,h*.34,.017);
    }
  }
  box(0x263e37,.98,1.68,-1.977,.746,.672,.057);
  for(let j=0;j<5;j++)box(milk,.96,1.892-j*.086,-1.934,.432+.14*rand(),.016,.018);
  box(salmon,-1.51,1.173,-1.436,.69,.43,.404);
  box(iron,-1.52,1.127,-1.227,.512,.237,.044);
  for(const x of [-1.637,-1.36])cyl(cream,x,1.417,-1.455,.065,.095,.083);
  box(deep,-.614,.501,.027,3.241,.752,.615);
  for(let i=0;i<27;i++)box(0x5f8171,-2.173+i*.12,.501,.346,.09,.705,.025,0,0,0,wood);
  box(oak,-.614,.881,.041,3.38,.085,.697,0,0,0,wood);
  group(0,-.07,.265,0,0,0,()=>{
  for(let j=0;j<4;j++){
    const x=-1.807+j*.623;
    cyl(cream,x,1.027,-.1,.25,.054);
    if(j===1||j===3) {
      cyl(j===1?cake:coffee,x,1.153,-.1,.17,.193);
      cyl(milk,x,1.263,-.1,.177,.043);
      for(let a=0;a<5;a++)ball(0xce3730,x+.105*Math.cos(a*1.257),1.314,-.1+.105*Math.sin(a*1.257),.033,.051,.034);
    } else for(let i=0;i<3;i++) {
      const px=x+.116*Math.sin(i*2.1),pz=-.10+.117*Math.cos(i*2.1);
      ball(0xcf7734,px,1.115,pz,.115,.075,.088);
      for(let m=-1;m<=1;m++)box(cake,px+.041*m,1.177,pz,.018,.013,.088,.3);
    }
  }
  });
  for(const x of [-1.89,-.769,.337]){
    cyl(iron,x,1.933,-.09,.015,.368);
    cyl(x<-.9?salmon:deep,x,1.736,-.09,.222,.19,.083);
    cyl(bulb,x,1.638,-.09,.19,.023,.19,20,0,0,0,lit);
    ball(bulb,x,1.603,-.09,.063,.075,.059,0,0,0,lit);
    glow(x,1.576,-.075,0xffb23e,.964,.37);
    light(x,1.523,-.066,0xffbb6f,1.83,1.18);
  }
  // Scalloped cotton awning and the two faces of the painted name board.
  for(let i=0;i<13;i++){
    const x=-2.402+i*.227,c=i%2?milk:salmon;
    box(c,x,2.068,.873,.228,.054,.591,0,0,.27,cloth);
    box(c,x,1.934,1.146,.227,.113,.053,0,0,0,cloth);
    ball(c,x,1.878,1.145,.114,.069,.026,0,0,0,cloth);
  }
  for(const x of [-2.454,.417])rod(brass,x,1.457,.591,x,1.891,1.132,.022,metal);
  box(oak,-.499,2.395,.676,3.14,.5,.095,0,0,0,wood);
  box(deep,-.499,2.395,.729,3.046,.425,.033,0,0,0,wood);
  text('日 和 咖 啡',milk,-.51,2.403,.757,1.887,.338);
  for(const x of [-1.851,.851])ball(brass,x,2.398,.764,.045);
  box(deep,1.555,2.388,-.657,.072,.407,2.235);
  text('COFFEE',milk,1.598,2.402,-.654,1.776,.27,pi/2);
  box(mint,-.483,2.68,-.744,4.25,.119,2.938);
  box(0xb17d62,-.483,2.755,-.744,4.202,.087,2.878,0,0,0,stone);
  for(const x of [-2.49,1.532])box(custard,x,2.864,-.725,.105,.18,2.855);
  for(const z of [-2.094,.664])box(custard,-.48,2.87,z,4.132,.183,.108);
  // A condenser, pipework, and a planted roof terrace.
  box(0xc9c1a2,-1.777,3.042,-1.474,1.00,.513,.553);
  for(let j=0;j<9;j++)box(iron,-2.15+j*.09,3.038,-1.188,.037,.333,.018);
  ring(iron,-1.78,3.315,-1.468,.207,.023,0,0,pi/2);
  for(const x of [-.653,-.478])rod(iron,-1.281,2.952,-1.55,x,2.949,-1.55,.041);
  for(let j=0;j<3;j++)plant(.451+j*.335,2.801,-1.643,.51+.23*rand(),[oak,salmon,milk][j]);
  vine(k,-2.383,2.969,.777,4,.57);
  // A row of lights catches the roof garden railing.
  for(const x of [-2.48,1.49])cyl(iron,x,3.264,-1.989,.023,.826);
  for(let j=0;j<8;j++){
    const u=j/8,v=(j+1)/8,x=-2.48+3.97*u,h=3.65-.22*Math.sin(u*pi);
    rod(iron,x,h,-1.989,-2.48+3.97*v,3.65-.22*Math.sin(v*pi),-1.989,.013);
    if(j){
      cyl(iron,x,h-.062,-1.989,.021,.093);
      ball(bulb,x,h-.154,-1.989,.05,.063,.05,0,0,0,lit);
      glow(x,h-.154,-1.989,bulb,.433,.38);
    }
  }

  function bistro(x,z){
    cyl(iron,x,.398,z,.042,.786);
    cyl(iron,x,.046,z,.23,.083,.19);
    cyl(oak,x,.814,z,.405,.084,.405,24,0,0,0,wood);
    cyl(milk,x,.868,z,.134,.025);
    cyl(milk,x,.949,z,.076,.14,.097);
    ring(milk,x+.099,.95,z,.046,.013);
    cyl(coffee,x,1.021,z,.075,.007);
    k.steam(x,1.026,z);
    for(const d of [-1,1]){
      const p=x+.574*d;
      cyl(mint,p,.519,z,.226,.069);
      for(const u of [-1,1])for(const v of [-1,1]){
        rod(iron,p+u*.166,.01,z+v*.166,p+u*.122,.504,z+v*.122,.025);
        if(u===d)rod(deep,p+u*.157,.503,z+v*.122,p+u*.19,.924,z+v*.155,.029);
      }
      box(mint,p+d*.19,.872,z,.063,.184,.382,0,0,0,wood);
    }
  }
  bistro(-1.338,1.244);
  group(-.126,.002,1.256,.218,0,0,()=>{
    for(const d of [-1,1])box(oak,0,.384,d*.147,.597,.772,.064,0,0,-.351*d,wood);
    box(0x233e3a,0,.411,.179,.496,.585,.041,0,0,-.351);
    text('MENU',milk,0,.569,.156,.385,.107,0,0,-.351);
    for(let j=0;j<4;j++)box(milk,0,.463-.072*j,.19+.026*j,.257+.07*rand(),.01,.018);
  });
  plant(-2.444,.0,1.044,.816,0xb86d4d);
  plant(1.537,.0,.837,.676,0xc9664d);
  // A bicycle propped up beside the side counter, with a wicker basket.
  group(1.832,.008,-.883,pi/2,0,0,()=>{
    for(const d of [-1,1]){
      const x=d*.536;
      ring(iron,x,.326,0,.301,.028);
      ring(0xb6b1a2,x,.326,0,.279,.012);
      for(let i=0;i<5;i++){
        const u=.27*Math.cos(pi*i/5),v=.27*Math.sin(pi*i/5);
        rod(0xc0c5c1,x-u,.326-v,0,x+u,.326+v,0,.006);
      }
      cyl(brass,x,.326,0,.033,.092,.033,8,0,0,pi/2);
    }
    for(const [a,b,c,d] of [[-.536,.326,-.079,.25],[-.536,.326,-.19,.796],
      [-.079,.25,-.228,.916],[-.15,.594,.369,.741],[-.079,.25,.39,.668],
      [.536,.326,.323,.987]])rod(0xe96a3d,a,b,0,c,d,0,.027,metal);
    ring(iron,-.079,.25,.04,.094,.013);
    ball(coffee,-.222,.939,0,.161,.049,.073);
    rod(iron,.323,.988,-.18,.323,.988,.18,.025);
    box(oak,.54,.826,0,.296,.221,.294,0,0,0,wood);
    for(const h of [.75,.856,.945])box(custard,.54,h,0,.313,.025,.31);
    box(coffee,.54,.971,0,.27,.014,.271);
  });
  // Street lamp on a turned base.
  const x=1.965,z=1.485;
  cyl(iron,x,1.37,z,.043,2.735,.033);
  cyl(deep,x,.298,z,.113,.588,.064);
  for(const y of [.115,.582,2.292])cyl(brass,x,y,z,.092,.052);
  rod(iron,x,2.71,z,x,2.71,z-.497,.034);
  rod(iron,x,2.405,z,x,2.702,z-.304,.025);
  cyl(deep,x,2.594,z-.49,.219,.205,.079);
  ball(bulb,x,2.434,z-.49,.139,.16,.139,0,0,0,lit);
  glow(x,2.423,z-.49,bulb,1.27,.43);
  light(x,2.343,z-.49,0xffb668,2.801,1.38);
  light(.783,1.292,-1.234,0xffc281,2.64,1.31);
  return [-.727,1.22,.41];
}

export function contact(k) {
  const {box,ball,cyl,rod,ring,group,text,plant,rand,light,glow}=k;
  const red=0xbd3127, rust=0x802f25, sage=0x43614e, spruce=0x233e39, pine=0x334d43;
  const trim=0x6e4832, oak=0xb18352, pale=0xffdb9c, honey=0xffbd5d, plaster=0xecd3a7;
  box(0x594036,0,-.15,0,5.8,.18,4.6,0,0,0,wood);
  box(0x727642,0,-.054,0,5.77,.108,4.55,0,0,0,stone);
  for(let i=0;i<5;i++){
    box([0xc7afa0,0xd9c3a9,0xb6a789][i%3],.49+Math.sin(i*.88)*.16,.032,.81+.324*i,
        1.12,.074,.294,.045*Math.cos(i),0,0,stone);
  }
  // Cottage shell and exposed beams. The left facade faces the street.
  const X=.49, Z=-.562, front=.705, left=-1.33;
  box(plaster,X,1.137,Z,3.64,2.246,2.534);
  for(let j=0;j<3;j++){
    for(let i=0;i<10;i++)box([0xae6547,0x864734,0xb16241][Math.floor(rand()*3)],-1.136+.36*i,.074+j*.126,.724,.347,.12,.051,0,0,0,stone);
    for(let i=0;i<7;i++)box(i%2?0x975745:0xab6547,-1.366,.074+j*.126,-1.625+.35*i,.073,.119,.34,0,0,0,stone);
  }
  for(const x of [left,.014,.964,2.30])box(trim,x,1.13,.736,.104,2.25,.115,0,0,0,wood);
  for(const z of [-1.843,-.546,.691])box(trim,left,1.13,z,.118,2.26,.114,0,0,0,wood);
  for(let i=0;i<19;i++){
    const w=3.52*(1-i/19);
    box(i%2?0xd79f61:0xdaaa70,X,2.247+i*.081,Z,w,.081,2.526,0,0,0,wood);
  }
  box(trim,X,2.236,.721,3.834,.14,.17,0,0,0,wood);
  const slope=.738;
  for(const d of [-1,1]){
    group(X+d*.996,2.86,Z,0,-d*slope,0,()=>{
      box(spruce,0,0,0,2.73,.135,3.091,0,0,0,wood);
      for(let j=0;j<10;j++)for(let i=0;i<8;i++){
        const c=[0x476756,0x557460,0x54705d,0x3c5b4e][Math.floor(rand()*4)];
        box(c,(1.222-j*.272)*d,.097,i*.382-1.337,.322,.049,.375,0,-d*.112,0,stone);
      }
      box(trim,0,0,1.556,2.789,.209,.129,0,0,0,wood);
      box(pale,0,.024,1.628,2.785,.043,.027);
      box(trim,d*1.34,-.028,0,.124,.166,3.21,0,0,0,wood);
    });
  }
  rod(pine,X,3.83,-2.124,X,3.83,1.044,.114);
  for(let i=0;i<9;i++)box(i%2?0xb76b52:0x9b4b36,1.577,2.73+i*.14,-1.255,.434,.135,.455,0,0,0,stone);
  box(trim,1.577,3.945,-1.255,.543,.168,.554);
  box(iron,1.577,4.035,-1.255,.318,.026,.31);
  function panes(x,y,z,a){
    group(x,y,z,a,0,0,()=>{
      box(trim,0,0,0,.872,1.10,.117,0,0,0,wood);
      box(honey,0,0,.066,.738,.972,.047,0,0,0,lit);
      for(const d of [-1,1]) {
        box(oak,d*.123,0,.105,.028,.979,.033,0,0,0,wood);
        box(oak,0,d*.169,.105,.756,.037,.036,0,0,0,wood);
        box(sage,d*.499,0,.046,.148,1.038,.098,0,0,0,wood);
        for(let i=0;i<7;i++)box(pine,d*.499,.425-.141*i,.108,.123,.045,.044);
      }
      box(trim,0,-.568,.056,1.06,.088,.361,0,0,0,wood);
      box(0x9a5739,0,-.478,.173,.856,.178,.209,0,0,0,wood);
      for(let i=0;i<11;i++){
        const px=-.417+i*.08;
        ball(i%2?0x6b8033:0x455d36,px,-.353,.208,.081,.122,.074,0,rand()-.5);
        ball(i%3?0xf29074:milk,px,-.236-rand()*.111,.249,.045,.051,.039);
      }
    });
  }
  for(const d of [-1,1]){
    panes(X+1.158*d,1.175,.731,0);
    panes(left,1.175,Z+d*.631,-pi/2);
  }
  // Red glazed entrance, brass mail slot and a sealed letter over the door.
  box(rust,X,1.009,.768,.854,1.876,.17,0,0,0,wood);
  box(red,X,1.01,.864,.742,1.782,.06,0,0,0,wood);
  box(bulb,X,1.456,.902,.595,.632,.03,0,0,0,lit);
  box(rust,X,1.456,.93,.036,.655,.041);
  box(rust,X,1.456,.93,.61,.036,.041);
  box(brass,X,.915,.929,.35,.117,.057,0,0,0,metal);
  box(iron,X,.925,.96,.268,.039,.026);
  ball(brass,X+.276,.854,.975,.049);
  box(0x978478,X,.116,.994,1.126,.193,.435,0,0,0,stone);
  box(spruce,X,2.079,.833,1.756,.352,.14,0,0,0,wood);
  text('邮 政 局',pale,X,2.077,.914,1.132,.256);
  box(trim,X,2.716,.784,1.198,.708,.135,0,0,0,wood);
  box(milk,X,2.716,.859,1.086,.607,.054);
  for(const d of [-1,1]){
    rod(oak,X+d*.522,3.002,.902,X,2.647,.902,.022);
    rod(oak,X+d*.522,2.434,.90,X+d*.121,2.722,.90,.014);
  }
  cyl(red,X,2.666,.917,.111,.064,.111,16,0,0,pi/2);
  vine(k,-1.226,2.182,.853,5,.582);
  vine(k,1.794,2.198,.818,4,.766);
  // Pillar box, leaning signpost and a picket garden.
  const x=-1.598,z=1.496;
  cyl(iron,x,.128,z,.421,.254,.41);
  cyl(red,x,.908,z,.355,1.434,.335,28);
  for(const y of [.29,1.529])cyl(rust,x,y,z,.373,.086,.375,24);
  cyl(red,x,1.65,z,.43,.164,.385,28);
  ball(red,x,1.707,z,.372,.163,.372);
  ball(brass,x,1.901,z,.059);
  group(x,0,z,-.52,0,0,()=>{
    box(rust,0,1.339,.317,.442,.204,.094);
    box(iron,0,1.322,.378,.383,.072,.041);
    box(red,0,1.429,.394,.476,.062,.147,0,0,.22);
    text('POST',milk,0,1.091,.367,.364,.117);
    box(brass,0,.788,.34,.318,.384,.045,0,0,0,metal);
    box(milk,0,.788,.373,.266,.345,.023);
    for(let i=0;i<4;i++)box(iron,0,.877-i*.057,.39,.173,.014,.016);
  });
  for(let i=0;i<8;i++){
    box(milk,1.293+i*.197,.325,2.036,.143,.647,.061,0,0,0,wood);
    box(milk,-2.657,.316,-1.892+i*.237,.061,.63,.151,0,0,0,wood);
  }
  for(const y of [.176,.457]){
    box(pale,1.978,y,1.977,1.61,.08,.094);
    box(pale,-2.595,y,-1.054,.094,.08,1.92);
  }
  for(const [x,z,h] of [[-2.16,-1.557,1.92],[-1.959,-.116,.836],[2.335,1.28,1.026],[1.558,1.487,.716],[-.563,1.411,.61]]){
    plant(x,0,z,h,0x975336);
  }
  for(const x of [-.029,1.004]){
    box(iron,x,1.693,.944,.108,.075,.38);
    cyl(bulb,x,1.55,1.085,.102,.22,.086,8,0,0,0,lit);
    cyl(spruce,x,1.7,1.085,.162,.092,.045,8);
    glow(x,1.539,1.177,0xffaf55,.971,.47);
    light(x,1.53,1.317,0xffb55a,1.89,1.48);
  }
  light(-1.973,1.425,-.497,0xffc071,2.191,1.434);
  light(X,3.013,1.33,0xffce85,1.754,1.103);
  light(-2.051,1.149,2.104,0xffca79,1.343,.882);
  return [X,1.283,.869];
}
