from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=b.new_page(viewport={'width':800,'height':400});e=[]
    g.on('pageerror',lambda x:e.append(str(x)[:200]))
    g.goto('file:///mnt/user-data/outputs/harbor-city.html')
    g.wait_for_selector('#startBtn',state='visible',timeout=120000);g.click('#startBtn');g.wait_for_timeout(8000)
    g.keyboard.press('KeyF');g.wait_for_timeout(5000);g.keyboard.down('Space');g.wait_for_timeout(4000);g.keyboard.up('Space')
    g.keyboard.press('KeyE');g.wait_for_timeout(1000)
    g.screenshot(path='s.png');print(e or 'no errors')
    b.close()
