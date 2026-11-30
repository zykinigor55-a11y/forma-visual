import numpy as np,cv2,struct,json,io,trimesh
from PIL import Image
from pathlib import Path
D=Path('/mnt/data');W=D/'lafet_v14_work';H=1024;L=2048
x,y=np.meshgrid(np.arange(L,dtype=np.float32)/L,np.arange(H,dtype=np.float32)/H);X=x/.75;mask=x>=.75

def jpg(a,q=92):
 f=io.BytesIO();Image.fromarray(a).save(f,'JPEG',quality=q,subsampling=0);return f.getvalue()
def field(r,w,h):return cv2.remap(r.normal(0,1,(h,w)).astype(np.float32),(X%1)*w,y*h,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
tex=[]
for i in range(5):
 r=np.random.default_rng(1294+i*213);b=field(r,7,17);f=field(r,13,42);g=field(r,75,420);s=field(r,25,180);fine=field(r,150,800)
 warp=y+.023*b+.008*f+.003*s;kn=np.zeros_like(x);sw=np.zeros_like(x)
 for k in range(3):
  dx=((X-r.uniform(.05,.95)+.5)%1-.5)/r.uniform(.017,.04);dy=((y-r.uniform(.1,.9)+.5)%1-.5)/r.uniform(.035,.075);rr=np.sqrt(dx*dx+dy*dy);warp+=.05*np.tanh(dy*2)*np.exp(-dx*dx*.25-dy*dy*.2);kn+=np.exp(-rr**2*2.2)*.65+np.exp(-((rr-.7)/.2)**2)*.11;sw+=((1+np.cos(rr*25+.8*np.sin(dx*2)))*.5)**5*np.exp(-rr**2*.24)
 phase=warp*int(r.integers(40,55))+1.2*np.sin(2*np.pi*warp)+.14*s;late=((1+np.cos(phase*2*np.pi))*.5)**5
 tone=.033*b+.035*f+.018*s+.019*g+.01*fine-.13*late-.40*kn-.12*sw;warm=np.clip(.3+.23*b+.12*f,0,1);base=np.stack([230-14*warm,200-24*warm,158-26*warm],-1);side=base*(1+tone[:,:,None]);rel=.15*late+.035*g+.023*fine+.04*s+.20*kn
 # Single continuous end-grain cross section with fine annual bands.
 dx=(x-.875)/.116-r.uniform(-.22,.22);dy=(.25-y)/.235-r.uniform(-.18,.18);a=np.arctan2(dy,dx);rad=np.sqrt(dx*dx+dy*dy)
 rw=rad*(1+.016*np.sin(a*2+r.uniform(0,6))+.009*np.sin(a*5)+.006*np.sin(a*11))+.0018*f
 ph=rw*(52+r.uniform(-7,7))+.30*np.sin(rw*21+1)+.19*np.sin(rw*54)+.07*np.sin(a*5+rw*14)
 le=((1+np.cos(ph*2*np.pi))*.5)**10
 heart=np.exp(-rad*rad*1.1);endbase=np.stack([229-8*heart,197-12*heart,151-15*heart],-1)
 checks=np.zeros_like(x)
 for k in range(4):
  ang=r.uniform(-np.pi,np.pi);start=r.uniform(.36,.73);stop=r.uniform(.85,1.16);df=a-ang-.015*np.sin(rad*19+r.uniform(0,6))-.012*np.sin(rad*43);dist=abs(np.arctan2(np.sin(df),np.cos(df)))*rad
  envelope=np.clip((rad-start)*8,0,1)*np.clip((stop-rad)*10,0,1);width=.0015+.003*envelope
  checks=np.maximum(checks,np.exp(-(dist/width)**2)*envelope)
 saw=.006*np.sin((dy+.12*dx)*230+f*.55)
 end=endbase*(1+(.012*b+.012*f+.018*g+.009*fine-.095*le-.40*checks+saw-.045*np.exp(-rad*rad*110))[:,:,None])
 rgb=np.uint8(np.clip(np.where(mask[:,:,None],end,side)+r.uniform(-2,2),0,255));rel=np.where(mask,.035*le+.20*checks+.018*g+.008*fine,rel);ht=-rel.astype(np.float32);gx=cv2.Sobel(ht,cv2.CV_32F,1,0)/8;gy=cv2.Sobel(ht,cv2.CV_32F,0,1)/8;nv=np.stack([-gx*4,gy*4,np.ones_like(gx)],-1);nv/=np.linalg.norm(nv,axis=-1,keepdims=True);normal=np.uint8(np.clip((nv*.5+.5)*255,0,255));rough=np.uint8(np.clip((.74+.045*b+.06*rel)*255,150,235));mr=np.stack([np.full_like(rough,255),rough,np.zeros_like(rough)],-1)
 Image.fromarray(rgb).save(W/f'cedar_{i}.jpg',quality=94,subsampling=0);tex.append((jpg(rgb),jpg(normal,90),jpg(cv2.resize(mr,(512,256)),88)))
 if i==0:
  Image.fromarray(rgb[:,:L*3//4]).save(D/'forma_cedar_seamless_v14.jpg',quality=96);Image.fromarray(rgb[:H//2,L*3//4:]).save(D/'forma_cedar_endgrain_v14.jpg',quality=96)
 print('texture',i,flush=True)
for typ,ver in [('corner',10),('window',9)]:
 src=D/f'forma_lafet_{typ}_v{ver}.glb';raw=src.read_bytes();sz=struct.unpack_from('<I',raw,12)[0];j=json.loads(raw[20:20+sz]);bb=bytearray(raw[28+sz:]);orig=bytes(bb);s=trimesh.load(src,force='scene',process=False)
 def append(data,target=None):
  off=len(bb);bb.extend(data);bb.extend(b'\0'*((-len(bb))%4));v={'buffer':0,'byteOffset':off,'byteLength':len(data)}
  if target:v['target']=target
  j['bufferViews'].append(v);return len(j['bufferViews'])-1
 def img(data,name):
  v=append(data);j['images'].append({'bufferView':v,'mimeType':'image/jpeg','name':name});j['textures'].append({'source':len(j['images'])-1,**({'sampler':0} if j.get('samplers') else {})});return len(j['textures'])-1
 mats=[]
 for i,t in enumerate(tex):
  a,b,c=[img(v,f'Cedar_{i}_{name}') for v,name in zip(t,['albedo','normal','roughness'])];mats.append(len(j['materials']));j['materials'].append({'name':f'Fresh cedar {i+1}','pbrMetallicRoughness':{'baseColorTexture':{'index':a},'metallicRoughnessTexture':{'index':c},'metallicFactor':0,'roughnessFactor':1},'normalTexture':{'index':b,'scale':.85}})
 cols={}
 for i,mesh in enumerate(j['meshes']):
  m=s.geometry[mesh['name']];xx,yy,zz=m.triangles_center.T;nx,ny,nz=m.face_normals.T
  cut=(abs(xx)<.345)&(abs(zz)>.065)&(abs(nx)>.12)&(abs(nx)<.995) if typ=='corner' else ((xx>1.744)&(abs(yy)>.094)&(abs(yy)<.1249)&(abs(ny)>.6)&(abs(nx)<.99)) if 'Jamb' in mesh['name'] else np.zeros(len(xx),bool)
  color=np.ones((len(m.vertices),3),np.float32);color[m.faces[cut].ravel()]=[.76,.73,.70];cols[mesh['name']]=color;v=append(color.astype('<f4').tobytes(),34962);j['accessors'].append({'bufferView':v,'componentType':5126,'count':len(color),'type':'VEC3'})
  for p in mesh['primitives']:p['material']=mats[i%5];p['attributes']['COLOR_0']=len(j['accessors'])-1
  print(mesh['name'],int(cut.sum()),flush=True)
 j['buffers'][0]['byteLength']=len(bb);j['asset']['generator']='FORMA TIMBER V14 cedar PBR and local cut tint';assert bb[:len(orig)]==orig
 js=json.dumps(j,separators=(',',':')).encode();js+=b' '*((-len(js))%4);dst=D/f'forma_lafet_{typ}_v14.glb';dst.write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(js)+8+len(bb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bb),b'BIN\0')+bb);ck=trimesh.load(dst,force='scene',process=False)
 for k,m in s.geometry.items():
  v=ck.geometry[k];assert np.array_equal(v.vertices,m.vertices) and np.array_equal(v.faces,m.faces) and np.array_equal(v.visual.uv,m.visual.uv)
 np.savez(W/f'{typ}_colors.npz',**cols);print('Verified',dst,dst.stat().st_size,flush=True)
