#!/usr/bin/env python3
"""El estándar de las recetas, revisado por máquina. Uso: python3 tools/revisar.py [index.html]
Sale con 1 si una receta no cumple. Regla completa: docs/ESTANDAR-PRIMER-DIA.md"""
import json,re,sys
f=sys.argv[1] if len(sys.argv)>1 else 'index.html'
H=open(f,encoding='utf-8').read()
_m=re.search(r'id="base">(.*?)</script>',H,re.S)
if not _m: sys.exit('NO CUMPLE: la página no trae las recetas (id="base")')
R=json.loads(_m.group(1))
_mal=[f"receta {n+1} ({r.get('id','sin id') if isinstance(r,dict) else '?'}): falta {k}" for n,r in enumerate(R) for k in('id','title','steps','ing') if not isinstance(r,dict) or k not in r]
_mal+=[f"{r['id']}: ingrediente sin nombre o cantidad" for r in R if isinstance(r,dict) and 'id' in r for i in r.get('ing') or [] if not(isinstance(i,dict) and isinstance(i.get('n'),str) and isinstance(i.get('q'),str))]
_mal+=[f"{r['id']}: {k} mal escrito en {i}" for r in R if isinstance(r,dict) and 'id' in r for k in('ovs','sp','sc') for i,v in (r.get(k) or {}).items() if not str(i).isdigit() or(k=='ovs' and not isinstance(v,dict))]
if _mal: print('\n'.join(_mal)); sys.exit(1)
ids={r['id'] for r in R}
ESC=set(re.findall(r'^([a-z]+):(?:\(|c=>)',H,re.M))|set(re.findall(r'[,{]([a-z]+):c=>_apan',H))
CASA={'miga de pan de la casa':'miga-de-la-casa','marinara':'joes-marinara','pesto de pistacho':'pesto-de-pistacho','crema trufada':'crema-trufada-de-la-casa','porchetta de':'porchetta-de-carnuda','schiacciata de la casa':'schiacciata-del-dia',"pan italiano de joe":'joes-pan-italiano','pan rosette':'joes-pan-rosette','giardiniera en aceite':'joes-giardiniera-aceite','milanesas de pollo':'joes-milanesa-de-pollo','albóndigas en':'joes-albondigas','res asada':'joes-res-asada','cebolla caramelizada en mantequilla':'goat-cebolla-mantequilla','mayonesa de la casa':'joes-mayonesa','aderezo italiano':'aderezo-italiano','ensalada de aceitunas':'joes-ensalada-de-aceitunas','gelato de la casa':'base-de-gelato-artegel','helado de la casa':'base-de-gelato-artegel','carne en láminas':'goat-carne-muchacho','relleno de manzana':'nav-relleno-manzana'}
mal=[]
def x(r,m): mal.append(f"{r['id']}: {m}")
for r in R:
    P=r['steps']+(r.get('plate') or []); n=len(P)
    for k in('title','why','crit','wrong','tools','allergens' ,'yield','time'):
        if not str(r.get(k) or '').strip() and not(k=='allergens'): x(r,f'falta {k}')
    if not r.get('ing') or not r['steps']: x(r,'sin ingredientes o pasos')
    for i in r['ing']:
        if '?' in i['q'] or not i['q'].strip(): x(r,f"cantidad sin definir: {i['n']}")
        for k,v in CASA.items():
            if k in i['n'].lower() and v!=r['id'] and v not in (r.get('links') or []): x(r,f"'{i['n']}' se hace en la casa y no enlaza a {v}")
    for l in r.get('links') or []:
        if l not in ids: x(r,f'enlace roto {l}')
    for i,s in enumerate(P):
        o=(r.get('ovs')or{}).get(str(i))
        if len(s)>430: x(r,f'paso {i+1} muy largo ({len(s)} letras): pártalo')
        if re.search(r'AIRE CALIENTE|VAPOR ·',s) and '°C' in s and not o: x(r,f'paso {i+1} usa el Rational y no muestra el horno')
        if o and not o.get('n') and not re.search(r'\d',o.get('d','')): x(r,f'paso {i+1} horno sin grados')
        if o and o.get('d') and '°C' in s and re.sub(r'\D','',o['d']) not in s: x(r,f'paso {i+1} el dibujo del horno no dice lo mismo que el texto')
        if re.search(r'al gusto|según el vaso|un poco de sal',s): x(r,f'paso {i+1} cantidad vaga')
    for k in('ovs','sp','sc'):
        for i,v in (r.get(k) or {}).items():
            if int(i)>=n: x(r,f'{k} apunta al paso {i}, que no existe')
            if k=='sc' and v not in ESC: x(r,f'dibujo desconocido {v}')
    for k in('tw','to'):
        if r.get(k) and len(r[k])!=n: x(r,f'{k} no tiene un valor por paso')
# los dibujos en tinta: cada uno que nombra la página existe, y no sobra ninguno (tools/guia/arte.js)
import os
_t=re.search(r"const ARTE=.*?t=\{(.*?)\};",H,re.S)
if _t:
    d=os.path.join(os.path.dirname(os.path.abspath(f)),'img','arte'); N=set(re.findall(r"'([a-z0-9-]+)':",_t.group(1)))|{'manos'}; Q=set(re.findall(r'"([a-z0-9-]+)"',re.search(r'ARTE_QUIETO=new Set\((.*?)\)',H).group(1)))
    mal+=[f'dibujo {n}: falta {e}' for n in sorted(N) for e in(['webp'] if n in Q else ['webp','avif']) if not os.path.isfile(f'{d}/{n}.{e}')]
    mal+=[f'dibujo {x} no lo usa ningún paso' for x in sorted(os.listdir(d)) if x.rsplit('.',1)[0] not in N]
print('\n'.join(mal) or f'OK: {len(R)} recetas cumplen el estándar'); sys.exit(bool(mal))
