# Recadre les 4 vestes avec le meme cadre et les convertit en WebP
import sys
from PIL import Image
src,dst=sys.argv[1:3]
noms=[n for n in ('orange','noir','blanc','rouge')]
import os
for n in noms:
    p=f'{src}/{n}.png'
    if not os.path.exists(p): p=f'{src}/orange.png'
    i=Image.open(p).convert('RGBA')
    if n=='orange':  # orange plus franc : teinte decalee de quelques degres
        a=i.getchannel('A'); h,s,v=i.convert('RGB').convert('HSV').split()
        h=h.point(lambda x:(x+7)%256 if x<40 or x>240 else x); v=v.point(lambda x:min(255,int(x*1.05)))
        i=Image.merge('HSV',(h,s,v)).convert('RGB'); i.putalpha(a)
    if n in ('blanc','noir'):  # enleve la dominante beige
        from PIL import ImageEnhance
        a=i.getchannel('A'); r=ImageEnhance.Color(i.convert('RGB')).enhance(0.12)
        if n=='blanc': r=r.point(lambda x:min(255,int(255*(x/255)**0.8*1.04)))
        i=r; i.putalpha(a)
    b=i.getchannel('A').point(lambda x:255 if x>20 else 0).getbbox()
    c=i.crop(b); k=960/max(c.size)
    c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS)
    o=Image.new('RGBA',(1000,1000),(0,0,0,0)); o.paste(c,((1000-c.width)//2,1000-c.height))
    o.save(f'{dst}/{n}.webp',quality=86); print(n,b,c.size,os.path.getsize(f'{dst}/{n}.webp'))
