#!/usr/bin/env python3
"""Lista de archivos que el libro guarda en cada equipo para funcionar sin internet.
Uso: python3 tools/empacar.py   (correr después de agregar o cambiar dibujos o fotos)"""
import json,hashlib,os
base,mov={},{}
for d,_,fs in os.walk('img'):
    for f in sorted(fs):
        p=os.path.join(d,f).replace(os.sep,'/')
        if f.startswith('.') or p.startswith('img/b-'):continue
        h=hashlib.sha256(open(p,'rb').read()).hexdigest()[:10]
        (mov if p.endswith('.avif') else base)[p]=h
json.dump({'base':dict(sorted(base.items())),'mov':dict(sorted(mov.items()))},open('archivos.json','w'),separators=(',',':'))
print(len(base),'fijos',len(mov),'en movimiento')
