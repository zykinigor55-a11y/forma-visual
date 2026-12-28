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
state='running'
def mock(r):
 path=urllib.parse.urlparse(r.request.url).path
 calls.append((r.request.method,path))
 if path.endswith('/status'):r.fulfill(json={'ready':True,'models':['nano-banana-2.1'],'paidEnabled':True,'busy':False})
 elif path.endswith('/result'):r.fulfill(json={'images':[base64.b64encode(Path('frame.png').read_bytes()).decode()],'mimes':['image/png']})
 else:r.fulfill(json={'jobId':path.split('/')[-1],'status':state,'pollAfterMs':2500})
p.route('**/api/queue/**',mock)
p.evaluate("localStorage.setItem('forma-render-device-token-r300','test-only')")
p.keyboard.press('Alt+k');p.fill('#fqSearch','отделка');assert p.locator('.fqTool').count()==1;p.keyboard.press('Escape')
new();upload();original=p.evaluate('project.id')
click('#projectToRender');click('[data-exterior-render-launch]');click('[data-render]')
click('#faBackground');p.wait_for_selector('#formaStudioWorkspace',state='detached')
assert not p.evaluate('rendering')
new();p.evaluate('FORMA_STUDIO.close()')
print('PASS: background and second project',calls)
state='completed'
click('#fqLaunch');p.wait_for_selector('#fqRows .ready');print(p.locator('#faQueue').inner_text()[:350])
p.set_viewport_size({'width':390,'height':844});p.wait_for_timeout(250);p.screenshot(path='/tmp/q29.png')
with p.expect_download() as dl:p.get_by_text('Скачать',exact=True).filter(visible=True).last.click()
assert dl.value.suggested_filename.endswith('.png')
assert p.evaluate('project.renders.length')==0
p.locator('#fqRows').get_by_text('Открыть проект').click()
p.locator('#fqRows').get_by_text('Добавить в проект').click()
p.wait_for_selector('#fqRows small.ready')
assert p.evaluate('project.id')==original and p.evaluate('project.renders.length')==1
assert len([a for a in calls if a[0]=='POST'])==1
print('PASS: download, project binding, one POST')
p.reload();boot();p.wait_for_selector('#forma-intro',state='hidden',timeout=15000);click('#fqLaunch');assert p.locator('#fqRows small.ready').count()==1
assert not p.locator('#fqRows').get_by_text('Добавить в проект').count()
print('PASS reload')
p.evaluate("""()=>{let k='forma-exterior-queue-jobs-r1',jobs=JSON.parse(localStorage[k]);jobs.unshift({...jobs[0],id:'test-offline',status:'running',created:Date.now()});localStorage[k]=JSON.stringify(jobs)}""")
p.route('**/api/queue/jobs/test-offline',lambda r:r.abort())
click('#fqClose');click('#fqLaunch');p.wait_for_selector('#fqRows article p')
assert 'Нет связи' in p.inner_text('#fqRows')
assert len([a for a in calls if a[0]=='POST'])==1
p.fill('#fqSearch','test-offline');assert p.locator('#fqRows article').count()==1
print('PASS: offline recovery and search, no repost')
b.close()
