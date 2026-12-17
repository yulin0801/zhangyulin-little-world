"""Rebuild the portfolio from index.template.html and docs/ source modules.
Run python3 build-portfolio.py with esbuild 0.25.12 on the PATH.
Publish docs/ as static files. Commit updated docs/index.html and new hashed
bundles with the edited sources. Gallery entries stay in docs/travel-data.js.
"""
import subprocess,re,hashlib,json,shutil
from pathlib import Path
from tempfile import TemporaryDirectory
base=Path(__file__).resolve().parent
src=base/'docs'
out=src
exe=str(base/'esbuild') if (base/'esbuild').exists() else 'esbuild'
assert subprocess.check_output([exe,'--version']).strip()==b'0.25.12'
def read(n):return (src/n).read_text()
def compact(s,fmt):
 return subprocess.run([exe,'--minify','--charset=utf8','--target=es2020','--loader='+fmt],input=s.encode(),stdout=subprocess.PIPE,check=True).stdout.decode().strip()
def css(names):return compact('\n'.join(read(n) for n in names),'css')
def script(s):return '<script>'+compact(s,'js').replace('</script','<\\/script')+'</script>'
def once(s,key,repl):
 assert s.count(key)==1,key
 return s.replace(key,repl)
def store(prefix,data):
 n=prefix+'-'+hashlib.sha256(data.encode()).hexdigest()[:10]+'.css'
 (stage/n).write_text(data)
 return n
def main(stage,tmp):
 html=(base/'index.template.html').read_text()
 files=re.findall(r'<link rel="stylesheet" href="([^"?]+)',html)
 assert len(files)==30 and files[19]=='night-theme.css'
 # Keep the original cascade. Only styles outside the opening scene load asynchronously.
 first=store('portfolio',css(files[1:5]+files[6:18]))
 second=store('sections',css([n for n in files[20:] if n not in ('music-player.css','site-theme.css')]))
 def asyncsheet(name):
  return f'<link rel="stylesheet" data-rest href="{name}" media="print" onload="this.media=\'all\'">'
 styles='\n'.join([
   '<style>'+css(['styles.css','welcome.css'])+'body[data-view=home] .site-header{display:none}</style>',
   asyncsheet(first),'<style>'+css(['island-home.css'])+'</style>',
   '<style id="night-theme-styles">'+css(['night-theme.css'])+'</style>',
   script(read('site-theme.js')),asyncsheet(second),
   '<style>'+css(['site-theme.css','music-player.css'])+'</style>',
   script("""if(!/^#?\\/?(?:home)?(?:\\?.*)?$/.test(location.hash))
   document.querySelectorAll('[data-rest]').forEach(sheet=>sheet.media='all');""")])
 # Bundle the modules using one shared graph, with the Three.js scene, gallery
 # and travel map loaded only by their respective routes.
 for p in list(src.glob('*.js'))+[src/'vendor',src/'assets']:
  if p.name=='travel.js':continue
  if p.is_dir():(tmp/p.name).symlink_to(p,target_is_directory=True)
  else:shutil.copyfile(p,tmp/p.name)
 travel=once(read('travel.js'),"import {mountGlobe} from './travel-globe.js?v=10.3';",'')
 travel=once(travel,"globe=mountGlobe(root.querySelector('.travel-globe'),cities);","""const map=root.querySelector('.travel-globe');
  if(map) import('./travel-globe.js?v=10.3').then(({mountGlobe})=>{
    if(signal.aborted || !map.isConnected) return;
    globe=mountGlobe(map,cities);
    if(paused)globe?.setPlaying(false);
  }).catch(()=>{ if(!signal.aborted)map.hidden=true; });""")
 (tmp/'travel.js').write_text(travel)
 # During the intro give the first paint and audio priority over the 3D engine.
 island=once(read('island-home.js'),"loading=import('./island-scene.js?v=42.1')",'''const afterPaint=site.inert?new Promise(resolve=>setTimeout(resolve,550)):Promise.resolve();
    loading=afterPaint.then(()=>import('./island-scene.js?v=42.1'))''')
 island=once(island,'function repaint(){','let painted;\nfunction repaint(){')
 island=once(island,'  const ring=layout(width,height);','''  const key=[width,height,devicePixelRatio,day].join('/');
  if(painted===key) return;
  painted=key;
  const ring=layout(width,height);''')
 (tmp/'island-home.js').write_text(island)
 home=re.search(r'<script type="module" async>(.*?)</script>',html,re.S).group(1)
 (tmp/'home-start.js').write_text(home)
 meta=tmp/'meta.json'
 subprocess.run([exe,'world=app-v7.js','home=home-start.js','--bundle','--outdir='+str(stage),'--metafile='+str(meta),'--splitting','--format=esm','--charset=utf8','--target=es2020','--minify','--legal-comments=inline','--external:./travel-data.js*','--entry-names=[name]-[hash]','--chunk-names=part-[name]-[hash]'],cwd=tmp,check=True)
 graph=json.loads(meta.read_text())['outputs']
 def entry(name):return next(f for f,g in graph.items() if g.get('entryPoint','').split('?')[0]==name)
 app=entry('app-v7.js')
 start=entry('home-start.js')
 scene=entry('island-scene.js')
 trip=entry('travel.js')
 def closure(f):
  deps=[dep['path'] for dep in graph[f]['imports'] if not dep.get('external') and dep['kind']=='import-statement']
  return list(dict.fromkeys([Path(f).name]+[v for dep in deps for v in closure(dep)]))
 shared=closure(app)
 rooms=[s for s in closure(scene) if s not in shared]
 atlas=closure(trip)+[re.search("from './(travel-data.js[^']+)'",travel).group(1)]
 preload="""(()=>{
   const add=(href,as='')=>{const l=document.createElement('link');l.rel=as?'preload':'modulepreload';if(as)l.as=as;l.href=href; document.head.append(l)};
   const home=/^#?\\/?(?:home)?(?:\\?.*)?$/.test(location.hash);
   if(home){add('town-map.webp','image');add('town-walk.webp','image');}
   for(const s of SHARED)add(s);
   if(home&&!navigator.connection?.saveData)setTimeout(()=>{if(document.body?.dataset.view==='home')for(const s of ROOMS)add(s)},500);
   if(location.hash.startsWith('#/life/travel'))for(const s of ATLAS)if(!SHARED.includes(s))add(s);
 })()""".replace('SHARED',json.dumps(shared)).replace('ROOMS',json.dumps(rooms)).replace('ATLAS',json.dumps(atlas))
 html=html[:html.index('<script>')]+'<!-- Generated by build-portfolio.py. Edit the original template and modules, then rebuild. -->\n'+script(preload)+'\n<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">\n'+styles+'\n'+html[html.index('</head>'):]
 html=once(html,'<script src="motion.js?v=40.0"></script>',script(read('motion.js')))
 # Start only the current track and retry the same song in MP3 on AAC errors.
 music=once(read('music-player.js'),"const failed = new Set();", """const failed = new Set();
  let useAAC = !!audio.canPlayType('audio/mp4; codecs="mp4a.40.2"');""")
 music=once(music,'    failed.add(current);',"""    if (useAAC) {
      useAAC = false;
      request++;
      pending = false;
      if (wantsMusic && !hasForeground) play();
      return;
    }
    failed.add(current);""")
 music=once(music,"new URL('./assets/' + current.file + '.mp3', import.meta.url).href","new URL(useAAC ? './' + current.file + '.m4a' : './assets/' + current.file + '.mp3', document.baseURI).href")
 for f in re.findall("file: '([^']+)'",music):
  audio_base=src
  shutil.copyfile(audio_base/(f+'.m4a'),stage/(f+'.m4a'))
 assert len(list(stage.glob('*.m4a')))==7
 html=html[:html.index('<script type="module" async>')]+script('(()=>{'+music+'})();')+'\n'+f'<script type="module" async src="{Path(start).name}"></script>\n<script type="module" src="{Path(app).name}"></script>\n</body></html>\n'
 (stage/'index.html').write_text(html)
 print('Home',shared,rooms,'trip',atlas, 'HTML bytes',len(html.encode()))
with TemporaryDirectory(dir=base) as d:
 tmp=Path(d);stage=tmp/'output';stage.mkdir()
 main(stage,tmp)
 # Only overwrite the files we generated. Write the entry point last.
 out.mkdir(exist_ok=True)
 for f in sorted(stage.iterdir(),key=lambda p:p.name=='index.html'):f.replace(out/f.name)
