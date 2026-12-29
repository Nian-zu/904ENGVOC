# 首頁「單字島」卡片的背景：把 docs/world.js 的地圖拍成一張小圖（docs/world.webp）。改了地圖的樣子再跑：python3 tools/world_pic.py
import json, os, subprocess, tempfile
from playwright.sync_api import sync_playwright
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = os.path.join(R, 'docs')
JS = """const vm=require('vm'),fs=require('fs'),c={window:{},console},D=process.argv[1]+'/';vm.createContext(c);vm.runInContext(fs.readFileSync(D+'avatar.js','utf8'),c);vm.runInContext('var AV=window.AV,EXR=[]',c);vm.runInContext(fs.readFileSync(D+'world.js','utf8'),c);const w=c.window.WORLD;
let h='<body style="margin:0"><div style="position:relative;width:1600px;height:1080px;overflow:hidden">'+w.terrain();
for(const [x,y,k,t] of w.TREES)h+=`<div style="position:absolute;left:${x-50*k}px;top:${y-110*k}px;width:${100*k}px;height:${120*k}px;z-index:${Math.round(y)}">${w.treePic(t).replace('width="150" height="180"','width="100%" height="100%"')}</div>`;
for(const q of w.PL){const z=q.id==='tower'?c.window.AV.towerPic(0,30,104):w.sprite(q.id);h+=`<div style="position:absolute;left:${q.x}px;top:${q.y+22}px;transform:translate(-50%,-100%);z-index:${Math.round(q.y)}">${z}</div>`}
process.stdout.write(h+'</div>');"""
html = subprocess.run(['node', '-e', JS, D], capture_output=True, text=True, check=True).stdout
with tempfile.TemporaryDirectory() as t, sync_playwright() as p:
    f = os.path.join(t, 'w.html'); open(f, 'w', encoding='utf-8').write(html)
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 1600, 'height': 1080}); g.goto('file://' + f); g.wait_for_timeout(400); png = os.path.join(t, 'w.png'); g.screenshot(path=png)
    b.close()
    from PIL import Image
    im = Image.open(png).convert('RGB').crop((60, 130, 1540, 700)); im.resize((1000, round(1000 * im.height / im.width)), Image.LANCZOS).save(os.path.join(D, 'world.webp'), quality=72); print('docs/world.webp', im.size, os.path.getsize(os.path.join(D, 'world.webp')) // 1024, 'KB')
