// A small campus court in late autumn. Local +Z faces the front steps.
export function education(k){
  const {box,ball,cyl,rod,ring,group,light,glow,plant,rand}=k;
  const pi=Math.PI, plaster=0xebe0c7, sandstone=0xb6a389, limestone=0xe0cfb3,
        oak=0x724128, teak=0xa05d32, bronze=0xb98d52, dark=0x392c28,
        slate=0x425761, zinc=0x647678, iron=0x293638, fir=0x274238;
  const stone='stone', lit='lit', metal='brass', wood='wood';
  const choose=a=>a[Math.floor(rand()*a.length)];
  const russet=[0xaf5538,0x914232,0x994530,0x9c4635,0xae513d,0x8e4031,0xb76147];
  const autumn=[0xc57822,0xe09229,0xc86527,0xe3ad35,0xf2b438,0xffcc56,0xb5571d];

  // Porphyry courtyard and its tree bed, with a band of darker edging stones.
  box(0x4f4238,0,-.149,0,5.8,.182,4.6,0,0,0,wood);
  box(0x847464,0,-.057,0,5.79,.052,4.59,0,0,0,stone);
  for(let i=0;i<10;i++)for(let j=0;j<9;j++){
    if(j<5 && i>1 && i<8) continue;
    const c=choose([0xbda68e,0xc6b6a2,0xb3a792,0xb6a491,0xc7b297]);
    box(c,(i-4.5)*.578,-.018,(j-4)*.509,.565,.036,.495,0,0,0,stone);
  }
  box(0x596244,-2.24,.015,.01,1.12,.064,1.92);
  for(const x of [-2.79,-1.7])box(sandstone,x,.049,.06,.083,.126,1.88,0,0,0,stone);
  box(limestone,-2.235,.042,1,1.166,.13,.097,0,0,0,stone);

  // Staggered clay courses over a continuous mortar shell.
  function brickwork(x,y,z,width,rows,yaw=0){
    group(x,y,z,yaw,0,0,()=>{
      for(let j=0;j<rows;j++){
        let left=-width/2;
        for(let i=0;left<width/2-.01;i++){
          const w=Math.min(i===0&&j%2?.174:.347,width/2-left);
          if(w>.019)box(choose(russet),left+w*.5,j*.155+.0775,0,w-.011,.145,.04+rand()*.008,0,0,0,stone);
          left+=w;
        }
      }
    });
  }
  box(0x85503f,0,1.27,-.82,4.2,2.54,2.16,0,0,0,stone);
  brickwork(0,.345,.269,4.2,14);
  brickwork(2.111,.345,-.82,2.16,14,pi/2);
  box(sandstone,0,.181,-.82,4.27,.36,2.24,0,0,0,stone);
  box(limestone,0,.37,-.82,4.36,.098,2.33,0,0,0,stone);
  for(const sy of [-1,1]){
    for(const sz of [-1,1])box(0xb96b4e,sy*2.033,1.46,-.82+sz*1.016,.223,2.085,.226,0,0,0,stone);
    box(0x75412e,sy*2.155,1.44,.279,.035,2.065,.035);
    box(sandstone,sy*2.07,2.405,.224,.25,.13,.252,0,0,0,stone);
  }
  box(limestone,0,2.49,-.82,4.37,.139,2.322,0,0,0,stone);
  box(dark,0,2.58,-.82,4.47,.09,2.39,0,0,0,wood);

  // Round-headed iron casements, four-pane fanlights, cut stone keystones.
  function arch(c,r,y0,head,z,mat=''){
    cyl(c,0,head,z,r,.025,r,32,0,0,pi/2,mat);
    box(c,0,(head+y0)*.5,z+.002,r*2,head-y0,.026,0,0,0,mat);
  }
  function windowAt(x,z,yaw,warm){
    group(x,0,z,yaw,0,0,()=>{
      arch(limestone,.419,.62,1.83,0,stone);
      arch(0x713e32,.359,.62,1.83,.019);
      arch(iron,.33,.62,1.83,.04);
      arch(warm?0xf6bb63:0x998463,.29,.696,1.83,.061,warm?lit:'');
      box(warm?0xdf9440:0x495561,0,.862,.082,.58,.334,.017,0,0,0,warm?lit:'');
      for(const dx of [-.096,.096])box(iron,dx,1.261,.105,.023,1.18,.044);
      for(const y of [1.026,1.440,1.83])box(iron,0,y,.105,.634,.039,.044);
      for(const a of [-.77,0,.77])rod(iron,0,1.831,.105,Math.sin(a)*.294,1.831+Math.cos(a)*.294,.105,.014);
      box(plaster,0,.625,.064,.936,.101,.194,0,0,0,stone);
      box(sandstone,0,.549,.062,.805,.065,.151);
      box(plaster,0,2.216,.041,.117,.161,.114,0,0,0,stone);
    });
  }
  for(const s of [-1,1]) windowAt(s*1.464,.311,0,true);
  windowAt(2.154,-.296,pi/2,true);
  windowAt(2.154,-1.33,pi/2,false);
  windowAt(-2.126,-.296,-pi/2,true);
  windowAt(-2.126,-1.33,-pi/2,false);
  for(const x of [-1.46,1.46])windowAt(x,-1.929,pi,false);

  // A standing-seam roof with scribed end walls and a brick chimney.
  for(let i=0;i<9;i++)
    box(choose(russet),0,2.6+i*.067,-.82,4.19,.068,2.20-.231*i,0,0,0,stone);
  for(const s of [-1,1]){
    box(slate,0,2.932,-.82+s*.623,4.55,.119,1.405,0,0,s*.475,stone);
    for(let i=-8;i<=8;i++)
      box(zinc,i*.273,2.997,-.82+s*.653,.017,.041,1.41,0,0,s*.475);
    box(zinc,0,2.617,-.82+s*1.276,4.55,.083,.087);
  }
  rod(zinc,-2.29,3.279,-.82,2.29,3.279,-.82,.069);
  box(0x8b4233,-1.744,3.235,-1.164,.364,.883,.38,0,0,0,stone);
  box(sandstone,-1.744,3.656,-1.164,.457,.101,.478,0,0,0,stone);
  for(const x of [-1.83,-1.65])cyl(0x8b4b32,x,3.784,-1.164,.081,.18,.070);

  // Projecting porch. The clock sits above the paired doors.
  box(0x9a4b35,0,2.046,-.024,1.792,2.90,1.49,0,0,0,stone);
  box(0x71382a,0,1.411,.39,1.664,1.916,.265);
  for(const s of [-1,1]){
    const x=s*.749;
    box(0x985037,x,1.50,.607,.287,2.012,.418,0,0,0,stone);
    box(sandstone,x,.61,.905,.324,.34,.298,0,0,0,stone);
    box(plaster,x,.815,.905,.307,.097,.316,0,0,0,stone);
    cyl(limestone,x,1.53,.905,.123,1.38,.102,16,0,0,0,stone);
    for(const y of [.881,2.156,2.231])cyl(plaster,x,y,.905,.151,.078);
    box(plaster,x,2.289,.905,.324,.108,.346,0,0,0,stone);
    box(limestone,s*.804,2.982,.77,.148,.894,.145,0,0,0,stone);
    box(0x853b2e,s*.898,2.913,.303,.064,1.055,.929);
  }
  box(limestone,0,2.43,.399,2.015,.198,1.505,0,0,0,stone);
  box(plaster,0,2.548,.399,2.142,.065,1.59,0,0,0,stone);
  box(0x996046,0,2.473,1.164,1.47,.041,.038);
  for(let i=-5;i<=5;i++)box(0xd9b07c,i*.123,2.348,1.121,.065,.087,.107);

  arch(0x482b21,.615,.43,1.757,.751,wood);
  arch(0xcc9468,.566,.43,1.739,.785,wood);
  arch(dark,.531,.43,1.739,.811,wood);
  arch(0xffbc5b,.492,.484,1.739,.829,lit);
  for(const s of [-1,1]){
    const x=s*.25;
    box(oak,x,.741,.865,.498,.545,.07,0,0,0,wood);
    box(teak,x,.752,.903,.386,.382,.041,0,0,0,wood);
    box(oak,x,.752,.929,.318,.321,.024,0,0,0,wood);
    for(const a of [-.24,.24])box(oak,x+a,1.15,.866,.056,1.333,.072,0,0,0,wood);
    box(oak,x,1.35,.851,.028,.69,.051);
    box(oak,x,1.344,.866,.472,.027,.042);
    box(bronze,s*.059,1.055,.912,.046,.16,.023,0,0,0,metal);
    rod(bronze,s*.059,1.003,.943,s*.059,1.121,.943,.014,metal);
  }
  box(0xa06540,0,1.742,.871,1.063,.081,.053,0,0,0,wood);
  for(let i=1;i<6;i++) rod(oak,0,1.742,.857,.494*Math.cos(i*pi/6),1.742+.494*Math.sin(i*pi/6),.857,.018);
  box(limestone,0,.236,.795,2.1,.472,.795,0,0,0,stone);
  for(let i=0;i<5;i++){
    const height=.41-.083*i;
    box(i%2?plaster:limestone,0,height/2,1.234+.174*i,2.04+.049*i,height,.184,0,0,0,stone);
  }
  for(const x of [-.964,.964]){
    for(const z of [1.112,1.868])cyl(iron,x,z<1.2?.702:.337,z,.022,.561);
    rod(iron,x,.978,1.113,x,.608,1.886,.033);
    ball(bronze,x,.606,1.886,.051);
  }
  box(plaster,0,3.465,-.038,1.974,.14,1.784,0,0,0,stone);
  for(let i=0;i<7;i++)
    box(slate,0,3.54+.064*i,-.05,2.054-.218*i,.072,1.90-.196*i,0,0,0,stone);
  box(zinc,0,3.98,-.05,.72,.076,.7,0,0,0,metal);
  for(const [z,r,c,finish] of [[.8,.434,plaster,stone],[.85,.378,bronze,metal],[.883,.349,iron,''],[.902,.308,0xffe3b0,lit]]){
    cyl(c,0,2.993,z,r,.051,r,36,0,0,pi/2,finish);
  }
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    box(dark,Math.sin(a)*.261,2.993+Math.cos(a)*.261,.936,.018,i%3?.044:.071,.012,0,-a);
  }
  rod(iron,0,2.993,.944,-.137,3.073,.944,.018);
  rod(iron,0,2.993,.946,.198,3.118,.946,.014);
  ball(bronze,0,2.993,.966,.043);

  // Slatted bench with a satchel and a little stack of books.
  group(-1.877,0,1.472,.19,0,0,()=>{
    for(const x of [-.455,.455]){
      box(iron,x,.17,0,.057,.34,.39);
      box(iron,x,.475,-.163,.048,.473,.061,0,0,-.13);
    }
    for(let i=0;i<4;i++)box(teak,0,.346,-.169+i*.109,1.215,.048,.098,0,0,0,wood);
    for(let i=0;i<3;i++)box(teak,0,.439+i*.106,-.121-i*.016,1.215,.084,.04,0,0,-.14,wood);
    box(0x79422c,-.264,.506,.013,.36,.277,.158,0,0,0,wood);
    box(0xa56c40,-.264,.576,.097,.357,.123,.025);
    ball(bronze,-.264,.531,.119,.021);
    ring(0x512d21,-.264,.65,.016,.061,.015);
    for(let i=0;i<3;i++)box([fir,plaster,0x8e483a][i],.141,.393+i*.046,.055,.278,.043,.196,i*.15);
  });

  // Upright city bicycle. Thin rims, spokes, basket and leather saddle.
  group(1.884,.034,1.168,-.22,0,0,()=>{
    for(const x of [-.381,.381]){
      ring(0x25232b,x,.24,0,.239,.025);
      ring(0xbbaf96,x,.24,0,.213,.009,0,0,0,metal);
      for(let i=0;i<5;i++){
        const a=i*pi/5,dx=Math.sin(a)*.217,dy=Math.cos(a)*.217;
        rod(zinc,x-dx,.24-dy,0,x+dx,.24+dy,0,.005);
      }
      ball(iron,x,.24,0,.037);
    }
    for(const [a,b,c,d] of [[-.381,.24,-.085,.19],[-.381,.24,-.147,.552],[-.085,.19,-.168,.616],[-.085,.19,.224,.549],[-.147,.552,.224,.549],[.381,.24,.183,.693]]){
      rod(0x398579,a,b,0,c,d,0,.022,metal);
    }
    ring(iron,-.085,.19,.025,.082,.012);
    rod(zinc,.183,.693,-.152,.183,.693,.152,.015);
    ball(0x6a3424,-.177,.632,0,.119,.036,.065);
    box(0xb68653,.392,.594,0,.226,.154,.206,0,0,0,wood);
    box(0x563d28,.392,.671,0,.204,.013,.187);
    box(0xd5ad77,.392,.676,0,.237,.024,.217);
    box(0x67422e,.392,.691,0,.199,.009,.185);
  });
  plant(-1.275,0,.678,.548,0x8a6650);
  plant(1.448,0,.637,.652,0x86634d);

  // Ginkgo boughs and foliage in small asymmetric sprays.
  const trunk=0x604432,tx=-2.355,tz=.279;
  rod(trunk,tx,.04,tz,tx+.033,1.284,tz+.025,.085);
  rod(trunk,tx+.033,1.277,tz+.025,tx-.12,2.426,tz-.036,.053);
  for(let i=0;i<13;i++){
    const a=i*2.4,h=1.53+i*.107;
    const s=.505-.024*i,dx=Math.cos(a),dz=Math.sin(a);
    const x=tx+dx*s,z=tz+dz*s*1.355;
    rod(trunk,tx-.04,h-.53,tz,x,h,z,.027);
    for(let j=0;j<10;j++){
      const b=j*2.4+rand(),radius=.094+.219*rand();
      const c=choose(autumn),r=.109+.087*rand();
      const lx=Math.max(-2.777,x+Math.cos(b)*radius),ly=h+.279*rand(),lz=z+Math.sin(b)*radius;
      ball(c,lx,ly,lz,r,.057+rand()*.057,r*.869,b,.28+rand()*.48,rand()*.671);
    }
  }
  for(let i=0;i<31;i++){
    const x=-2.721+rand()*5.435,z=1.03+rand()*1.178;
    if(Math.abs(x)<1.177&&z<2.057)continue;
    ball(choose(autumn),x,.012,z,.059,.011,.032,rand()*pi);
  }

  for(const x of [-1.468,1.468]){
    glow(x,1.31,.483,0xffad48,1.32,.203);
    light(x,1.211,.689,0xffb160,1.995,.865);
  }
  light(.063,1.926,1.167,0xffbd67,2.52,1.44);
  light(2.431,1.407,-.34,0xffae59,1.80,.93);
  light(-2.244,.385,.868,0xffc173,2.03,1.32);
  glow(0,1.455,.993,0xffb04f,1.49,.31);
  glow(0,2.997,1.064,0xffbc54,1.08,.195);
  return [0,1.388,.989];
}
