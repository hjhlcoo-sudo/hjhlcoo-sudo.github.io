"""걷는 뒷모습의 색 바꿀 자리: 빨강=외투, 초록=목도리. python3 mask.py  → walk_mk.webp (위 남성, 아래 여성)"""
import numpy as np
from PIL import Image,ImageFilter
out=[]
for k in 'mw':
    p=np.array(Image.open(f'walk_{k}.webp').convert('RGBA')).astype(float)/255;r,g,b,a=[p[...,i] for i in range(4)]
    y=np.arange(p.shape[0])[:,None]%512*np.ones((1,p.shape[1]));l=r*.35+g*.5+b*.15;s=(p[...,:3].max(-1)-p[...,:3].min(-1))/np.maximum(p[...,:3].max(-1),.02)
    if k=='m': coat=(b-r>-.012)&(y>95)&(y<284)&~((y>266)&(b-r<.012)); scarf=(y>78)&(y<118)&(l>.36)&(s<.5)&(r>g)
    else: coat=(y>122)&(y<308)&(l>.3)&(r>=g)&((r-g)/np.maximum(l,.02)<.235); scarf=(y>98)&(y<140)&(r-g>.13)&(s>.36)&(r>.32)
    coat&=~scarf
    # 조각난 점은 지우고 구멍은 메운다
    f=lambda m:Image.fromarray(((m&(a>.3))*255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.2))
    print(k,'외투 밝기',l[coat&(a>.9)].mean().round(3),'목도리',l[scarf&(a>.9)].mean().round(3))
    z=np.zeros_like(a,dtype='uint8');out.append(np.dstack([np.array(f(coat)),np.array(f(scarf)),z]))
im=Image.fromarray(np.vstack(out));im=im.resize((im.width//2,im.height//2),Image.LANCZOS);im.save('walk_mk.webp',quality=70)
