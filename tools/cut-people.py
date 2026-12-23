# makes the cut-out people for the line-up: python3 people.py  (needs cut/*.png)
from PIL import Image,ImageFilter
import numpy as np
M='/mnt/project-files/mockups/'
# source, head height in source px (chin to top), used to match everyone's head size
P=dict(comfrt=('cut/comfrt.png',372),uniqlo=(M+'uniqlo/source/a/s_ktn.webp',500),sp5der=('cut/sp5der.png',410),north=(M+'north-face/source/h/him.webp',440),gap=('cut/gap.png',372),nike=('cut/nike.png',205),stussy=('cut/stussy.png',415),polo=('cut/polo.png',352))
HEAD=300
import sys
for k,(f,h) in P.items():
    im=Image.open(f).convert('RGBA');a=np.asarray(im).copy()
    al=a[...,3].astype(np.float32)/255
    al=np.clip((al-.12)/.80,0,1)          # tighten the edge a little so no studio halo shows
    if k=='uniqlo':                       # the photo is cropped at the hair, so round the top off
        row=np.where(al[14]>.5)[0];c=(row[0]+row[-1])/2;w=(row[-1]-row[0])/2;print('hair',c,w)
        X=np.arange(al.shape[1]);cut=62*np.abs(np.clip((X-c)/w,-1.25,1.25))**2.6
        Y=np.arange(al.shape[0])[:,None];m=np.clip((Y-cut-2)/5,0,1);al=np.where(Y<150,al*m,al)
    a[...,3]=(al*255).astype(np.uint8);im=Image.fromarray(a)
    b=im.getchannel('A').point(lambda v:255*(v>40)).getbbox();im=im.crop(b)
    s=HEAD/h;im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    if s>1.2: im=im.filter(ImageFilter.UnsharpMask(1.6,60,2))
    im.save(f'site/p/{k}.webp',quality=84,method=5,alpha_quality=90);import os
    print(k,im.size,os.path.getsize(f'site/p/{k}.webp')//1000,'KB')
# the empty spot in the line: one figure as a plain shape
im=Image.open('site/p/comfrt.webp').transpose(0);m=im.getchannel('A');o=Image.new('RGBA',m.size,(255,255,255,0));o.putalpha(m);o.save('site/p/you.webp',quality=60,alpha_quality=80)
