from playwright.sync_api import sync_playwright
JS="""()=>{const g=window.__game,tri=o=>{let t=0,n=0;o.traverseVisible(m=>{if(m.isMesh){const q=m.geometry;t+=(q.index?q.index.count:q.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);n++}});return[n,Math.round(t/1000)]};
const top=g.scene.children.filter(o=>o.visible).map(o=>[o.name||o.type,...tri(o),o.children.length]).sort((a,b)=>b[2]-a[2]).slice(0,10);
return{total:tri(g.scene),top:top.slice(0,6)}}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':800,'height':380})
    g.goto('file:///mnt/user-data/outputs/harbor-city.html',timeout=90000);g.wait_for_selector('#startBtn.ready',state='attached',timeout=180000);g.evaluate("document.getElementById('startBtn').click()");g.wait_for_timeout(12000);print(g.evaluate(JS))
