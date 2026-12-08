from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import json,shutil,struct,zipfile
p=Path('FORMA_GLASS_R03')
d=json.loads((p/'catalog.json').read_text())
assert len(d['items'])==20 and len({i['id'] for i in d['items']})==20
for i in d['items']:
    for k in ('model','lodModel','extras'):
        b=(p/i[k]).read_bytes()
        assert struct.unpack_from('<4sII',b)==(b'glTF',2,len(b)), i[k]
        jlen=struct.unpack_from('<I',b,12)[0]
        j=json.loads(b[20:20+jlen])
        assert j['meshes'] and j['accessors'] and j['materials']
    with Image.open(p/i['preview']) as im:
        assert im.size==(300,330)
        im.verify()
assert len(list(p.glob('*.glb')))==60
im=Image.new('RGB',(5*310+18,4*380+90),'#16181b')
draw=ImageDraw.Draw(im)
f='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
b='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
draw.text((10,10),'FORMA GLASS  /  R03',font=ImageFont.truetype(b,31),fill='#f4f4f4')
draw.text((10,50),'20 ORIGINAL 3D ASSETS · POLISHED RIMS / OPTICAL MATERIALS / LOD',font=ImageFont.truetype(f,14),fill='#aeb1b9')
for j,i in enumerate(d['items']):
    x=10+j%5*310;y=76+j//5*380
    im.paste(Image.open(p/i['preview']),(x,y))
    draw.rectangle((x,y+330,x+299,y+371),fill='#24262b')
    draw.text((x+9,y+333),i['id']+'  '+i['name'],font=ImageFont.truetype(b,18),fill='#f4f4f4')
    draw.text((x+9,y+355),i['defaultFill'].upper()+'  ·  LOD '+str(i['lodTriangles']),font=ImageFont.truetype(f,11),fill='#aeb1b9')
im.save(p/'render-grid.jpg',quality=94)
for name in ['build.py','render.py','glass-fill.js','viewer.html','README.md']:
    shutil.copyfile(name,p/name)
with zipfile.ZipFile('generated-r03.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(p.rglob('*')):
        if f.is_file(): z.write(f,f.relative_to(p))
print('Verified 60 GLBs, 20 previews, catalog and source files')
