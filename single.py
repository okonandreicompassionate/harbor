import re,base64,glob,os
h=open('dist/index.html').read()
def rd(p):return open('dist/'+p.lstrip('./'),encoding='utf-8').read()
css=''.join(rd(m) for m in re.findall(r'<link[^>]*href="([^"]+\.css)"[^>]*>',h))
h=re.sub(r'<link[^>]*\.css"[^>]*>','',h)
js=''.join(rd(m) for m in re.findall(r'<script type="module"[^>]*src="([^"]+)"></script>',h))
h=re.sub(r'<script type="module"[^>]*></script>','',h)
for f in glob.glob('dist/assets/*.glb')+glob.glob('dist/assets/*.fbx'):
    n=os.path.basename(f);b=base64.b64encode(open(f,'rb').read()).decode()
    if f.endswith('fbx'):b='data:application/octet-stream;base64,'+b
    js,k=re.subn(r'(["\'`])(?:\./)?assets/'+re.escape(n)+r'\1',lambda m:m[1]+b+m[1],js)
    print(n,k)
h=h.replace('</head>','<script>window.FBXD={'+','.join('"%s":"data:application/octet-stream;base64,%s"'%(n,base64.b64encode(open('public/assets/'+n+'.fbx','rb').read()).decode()) for n in ('gunplay','shooting'))+'}</script></head>')
esc=lambda x:x.replace('</script','<\\/script')
v=rd('vendor/three-bundle.js')
h=h.replace('<script src="./vendor/three-bundle.js"></script>','<script>'+esc(v)+'</script>')
h=h.replace('</head>','<style>'+css+'</style></head>').replace('</body>','<script type="module">'+esc(js)+'</script></body>')
open('/mnt/user-data/outputs/harbor-city.html','w').write(h)
m='window.FBX={'+','.join('%s:"data:application/octet-stream;base64,%s"'%(n,base64.b64encode(open('dist/assets/'+n+'.fbx','rb').read()).decode()) for n in ['gunplay','shooting'])+'};'
h=h.replace('<head>','<head><script>'+m+'</script>',1)
open('/mnt/user-data/outputs/harbor-city.html','w').write(h)
