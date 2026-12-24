import subprocess,time
from playwright.sync_api import sync_playwright
s=subprocess.Popen(['python3','-m','http.server','8765','-d','/mnt/user-data/outputs/site'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':800,'height':380});e=[]
    g.on('pageerror',lambda x:e.append(str(x)[:200]));g.on('console',lambda m:('fail' in m.text.lower()) and e.append(m.text[:150]))
    g.goto('http://localhost:8765/index.html',timeout=90000);g.wait_for_selector('#startBtn.ready',state='attached',timeout=180000);g.evaluate("document.getElementById('startBtn').click()");g.wait_for_timeout(10000);g.screenshot(path='/home/claude/h.png');print(e[:5])
s.kill()
