import {recipes,physical,type XYZ} from '../food-and-drink-items/catalogue.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

export type Unit={key:string,form:string,name:string,size:XYZ,mass:number,cents:number,notice:string,
 variant:number,grips:XYZ[],centre:number,food?:boolean,lid?:number,net?:number,count?:number,opened?:number,recipeOnly?:boolean}
const rows:Unit[]=[]
function line(form:string,size:XYZ,mass:number,cents:number,names:string|string[],grips:XYZ[],centre=0,lid?:number,net?:number,count?:number){
 const choices=typeof names==='string'?names.split('|'):names
 choices.forEach((name,variant)=>rows.push({key:form+'-'+(variant+1),form,name,size,mass,cents,
  notice:form==='blade'||cents===4500?'B':'C',variant,grips:form==='glass'&&variant===1?[[32,65,0]]:grips,centre,lid,...(net?{net,count,opened:10080,recipeOnly:form!=='cereal'}:{})}))
}
const paired=(x:number,y:number):XYZ[]=>[[-x,y,0],[x,y,0]]
const rims=(names:string[])=>names.flatMap(n=>[n+' narrow',n+' broad'])
line('side',[200,20,200],320,600,rims(['Straight','Belly','Flared']),[[98,19,0]])
line('purchase',[190,20,190],220,600,'Glass side plate',[[93,19,0]])
line('bowl',[160,60,160],300,500,rims(['Straight','Round','Footed']),[[78,59,0]])
line('glass',[75,130,75],220,400,'Straight|Tapered|Faceted|Ribbed',[[37,65,0]])
line('mug',[100,100,90],280,700,['Straight','Barrel','Waisted','Fluted','Tapered'].flatMap(n=>[n+' round',n+' square']),[[63,50,0]],13)
line('tray',[340,50,260],300,1500,'Bamboo|Pressed steel|Moulded',paired(170,25))
export const utensils=['fork','knife','spoon','teaspoon']
utensils.forEach((form,i)=>line(form,[[25,15,200],[20,10,225],[30,15,180],[30,15,140]][i] as XYZ,
 [45,80,40,25][i],[200,250,200,150][i],'Plain|Bead|Fluted|Riveted',[[0,2,[55,67.5,45,25][i]]]))
line('tool',[320,50,80],120,800,'Wooden spoon|Slotted turner|Ladle|Rice paddle|Whisk|Tongs|Spatula|Pasta server',[[110,25,12.5]])
line('blade',[330,25,45],180,3500,'Chef|Bread|Carving|Vegetable',[[115,12.5,12.5]])
line('skillet',[422,63,264],1400,4500,'Skillet',[[235,60,0]],79)
line('saucepan',[350,140,170],750,4500,'Saucepan',[[205,94,0]],90,100)
line('stockpot',[300,220,240],1700,4500,'Stockpot',paired(150,156),0,180)
line('wok',[440,110,280],1200,4500,'Wok',[[245,105,0]],80)
line('braiser',[320,120,250],1500,4500,'Braiser',paired(160,64),0,80)
line('tinpan',[330,55,230],650,4500,'Baking tin',paired(159,54))
line('rack',[230,120,65],350,1200,'Spice rack',paired(115,60))
line('jar',[45,100,45],70,500,'Salt|Pepper|Cinnamon|Cumin|Coriander|Turmeric|Paprika|Oregano|Chilli|Ginger',[[22,32,0]],0,undefined,30,6)
line('cereal',[170,275,65],440,450,'Oat rings|Flakes|Bran squares|Crisp rice',[[60,0,0]],0,undefined,400,8)
line('rice',[150,220,85],1020,450,'Long grain|Short grain|Brown|Parboiled',[[50,0,0]],0,undefined,1000,10)
line('noodle',[145,45,105],90,450,'Plain|Vegetable|Chilli|Mushroom',[[45,0,0]],0,undefined,85,1)
for(const r of recipes.filter(r=>'tin carton tub produce bottle tall frozen hinge takeout plate'.split(' ').includes(r.form))){
 const {grip:[x,y,z]}=physical(r,r.count)
 rows.push({...r,food:true,mass:r.tare+r.net,centre:0,notice:'C',cents:r.reference.cents,
  grips:r.hands===2?paired(x,y):[[x,y,z]]})
}
export function catalogue(form?:string){return freeze(rows.filter(r=>!form||r.form===form).sort((a,b)=>a.key.localeCompare(b.key)))}
export function unit(key:string){const r=rows.find(r=>r.key===key);if(!r)throw Error(key);return freeze(r)}
export type Bay={width:number,height:number,depth:number,gap?:number,drain?:number,travel?:number,ring?:number,blocked?:boolean}
export const board={width:436,height:768,depth:396}
export function fit(r:Unit,b:Bay){
 const [w,h,d]=r.size,g=b.gap??0
 const z=b.travel===undefined?34:b.depth/2-5-d/2
 const radial=b.drain===undefined?undefined:(b.drain-Math.max(w,d))/2
 const x=b.ring===undefined?-r.centre:0
 const reason=![w,h,d,b.width,b.height,b.depth,g,z,b.travel??0,b.drain??0,b.ring??0].every(Number.isFinite)?'invalid':
  g<0||g>1?'bearing':radial!==undefined?radial<0?'drain':undefined:
  b.ring!==undefined&&(w-2*r.centre>b.ring||w/2+r.centre>b.width/2-5)?'hot zone':
  w+10>b.width?'width':h+g+5>b.height?'height':d+10+ (b.travel===undefined?2*Math.abs(z):0)>b.depth?'depth':
  b.travel!==undefined&&b.travel<d+10?'carcass':b.blocked?'cover':undefined
 return freeze({ok:!reason,reason,radial,x,y:g,z,approach:[x,g,b.depth/2+430],sweep:[z,b.depth/2+d/2],covered:!!b.blocked})
}
export function drawer(settings:number,width=384,travel=300,depth=390){
 if(!Number.isSafeInteger(settings)||settings<0)throw Error('settings')
 const tray=unit('tray-1'),pose=fit(tray,{width,height:100,depth,travel})
 const requested=Math.ceil(settings/6),placed=pose.ok?Math.min(requested,Math.floor((width-5)/345)):0
 const pieces=Array.from({length:placed},(_,i)=>utensils.flatMap((form,j)=>{
  const n=Math.min(6,settings-i*6),r=unit(form+'-1')
  if(r.mass*n>650*.8||r.size[1]+5*(n-1)>45||r.size[0]*r.size[1]*r.size[2]*n>810000)throw Error(form)
  return Array.from({length:n},(_,k)=>({id:[i,j,k].join('/'),key:r.key,top:k===n-1,
   x:(i-(placed-1)/2)*345+(j-1.5)*83,y:5+k*5,z:0}))
 })).flat()
 return freeze({pose,requested,placed,short:requested-placed,pieces,mass:placed*tray.mass+pieces.reduce((m,p)=>m+unit(p.key).mass,0)})
}
export function stock(rating:number){
 const tin=unit('tin-1')
 return freeze(Array.from({length:4},(_,i)=>({key:'tin-'+(i+1),x:(i-1.5)*81})).filter((_,i)=>
  (i+1)*tin.mass*5<=rating*4&&(i+1)*tin.size.reduce((a,b)=>a*b)<=.6*340*160*100))
}
export const sockets=[-81,-27,27,81].map(x=>({x,y:6,z:0,size:[49,110,53],grams:100}))
export function extractJar(overhead:number){return overhead>=6+12+100+5}
