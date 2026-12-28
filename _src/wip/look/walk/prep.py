"""투명 그림의 안 보이는 흰색을 가까운 색으로 채워 흰 테두리를 없앤다: python3 prep.py 받은그림 나갈그림 [최대너비]"""
import sys,numpy as np
from PIL import Image,ImageFilter
g=Image.open(sys.argv[1]).convert('RGBA'); p=np.array(g).astype(float); src=p[...,3:]/255>.6; num=p[...,:3]*src; o=p[...,:3].copy(); done=src.copy()
for R in(3,8,24,60):
    f=lambda a:np.array(Image.fromarray(a.astype('uint8')).filter(ImageFilter.BoxBlur(R))).astype(float)
    n=np.stack([f(num[...,i]) for i in range(3)],-1); d=f(src[...,0]*255)[...,None]/255; m=(~done)&(d>.02); o=np.where(m,n/np.maximum(d,.02),o); done|=m
p[...,:3]=np.where(done,np.clip(o,0,255),[120,120,80]); im=Image.fromarray(p.astype('uint8'),'RGBA')
if len(sys.argv)>3: w=int(sys.argv[3]); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
im.save(sys.argv[2],quality=86,exact=True)
