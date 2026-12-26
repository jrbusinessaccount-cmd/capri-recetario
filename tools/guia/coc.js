// ===== COCINA GUIADA: mise en place → un paso por pantalla → listo =====
let ck={i:0,auto:false};
const COMPRA=/napolitana|miel picante|berenjena picante|spicy eggplant|reducción de balsámico|crema de pistacho|stracciatella|salsa de queso|tomates secos|pavo ahumad|syrup|nutella|croissant de ajonjolí|helado comprado/i;
const seqDe=r=>[{k:'mise'},...(r.steps||[]).map((t,i)=>({k:'p',i,t,z:'Paso'})),...(r.plate||[]).map((t,j)=>({k:'p',i:(r.steps||[]).length+j,t,z:r.cat==='sandwich'||r.cat==='joes'?'Entrega':'Emplatado'})),{k:'fin'}];
const _gen=new Set('queso aceite jugo crema pan salsa agua fresco fresca frescos casa neutro para seca secas seco rallado rallada picado picada entera molida molidas grano tajado tajada tajadas maduro italiano italiana blanca blanco negra extra virgen cortada mano lavada pelar joes unos dias anteriores compra listo listas marinadas limpia guardar'.split(' '));
const _st=w=>w.replace(/(es|s)$/,'');
const _tk=n=>norm(n).replace(/\([^)]*\)/g,' ').split(/[^a-z0-9ñ]+/).filter(w=>w.length>3||w==='sal'||w==='ajo'||w==='aji'||w==='pan'||w==='res'||w==='jus');
function usaEn(r){ // en qué paso entra cada ingrediente
  const S=[...(r.steps||[]),...(r.plate||[])].map(t=>new Set(norm(t).split(/[^a-z0-9ñ]+/).map(_st))),out={},vis={};
  (r.ing||[]).forEach((g,k)=>{const t=_tk(g.n).map(_st),m=t.filter(w=>!_gen.has(w)&&![..._gen].some(x=>_st(x)===w)),q=m.length?m:t;if(!q.length)return;
    let ks=[];const hay=f=>{if(!ks.length)S.forEach((s,i)=>{if(f(s))ks.push(i)})};
    hay(s=>q.slice(0,2).every(w=>s.has(w)));hay(s=>s.has(q[0]));hay(s=>q.some(w=>s.has(w)));hay(s=>t.some(w=>s.has(w)));
    if(!ks.length){const ley=(r.lay||[]).find(l=>l.n===g.n);if(ley)ks=[ley.s]}
    if(!ks.length)return;const id=q.join(' '),n=vis[id]||0;vis[id]=n+1;const at=ks[Math.min(n,ks.length-1)];if(at!=null)(out[at]=out[at]||[]).push(k)});
  return out}
function gramosEn(t,q){const n=String(q).match(/^(\d[\d.]*)\s*(g\b)?/);return !!n&&new RegExp('(^|[^\\d.,])'+n[1].replace('.','\\.')+(n[2]?'\\s*g':'')+'(?![\\d.])').test(t)}
const frases=t=>String(t).split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¿¡«])/).filter(Boolean);
// palabras de cocina: se tocan y explican
const GLO=[[/mise en place/i,'Mise en place','Tener todo lavado, pesado, cortado y a la mano antes de empezar.'],[/abatidor/i,'Abatidor','La nevera que enfría muy rápido. Baja la comida caliente a 5 °C o menos sin que se dañe.'],[/bandeja perforada/i,'Bandeja perforada','La bandeja con huecos. Deja pasar el vapor y escurrir el agua.'],[/\b2\/3 GN\b/,'2/3 GN','El tamaño de bandeja que cabe en el Rational de Capri: 35 × 32 cm.'],[/\bRational\b/,'Rational','El horno de la cocina. Cocina con aire caliente, con vapor o con los dos.'],[/\bjus\b/i,'Jus','El jugo de la carne asada. Se dice «yu».'],[/\ben pluma\b/i,'En pluma','Tiras largas y delgadas, cortadas de la punta a la raíz de la cebolla.'],[/\bal dente\b/i,'Al dente','La pasta cocida pero todavía firme al morder.'],[/blanque\w+/i,'Blanquear','Cocinar unos segundos y enfriar de una vez en agua con hielo, para que quede verde.'],[/envolventes?/i,'Movimiento envolvente','Mezclar suave con la espátula, de abajo hacia arriba, para no sacar el aire.'],[/\btemplar\b/i,'Templar','Dejar que baje la temperatura hasta quedar tibio.'],[/\bsonda\b/i,'Sonda','El termómetro del Rational que se clava en la carne.'],[/salmuera/i,'Salmuera','Agua con sal, pesada.'],[/\bpH\b/,'pH','Mide qué tan ácido está. Con 4,0 o menos, las bacterias peligrosas no crecen.'],[/precalentad[oa]/i,'Precalentado','El horno ya llegó a la temperatura antes de meter la comida.'],[/rotul\w+/i,'Rotular','Poner una etiqueta con nombre, fecha, hora y quién lo hizo.'],[/emulsion\w+/i,'Emulsionar','Mezclar aceite y agua hasta que queden unidos y cremosos.'],[/desgasific\w+/i,'Desgasificar','Sacarle el aire a la masa. Aquí NO se hace: el aire la deja suave.'],[/\bmantecar\b/i,'Mantecar','Congelar la mezcla mientras la máquina la bate, para hacer el gelato.'],[/\bpurg\w+/i,'Purgar','Abrir el vapor un momento para limpiar la punta.'],[/\bfuerza\b|gluten/i,'Gluten','La parte de la harina que hace elástica la masa.'],[/sal de cura/i,'Sal de cura','Sal rosada con nitrito. NO es sal de cocina. Se pesa exacta y se guarda aparte.'],[/en forma de flor|en flor/i,'En flor','Las tajadas dobladas sueltas, como pétalos, para que se vea alto.'],[/\bmerma\b/i,'Merma','Lo que se pierde al limpiar o cocinar.']];
function glosa(h,v){const p=h.split(/(<[^>]+>)/);GLO.forEach((g,n)=>{if(v.has(n))return;for(let k=0;k<p.length;k++){if(p[k][0]==='<'||(p[k-1]||'').includes('data-gl'))continue;const m=g[0].exec(p[k]);if(m){v.add(n);p.splice(k,1,p[k].slice(0,m.index),`<button class="gl" data-gl="${n}">`,m[0],'</button>',p[k].slice(m.index+m[0].length));break}}});return p.join('')}
const PEL={freir:'Aceite a 180 °C: quema. Solo con entrenamiento, nunca con agua cerca.',tajar:'La tajadora corta. Solo con entrenamiento y con el protector puesto.',plancha:'La plancha quema. No apoye la mano.',sarten:'El sartén quema: use guante.',saque:'Quema: use guante grueso.',vaporizar:'El vapor quema: no toque la punta.',cortar:'Cuchillo: dedos recogidos y tabla firme.',rallar:'El rallador corta: pare antes de llegar a los dedos.',abrirpan:'Cuchillo: la mano plana encima, nunca adelante.'};
function peligro(k,t){if(/calientes? al vaso de la licuadora/i.test(t))return 'Caliente en la licuadora: llene solo la mitad y sostenga la tapa con un paño.';if(/sartén caliente|guante|saque (las? bandejas?|el sartén)/i.test(t))return PEL.saque;return PEL[k]||''}
function ckSave(){try{LS('ck_'+cur,{i:ck.i,m:mult,z:sz,t:Date.now()})}catch(e){}}
function ckPrev(id){const v=LS('ck_'+id);return v&&v.i>0&&Date.now()-v.t<4*864e5?v:null}
function cook(){const r=get(cur);ck={i:0,auto:false,tk:{},ok:0,rap:!!LS('rapido'),t0:0,s0:0};$('#cm').classList.remove('hid');drawCook();try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(l=>ck.lock=l).catch(()=>{})}catch(e){}}
let _ovn=0,_stn=0;
function _e(x){return String(x==null?'':x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
//OVEN//
//GUIA//
function cookVis(r,i,t){
  let o=(r.ovs||{})[i];const og=o&&String(o.d||'').match(/\d+/);if(o&&og&&!t.includes(og[0])&&!sinCambio(r,i))o=null;
  if(o){const num=t.includes(String(o.d).replace(/\D/g,'')||'§'),sv=num||r.isNew?ovenSVG(o.m,o.h,o.d,o.t):ovenSVG(o.m,'guardado de Capri','Programa','');
    return `<div class="vis vov">${sv}</div>${num||r.isNew?'':'<p class="vh">Use el programa guardado de Capri. No cambie grados ni tiempo.</p>'}`}
  if(r.sp&&r.sp[i])return `<div class="vis vph"><img src="${esc(r.sp[i])}" alt="Así se hace este paso"></div>`;
  const ar=arteDe(r.title,t);if(ar)return arteHTML(ar);
  const k=escena(r,i,t);
  if(r.lay&&(k==='poner'||k==='platoflor'||k==='cerrar'&&!(i in (r.sc||{})))&&r.lay.some(l=>l.s<=i))return `<div class="vis vst">${stackSVG(r.lay,r.lay.filter(l=>l.s<=i).length)}</div>`;
  return `<div class="vis">${escSVG(k,t,baseDe(r),r.title)}</div>`}
function kdsBud(r,busy){const tw=r.tw||[],to=r.to||[],T=(busy?22:12)*60;let fx=0,w=0;tw.forEach((x,i)=>{if(to[i])fx+=to[i]+20;else w+=x});const rest=Math.max(60,T-fx);return tw.map((x,i)=>to[i]?to[i]+20:Math.max(15,Math.round(rest*x/(w||1))))}
function kdsF(s){return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
function kdsTick(r){const el=$('#kS');if(!el||$('#cm').classList.contains('hid')){clearInterval(ck.iv);return}
 const bs=(kdsBud(r,ck.busy)[ck.i-1])||60,es=(Date.now()-ck.s0)/1000,eo=(Date.now()-ck.t0)/1000,T=(ck.busy?22:12)*60,p=es/bs,q=eo/T;
 el.textContent='Este paso '+kdsF(es)+' de '+kdsF(bs);$('#kT').textContent='Pedido '+kdsF(eo);
 const b=$('#kBar');b.style.width=Math.min(100,p*100)+'%';b.style.background=p<1?'#3cb371':p<1.5?'#e8b931':'#ff7a6b';$('#kT').style.color=q<1?'':q<1.25?'#e8b931':'#ff9d91'}
const subDe=(r,n)=>{const h=' '+norm(n).replace(/[^a-z0-9ñ]+/g,' ')+' ';return (r.links||[]).map(get).filter(Boolean).map(x=>{const w=norm(x.title.replace(/^(GOAT|Joe's) · /,'')).split(/[^a-z0-9ñ]+/)[0];return[w.length>4?h.indexOf(' '+w):h.indexOf(' '+w+' '),x]}).filter(z=>z[0]>=0).sort((a,b)=>a[0]-b[0]).map(z=>z[1])[0]};
function cabeza(r,cen,n,tot){return `<div class="hd"><button class="ib" id="cX" aria-label="Salir">✕</button><div class="ht"><b>${esc(r.title)}</b><span>${cen}</span></div>${n?`<button class="ib" id="cM" aria-label="Ver ingredientes y utensilios">☰</button>`:''}${tts?`<button class="ib" id="cS" aria-label="Leer en voz alta" aria-pressed="${!!ck.auto}">${ck.auto?'🔊':'🔈'}</button>`:''}</div><div class="dots" aria-hidden="true"><i style="width:${Math.round(100*n/tot)}%"></i></div>`}
function misePiezas(r){return ['m',...(r.ing||[]).map((_,k)=>'i'+k),...String(r.tools||'').split(/\s*·\s*/).filter(Boolean).map((_,k)=>'u'+k)]}
function drawMise(r,tot){
  const un=r.sizes?r.sizes[sz].u:(r.unit||'porciones'),T=ck.tk,pv=ck.i===0&&!ck.t0?ckPrev(cur):null,ut=String(r.tools||'').split(/\s*·\s*/).filter(Boolean),falta=misePiezas(r).filter(k=>!T[k]).length;
  const nm=n=>{const m=n.match(/^(.*?)\s*\(se compran? list[oa]s?\)$/i);return m?m[1]:n};
  $('#cm').innerHTML=`${cabeza(r,'Antes de cocinar',0,tot)}<div class="bdy mise"><h2>Mise en place</h2><p class="ms">Es tener todo listo antes de cocinar. Reúna y pese cada cosa. Tóquela cuando la tenga.</p>
  ${pv?`<button class="seg" id="cR">Seguir donde iba: paso ${Math.min(pv.i,tot-1)} →</button>`:''}
  <div class="cuanto">${r.sizes?`<div class="szs" role="group" aria-label="Tamaño">${r.sizes.map((s,k)=>`<button data-csz="${k}" aria-pressed="${sz===k}"><b>${esc(s.n)}</b></button>`).join('')}</div>`:''}
  <div class="cq"><span>Va a hacer</span><button data-cm="-1" aria-label="Menos">−</button><b>${fmtM(mult)}</b><button data-cm="1" aria-label="Más">+</button><span>${esc(un)}</span></div>
  ${r.fromIng!=null&&r.ing[r.fromIng]?`<label class="chv">¿Cuánta tiene? <small>${esc(r.ing[r.fromIng].n.split(/[,(]/)[0])}</small><span><input id="chv" type="number" inputmode="numeric" min="1" placeholder="${parseInt(String(r.ing[r.fromIng].q).replace(/\./g,''))}"> g</span></label>`:''}</div>
  <ul class="mz"><li class="${T.m?'on':''}"><button data-tk="m" class="man"><i>✓</i><span>Lávese las manos, 20 segundos con jabón</span><img class="mim" src="img/arte/manos.webp" alt="" width="1000" height="588"></button></li></ul>
  <h3>Ingredientes</h3><ul class="mz">${(r.ing||[]).map((g,k)=>{const lk=subDe(r,g.n);return `<li class="${T['i'+k]?'on':''}"><button data-tk="i${k}"><i>✓</i><span>${esc(nm(g.n))}${!lk&&(COMPRA.test(g.n)||nm(g.n)!==g.n)?'<em>se compra listo</em>':''}</span><b>${esc(scaleQ(g.q,mf()))}</b></button>${lk?`<button class="ir" data-irr="${esc(lk.id)}">Cómo se hace: ${esc(lk.title)} →</button>`:''}</li>`}).join('')}</ul>
  ${ut.length?`<h3>Utensilios</h3><ul class="mz ut">${ut.map((u,k)=>`<li class="${T['u'+k]?'on':''}"><button data-tk="u${k}"><i>✓</i><span>${esc(u.charAt(0).toUpperCase()+u.slice(1))}</span></button></li>`).join('')}</ul>`:''}
  <h3>Cómo quiere verla</h3><div class="mod" role="group" aria-label="Modo"><button data-rap="0" aria-pressed="${!ck.rap}"><b>Guiada</b><span>Un paso por pantalla, con dibujo</span></button><button data-rap="1" aria-pressed="${!!ck.rap}"><b>Rápida</b><span>Ya la conozco: todo en una lista</span></button></div>
  ${r.tw?`<button class="mini kbusy" id="kBusy" aria-pressed="${!!ck.busy}">${ck.busy?'✓ Bar lleno: metas más largas':'¿Bar lleno? Dar más tiempo por paso'}</button>`:''}</div>
  <div class="ft"><button class="next" id="cN">${falta===0?'Todo listo, empezar →':ck.ok?`Empezar así, faltan ${falta} →`:`Empezar → <small>faltan ${falta}</small>`}</button></div>`;
}
const rq=y=>rich(y).replace(/(<\/span>)\s*[.,;]/g,'$1');
function drawRap(r,tot,seq){
  $('#cm').innerHTML=`${cabeza(r,'Lista rápida',tot-1,tot)}<div class="bdy mise"><ol class="rap">${seq.filter(x=>x.k==='p').map(x=>{const f=frases(limpio(x.t)),mas=f.slice(1).filter(y=>/°C|pH|\d+\s*(min|g\b)|nunca|crud/i.test(y));return `<li class="${ck.tk['r'+x.i]?'on':''}"><button data-tk="r${x.i}"><i>${x.i+1}</i><span>${rq(f[0])}${mas.map(y=>`<small>${rq(y)}</small>`).join('')}</span></button>${timersIn(x.t).map(m=>`<button class="mini tmb" data-tm="${m}" data-l="${esc(r.title)} · paso ${x.i+1}">${CLK} ${m} min</button>`).join('')}</li>`}).join('')}</ol></div><div class="ft"><button class="prev" id="cP">← Mise</button><button class="next" id="cN">Listo ✓</button></div>`}
function drawFin(r,tot){const p=photo(r);
  $('#cm').innerHTML=`${cabeza(r,'Terminado',tot-1,tot)}<div class="bdy finp">${p?`<div class="vis vfo"><img src="${esc(p)}" alt="Así debe quedar"></div>`:`<div class="vis">${escSVG(r.store&&!/momento|pedido/i.test(r.store)?'rotular':'servir',r.title,'plato')}</div>`}<h2>¡Listo!</h2><p class="tx2">${p?(r.pc?'Así se ve una de referencia.':'Compare con la foto: así debe quedar.'):'Revise que todo quedó como dice la receta.'}</p>
  ${r.store&&!/momento|pedido/i.test(r.store)?`<div class="cz"><b>Guardar</b>${esc(r.store.charAt(0).toUpperCase()+r.store.slice(1))}. Rotule con nombre, fecha, hora y quién lo hizo.</div>`:''}${r.crit?`<div class="cz cr"><b>Antes de irse, revise</b>${esc(r.crit)}</div>`:''}<div class="cz"><b>Su puesto</b>Lave y desinfecte tabla, cuchillo y mesa.</div></div>
  <div class="ft"><button class="prev" id="cP">← Atrás</button><button class="next" id="cN">Terminar ✓</button></div>`}
function drawCook(){
  const r=get(cur);if(!r){cerrarCocina();return}
  const seq=seqDe(r),tot=seq.length,x=seq[ck.i];clearInterval(ck.iv);
  if(x.k==='mise')return drawMise(r,tot);
  if(ck.rap&&x.k==='p')return drawRap(r,tot,seq);
  if(x.k==='fin')return drawFin(r,tot);
  const vg=new Set(),G=y=>glosa(rq(y),vg),pel=peligro((r.ovs||{})[x.i]?'':escena(r,x.i,x.t),limpio(x.t)),f=frases(limpio(x.t)),don=String(x.t).match(/^((?:EN GOAT|EN CAPRI[^·]*|TRASLADO|Por pedido|Día \d|Día de hornear|Hora [\d:]+))\s*·/),us=(usaEn(r)[x.i]||[]).filter(k=>mf()!==1||!gramosEn(x.t,r.ing[k].q)),
   cr=/(centro|sonda|mida|marque|verifique|pH)/i.test(x.t)&&(x.t.match(/(\d{2}) °C o más/)||x.t.match(/centro marque (\d{2}) °C/)||x.t.match(/(pH[^.]*?\d,\d)/));
  $('#cm').innerHTML=`${cabeza(r,`${x.z} ${x.z==='Paso'?ck.i:ck.i-(r.steps||[]).length} de ${x.z==='Paso'?(r.steps||[]).length:(r.plate||[]).length}`,ck.i,tot)}
  ${r.tw?`<div class="kds"><div class="kb"><i id="kBar"></i></div><div class="kr"><span id="kS"></span><span id="kT"></span></div></div>`:''}
  <div class="bdy">${cookVis(r,x.i,x.t)}${don?`<div class="dnd">${esc(don[1])}</div>`:''}<div class="tx">${G(f[0])}</div>${f.slice(1).map(y=>`<p class="tx2">${G(y)}</p>`).join('')}${pel?`<div class="pel"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M12 2l11 20H1z" fill="#e8b931"/><path d="M12 9v6M12 18v.6" stroke="#0b1a22" stroke-width="2.6" stroke-linecap="round"/></svg><span>${esc(pel)}</span></div>`:''}
  ${cr?`<div class="mida"><b>${/pH/.test(cr[1])?'MIDA EL pH':'MIDA: '+cr[1]+' °C'}</b>No siga hasta que llegue.</div>`:''}
  ${us.length?`<div class="us"><span>${mf()!==1?`Para ${esc(mlab())}, use estas cantidades`:'Para este paso'}</span>${us.map(k=>`<div><span>${esc(r.ing[k].n.replace(/\s*\(se compran? list[oa]s?\)/,''))}</span><b>${esc(scaleQ(r.ing[k].q,mf()))}</b></div>`).join('')}</div>`:''}
  ${timersIn(x.t).length?`<div class="tms">${timersIn(x.t).map(m=>`<button class="tmb" data-tm="${m}" data-l="${esc(r.title)} · paso ${x.i+1}">${CLK} Iniciar ${m} min</button>`).join('')}</div>`:''}</div>
  <div class="ft"><button class="prev" id="cP">← Atrás</button><button class="next" id="cN">${ck.i<tot-2?'Siguiente →':'Terminar ✓'}</button></div>`;
  $('#cm .bdy').scrollTop=0;
  if(r.tw&&ck.t0){kdsTick(r);ck.iv=setInterval(()=>kdsTick(r),500)}
  if(ck.auto&&tts)say(x.t);
}
function cookGo(d){const r=get(cur),seq=seqDe(r),n=seq.length;
  if(ck.i===0&&d<0)return;
  if(ck.i===0&&d>0){if(misePiezas(r).some(k=>!ck.tk[k])&&!ck.ok){ck.ok=1;drawCook();const l=$('#cm .mz li:not(.on)');if(l)l.scrollIntoView({block:'center'});toast('Le faltan cosas por marcar. Toque otra vez para empezar así.');return}ck.t0=ck.t0||Date.now()}
  if(ck.rap&&ck.i>0&&ck.i<n-1){ck.i=d>0?n-1:0;drawCook();return}
  if(ck.i+d>=n){LS('ck_'+cur,null);if(r.tw&&ck.t0)toast('Pedido listo en '+kdsF((Date.now()-ck.t0)/1000));clearInterval(ck.iv);cerrarCocina();try{ck.lock&&ck.lock.release()}catch(e){};return}
  ck.i=Math.max(0,ck.i+d);if(ck.rap&&ck.i===n-2&&d<0)ck.i=1;ck.s0=Date.now();ckSave();drawCook()}
$('#cm').addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-tk]')){const k=b.dataset.tk;ck.tk[k]=!ck.tk[k];const li=b.closest('li');li.classList.toggle('on',ck.tk[k]);b.setAttribute('aria-pressed',!!ck.tk[k]);if(ck.i===0){const f=misePiezas(get(cur)).filter(x=>!ck.tk[x]).length;$('#cN').innerHTML=f?`Empezar → <small>faltan ${f}</small>`:'Todo listo, empezar →';ck.ok=0}return}
  const re=()=>{const s=$('#cm .bdy').scrollTop;drawCook();$('#cm .bdy').scrollTop=s};
  if(b=q('[data-csz]')){sz=+b.dataset.csz;re();return}
  if(b=q('[data-cm]')){mult=Math.max(1,Math.min(99,Math.round(mult)+ +b.dataset.cm));re();return}
  if(b=q('[data-rap]')){ck.rap=b.dataset.rap==='1';LS('rapido',ck.rap);re();return}
  if(b=q('[data-irr]')){const id=b.dataset.irr;clearInterval(ck.iv);cerrarCocina();open(id);cook();return}
  if(b=q('[data-gl]')){const g=GLO[+b.dataset.gl];$('#cm .glo')?.remove();$('#cm').insertAdjacentHTML('beforeend',`<div class="glo" role="dialog" aria-label="${esc(g[1])}"><div><b>${esc(g[1])}</b><p>${esc(g[2])}</p><button data-glx>Entendido</button></div></div>`);return}
  if(q('[data-glx]')||e.target.classList.contains('glo')){$('#cm .glo')?.remove();return}
  if(q('#cR')){const v=ckPrev(cur);if(v){mult=v.m||1;sz=v.z||0;ck.i=Math.min(v.i,seqDe(get(cur)).length-1);ck.t0=ck.s0=Date.now();drawCook()}return}
  if(q('#cM')){ck.vuelta=ck.i;ck.i=0;ck.ok=1;drawCook();$('#cN').textContent='Volver al paso '+ck.vuelta+' →';return}
});
$('#cm').addEventListener('change',e=>{if(e.target.id==='chv'){const r=get(cur),b=parseInt(String(r.ing[r.fromIng].q).replace(/\./g,'')),v=parseFloat(e.target.value);if(v>0&&b){mult=v/b;drawCook();toast('Cantidades ajustadas a '+fmt(v)+' g')}}});
let sx=0,sy=0;$('#cm').addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
$('#cm').addEventListener('touchend',e=>{if(ck.i===0)return;const d=e.changedTouches[0].clientX-sx,v=e.changedTouches[0].clientY-sy;if(Math.abs(d)>70&&Math.abs(d)>2*Math.abs(v))cookGo(d<0?1:-1)});
