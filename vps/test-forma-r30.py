from playwright.sync_api import sync_playwright
from pathlib import Path
import urllib.parse
w=sync_playwright().start()
b=w.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
p=b.new_page(viewport={'width':1400,'height':900})
p.set_default_timeout(4500)
def route(r):
 f=Path.cwd()/urllib.parse.urlparse(r.request.url).path.lstrip('/')
 if f.is_file():r.fulfill(path=f)
 else:
  if f.suffix in ['.js','.css']:print('missing',f)
  r.fulfill(status=404,body='')
p.route('**/*',route)
p.on('pageerror',lambda e:print('ERROR',str(e)[:120]))
p.goto('https://abstract-soothing-wheat.mchost.tools/editor/forma-preview.html')
def click(s):p.locator(s).first.click()
def boot():
 click('#obPower');p.locator('[data-studio-new]').first.wait_for(timeout=12000);p.wait_for_timeout(450)
boot()
def new():
 click('[data-studio-new]');click('#dialogActions .btn-dark');p.wait_for_timeout(400)
def upload():
 p.locator('#sourceFile').set_input_files('frame.png');p.wait_for_timeout(550)
p.wait_for_selector('#forma-intro',state='hidden',timeout=15000)
p.screenshot(path='frame.png')
p.on('dialog',lambda d:d.accept())
import base64
calls=[]
state='completed';payloads=[]
def mock(r):
 path=urllib.parse.urlparse(r.request.url).path
 calls.append((r.request.method,path))
 if r.request.method=='POST':payloads.append(r.request.post_data_json)
 if path.endswith('/status'):r.fulfill(json={'ready':True,'models':['nano-banana-2.1'],'paidEnabled':True,'busy':False})
 elif path.endswith('/result'):r.fulfill(json={'images':[base64.b64encode(Path('frame.png').read_bytes()).decode()],'mimes':['image/png']})
 else:r.fulfill(json={'jobId':path.split('/')[-1],'status':state,'pollAfterMs':2500})
p.route('**/api/queue/**',mock)
p.evaluate("localStorage.setItem('forma-render-device-token-r300','test-only')")
p.screenshot(path='second.png',clip={'x':120,'y':60,'width':800,'height':500});p.screenshot(path='third.png',clip={'x':220,'y':75,'width':850,'height':530})
new();upload()
p.evaluate("""()=>{project.passport={...project.settings,mats:{main:'plaster'}};save()}""")
click('#fpLaunch')
p.select_option('#fpPreset','passport')
p.locator('#fpFiles').set_input_files(['frame.png','frame.png','second.png','third.png'])
p.wait_for_function("document.querySelectorAll('#fpList img').length===3")
click('#fpStart')
p.wait_for_function("!rendering && !document.querySelector('#fpExit').disabled",timeout=30000)
print(p.inner_text('#fpNote'),len(payloads))
assert len(payloads)==3 and len(set(x['image'] for x in payloads))==3
assert all(x['brief']['materials']['Стены фасада']=='Штукатурка' for x in payloads)
assert p.evaluate('project.renders.length')==3
print('PASS: 3 inputs, duplicate skipped, fixed materials')
click('[data-fp-tab=inspect]')
p.wait_for_timeout(500);print(p.inner_text('#fpNote'))
p.wait_for_function("document.querySelector('#fpNote').textContent.includes('Есть различия')")
p.select_option('#fpResult',index=2)
p.wait_for_function("document.querySelector('#fpNote').textContent.includes('не найдено')")
print('PASS: correct paired geometry')
click('[data-fp-tab=compare]');p.wait_for_function("document.querySelectorAll('.fpPhoto img:not([hidden])').length===3")
click('.fpPhoto img');assert p.input_value('#fpZoom')=='2'
p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(300)
assert p.evaluate('fpStudio.scrollWidth<=fpStudio.clientWidth')
p.screenshot(path='/tmp/compare30.png')
click('#fpExit');click('[data-fd=offer]')
p.locator('#fpLogo').set_input_files('second.png');p.wait_for_selector('#fpLogoPreview:visible')
p.evaluate("""()=>{const append=document.body.append.bind(document.body);document.body.append=(...nodes)=>{append(...nodes);for(const n of nodes)if(n.tagName==='IFRAME')n.contentWindow.print=()=>{window.printPages=n.contentDocument.querySelectorAll('header .brand').length;window.sheetHTML=n.contentDocument.documentElement.outerHTML}}}""")
click('#dialogActions .btn-dark');p.wait_for_timeout(800);print(p.evaluate('[window.printPages,document.querySelector("[data-fd-alert]")?.textContent]'));p.wait_for_function('window.printPages===3')
print('PASS: three comparison cards, mobile, 3 branded sheets')
sheet=b.new_page()
sheet.set_content(p.evaluate('window.sheetHTML'))
sheet.pdf(path='proof-r30.pdf',prefer_css_page_size=True)
sheet.close()
click('#dialogClose')
newId=p.evaluate('project.id')
click('#fpLaunch')
for _ in range(3):click('#fpList button')
p.locator('#fpFiles').set_input_files(['frame.png','second.png'])
p.wait_for_function("document.querySelectorAll('#fpList img').length===2")
state='running'
click('#fpStart')
p.wait_for_function("document.querySelector('#fpNote').textContent.includes('идёт рендер')",timeout=12000)
click('#fpStop')
state='completed'
p.wait_for_function("!rendering",timeout=12000)
assert len(payloads)==4 and p.evaluate('project.renders.length')==4
print('PASS: graceful stop after first frame')
b.close()
