#!/usr/bin/env python3
import sys,os,json,re,glob,datetime
from PIL import Image,ImageOps

ALLOWED_KEYS={'id','cat','title','time','yield','unit','store','ing','steps','plate','why','crit','wrong','tools','allergens','pending','links','photos','deleted','updated','rat','ovs','pc','nphoto','fromIng','sizes','sp','sc','rest','cov','menu','plan','bib'}
ID_RE=re.compile(r'^[a-z0-9-]+$')
UPLOAD_RE=re.compile(r'/_blob/([A-Za-z0-9_-]+)')
PHOTO_RE=re.compile(r'^img/[A-Za-z0-9._-]+$')
ASSET_DIR='img'

def sizes_ok(v):
    num=lambda x:isinstance(x,(int,float)) and not isinstance(x,bool)
    return isinstance(v,list) and len(v)>0 and all(isinstance(z,dict) and set(z)=={'n','u','f','p'} and isinstance(z['n'],str) and isinstance(z['u'],str) and num(z['f']) and 0<z['f']<=100 and num(z['p']) and z['p']>=0 for z in v)

def sp_ok(v):
    return isinstance(v,dict) and all(k.isdigit() and isinstance(x,str) and PHOTO_RE.fullmatch(x) and os.path.isfile(x) for k,x in v.items())

def sc_ok(v):
    return isinstance(v,dict) and all(isinstance(k,str) and k.isdigit() and isinstance(x,str) and re.fullmatch(r'[a-z0-9]{2,20}',x) for k,x in v.items())

def bib_ok(v):
    if v is None:return True
    if not isinstance(v,dict) or set(v)-{'k','v'}:return False
    k=v.get('k')
    variante=v.get('v','a')
    if not isinstance(k,str) or not ID_RE.fullmatch(k) or variante not in ('a','b'):return False
    return os.path.isfile(os.path.join(ASSET_DIR,f'b-{k}-{variante}.webp'))

def resize(src,dst):
    with Image.open(src) as im:
        im=ImageOps.exif_transpose(im)
        if im.mode!='RGB':im=im.convert('RGB')
        w,h=im.size
        s=1400/max(w,h)
        if s<1:im=im.resize((int(w*s),int(h*s)),Image.Resampling.LANCZOS)
        im.save(dst,quality=84)

def main():
    if len(sys.argv)<2:sys.exit('Usage: publicar.py RECIPES_FILE [--fotos DIR] [--faltan]')
    fotos_dir=None
    recipes_file=''
    faltan=False
    args=sys.argv[1:]
    while args:
        a=args.pop(0)
        if a=='--fotos':
            if not args or args[0].startswith('--'):sys.exit('--fotos needs a folder after it')
            if fotos_dir:sys.exit('--fotos was given twice')
            fotos_dir=args.pop(0)
            if not os.path.isdir(fotos_dir):sys.exit(f'Not a folder: {fotos_dir}')
        elif a=='--faltan':
            faltan=True
        else:
            recipes_file=a
    if not os.path.isfile(recipes_file):sys.exit(f'File not found: {recipes_file}')
    recetas={}
    subidas={}  # asset id -> source file, or None when it is missing
    avisos=[]
    with open(recipes_file,'r',encoding='utf-8') as f:
        lineas=list(enumerate(f,1))
    for num,line in lineas:
        line=line.strip()
        if not line:continue
        try:
            obj=json.loads(line)
        except json.JSONDecodeError:
            sys.exit(f'Invalid JSON line {num}')
        if not isinstance(obj,dict) or not isinstance(obj.get('id'),str) or not ID_RE.fullmatch(obj['id']):
            sys.exit(f'Invalid id line {num}')
        rid,data=obj['id'],obj.get('data')
        if rid in recetas:
            sys.exit(f'Duplicate id {rid} line {num}')
        if not isinstance(data,dict):
            sys.exit(f'Invalid data line {num}')
        if data.get('deleted') is True:
            recetas[rid]={'id':rid,'deleted':True}
            continue
        if not isinstance(data.get('title'),str) or not data['title'].strip():
            sys.exit(f'Missing/empty title line {num}')
        if not isinstance(data.get('ing'),list) or not all(isinstance(i,dict) and isinstance(i.get('n'),str) and isinstance(i.get('q'),str) for i in data['ing']):
            sys.exit(f'Invalid ing line {num}')
        if not isinstance(data.get('steps'),list) or not all(isinstance(s,str) for s in data['steps']):
            sys.exit(f'Invalid steps line {num}')
        fotos=data.get('photos') or []
        if not isinstance(fotos,list) or not all(isinstance(p,str) for p in fotos):
            sys.exit(f'Invalid photos line {num}')
        if 'sizes' in data and not sizes_ok(data['sizes']):
            sys.exit(f'Invalid sizes line {num}')
        if 'sp' in data and not sp_ok(data['sp']):
            sys.exit(f'Invalid sp line {num}')
        if 'sc' in data and not sc_ok(data['sc']):
            sys.exit(f'Invalid sc line {num}')
        if 'bib' in data and not bib_ok(data['bib']):
            sys.exit(f'Invalid bib line {num}')
        clean={k:v for k,v in data.items() if k in ALLOWED_KEYS}
        clean['id']=rid
        clean['photos']=[]
        for p in fotos:
            m=UPLOAD_RE.search(p)
            if m:
                aid=m.group(1)
                final=os.path.join(ASSET_DIR,f'a-{aid}.jpg')
                if not os.path.exists(final) and aid not in subidas:
                    hay=[x for x in (glob.glob(os.path.join(fotos_dir,aid))+sorted(glob.glob(os.path.join(fotos_dir,aid+'.*'))))] if fotos_dir else []
                    subidas[aid]=hay[0] if hay else None
                clean['photos'].append(final)
            elif PHOTO_RE.fullmatch(p) and os.path.isfile(p):
                clean['photos'].append(p)
            else:
                avisos.append(f'Warning: dropping invalid photo {p!r} in {rid}')
        recetas[rid]=clean
    needed=sorted(a for a,src in subidas.items() if not src)
    if faltan:
        print('\n'.join(needed))
        return
    if needed:
        sys.exit(f'Missing assets: {", ".join(needed)}')
    for w in avisos:print(w,file=sys.stderr)
    os.makedirs(ASSET_DIR,exist_ok=True)
    listas=[]
    try:
        for aid,src in subidas.items():
            tmp=os.path.join(ASSET_DIR,f'.tmp-{aid}.jpg')
            listas.append((tmp,os.path.join(ASSET_DIR,f'a-{aid}.jpg')))
            resize(src,tmp)
    except Exception as e:
        for tmp,_ in listas:
            if os.path.exists(tmp):os.unlink(tmp)
        sys.exit(f'Could not convert photo {aid}: {e}')
    for tmp,final in listas:os.replace(tmp,final)
    now=datetime.datetime.now(datetime.timezone.utc).isoformat()
    new_json={'at':now,'recetas':recetas}
    old_path='cambios.json'
    tmp_path='cambios.json.tmp'
    old_recetas={}
    habia=False
    if os.path.exists(old_path):
        with open(old_path,'r',encoding='utf-8') as f:
            old_recetas=json.load(f).get('recetas',{})
        habia=True
    if habia and old_recetas==recetas:
        print('SIN CAMBIOS')
        return
    with open(tmp_path,'w',encoding='utf-8') as f:
        json.dump(new_json,f,ensure_ascii=False,indent=1,sort_keys=True)
    os.replace(tmp_path,old_path)
    old_ids=set(old_recetas.keys())
    new_ids=set(recetas.keys())
    added=new_ids-old_ids
    removed=old_ids-new_ids
    changed=set()
    for k in new_ids&old_ids:
        if recetas[k]!=old_recetas.get(k):
            changed.add(k)
    print(f'LISTO {len(recetas)} recetas')
    for k in sorted(added):print(f'+ {k}')
    for k in sorted(removed):print(f'- {k}')
    for k in sorted(changed):print(f'* {k}')

if __name__=='__main__':
    main()