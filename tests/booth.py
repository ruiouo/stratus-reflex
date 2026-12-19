"""Run after npm run build and npm run preview -- --port 4197 (Python + Playwright)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import time

output = Path(__file__).resolve().parents[1] / 'docs' / 'screenshots'
output.mkdir(parents=True, exist_ok=True)
errors = []

# Observe only the rendered pixels and HUD. The player uses ordinary keyboard,
# pointer and touch events, with a small reaction delay after seeing each core.
observe = """() => {
 const c=document.querySelector('canvas'), ctx=c.getContext('2d')
 const px=c.width/innerWidth
 const gap=Math.min(.274*innerWidth, .54*innerHeight)
 const r=Math.min(gap*.395,innerHeight*.119)
 const state=[-1,0,1].map(i=>{
   const x=(innerWidth/2+i*gap)*px,y=innerHeight*.485*px
   const [red,g,b]=ctx.getImageData(x,y,1,1).data
   if(Math.min(red,g,b)<200)return ''
   const [a,m,d]=ctx.getImageData(x+r*px*.36,y,1,1).data
   if(a>210&&m>140&&d<150)return 'gold'
   if(a>m*1.2 && a>d*1.1)return 'red'
   return d>a?'blue':''
 })
 return [state,document.querySelector('main').className]
}"""

def shot(name):
    page.screenshot(path=output / (name+'.png'))

def size(width,height):
    page.set_viewport_size(dict(width=width,height=height))
    page.wait_for_timeout(240)

def click(name):
    page.get_by_role('button',name=name,exact=True).click()

with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport=dict(width=1920,height=1080),has_touch=True)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
    page.goto('http://127.0.0.1:4197/')
    page.evaluate('document.fonts.ready')
    page.wait_for_timeout(320)
    shot('attract')
    click('How to play')
    assert page.locator('dialog').is_visible()
    page.keyboard.press('Escape')
    click('Mute')
    # Isolated browser fixtures exercise sorting and a populated local board.
    page.evaluate("""localStorage.setItem('stratus.scores.v1',JSON.stringify(
      ['JET','SKY','ACE','RAY','SOL','ION','LUX','NEO','VIA','ZED'].map((tag,i)=>
        ({tag,score:[31950,29100,26250,24800,18600,15100,13450,12700,9050,7300][i]}))))""")
    page.reload()
    click('Unmute')
    size(1280,720)
    shot('laptop-attract')
    size(1920,1080)
    page.keyboard.press('Space')
    start=time.monotonic()
    seen=[None]*3
    strikes=0
    best=-1
    boosted=False
    while time.monotonic()-start<37:
        state,mode=page.evaluate(observe)
        if mode=='results': break
        active='boosted' in mode
        boosted |= active
        now=time.monotonic()
        for i,kind in enumerate(state):
            if kind not in ('blue','gold'):
                seen[i]=None
                continue
            if seen[i] is None: seen[i]=now
            if now-seen[i] < (.38 if strikes%5==2 else .205): continue
            if strikes%4==0:
                page.mouse.click(960+526*(i-1),524)
            elif strikes%4==1:
                page.touchscreen.tap(960+526*(i-1),524)
            else:
                page.keyboard.press((['a','Space','d'] if strikes%4==2 else ['ArrowLeft','ArrowUp','ArrowRight'])[i])
            seen[i]=None
            strikes+=1
            quality=sum(bool(k) for k in state)+int(active)*3+int('gold' in state)+int('red' in state)
            if quality>best and active:
                page.wait_for_timeout(95)
                shot('gameplay')
                best=quality
        page.wait_for_timeout(24)
    duration=time.monotonic()-start
    print('Duration',round(duration,2),'attempts',strikes,'boost',boosted,flush=True)
    assert boosted and 34.8 < duration < 36
    page.locator('.finish').wait_for(timeout=2000)
    print(page.locator('.result').inner_text())
    page.wait_for_timeout(600)
    page.keyboard.type('c9x')
    assert page.get_by_label('Arcade tag').input_value()=='C9X'
    page.get_by_role('button',name='Save score').click()
    assert page.locator('.current b').inner_text()=='C9X'
    assert page.locator('.board:visible .row b').count()==10
    shot('results')
    size(1280,720)
    shot('laptop-results')
    page.keyboard.press('Space')
    page.keyboard.press('Space')
    page.wait_for_timeout(100)
    assert page.locator('.hud strong').first.inner_text()=='00,150'
    page.keyboard.press('Escape')
    page.reload()
    click('Leaderboard')
    assert 'C9X' in page.locator('dialog .row b').all_inner_texts()
    click('Close')
    size(390,844)
    shot('mobile-attract')
    page.get_by_role('button',name='Start run').tap()
    page.wait_for_timeout(140)
    page.touchscreen.tap(195,401)
    page.wait_for_timeout(130)
    assert page.locator('.hud strong').first.inner_text()=='00,150'
    page.wait_for_timeout(1650)
    shot('mobile-gameplay')
    page.clock.install()
    page.clock.fast_forward(36000)
    page.locator('.finish').wait_for(timeout=2500)
    page.wait_for_timeout(600)
    shot('mobile-results')
    page.clock.fast_forward(46000)
    page.locator('.home').wait_for(timeout=2500)
    print('Persistence, mute, help, replay, touch and idle reset passed. Errors:',errors)
    browser.close()
    assert not errors

