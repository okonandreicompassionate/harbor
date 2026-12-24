from playwright.sync_api import sync_playwright
import base64
P="()=>{const g=window.__game,C=g.Car;return [g.Player.state,+C.pos.x.toFixed(1),+C.pos.z.toFixed(1),+C.group.position.x.toFixed(1),+C.group.position.z.toFixed(1)]}"
SHOT="""()=>{const g=window.__game,T=THREE,s=g.Traffic.modelPool.find(m=>g.VEH[m.sourceIndex].id==='cyber');s.root.visible=true;s.root.position.set(0,50,0);s.root.rotation.set(0,0,0);
const c=new T.PerspectiveCamera(45,800/380,.1,100);c.position.set(7,51.5,0);c.lookAt(0,50.8,0);g.scene.add(new T.AmbientLight(0xffffff,1.5));g.renderer.setRenderTarget(null);g.renderer.render(g.scene,c);return g.renderer.domElement.toDataURL()}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':800,'height':380})
    g.goto('file:///mnt/user-data/outputs/harbor-city.html',timeout=90000);g.wait_for_selector('#startBtn.ready',state='attached',timeout=180000);g.evaluate("document.getElementById('startBtn').click()");g.wait_for_timeout(6000)
    near="()=>{const g=window.__game;g.Player.pos.set(g.Car.pos.x-2.2,g.Car.y,g.Car.pos.z)}"
    g.evaluate(near);g.wait_for_timeout(1500);print('beside',g.evaluate(P));g.keyboard.press('f',delay=900);g.wait_for_timeout(25000);print('in',g.evaluate(P))
    g.keyboard.down('w');g.wait_for_timeout(8000);g.keyboard.up('w');g.keyboard.down('Space');g.wait_for_timeout(9000);g.keyboard.up('Space');print('drove',g.evaluate(P))
    g.keyboard.press('f',delay=900);g.wait_for_timeout(20000);print('out',g.evaluate(P))
    open('/home/claude/t.png','wb').write(base64.b64decode(g.evaluate(SHOT).split(',')[1]))
