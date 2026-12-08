from pathlib import Path
import numpy as np, cv2
from PIL import Image
R=Path(__file__).parent
# Grain: warped non-periodic growth rings, elongated pores, broad veneer variation, restrained contrast.
for name,base in [('oak',(177,139,99)),('walnut',(111,79,56)),('birch',(201,174,135))]:
 n=1024; rng=np.random.default_rng(92+len(name)); y,x=np.mgrid[0:n,0:n]/(n-1)
 def noise(h,w):return cv2.resize(rng.standard_normal((h,w)).astype('float32'),(n,n),interpolation=cv2.INTER_CUBIC)
 low=noise(5,7); medium=noise(12,21); fiber=noise(45,330); longitudinal=noise(7,160)
 # curved cathedrals with broad, variable growth rings, not uniform sine stripes
 bend=x+.034*low+.012*medium+.055*np.exp(-((y-.42)/.30)**2)*np.sin(x*5.7)
 phase=2*np.pi*(bend*19+.14*np.sin(bend*16)+.09*noise(4,17));ring=np.exp(-((np.sin(phase/2))/.26)**2)
 pores=np.maximum(0,-fiber-1.0)**2; rays=noise(230,19)
 v=.031*low+.018*medium+.012*longitudinal-.040*ring-.016*pores+.007*rays
 rgb=np.uint8(np.clip(np.array(base)[None,None,:]*(1+v[:,:,None]),0,255)); ht=-.025*ring-.025*pores+.008*longitudinal; dy,dx=np.gradient(ht); normal=np.stack([-dx*1.6,dy*1.6,np.ones_like(dx)],-1);normal/=np.linalg.norm(normal,axis=-1,keepdims=True)
 rough=np.clip(.44+.018*medium+.014*ring,.33,.57); mr=np.uint8(np.stack([np.ones_like(rough)*255,rough*255,np.zeros_like(rough)],-1));ao=np.uint8(np.clip(255-7*pores,0,255));
 for k,a in [('base',rgb),('normal',np.uint8((normal*.5+.5)*255)),('metalrough',mr),('ao',np.repeat(ao[:,:,None],3,axis=2))]:Image.fromarray(a).save(R/'textures'/f'{name}_slat_{k}.png')
