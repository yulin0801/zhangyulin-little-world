// The sky is a single still painting behind the moving world. Keep the stars
// and the cloud silhouettes in the same places across redraws and themes.
export function paintSky(canvas, width, height, day) {
  if (width <= 0 || height <= 0) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(2900000 / (width * height)));
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const c = canvas.getContext('2d', {alpha:false});
  const narrow = width / height < .95;
  const size = Math.min(height, width * 1.22);
  const unit = Math.max(.56, size / 840);
  c.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
  let state = 1048;
  const rand = () => ((state = Math.imul(1664525,state) + 1013904223 | 0) >>> 0) / 4294967296;
  const wash = (y, h, stops) => {
    const g = c.createLinearGradient(0,y,0,y+h);
    stops.forEach(([at,color])=>g.addColorStop(at,color));
    return g;
  };
  function glow(x,y,w,h,color,opacity) {
    c.save();
    c.translate(x,y);
    c.scale(w,h);
    const g = c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(.32,color+'9a');
    g.addColorStop(1,color+'00');
    c.globalAlpha = opacity;
    c.fillStyle = g;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  c.fillStyle = wash(0,height,day
    ? [[0,'#66b5ec'],[.4,'#96d8f8'],[.75,'#e2e2fc'],[1,'#febac7']]
    : [[0,'#101030'],[.32,'#242060'],[.65,'#48328a'],[.89,'#8858a8'],[1,'#dc789d']]);
  c.fillRect(0,0,width,height);
  glow(.17*width,.33*height,.54*width,.5*height,day?'#88f8fa':'#1164ab',day ? .52 : .39);
  glow(.88*width,.48*height,.56*width,.51*height,day?'#d7c4ff':'#8846ee',.34);
  glow(.51*width,.59*height,.56*width,.5*height,day?'#ffffff':'#0c1239',day ? .21 : .53);
  for (const edge of [0,1]) {
    glow(edge*width,(edge ? .73 : .695)*height,width*.29,height*.38,day?'#ffecbb':'#fa569d',day ? .86 : .62);
    glow(edge*width,height*.89,width*.45,height*.15,day?'#fff2be':'#fd9c92',.55);
  }

  // A thin, curved drift of stardust behind the towers.
  const arc = t => (.355 - .41*t + .045*Math.cos(7.5*t+.4))*height;
  const dustCount = Math.min(2200, Math.round(width*height/530));
  for(let i = 0; i < dustCount; i++) {
    const u = rand(), v = i%2 ? rand()*height : arc(u)+(rand()+rand()+rand()-1.5)*height*.15;
    const r = (.42+rand()**4*1.75)*unit;
    c.globalAlpha = (.25+rand()*.74)*(day ? .43 : 1);
    c.fillStyle = ['#ffdcce','#ffffff','#a3ecff','#deccff'][i%4];
    c.fillRect(u*width,v,r,r);
  }
  c.globalAlpha = 1;
  function twinkle(x,y,r,tint) {
    glow(x,y,r*3.4,r*3.4,tint,.28);
    c.save();
    c.translate(x,y);
    c.scale(r*.73,r);
    c.fillStyle = day ? '#fffdf4' : tint;
    c.beginPath();
    c.moveTo(0,-1);
    for(let j = 0; j < 4; j++) {
      c.quadraticCurveTo(.065,-.07,1,0);
      c.rotate(Math.PI/2);
    }
    c.fill();
    c.restore();
  }
  const marks = [
    [.034,.28,5],[.076,.177,9],[.164,.11,3],[.235,.205,4],[.29,.063,5],
    [.722,.13,4],[.763,.217,6],[.953,.302,4],[.83,.33,3],[.081,.47,4],
    [.171,.56,7],[.882,.49,4],[.923,.61,6],[.32,.34,4],[.685,.593,4],
    [.49,.434,3],[.42,.702,4],[.337,.84,6],[.62,.89,3],[.023,.59,3]
  ];
  marks.forEach(([x,y,r],i)=>twinkle(x*width,y*height,r*unit,['#ffeff1','#ffe2a6','#a7f4ff'][i%3]));
  function shootingStar(x,y,len,angle) {
    c.save();
    c.translate(x*width,y*height);
    c.rotate(angle);
    const grad=c.createLinearGradient(0,0,len,0);
    grad.addColorStop(0,'#fff7d6');
    grad.addColorStop(.21,'#d6c4fea6');
    grad.addColorStop(1,'#8fbcff00');
    c.fillStyle=grad;
    c.beginPath();
    c.moveTo(0,0);
    c.quadraticCurveTo(len*.46,-2*unit,len,2*unit);
    c.quadraticCurveTo(len*.42,0,0,1.6*unit);
    c.fill();
    twinkle(0,0,3*unit,'#ffedc7');
    c.restore();
  }
  shootingStar(.103,.32,size*.255,-.51);
  shootingStar(.252,.17,size*.12,-.51);
  shootingStar(.93,.419,size*.16,-.57);

  const radius = unit * (narrow ? 20 : 25);
  const mx = (narrow ? .893 : .879)*width, my = Math.max(68+radius,height*(narrow ? .155 : .19));
  glow(mx,my,9*radius,8*radius,day?'#ffefbe':'#ff94d6',.18);
  glow(mx,my,3.7*radius,3.7*radius,'#ffdd8b',.31);
  c.save();
  c.translate(mx,my);
  c.rotate(-.58);
  c.fillStyle=wash(-radius,2*radius,[[0,'#fffdfa'],[.6,'#ffefb9'],[1,'#ffd38a']]);
  c.beginPath();
  if(day) {
    c.arc(0,0,radius,0,Math.PI*2);
  } else {
    const a=Math.acos(.245);
    c.arc(0,0,radius,a,Math.PI*2-a);
    c.arc(.49*radius,0,radius,-Math.PI+a,Math.PI-a,true);
  }
  c.fill();
  c.restore();
  if (!day) twinkle(mx+radius*.57,my-radius*.31,5*unit,'#fff3bd');

  // Each bank has a loose outer contour and a second, darker painted fold.
  // Heights are relative to the viewport. Limit the width of the crests on
  // very wide displays so the side banks still look lofty.
  const contours = [
    'M-4 9 Q7 9 12 15 C10 12 8 11 6 10 Q20 13 21 24 C24 20 36 23 37 31 Q42 29 47 35 C54 35 57 38 58 43 Q63 41 69 47 Q71 46 77 48 Q86 51 104 50',
    'M-4 1 C9 0 18 6 19 20 Q23 18 26 21 Q26 29 34 31 C31 27 32 25 32 25 C35 33 40 35 43 35 Q58 31 63 43 Q67 41 73 46 C92 46 83 51 104 50',
    'M-4 11 Q18 5 26 23 C24 20 21 18 18 17 Q27 21 28 32 Q34 29 38 33 C43 26 57 26 58 39 Q61 36 66 38 C65 40 72 45 76 43 C74 44 72 43 72 43 Q79 49 85 48 Q92 46 104 50',
    'M-4 6 Q8 3 13 14 Q17 10 19 12 Q24 12 26 20 Q35 15 42 27 Q46 33 44 36 Q50 32 55 37 Q65 31 73 45 Q75 43 82 46 Q90 51 104 50'
  ].map(d=>new Path2D(d+' C88 52 80 54 75 56 Q68 59 69 66 Q52 64 50 84 Q34 82 24 117 Q13 118 -4 155 Z'));
  function bank(side, y, w, h, pattern, colors, alpha) {
    c.save();
    c.translate(width*side,height*y);
    c.scale((side?-1:1)*w/100,Math.min(w*.76,h)/50);
    c.globalAlpha=alpha;
    const shape=contours[pattern];
    // Fade the thin outer wisps into the luminous horizon.
    const body = c.createLinearGradient(6,4,30,88);
    body.addColorStop(0,colors[0]);
    body.addColorStop(.38,colors[1]);
    body.addColorStop(1,colors[2]);
    const haze=c.createLinearGradient(0,0,104,0);
    haze.addColorStop(0,colors[0]);
    haze.addColorStop(.38,colors[1]);
    haze.addColorStop(.79,colors[1]+'aa');
    haze.addColorStop(1,colors[1]+'00');
    c.fillStyle = alpha < .88 ? haze : body;
    c.fill(shape);
    c.clip(shape);
    const light = c.createLinearGradient(0,25,0,59);
    light.addColorStop(0,colors[3]);
    light.addColorStop(1,colors[3]+'00');
    c.strokeStyle=light;
    c.globalAlpha=alpha*.17;
    c.lineWidth=3.6;
    c.stroke(shape);
    c.globalAlpha=alpha*.68;
    c.lineWidth=.61;
    c.stroke(shape);
    c.restore();
  }
  const veil = day ? ['#fff6df','#fef4f6','#ffe5e4','#ffffff'] : ['#824ebe','#e68ac6','#ff88b6','#ffc496'];
  const far = day ? ['#fff7de','#ffe6d8','#d1b6eb','#ffffff'] : ['#955ac7','#a063be','#683985','#ffb6a1'];
  const mid = day ? ['#fff5dc','#fbcbd4','#baace2','#fff9f0'] : ['#7050ad','#63479d','#392369','#ffaeaa'];
  const near = day ? ['#ffe9e0','#efc4e0','#c0bef6','#ffffff'] : ['#533685','#38236c','#1b164c','#dd8cd5'];
  const crest = day ? ['#ffefea','#f6dfed','#c3caef','#ffffff'] : ['#392461','#242057','#121139','#b57cec'];
  const breadth = Math.min(width, height*2);
  c.save();
  c.scale(width/1000,height/1000);
  c.fillStyle = wash(940,64,day ? [[0,'#fff4d9'],[1,'#f4c9e3']] : [[0,'#b160a6'],[1,'#70418e']]);
  c.fill(new Path2D('M0 900 Q160 890 280 960 C330 944 358 961 372 969 Q420 958 456 982 Q480 975 490 989 Q519 964 533 971 C542 952 566 950 584 964 Q631 927 690 940 L1000 864 V1000 H0 Z'));
  c.restore();
  for (const e of [0,1]) {
    bank(e,.415+.071*e,breadth*.19,height*.208,e,veil,.23);
    bank(e,.531+.036*e,breadth*.134,height*.15,2+e,veil,.44);
    bank(e,.616+.054*e,breadth*.235,height*.117,1-e,veil,.5);
    bank(e,.653+.034*e,breadth*.252,height*.16,2-e,far,.57);
    bank(e,.734-.028*e,breadth*.186,height*.136,e,mid,.68);
    bank(e,.742+.041*e,breadth*.359,height*.169,2+e,mid,.88);
    bank(e,.834-.038*e,breadth*.396,height*.193,e,near,1);
    bank(e,.871+.02*e,width*.575,height*.151,3-e,near,1);
    bank(e,.906-.05*e,breadth*.235,height*.152,1-e,crest,1);
  }
}
