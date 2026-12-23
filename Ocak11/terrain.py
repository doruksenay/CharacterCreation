"""Tileable basalt and ash. Generate two channels of surface height and iron content."""
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree
rng=np.random.default_rng(45617)
n=1024
y,x=np.mgrid[:n,:n]/n
def noise(w):
 return map_coordinates(rng.normal(size=(w,w)),[y*w,x*w],mode="grid-wrap",order=3)
def fbm():
 return sum(noise(2**i)*.6**(i-3) for i in range(3,10))
p=np.stack([(x+fbm()*.012)%1,(y+fbm()*.012)%1],-1)
h=noise(19)*.032+.026*noise(42)+.013*noise(92)
dirt=fbm()
for k,scale in [(39,.126),(173,.091),(732,.046),(3781,.031),(18271,.017)]:
 d,ind=cKDTree(rng.uniform(size=(k,2)),boxsize=1).query(p,k=2,workers=3)
 D=d*np.sqrt(k)
 amount=np.sqrt(np.clip((D[:,:,1]-D[:,:,0])*4,0,1))*np.maximum(0,1-D[:,:,0]*.63)
 block=rng.uniform(.25,1.4,k)[ind[:,:,0]]
 h+=amount*block*scale
 dirt+=block*.6
h=gaussian_filter(h,.807,mode='wrap')
h+=.013*noise(313)+.016*noise(183)+.01*rng.normal(size=h.shape)
h-=np.mean(h)
s=np.stack([h*2.4+.5,dirt*.146+.149],-1)
(np.clip(s,0,1)*255).astype('u1').tofile("rock.bin")
