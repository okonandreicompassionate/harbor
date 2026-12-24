npx vite build >/dev/null 2>&1 || { echo BUILD FAIL; exit 1; }
python3 single.py >/dev/null
rm -f /mnt/user-data/outputs/*.zip
zip -qr /mnt/user-data/outputs/harbor-city-$1.zip . -x 'node_modules/*' 'dist/*' p*.py
cat > t.py <<'P'
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page(viewport={'width':800,'height':380});e=[]
    g.on('pageerror',lambda x:e.append(str(x)[:200]));g.goto('file:///mnt/user-data/outputs/harbor-city.html',timeout=90000)
    try:
        g.wait_for_selector('#startBtn.ready',state='attached',timeout=180000);g.evaluate("document.getElementById('startBtn').click()");g.wait_for_timeout(15000);g.keyboard.press('g');g.wait_for_timeout(2000);g.screenshot(path='/home/claude/s.png')
    except Exception as x:e.append(str(x)[:200])
    print('errors:',e[:4])
P
timeout 250 python3 t.py
