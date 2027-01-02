# webp stills + animated avif loops
import os,subprocess,sys,json
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
OUT='/home/claude/capri-recetario/img'
redo={'hot-honey','goat-muslo-crocante','goat-alitas-salmuera','goat-enfriar-prefritos'}
def st(a):
    s,d,w,q=a
    if os.path.exists(d): return
    im=Image.open(s).convert('RGB'); h=round(w*9/16)
    r=im.width/im.height
    if r>16/9: x=round(im.height*16/9); im=im.crop(((im.width-x)//2,0,(im.width+x)//2,im.height))
    else: y=round(im.width*9/16); im=im.crop((0,(im.height-y)//2,im.width,(im.height+y)//2))
    im.resize((w,h),Image.LANCZOS).save(d,quality=q,method=6)
J=[(f"{'redo' if k in redo else 'hero_png'}/{k}.png",f'{OUT}/cine-{k}.webp',1280,82) for k in (l.split()[0] for l in open('names.txt'))]
J+=[(f'lib_png/{f}',f"{OUT}/b-{f[:-4].replace('--','-')}.webp",960,78) for f in sorted(os.listdir('lib_png'))]
with ThreadPoolExecutor(2) as x: list(x.map(st,J))
print(len(J))
