// Two open-sided rooms. All furniture is in the same local units as the floor.
const PI = Math.PI, H = PI / 2, TAU = PI * 2;
const metal = 'brass', fabric = 'cloth', timber = 'wood', lit = 'lit';
const golden = 0xd4a568, cream = 0xf7dfb5, brass = 0xb2864d, bulb = 0xffdd91;
const coal = 0x25252b, slate = 0x3a4049, oak = 0x79462e;

// Stagger the joints and vary the stain of individual floorboards.
function deck({box,rand}, tones, frame) {
  box(frame,0,-.145,0,5.8,.19,4.6,0,0,0,timber);
  for(let i=0;i<15;i++) {
    const z=(i-7)*.3, split=(i%3-1)*.95+rand()*.27;
    for(const [a,b] of [[-2.85,split],[split,2.85]])
      box(tones[Math.floor(tones.length*rand())],(a+b)/2,-.028,z,b-a-.012,.056,.292,0,0,0,timber);
  }
  for(const j of [-1,1]){
    box(frame,0,-.03,j*2.272,5.8,.072,.056,0,0,0,timber);
    box(frame,j*2.875,-.03,0,.05,.072,4.50,0,0,0,timber);
    box(brass,j*2.902,-.15,0,.007,.018,4.59,0,0,0,metal);
  }
  box(brass,0,-.15,2.302,5.8,.018,.006,0,0,0,metal);
}

// A velvet proscenium, an illustrated cyclorama and the shooting floor.
export function internships(k) {
  const {box,ball,cyl,rod,ring,text,group,light,glow,rand}=k;
  const walnut=0x5a352a, merlot=0x822333, ruby=0xc14441, linen=0xe2c49c;
  deck(k,[0xa16a47,0x946046,0xaa7352,0x916143,0xa67351],walnut);
  box(walnut,0,1.96,-2.22,5.8,3.92,.16,0,0,0,timber);
  box(0x572f30,2.825,1.96,0,.15,3.92,4.48);
  for(let i=0;i<10;i++) {
    const start=i%2?-.24:0;
    for(let j=0;j<10;j++){
      const z=-2.14+start+j*.487;
      const a=Math.max(-2.14,z), b=Math.min(z+.487,2.22);
      if(b>a) box([0x9b5343,0x8d4939,0x794038,0x94574b][Math.floor(rand()*4)],2.731,1.1+i*.273,(a+b)/2,.045,.258,b-a-.018,0,0,0,'stone');
    }
  }
  box(0x25404b,2.72,.46,0,.10,.92,4.51,0,0,0,timber);
  for(let i=0;i<12;i++)box(0x325363,2.645,.45,-2.04+i*.37,.048,.72,.315,0,0,0,timber);
  for(const y of [.085,.93,3.82])box(walnut,2.71,y,0,.23,.118,4.51,0,0,0,timber);
  box(walnut,2.78,1.98,2.22,.23,3.96,.145,0,0,0,timber);
  box(walnut,0,3.93,-2.17,5.82,.14,.29,0,0,0,timber);
  box(walnut,2.765,3.93,.04,.27,.14,4.48,0,0,0,timber);

  // The stage floor and two shallow stairs.
  box(walnut,-.33,.129,-1.29,4.99,.258,1.72,0,0,0,timber);
  box(0xae714a,-.33,.292,-1.29,5.09,.066,1.78,0,0,0,timber);
  box(brass,-.33,.196,-.424,4.99,.023,.012,0,0,0,metal);
  box(oak,-.33,.075,-.28,2.98,.15,.31,0,0,0,timber);
  box(0xbe8655,-.33,.154,-.28,3.06,.05,.32,0,0,0,timber);
  // Recessed scenic backdrop. Curved cutouts layer into a dawn skyline.
  group(-.33,.32,-2.072,0,0,0,()=>{
    box(0xeee2c7,0,1.38,0,4.15,2.71,.105);
    const sky=[0xf6cc96,0xf2bb8f,0xe6a082,0xd88e76,0xa58084,0x867492,0x61678b,0x445885];
    sky.forEach((c,i)=>box(c,0,.822+i*.24,.068,3.75,.243,.016,0,0,0,lit));
    ball(0xffebaf,-.64,1.53,.093,.47,.47,.016,0,0,0,lit);
    for(const [x,y,w] of [[-.92,1.65,.6],[.78,1.89,.73],[.25,2.1,.42],[1.2,1.56,.53]])ball(0xffdab1,x,y,.119,w,.028,.01,0,0,0,lit);
    for(const [x,y,w,r,c,z] of [[.59,.95,1.30,.88,0x9e6a73,.129],[-.87,.96,1.07,.62,0xab6967,.14],[1.2,.86,.77,.64,0x655775,.16],[-1.28,.86,.83,.52,0x645372,.18]])ball(c,x,y,z,w,r,.011,0,0,0,lit);
    for(let i=0;i<24;i++){
      const x=-1.78+i*.154, h=.25+rand()*.57;
      box(i%2?0x323651:0x4d4a69,x,.6+h/2,.219,.158,h,.025,0,0,0,lit);
      for(let j=0;j<3;j++)if(rand()>.47)box(bulb,x,.51+h-.107*j,.238,.064,.044,.016,0,0,0,lit);
    }
    box(0x39627c,0,.36,.256,3.95,.53,.056,0,0,0,lit);
    for(let i=0;i<12;i++)box(i%3?0xf4bb77:cream,-.58+(rand()-.5)*.5,.15+i*.039,.292,.06+rand()*.45,.02,.012,0,0,0,lit);
    box(coal,0,.055,.297,3.94,.115,.05);
    for(const x of [-1.91,1.91])box(walnut,x,1.36,.286,.19,2.74,.08,0,0,0,timber);
  });
  for(const j of [-1,1]){
    const x=-.33+j*1.98;
    // The folds converge at the gold tiebacks, then flare at the hem.
    for(let i=0;i<8;i++){
      const offset=(i-3.5)*.133, z=-1.55+.065*Math.cos(i*PI);
      const c=[merlot,ruby,0x8f2531,0xbb3235][i%4];
      const waist=x+j*.185+offset*.54;
      const top=x+offset-j*.117;
      rod(c,top,3.34,z,waist,1.36,z+.08,.129,fabric);
      rod(c,waist,1.36,z+.08,x+offset*.88,.39,z+.10,.114,fabric);
    }
    for(let i=0;i<2;i++)rod(golden,x+j*.185-.34,1.4-i*.056,-1.25,x+j*.185+.34,1.4-i*.056,-1.25,.027,metal);
    rod(brass,x+j*.11,1.4,-1.22,x+j*.085,1.10,-1.20,.025,metal);
    cyl(golden,x+j*.085,1.05,-1.2,.07,.16,.025);
  }
  for(let i=0;i<11;i++)
    ball(i%2?0xa22a39:0x96273b,-2.53+i*.44,3.18,-1.55,.385,.27,.168,0,0,0,fabric);
  box(walnut,-.33,3.59,-1.67,5.07,.62,.68,0,0,0,timber);
  box(0x22343a,-.33,3.60,-1.313,4.96,.48,.04);
  for(const y of [3.38,3.826]){
    box(brass,-.33,y,-1.285,4.97,.045,.05,0,0,0,metal);
    for(let i=0;i<22;i++)ball(bulb,-2.69+.225*i,y,-1.225,.036,.036,.036,0,0,0,lit);
  }
  text('S T U D I O   0 8',0xffdf9e,-.33,3.60,-1.278,2.26,.292);
  for(const x of [-2.1,1.46])for(const y of [3.57,3.65])box(brass,x,y,-1.268,.73,.018,.012);

  // Poster rail and two framed, screen-printed programmes.
  for(const [i,z] of [[0,.10],[1,1.33]]){
    group(2.68,2.36,z,-H,0,0,()=>{
      box(walnut,0,0,0,1.08,1.62,.10,0,0,0,timber);
      box(linen,0,0,.06,.982,1.52,.035);
      box(i?0xcc7347:0x366473,0,.054,.082,.842,1.22,.012);
      ball(i?0xffba74:cream,-.05,.228,.093,.314,.314,.012);
      for(let j=0;j<5;j++)box(i?0x762533:0x183b55,(j-2)*.145,-.25,.115,.134,.55+.30*Math.sin(j*.71+i),.023);
      text(i?'STILLS':'FRAME',cream,0,-.38,.143,.65,.141);
    });
  }
  box(0x262021,2.61,3.44,.666,.14,.066,2.65);
  for(const z of [.11,1.35]){
    box(brass,2.452,3.43,z,.245,.049,.081,0,0,0,metal);
    box(bulb,2.29,3.364,z,.103,.075,.57,0,0,0,lit);
  }

  // Riveted tripod legs. Handles, spools, lens hood and socket.
  function stand(h,w,paint){
    for(let i=0;i<3;i++){
      const a=i*TAU/3, x=w*Math.cos(a), z=w*Math.sin(a);
      rod(paint,x,.06,z,0,h,0,.05,metal);
      rod(brass,0,.61,0,x*.74,h*.26,z*.74,.018,metal);
      cyl(coal,x,.046,z,.066,.089,.056);
      rod(golden,x*.405,h*.618,z*.405,x*.46,h*.57,z*.46,.063,metal);
    }
    cyl(coal,0,h,0,.135,.178,.125);
  }
  group(.17,0,1.20,-.13,0,0,()=>{
    stand(1.23,.55,oak);
    box(coal,0,1.35,0,.42,.118,.72);
    box(0x2d333a,0,1.684,-.02,.50,.592,.854);
    box(slate,-.259,1.68,0,.042,.477,.703);
    for(let i=0;i<5;i++)box(coal,-.293,1.724,-.277+i*.063,.025,.214,.023);
    for(const z of [-.233,.245]){
      rod(coal,0,1.914,z*.65,0,2.117,z,.06);
      for(const x of [-.157,.157]){
        cyl(coal,x,2.186,z,.234,.036,.234,28,0,H);
        ring(0xaf986d,x-.021,2.186,z,.214,.012,H);
        for(let i=0;i<5;i++)ball(0x71675e,x-.023,2.186+.134*Math.cos(i*TAU/5),z+.134*Math.sin(i*TAU/5),.012,.053,.053);
      }
      cyl(0x463e33,0,2.186,z,.182,.312,.182,22,0,H);
      cyl(golden,-.19,2.186,z,.038,.05,.038,12,0,H);
    }
    for(const [z,r,h,c] of [[-.511,.149,.176,slate],[-.623,.157,.071,brass],[-.719,.157,.126,coal],[-.84,.229,.174,coal],[-.934,.176,.012,0x4c5c69]])
      cyl(c,0,1.70,z,r,h,r,20,0,0,H,metal);
    rod(coal,.126,1.33,.23,.263,1.1,.822,.033);
    rod(oak,.247,1.129,.75,.287,1.067,.923,.053);
    box(0xb32632,-.291,1.711,.189,.023,.068,.125,0,0,0,lit);
    cyl(coal,0,1.75,.52,.076,.18,.076,12,0,0,H);
  });
  group(1.902,0,-.094,-.98,0,0,()=>{
    stand(1.65,.53,slate);
    cyl(coal,0,1.85,0,.045,.38);
    for(const j of [-1,1]){
      box(coal,j*.363,2.14,0,.055,.53,.063);
      cyl(golden,j*.396,2.333,0,.077,.074,.077,12,0,0,H);
    }
    box(coal,0,1.89,0,.766,.051,.062);
    group(0,2.31,0,0,0,.195,()=>{
      cyl(slate,0,0,0,.35,.61,.29,24,0,0,H,metal);
      for(const z of [-.28,-.15,.19,.28])ring(coal,0,0,z,.345-z*.10,.033);
      cyl(bulb,0,0,.336,.282,.029,.282,24,0,0,H,lit);
      for(const j of [-1,1]){
        box(coal,j*.374,0,.425,.033,.471,.284,j*.38);
        box(coal,0,j*.381,.442,.50,.035,.302,0,0,-j*.39);
      }
    });
  });
  glow(1.563,2.264,.13,0xffba64,1.63,.58);

  // Director's folding chair, striped slate and a pair of transport cases.
  group(-1.458,0,.616,-.38,0,0,()=>{
    for(const j of [-1,1]){
      for(const side of [-1,1])rod(oak,j*.378,.035,side*.308,-j*.38,.644,side*.308,.049,timber);
      rod(brass,0,.337,j*.308,0,.337,j*.385,.045,metal);
      box(walnut,j*.39,.77,0,.064,.33,.056);
      box(oak,j*.39,.93,0,.097,.062,.76,0,0,0,timber);
      box(oak,j*.39,.96,.343,.066,.82,.07,0,0,.087,timber);
    }
    box(0xc8874a,0,.641,0,.836,.073,.626,0,0,0,fabric);
    box(0xd19959,0,1.18,.366,.84,.318,.084,0,0,.087,fabric);
    text('DIRECTOR',coal,0,1.177,.415,.699,.128);
  });
  function caseBox(x,y,z,w,h,d){
    box(0x3e4041,x,y+h/2,z,w,h,d);
    for(const j of [-1,1]){
      for(const v of [y+.025,y+h-.034])box(brass,x,v,z,w+.025,.041,d+.023,0,0,0,metal);
      box(brass,x+w*.34*j,y+h*.66,z+d/2,.071,.14,.041,0,0,0,metal);
      box(brass,x+w*.493*j,y+h/2,z,.043,h,d+.036,0,0,0,metal);
    }
    box(coal,x,y+.17,z+d*.52,.24,.064,.1);
  }
  caseBox(1.637,0,1.361,1.189,.51,.741);
  caseBox(-2.283,0,1.727,.786,.461,.597);
  group(1.63,.496,1.5,-.37,0,-.104,()=>{
    box(coal,0,.36,0,1.03,.696,.088);
    text('SCENE    08',cream,0,.397,.053,.842,.146);
    for(const y of [.096,.26,.535])box(cream,0,y,.052,.961,.015,.014);
    for(const x of [-.158,.158])box(cream,x,.186,.05,.013,.161,.014);
    for(const a of [0,.238]){
      group(-.501,a?.77:.641,0,0,a,0,()=>{
        box(coal,.5,0,0,1.03,.105,.094);
        for(let i=0;i<5;i++)box(cream,.075+i*.20,0,.049,.086,.119,.009,0,-.53);
      });
    }
  });
  for(let i=0;i<3;i++)cyl(i===1?0xb09569:slate,-2.278,.506+i*.077,1.72,.279,.072,.279,24);
  for(let i=0;i<3;i++)ring(coal,.836,.026+i*.022,.426,.36-i*.047,.018,0,0,H);

  light(-.41,2.59,-.736,0xffcb88,3.26,1.1);
  light(1.141,1.99,.185,0xffb561,2.96,1.49);
  light(-1.776,1.86,1.82,0xffc889,2.28,1.10);
  light(2.16,3.242,.82,0xffbd77,2.47,1.21);
  glow(-.65,3.45,-1.245,0xffb75d,2,.17);
  return [-.38,1.82,-1.27];
}


// A small double-height atelier, the editing desk tucked below the loft.
export function skills(k){
  const {box,cyl,ball,rod,ring,light,glow,plant,group,rand}=k;
  const blue=0x4e8990, mist=0x93bcc0, blush=0xde8b7b, rose=0xb05756, peach=0xedb39a, ivory=0xfbe6c7;
  deck(k,[0xc88f65,0xd19a72,0xe3b285,0xc1875c],0x976243);
  box(0xe5c7af,0,2,-2.21,5.8,4,.17);
  box(0xb4cfcb,-2.815,2,0,.17,4,4.6);
  for(const y of [.07,3.99]){
    box(ivory,0,y,-2.20,5.81,.135,.20,0,0,0,timber);
    box(ivory,-2.78,y,0,.21,.135,4.57,0,0,0,timber);
  }
  // Two windows overlooking the same city.
  for(const x of [-.91,1.865]){
    const w=x<0?2.44:1.11;
    group(x,3.105,-2.104,0,0,0,()=>{
      box(blue,0,0,0,w+.184,1.454,.09);
      box(0x6783a5,0,0,.06,w,1.348,.031,0,0,0,lit);
      if(x<0)ball(0xffead3,-w*.201,.25,.094,.148,.148,.01,0,0,0,lit);
      for(let i=0;i<8;i++)
        ball(0xffead3,w*(.037*i-.128),.145+Math.sin(i*3.96)*.189+i*.032,.086,.011,.011,.008,0,0,0,lit);
      for(let i=0;i<10;i++){
        const xx=w*(i-4.5)/10,h=.21+rand()*.39;
        box(i%2?0x395377:0x203d62,xx,-.658+h/2,.098,w/10,h,.025,0,0,0,lit);
        if(i%3)box(bulb,xx,-.731+h,.124,.052,.069,.01,0,0,0,lit);
      }
      for(let j of [-1,0,1]){
        box(ivory,j*w/2,0,.131,.052,1.4,.084);
        box(ivory,0,j*.665,.131,w,.042,.082);
      }
      box(ivory,0,-.687,.163,w+.27,.076,.25);
      rod(brass,-w*.5-.19,.796,.231,w*.5+.19,.796,.231,.023);
      for(const j of [-1,1]){
        for(let i=0;i<4;i++){
          const x0=j*(w/2-.19+i*.093),x1=j*(w/2-.078+i*.041),z=.23+(i%2)*.055;
          rod(i%2?blush:peach,x0,.757,z,x1,-.161,z,.079,fabric);
          rod(i%2?blush:peach,x1,-.161,z,x0,-.638,z,.078,fabric);
        }
        box(rose,j*w/2,-.17,.343,.268,.062,.044);
      }
    });
  }
  // The red enamel wall clock.
  group(-2.661,3.173,-.928,H,0,0,()=>{
    cyl(rose,0,0,0,.459,.148,.459,36,0,0,H);
    cyl(ivory,0,0,.078,.414,.027,.414,36,0,0,H);
    ring(golden,0,0,.1,.412,.018,0,0,0,metal);
    for(let i=0;i<12;i++){
      const a=i*PI/6;
      box(blue,.34*Math.sin(a),.34*Math.cos(a),.097,.023,i%3?.043:.082,.016,0,-a);
    }
    rod(slate,0,0,.127,.192,.168,.127,.017);
    rod(slate,0,0,.136,-.136,.078,.136,.024);
    ball(rose,0,0,.15,.034);
  });
  // Loft, stairs, turned handrail posts.
  box(0xb67757,-.85,2.064,-1.091,3.88,.154,2.105,0,0,0,timber);
  box(ivory,-.85,2.066,-.024,3.93,.202,.114,0,0,0,timber);
  for(let i=0;i<12;i++){
    const x=-2.654+i*.336;
    cyl(blush,x,2.43,.014,.034,.596);
    ball(peach,x,2.41,.014,.059,.098,.059);
  }
  box(rose,-.823,2.748,.014,3.904,.081,.096,0,0,0,timber);
  for(let i=0;i<10;i++){
    const z=1.313-i*.277,h=(i+1)*.214;
    box(mist,1.683,h/2,z,1.177,h,.287);
    box(0xd8a673,1.683,h,z,1.234,.061,.306,0,0,0,timber);
    cyl(rose,2.24,h+.324,z,.031,.621);
    ball(peach,2.24,h+.632,z,.058);
  }
  rod(rose,2.24,.844,1.313,2.24,2.776,-1.18,.049,timber);
  box(mist,1.683,1.079,-1.71,1.177,2.158,.797);
  for(let i=0;i<3;i++){
    box(blue,2.281,.369,-.474-i*.591,.042,.59,.508);
    box(mist,2.316,.368,-.474-i*.591,.041,.531,.451);
    ball(golden,2.368,.474,-.474-i*.591,.046);
  }

  // A daybed underneath the window.
  box(blue,-.882,2.256,-1.161,2.38,.215,1.14,0,0,0,timber);
  box(ivory,-.882,2.412,-1.161,2.41,.157,1.15,0,0,0,fabric);
  box(blush,-.61,2.526,-1.161,1.81,.125,1.163,0,0,0,fabric);
  for(let i=0;i<2;i++)ball(i?ivory:peach,-1.764,2.626,-1.412+i*.52,.266,.19,.295,0,.32,0,fabric);
  for(let i=0;i<6;i++)box(i%2?mist:ivory,-.302+i*.079,2.603,-1.161,.08,.033,1.196,0,0,0,fabric);
  box(oak,-2.377,2.376,-1.458,.47,.482,.538,0,0,0,timber);
  rod(brass,-2.377,2.62,-1.458,-2.377,2.98,-1.458,.035);
  cyl(bulb,-2.377,3.024,-1.458,.253,.286,.13,18,0,0,0,lit);
  plant(.612,2.171,-1.384,.823);
  const cordY=i=>1.996-.123*Math.sin(i*PI/6);
  for(let i=0;i<7;i++){
    const x=-2.551+i*.55, y=cordY(i);
    if(i)rod(brass,x-.55,cordY(i-1),.052,x,y,.052,.009);
    cyl(brass,x,y-.027,.052,.023,.054);
    ball(bulb,x,y-.081,.052,.052,.054,.052,0,0,0,lit);
  }

  // Studio desk, display, mouse and hand-painted keycaps.
  group(0,0,1.07,0,0,0,()=>{
    box(0xc5845c,-.79,.773,-1.4,3.366,.11,1.05,0,0,0,timber);
    for(const x of [-2.076,.493]){
      box(blue,x,.364,-1.397,.688,.725,.881);
      for(let i=0;i<3;i++){
        box(mist,x,.155+i*.22,-.936,.62,.192,.063);
        box(golden,x,.166+i*.22,-.891,.196,.025,.044);
      }
    }
    box(coal,-.78,.964,-1.604,.139,.275,.093);
    box(slate,-.78,1.39,-1.604,1.428,.795,.102);
    box(0x41648a,-.78,1.414,-1.54,1.32,.67,.025,0,0,0,lit);
    for(let j=0;j<5;j++){
      box([mist,peach,ivory,blush,blue][j],-1.276+j*.086,1.377,-1.515,.06,.18+j*.058,.013,0,0,0,lit);
      box(ivory,-.49,1.211+j*.088,-1.513,.51-rand()*.236,.029,.011,0,0,0,lit);
    }
    box(ivory,-.775,.858,-1.131,1.074,.05,.334);
    for(let i=0;i<13;i++)for(let j=0;j<4;j++)
      box(i%5===0?blush:mist,-1.249+i*.08,.891,-1.246+j*.075,.064,.026,.056);
    ball(cream,.005,.871,-1.14,.075,.056,.118);
    plant(.51,.835,-1.304,.703,ivory);
    cyl(rose,-1.71,.965,-1.318,.123,.257);
    for(let i=0;i<7;i++)rod(i%2?blue:peach,-1.71,.942,-1.318,-1.84+i*.043,1.314+rand()*.12,-1.25-rand()*.16,.016);
    for(let i=0;i<6;i++)box([blue,cream,rose][i%3],-2.318+i*.086,1.05,-1.67,.081,.438+rand()*.2,.339);
  });
  // Mood board with pinned sketches and swatches.
  group(-2.671,1.925,1.021,H,0,0,()=>{
    box(oak,0,0,0,1.82,1.36,.081,0,0,0,timber);
    box(0xc09268,0,0,.051,1.733,1.26,.052);
    for(let i=0;i<6;i++){
      const x=-.551+i%3*.544,y=i<3?.32:-.248;
      group(x,y,.087,0,(rand()-.5)*.315,0,()=>{
        box(i%3?ivory:peach,0,0,0,.431,.468,.021);
        box(i%2?blue:blush,0,.048,.021,.329,.239,.021);
        box(oak,0,-.141,.018,.21,.029,.013);
        ball(rose,0,.173,.05,.031);
      });
    }
    for(const y of [-.881,.88])box(0xc28766,0,y,.135,1.98,.086,.422,0,0,0,timber);
  });
  // Paint tins, a pair of scissors and rolled blueprints.
  for(let i=0;i<4;i++){
    const z=1.848-i*.219;
    cyl([rose,mist,blue,peach][i],-2.485,1.182,z,.091,.193);
    cyl(cream,-2.485,1.286,z,.095,.034);
    box(ivory,-2.394,1.182,z,.014,.074,.095);
  }
  cyl(blue,-2.479,1.245,.836,.121,.296,.143);
  for(const side of [-1,1]){
    ring(rose,-2.478,1.709,.836+.078*side,.076,.021,H);
    rod(slate,-2.478,1.652,.836+.062*side,-2.478,1.345,.836-.049*side,.021,metal);
  }
  for(let i=0;i<3;i++){
    const z=.311+i*.147;
    cyl(i?ivory:mist,-2.512,1.302,z,.056,.425);
    cyl(oak,-2.512,1.516,z,.043,.012);
    cyl(rose,-2.512,1.271,z,.062,.048);
  }
  plant(-2.478,2.853,1.39,.832);
  for(let i=0;i<8;i++)box([blue,ivory,blush,rose][i%4],-2.45,3.076,.258+i*.095,.318,.426+rand()*.17,.088);
  plant(-2.117,.017,1.467,1.197,ivory);
  // A castor chair on a braided circular rug.
  cyl(0xbd835e,-.637,.023,.885,1.186,.037,1.186,40,0,0,0,fabric);
  for(let i=0;i<5;i++)ring(i%2?peach:ivory,-.637,.044,.885,1.125-.118*i,.025,0,0,H,fabric);
  group(-.96,.056,.936,-.21,0,0,()=>{
    for(let i=0;i<5;i++){
      const x=.382*Math.cos(i*TAU/5),z=.382*Math.sin(i*TAU/5);
      rod(brass,0,.157,0,x,.11,z,.029,metal);
      ball(coal,x,.062,z,.063);
    }
    cyl(brass,0,.297,0,.057,.35);
    ball(blush,0,.541,0,.467,.137,.389,0,0,0,fabric);
    ball(blush,0,.856,.291,.438,.43,.118,0,0,.151,fabric);
    ball(peach,0,.782,.152,.35,.181,.132,0,0,0,fabric);
  });
  glow(-2.377,3.014,-1.26,0xffb45e,1.31,.45);
  light(-2.173,3.023,-1.177,0xffbd6f,2.42,1.71);
  light(-.75,1.632,.442,0xffcf9b,2.89,1.43);
  light(.888,3.569,-1.38,0xffdfae,3.74,1.28);
  light(-1.745,2.49,1.09,0xffb973,2.43,1.15);
  return [-.741,1.36,-.301];
}
