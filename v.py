from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':800,'height':380});e=[]
    g.on('pageerror',lambda x:e.append(str(x)[:200]));g.goto('file:///mnt/user-data/outputs/harbor-city.html',timeout=90000);g.wait_for_selector('#startBtn.ready',state='attached',timeout=180000);g.evaluate("document.getElementById('startBtn').click()");g.wait_for_timeout(8000)
    q="(()=>{const p=window.__game.Player.pos;return [+p.x.toFixed(1),+p.y.toFixed(2),+p.z.toFixed(1)]})()"
    for k in ['w','w','a','w','d','w']:
        g.keyboard.down(k);g.wait_for_timeout(3500);g.keyboard.up(k);print(k,g.evaluate(q))
    g.screenshot(path='/home/claude/h.png');print(e[:3])
