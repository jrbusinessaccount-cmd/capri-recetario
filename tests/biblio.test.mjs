// El reconocedor de comida con la biblioteca real. Uso: node --test tests/
import fs from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const raiz=new URL('../',import.meta.url);
const L=JSON.parse(fs.readFileSync(new URL('biblioteca.json',raiz),'utf8'));
const B=createRequire(import.meta.url)('../biblio.js').crear(L);
const K=new Set(L.map(e=>e.k));
const porClave=new Map(L.map(e=>[e.k,e]));
const receta=(titulo,categoria='')=>({titulo,ingredientes:[],categoria,pasos:[]});

function claveConocida(k){
  assert.ok(K.has(k),`Clave desconocida en biblioteca.json: ${k}`);
}

function comprobarResultado(g){
  if(g!=null)claveConocida(g.k);
}

test('cada entrada tiene una clave válida y única',()=>{
  assert.ok(L.length>0);
  for(const e of L){
    assert.equal(typeof e.k,'string');
    assert.match(e.k,/^[a-z0-9-]+$/);
  }
  assert.equal(K.size,L.length,'Hay claves repetidas en biblioteca.json');
});

const casos=`Tacos de carne asada=tacos-carne-asada|tacos de birria=tacos-birria|birria tacos con queso=tacos-birria|Hamburguesa clasica con queso=classic-cheeseburger|hamburgesa con queso=classic-cheeseburger|Cheesburger=classic-cheeseburger|smash burger=smash-burger|Pizza margarita=pizza-margherita|pizza de peperoni=pizza-pepperoni|Peperoni pizza=pizza-pepperoni|Lasaña de carne=beef-lasagna|lasagna=beef-lasagna|Espagueti a la boloñesa=spaghetti-bolognese|spagetti bolognese=spaghetti-bolognese|Fettuccine Alfredo=fettuccine-alfredo|fetuchini alfredo=fettuccine-alfredo|Pollo frito=fried-chicken|fried chiken=fried-chicken|Alitas de pollo=chicken-wings|alitas bbq=chicken-wings|buffalo wings=chicken-wings|Papas fritas=french-fries|papas a la francesa=french-fries|Sopa de tomate=tomato-soup|Sopa de pollo con fideos=chicken-noodle-soup|Arroz blanco=white-rice|arroz frito con huevo=egg-fried-rice|Salmon a la parrilla=grilled-salmon|salmón asado=grilled-salmon|Pechuga de pollo a la plancha=grilled-chicken-breast|Costillas de cerdo BBQ=pork-ribs|Ribeye=ribeye|Paella de mariscos=seafood-paella|Ramen shoyu=shoyu-ramen|Pho de res=beef-pho|Pancakes=pancakes|panqueques=pancakes|hot cakes=pancakes|Mojito=mojito|Margarita=margarita|Limonada de coco=coconut-lemonade|Limonada=lemonade|Chocolate caliente=hot-chocolate|Capuchino=cappuccino|Cheesecake=*cheesecake|Tres leches=*tres-leches|Tiramisu=*tiramisu|Flan=*flan|Brownie=*brownie|Ceviche=*ceviche|Ensalada cesar=*caesar|Caesar salad=*caesar|Guacamole=*guacamole|Empanadas de carne=*empanada|Arepa de huevo=arepa-egg|Sancocho de res=beef-sancocho|mondongo=mondongo|cazuela de mariscos=seafood-cazuela|Buñuelos=colombian-bunuelos|pandebono=pandebono|mofongo=mofongo|Trucha al ajillo=garlic-trout|Pollo a la parmesana=chicken-parmesan|chicken parm=chicken-parmesan|chicken parm sub=chicken-parm-sub|sub de albondigas=meatball-sub|Rollo de langosta=lobster-roll|Huevos rellenos=deviled-eggs|Palitos de mozzarella=mozzarella-sticks|Tabla de quesos=cheese-board|Bruschetta=tomato-bruschetta|moussaka=greek-moussaka|kimchi=napa-kimchi|quiche=quiche-lorraine|Pulled pork=pulled-pork|Baklava=pistachio-baklava|Alfajores=cornstarch-alfajor|Dulce de leche=dulce-de-leche|eclair de chocolate=chocolate-eclair|Mango smoothie=mango-smoothie|batido de mango=mango-smoothie|Jugo de naranja=orange-juice|Horchata=horchata|Michelada=michelada|Sangria=sangria|pina colada=pina-colada|Waffles con pollo=chicken-waffles|Biscuits and gravy=biscuits-gravy|Butter chicken=butter-chicken|pollo a la mantequilla=butter-chicken|Pollo asado entero=roast-chicken|Mi receta especial=!|Receta 1=!|asdf qwer=!|=!|Margarita de fresa=strawberry-margarita|Langosta=butter-lobster-tail|Salchipapas=salchipapas|Lechona=lechona|Salsa para alitas · Teriyaki=teriyaki-sauce|Porchetta de la casa=porchetta|Mimosa=mimosa|Sazón de hamburguesa=!|Huevos americanos=!|Avena=oatmeal|Frijoles rojos=red-beans`.split('|').map(x=>x.split('='));

for(const [t,q] of casos)test(`«${t}» → ${q}`,()=>{
  if(q.startsWith('*')){
    const fragmento=q.slice(1);
    assert.ok(fragmento.length>0 && [...K].some(k=>k.includes(fragmento)),`Fragmento de clave desconocido: ${q}`);
  }else if(q!=='!'){
    claveConocida(q);
  }
  const g=B.mejor(receta(t));
  comprobarResultado(g);
  if(q==='!')assert.ok(!g||g.k.startsWith('cat-'),JSON.stringify(g));
  else if(q.startsWith('*'))assert.ok(g?.k.includes(q.slice(1)),JSON.stringify(g));
  else assert.equal(g?.k,q);
});

for(const t of ['xqzt','Especial de la casa','Limón','Queso','Buttercream'])test(`«${t}» no se adivina`,()=>{
  const g=B.mejor(receta(t,'ensalada'));
  comprobarResultado(g);
  assert.ok(!g?.auto||porClave.get(g.k).t!=='d',JSON.stringify(g));
});

const automaticas=[
  ['Miga para milanesa',''],
  ['Queso para nachos',''],
  ['Hielo para limonada',''],
  ['Cómo cortar el salmón',''],
  ['Tacos de coliflor',''],
  ['Mise en place de tacos',''],
  ['Pollo sin arroz','cat-poultry'],
  ['Arroz sin pollo','white-rice'],
  ['Cheesecake de la abuela','cheesecake'],
  ['Hogao','hogao'],
  ['Plátano maduro','sweet-plantains'],
  ['Posta negra','posta-negra'],
  ['Sushi','mixed-sushi-platter'],
  ['Cómo cortar el pollo frito',''],
  ['Mise en place: tacos de birria',''],
  ['How to make fried chicken','']
];

for(const [t,q] of automaticas)test(`automática «${t}» → ${q||'ninguna'}`,()=>{
  if(q)claveConocida(q);
  const g=B.mejor(receta(t));
  comprobarResultado(g);
  assert.equal(g?.auto?g.k:'',q);
});

test('mejor no modifica la receta original',()=>{
  const r=receta('Arroz sin pollo');
  const copia=JSON.parse(JSON.stringify(r));
  B.mejor(r);
  assert.deepEqual(r,copia);
});

test('una consulta dudosa no cambia las coincidencias posteriores',()=>{
  const antes=B.mejor(receta('Pollo frito'));
  const esperado=JSON.parse(JSON.stringify(antes));
  B.mejor(receta('Cómo cortar el pollo frito'));
  assert.deepEqual(B.mejor(receta('Pollo frito')),esperado);
});

const pasos=`Fría las papas a 180 °C=deep-fry|Selle la carne=pan-sear|Hornee a 200 °C por 20 minutos=oven-roast|Hierva la pasta 8 minutos=boil-pasta|Cocine a fuego lento la salsa=simmer-sauce|Corte la cebolla en cubos=dice|Amase 10 minutos=knead|Cocine al vapor el brócoli=steam|Ahúme la carne 6 horas=smoke|Grill the steaks=charcoal-grill|Mezcle bien=|Arme el sándwich=`.split('|').map(x=>x.split('='));

for(const [t,q] of pasos)test(`paso «${t}» → ${q||'nada'}`,()=>{
  const g=B.tecnica(t);
  assert.equal(g?.k??'',q);
});

test('cada imagen de la biblioteca existe y no sobra ninguna',()=>{
  const esperadas=new Set();
  for(const e of L){
    const variantes=e.v??1;
    assert.ok(variantes===1||variantes===2,`Número de variantes inválido: ${e.k}`);
    for(const v of ['a','b'].slice(0,variantes))esperadas.add(`b-${e.k}-${v}.webp`);
  }
  const hay=fs.readdirSync(new URL('img/',raiz),{withFileTypes:true})
    .filter(f=>f.isFile()&&/^b-.*\.webp$/.test(f.name))
    .map(f=>f.name).sort();
  assert.deepEqual(hay,[...esperadas].sort());
});

test('cada animación que nombra la página existe, y al revés',()=>{
  const H=fs.readFileSync(new URL('index.html',raiz),'utf8');
  function leerSet(nombre){
    const m=new RegExp('\\b'+nombre+'\\s*=\\s*new\\s+Set\\s*\\(\\s*(\\[[\\s\\S]*?\\])\\s*\\)').exec(H);
    assert.ok(m,`No se encontró ${nombre} en index.html`);
    const claves=JSON.parse(m[1]);
    assert.equal(new Set(claves).size,claves.length,`Claves repetidas en ${nombre}`);
    return claves;
  }
  const cine=leerSet('CINE_MOV');
  const bib=leerSet('BIB_MOV');
  for(const k of bib)claveConocida(k);
  const esperadas=[...cine.map(k=>`cine-${k}.avif`),...bib.map(k=>`b-${k}-a.avif`)].sort();
  const hay=fs.readdirSync(new URL('img/',raiz),{withFileTypes:true})
    .filter(f=>f.isFile()&&f.name.endsWith('.avif'))
    .map(f=>f.name).sort();
  assert.deepEqual(hay,esperadas);
});
