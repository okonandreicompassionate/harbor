import re,base64
s=open('/mnt/user-data/outputs/harbor-city.html',encoding='utf-8',newline='').read().replace('\r\n','\n')
sc=list(re.finditer(r'<script([^>]*)>(.*?)</script>',s,re.S))
err,vendor,game,boot=[m.group(2) for m in sc]
open('public/vendor/three-bundle.js','w').write(vendor)
css=re.search(r'<style>(.*?)</style>',s,re.S).group(1);open('src/style.css','w').write(css)
def save(name,data):
    open('public/assets/'+name+'.glb','wb').write(base64.b64decode(data));return name
game=re.sub(r'"?\b(\w+)"?:"(Z2xUR[A-Za-z0-9+/=]{300000,})"',lambda m:m.group(0) if m.group(1)=='glb' else f'{m.group(1)}:"assets/{save(m.group(1),m.group(2))}.glb"',game)
game=re.sub(r"const HOMEDATA='([A-Za-z0-9+/=]+)';",lambda m:f"const HOMEDATA='assets/{save('house',m.group(1))}.glb';",game)
a="const bin=atob(b64),u=new Uint8Array(bin.length);"
i=game.index('function loadGLB');j=game.index('async function buildVehicle')
game=game[:i]+"""function loadGLB(src){return new Promise((res,rej)=>{const ld=new THREE.GLTFLoader();if(typeof MeshoptDecoder!=='undefined')ld.setMeshoptDecoder(MeshoptDecoder);
  if(src.endsWith('.glb'))return ld.load(src,res,undefined,rej);
  const bin=atob(src),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);ld.parse(u.buffer,'',res,rej)})}
"""+game[j:]
m=re.search(r'^const SKIN_DATA=.*$',game,re.M)
open('src/skin-data.js','w').write('export '+m.group(0)+'\n');game=game[:m.start()]+game[m.end():]
open('src/main.js','w').write("import './style.css';\nimport {SKIN_DATA} from './skin-data.js';\n"+game.strip()+'\n')
h=s
for k,m in enumerate(reversed(sc)):
    idx=len(sc)-1-k
    rep={0:'<script>'+err+'</script>',1:'<script src="./vendor/three-bundle.js"></script>',2:'<script type="module" src="/src/main.js"></script>',3:''}[idx]
    h=h[:m.start()]+rep+h[m.end():]
h=re.sub(r'<style>.*?</style>','',h,flags=re.S)
open('index.html','w').write(h)
