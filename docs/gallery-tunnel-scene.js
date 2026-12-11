import * as THREE from './vendor/three.module.min.js';

const brass = '#e9bd85';
const stationSpacing = 7.5;
const stationZ = index => -7 - index*stationSpacing;
const hues = ['#dfb383','#b1c4ba','#dfbd88','#c3b2cd','#a9c4c5'].map(color=>new THREE.Color(color));

function passageContour(width,height,bottom = -.08) {
  return [
    [-width,bottom], [width,bottom], [width,height*.64],
    [width*.69,height], [-width*.69,height], [-width,height*.64],
  ];
}

function makeRing() {
  const ring = new THREE.Shape(passageContour(5.26,5.34,-.24).map(([x,y])=>new THREE.Vector2(x,y)));
  ring.holes.push(new THREE.Path(passageContour(4.75,4.91).reverse().map(([x,y])=>new THREE.Vector2(x,y))));
  return new THREE.ExtrudeGeometry(ring,{depth:.19,bevelEnabled:false});
}

function makeGlow() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(32,32,0,32,32,32);
  gradient.addColorStop(0,'rgba(255,203,146,.78)');
  gradient.addColorStop(.3,'rgba(255,184,119,.28)');
  gradient.addColorStop(1,'rgba(255,171,103,0)');
  context.fillStyle = gradient;
  context.fillRect(0,0,64,64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createGalleryTunnel(canvas, photographs, onTexture) {
  const stations = photographs.length/2;
  const corridorEnd = stationZ(stations-1)-8;
  const roomLength = 12-corridorEnd;
  const center = (12+ corridorEnd)/2;
  const renderer = new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1,1.45));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  const world = new THREE.Scene();
  world.background = new THREE.Color('#101817');
  world.fog = new THREE.FogExp2('#101817',.043);
  const camera = new THREE.PerspectiveCamera(54,1,.08,48);
  const flat = new THREE.MeshStandardMaterial({color:'#292a27',roughness:.79,metalness:.15});
  const wall = new THREE.MeshStandardMaterial({color:'#262d2c',roughness:.85,metalness:.14});
  const floor = new THREE.MeshStandardMaterial({color:'#292721',roughness:.52,metalness:.33});
  const ceiling = new THREE.MeshStandardMaterial({color:'#18211f',roughness:.82});
  const trim = new THREE.MeshBasicMaterial({color:brass,toneMapped:false});
  const inset = new THREE.MeshBasicMaterial({color:'#71634a'});
  const wire = new THREE.MeshBasicMaterial({color:'#343c36'});
  const frameEdge = new THREE.MeshBasicMaterial({color:'#7c6449'});
  const glow = makeGlow();
  const reflection = new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,opacity:.25,blending:THREE.AdditiveBlending});
  const lamp = new THREE.SpriteMaterial({map:glow,transparent:true,depthWrite:false,opacity:.65,blending:THREE.AdditiveBlending});
  const singleBox = new THREE.BoxGeometry(1,1,1);

  function box(parent,x,y,z,w,h,d,material) {
    const mesh = new THREE.Mesh(singleBox,material);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    return mesh;
  }

  box(world,0,-.09,center,10.6,.18,roomLength,floor);
  box(world,0,5.38,center,10.6,.11,roomLength,ceiling);
  box(world,-5.27,2.7,center,.18,5.4,roomLength,wall);
  box(world,5.27,2.7,center,.18,5.4,roomLength,wall);
  box(world,0,2.7,corridorEnd,10.6,5.4,.15,wall);
  world.add(new THREE.HemisphereLight('#c0d3d1','#4a3927',1.45));
  const frontLight = new THREE.PointLight('#d0ddd2',20,16);
  frontLight.position.set(0,4.5,2);
  world.add(frontLight);

  const arch = makeRing();
  const surface = new THREE.PlaneGeometry(1,1);
  const border = passageContour(4.76,4.92).slice(1).concat([[-4.76,-.08]]);
  const edge = new THREE.BufferGeometry().setFromPoints(border.map(([x,y])=>new THREE.Vector3(x,y,.2)));
  const edgeMaterial = new THREE.LineBasicMaterial({color:'#cf9d67',transparent:true,opacity:.7});
  const ribs = [];
  for (let index=0;index<10;index++) {
    const bay = new THREE.Group();
    world.add(bay);
    ribs.push(bay);
    const ring = new THREE.Mesh(arch,flat);
    bay.add(ring);
    const line = new THREE.Line(edge,edgeMaterial);
    bay.add(line);
    box(bay,0,0.009,0,9.48,.01,.015,wire);
    box(bay,0,4.92,-.035,1.46,.02,.14,trim);
    for (const side of [-1,1]) {
      box(bay,side*4.57,.045,-2.32,.023,.013,4.55,trim);
      box(bay,side*5.16,3.5,-2.32,.014,1.52,4.53,flat);
      box(bay,side*5.15,2.7,-2.32,.019,.018,4.55,inset);
    }
    const pool = new THREE.Mesh(surface,reflection);
    pool.position.set(0,.012,-.38);
    pool.rotation.x = -Math.PI/2;
    pool.scale.set(6.4,5.6,1);
    bay.add(pool);
    const halo = new THREE.Sprite(lamp);
    halo.position.set(0,4.85,-.02);
    halo.scale.set(2.4,.86,1);
    bay.add(halo);
    if (index%2===0) {
      const light = new THREE.PointLight('#e9bc85',25,12);
      light.position.set(0,4.38,-.55);
      bay.add(light);
    }
  }
  for (let index=1;index<=3;index++) {
    for (const side of [-1,1]) box(world,side*index*1.09,.008,center,.012,.012,roomLength,wire);
  }

  const loader = new THREE.TextureLoader();
  const imageMaterials = [];
  for (const [index,{size:[sourceWidth,sourceHeight]}] of photographs.entries()) {
    const side = index%2===0 ? -1 : 1;
    const aspect = sourceWidth/sourceHeight;
    const width = Math.min(3.7,3.1*aspect);
    const height = width/aspect;
    const print = new THREE.Group();
    print.position.set(side*2.47,2.53,stationZ(Math.floor(index/2)));
    print.rotation.y = -side*.08;
    world.add(print);
    box(print,0,0,0,width+.17,height+.17,.09,frameEdge);
    box(print,0,0,.047,width+.102,height+.102,.012,flat);
    const imageMaterial = new THREE.MeshBasicMaterial({color:'#29302b',toneMapped:false});
    const image = new THREE.Mesh(surface,imageMaterial);
    image.scale.set(width,height,1);
    image.position.z = .055;
    print.add(image);
    imageMaterials.push(imageMaterial);
    box(print,0,height/2+.2,.08,Math.min(width*.65,.91),.019,.018,trim);
  }

  let seed = 163;
  function random() {
    seed = (seed*16807)%2147483647;
    return seed/2147483647;
  }
  const dustPositions = [];
  for (let i=0;i<570;i++) dustPositions.push((random()-.5)*9, .2+random()*4.7, 8-random()*roomLength);
  const dust = new THREE.BufferGeometry();
  dust.setAttribute('position',new THREE.Float32BufferAttribute(dustPositions,3));
  world.add(new THREE.Points(dust,new THREE.PointsMaterial({color:'#d4b584',size:.018,opacity:.56,transparent:true,depthWrite:false})));

  let disposed = false;
  let activeStart = -1;
  const loadingRooms = new Map();
  function loadRoom(room) {
    if (room < 0 || room >= hues.length) return;
    if (loadingRooms.has(room)) return loadingRooms.get(room);
    const promise = loader.loadAsync(`gallery-tunnel-room-${room+1}.jpg?v=1.0`).then(atlas => {
      if (!disposed) {
        atlas.colorSpace = THREE.SRGBColorSpace;
        atlas.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(),4);
        for (let slot=0;slot<6;slot++) {
          const index = room*6+slot;
          const [width,height] = photographs[index].size;
          const texture = atlas.clone();
          const u = Math.min(1,width/height);
          const v = Math.min(1,height/width);
          texture.repeat.set(u/3,v/2);
          texture.offset.set((slot%3+(1-u)/2)/3, (1-Math.floor(slot/3)+(1-v)/2)/2);
          texture.needsUpdate = true;
          imageMaterials[index].map = texture;
          imageMaterials[index].color.set('#ffffff');
          imageMaterials[index].needsUpdate = true;
        }
        onTexture();
      }
      atlas.dispose();
    });
    loadingRooms.set(room,promise);
    return promise;
  }

  return {
    ready:loadRoom(0),
    resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height || disposed) return;
      renderer.setSize(width,height,false);
      camera.aspect = width/height;
      camera.fov = camera.aspect < .9 ? 66 : 51;
      camera.updateProjectionMatrix();
    },
    render(cursor,pointer) {
      if (disposed) return;
      const mobile = camera.aspect < .9;
      const aimDistance = mobile ? 7.65 : 6.15;
      const positionAt = stop => stop===0 ? 8 : stop>stations ? stationZ(stations-1)+3.8 : stationZ(stop-1)+aimDistance;
      const index = Math.floor(cursor);
      const blend = cursor-index;
      const slowNearFrame = blend*blend*(3-2*blend);
      const z = THREE.MathUtils.lerp(positionAt(index),positionAt(index+1),slowNearFrame);
      const start = Math.max(0,Math.floor((7-z)/4.65)-1);
      if (start!==activeStart) {
        for (const [i,rib] of ribs.entries()) {
          rib.position.z = 7-(start+i)*4.65;
          rib.visible = rib.position.z > corridorEnd;
        }
        activeStart = start;
      }
      const room = Math.min(hues.length-1,Math.max(0,Math.floor((cursor-.55)/3)));
      trim.color.copy(hues[room]);
      edgeMaterial.color.copy(hues[room]).multiplyScalar(.71);
      loadRoom(room)?.catch(()=>{});
      loadRoom(room+1)?.catch(()=>{});
      camera.position.set(pointer.x*.27,2.35+pointer.y*.12,z);
      camera.lookAt(pointer.x*.25,2.45-pointer.y*.23,z-10);
      renderer.render(world,camera);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      const resources = new Set([glow]);
      world.traverse(object => {
        if (object.geometry) resources.add(object.geometry);
        if (object.material) resources.add(object.material);
        if (object.material?.map) resources.add(object.material.map);
      });
      for (const resource of resources) resource.dispose();
      renderer.dispose();
    },
  };
}
