import {type Furniture,type Vec,type Room,type Definition,type Extension} from '../furniture-asset-contract/index.ts'
import {type Asset} from '../furniture-asset-contract/geometry.ts'
import {freeze,volume} from '../inventory-and-ownership/graph.ts'
import {implement} from '../sports-equipment-physics/tools.ts'
import {random} from '../../geo.ts'
import {hash,bucket} from '../material-library/catalog.ts'

export const item='hobby-and-sports-gear-home'
export const finishes=['#275b50','#a34731','#243951','#d4a441']
export const covers=['bridge','tower','conifer','heron'].flatMap(icon=>
  ['river','snow','meadow'].flatMap(scene=>['inset','bleed'].map(frame=>[icon,scene,frame].join('-'))))
export function choose<T>(items:T[],draw:number){
  if(!(draw>=0&&draw<1))throw RangeError('draw')
  return items[Math.floor(draw*items.length)]
}
export function design(keys:[number,number,string,string,string,string],options:string[],used:string[]=[]){
  const draw=(purpose:string)=>random(hash(...keys,purpose))()
  const remaining=options.filter(k=>!used.includes(k))
  return freeze({model:choose((remaining.length?remaining:options).slice().sort(),draw('model')),
    finish:choose(finishes,draw('accent')),wear:bucket(Math.floor(draw('wear')*100)),cover:choose(covers,draw('cover'))})
}
type Row={family:string,model:string,variant:string,size:Vec,grams:number,cents:number,
  files:Asset['files'],bounds:Vec[],regions:Record<string,Record<string,[Vec,Vec]>>}
export type Data={recipe:string,rows:Row[]}
const rotation:[number,number,number,number]=[0,0,0,1]
export const origin={center:[0,0,0] as Vec,rotation}
const metres=(p:Vec)=>p.map(n=>n/1000) as Vec
const pivots:Record<string,Vec>={flap:[0,390,-200],lid:[-140,32.5,0],reel:[-160,77,0],clip:[-412,1245,0]}
const hockey=implement('hockey')
export function recipe(row:Row,digest:string){
  const {model,family:k,variant,grams,cents,size,regions}=row,[w,h,d]=size
  const sockets:Asset['sockets']=[],points:Extension['points']=[],slots:Extension['slots']=[],stores:Extension['stores']=[]
  const ids=Object.keys(regions)
  const parts:Asset['parts']=ids.map(id=>({
    id,parent:id==='body'?null:'body',slots:['finish'],pivot:metres(pivots[id]??[0,0,0]),mass:0,
    anchor:id==='body'?'free':'breakaway',status:'solid',intact:id,replacement:null,
    shapes:Object.entries(regions[id]).map(([tag,[center,span]])=>({id:'box-'+tag,type:'box',center:metres(center),size:metres(span),rotation}))
  }))
  // The hollow store and open supports must not collide with their own loads.
  function boxes(id:string,rows:[Vec,Vec][]){
    parts.find(p=>p.id===id)!.shapes=rows.map(([center,span],i)=>({
      id:'cover-'+i,type:'box',center:metres(center),size:metres(span),rotation
    }))
  }
  if(k==='bag')boxes('body',[
    [[0,20,0],[850,40,400]],[[407.5,215,0],[35,350,340]],[[-407.5,215,0],[35,350,340]],
    [[0,215,-185],[850,350,30]],[[0,215,185],[850,350,30]]])
  if(k==='stand'){
    boxes('body',[[[-165,10,0],[50,20,420]],[[165,10,0],[50,20,420]],[[0,585,-130],[34,1130,34]],
      [[-80,61,0],[36,38,190]],[[80,61,0],[36,38,190]],[[0,42,-55],[340,30,25]],[[0,70,0],[146,20,100]]])
    boxes('clip',[[[0,862,-83],[115,35,55]],[[-49,862,13],[17,36,140]],[[49,862,13],[17,36,140]]])
  }
  if(k==='frame')boxes('body',[[[0,10,0],[980,20,160]],[[-379,735,-55],[38,1430,36]],
    [[310,24,0],[340,8,68]],[[310,40,38],[340,37,8]],[[310,40,-38],[340,37,8]]])
  const weights=parts.map(p=>p.shapes.reduce((sum,s)=>sum+(s.type==='box'?s.size.reduce((a,b)=>a*b,1):0),0))
  const quota=weights.map(n=>n*(grams-parts.length)/weights.reduce((a,b)=>a+b,0))
  const order=ids.map((_,i)=>i).sort((a,b)=>quota[b]%1-quota[a]%1||a-b)
  const extra=grams-parts.length-quota.reduce((s,n)=>s+Math.floor(n),0)
  const roles=parts.map((p,i)=>{
    const g=1+Math.floor(quota[i]) + Number(order.indexOf(i)<extra)
    p.mass=g/1000
    const profile:Extension['roles'][number]['profile']=p.id==='body'?
      ['bag','skates'].includes(k)?'upholstery':['game','guitar','easel'].includes(k)?'wood':
      ['frame','bike','trainer','stand'].includes(k)?'steel':'plastic':
      p.id==='flap'||p.id==='laces'?'upholstery':p.id==='pieces'||p.id==='keys'?'plastic':p.id==='lid'?'wood':'metal'
    return {id:p.id,component:p.id,grams:g,profile,breakable:true,removable:i!==0,children:i?[]:ids.slice(1)}
  })
  function socket(id:string,pos:Vec,part='body',span:Vec=[5,5,5]){
    sockets.push({id,part,center:metres(pos),size:metres(span),rotation})
    return id
  }
  const feet:Record<string,Vec[]>={
    bike:[[0,0,570],[0,0,-570],[-225,0,210]],stick:[[170,0,0],[448,0,0]],
    stand:[[-165,0,-195],[-165,0,195],[165,0,-195],[165,0,195]],
    guitar:[[0,0,0]],easel:[[-300,0,241],[300,0,241],[0,0,-300]],
    mat:[[-290,0,0],[290,0,0]],skates:[[-120,0,-60],[120,0,-60],[-120,0,60],[120,0,60]]}
  const bearings=(feet[k]??[-1,1].flatMap(x=>[-1,1].map(z=>[x*(w/2-15),0,z*(d/2-15)] as Vec)))
    .map((v,i)=>socket('bearing-'+i,v,k==='bike'&&i<2?'wheel'+(1-i):k==='stick'?'blade':'body'))
  const grip:Record<string,Vec[]>={
    bag:[[-90,420,0],[90,420,0]],skates:[[-34,285,0]],bike:[[-290,1010,-314],[290,1010,-314]],
    stick:hockey.grips.map(g=>[g.x*1000+311,g.y*1000+34.5,0]),guitar:[[0,700,25],[175,150,0]],
    machine:[[0,314,0],[0,20,106]],rod:[[-324,55,0],[-152,55,0]],game:[[-130,30,128],[130,30,128]]}
  const hands=k==='skates'||k==='game'?1:2
  const handles=(grip[k]??[[-w/2,h/2,0],[w/2,h/2,0]]).map((v,i)=>socket('grip-'+i,v,k==='bag'?'flap':k==='skates'?'laces':'body'))
  const team=['trainer','frame','easel'].includes(k)
  const grips=[{id:'carry',operators:team?handles.map(n=>[n]):[handles],...(team?{rating:{grams:40000,size:[1200,1700,1200] as Vec}}:{})}]
  const table=['machine','keyboard','game'].includes(k)
  const side=['bike','trainer'].includes(k)
  const edge=(side?w:d)/2+(table?20:0)
  const floor=table?-740:k==='guitar'?-80:k==='stick'?-28:0
  const installation:string[]=[]
  const approaches=(k==='trainer'?[1,-1]:[1]).map(sign=>{
    const at=(r:number,y:number):Vec=>side?[sign*r,floor+y,0]:[0,floor+y,r]
    const suffix=sign===1?'near':'far'
    const stance=socket('stance-'+suffix,at(edge+350,0))
    const facing=socket('facing-'+suffix,at(edge,0))
    const body=socket('body-'+suffix,at(edge+450,1000),'body',[900,2000,900])
    const path=socket('path-'+suffix,at(edge+350,900),'body',[700,1800,700])
    installation.push(body)
    return {stance,facing,body,path}
  })
  function control(id:string,part:string,pos:Vec,motion?:Extension['points'][number]['motion'],sit=false){
    const hand=socket(id,pos,part)
    approaches.forEach(({stance,facing,body,path},i)=>{
      const targets:Record<string,string>={hand,stance,facing}
      if(sit)Object.assign(targets,{pelvis:hand,left:'foot-left',right:'foot-right'})
      points.push({id:i?id+'-far':id,part,socket:hand,handler:item,verb:sit?'sit':'use',profiles:['adult'],
        targets,body,entry:[path],exit:[path],required:part==='body'?['body']:['body',part],spaces:[body],motion})
    })
  }
  if(k==='bag'){
    const sweep=socket('swing',[0,595,-15],'body',[850,410,432])
    control('pull','flap',[0,409,187],{part:'flap',axis:[-1,0,0],kind:'hinge',travel:Math.PI/2,sweep})
    points[0].store='bay'
    stores.push({id:'bay',anchor:socket('inside',[0,215,0],'body',[780,350,340]),inside:[780,350,340],opening:[780,350,340],
      volume:92820000,grams:12000,count:4,types:['skates','protective-kit'],rotations:[0],closure:'moving',lock:null,point:'pull'})
    for(let i=0;i<4;i++)socket('cell-'+i,[i%2?195:-195,40,i<2?-85:85],'body',[390,1,170])
    socket('withdraw',[-195,390,0],'body',[320,700,230])
  }
  if(k==='game'){
    const sweep=socket('swing',[-140,172,0],'body',[564,345,270])
    control('open','lid',[132,49,0],{part:'lid',axis:[0,0,1],kind:'hinge',travel:Math.PI,sweep})
    const n=variant==='chess'?8:variant==='go'?9:4,step=n===8?30:n===9?25:50
    for(let i=0;i<(n===4?12:n*n);i++)control('spot-'+(i+1),'lid',[(n/2-.5-i%n)*step,33,((n===4?3:n)/2-.5-Math.floor(i/n))*step])
    for(const [tag,[center]] of Object.entries(regions.pieces))control('piece-'+tag,'pieces',center)
  }
  if(k==='keyboard')for(const [tag,[[x,y,z],[,dy,dz]]] of Object.entries(regions.keys))
    control('key-'+(35+Number(tag)),'keys',[x,y+dy/2,z+dz/2-24])
  if(k==='stand'||k==='frame'){
    const guitar=k==='stand',y=guitar?80:28
    slots.push({id:'mount',plane:socket('base',[0,y,0]),bounds:socket('load',[0,y+(guitar?515:700),0],'body',guitar?[360,1030,115]:[950,1400,50]),grams:5000})
    control('release','clip',guitar?[49,862,70]:[-379,1245,32])
  }
  if(k==='trainer'){
    socket('foot-left',[-125,485,39],'crank');socket('foot-right',[125,155,39],'crank')
    control('saddle','body',[0,900,140],undefined,true)
  }
  if(k==='bike')control('bell-tab','bell',[197,1066,-314])
  if(k==='mat'){
    installation.push(socket('practice',[0,1100,-840],'body',[1010,2200,2200]))
    control('unroll','binding',[0,60,59])
  }
  if(k==='rod')control('wind','reel',[-126,77,59])
  if(k==='machine')control('feed','needle',[-155,54,43])
  if(k==='easel')control('draw','chalk',[-100,1250,303])
  if(k==='skates')control('tie','laces',[-34,285,0])
  if(k==='stick')control('shaft','body',grip.stick[0])
  if(k==='guitar')control('strum','strings',[0,304,56])
  // One merged vertex stream per assembly. Charge the draw to its nonremovable root.
  const files=structuredClone(row.files)
  for(const file of Object.values(files))for(const [id,c] of Object.entries(file.parts))
    if(id!=='body')c.colourDraws=c.shadowDraws=0
  const asset:Asset={version:1,item,model,reference:'campus-bench',origin:'base',seed:421,budget:Math.max(...size)<=500?'small':'prop',
    inputs:[{path:'tools/things/'+item+'/gear.py',sha256:digest}],
    sources:[{date:'2026-12-25',url:'https://www.kpl.org/things-to-check-out/cool-things',dimensions:metres(size)}],
    variants:[{id:variant,tint:{},outputs:[0,1,2].map(i=>variant+'-l'+i+'.glb')}],
    levels:row.bounds.map((b,i)=>({bounds:metres(b),maxInstances:32<<i,eligible:i===0})),
    parts,slots:[{id:'finish'}],sockets,clips:[],joints:[],files}
  const extension:Extension={version:1,revision:1,variant,family:k,kind:'functional',mount:'free',
    supports:[k==='guitar'?'stand':k==='stick'?'frame':table?'table':'floor',...(k==='game'?['cube']:[])],
    size,hands,dryGrams:grams,cents,valuationRevision:1,bearings,installation,roles,points,stores,slots,grips,levels:[sockets,structuredClone(sockets),structuredClone(sockets)]}
  return {asset,extension}
}
export function room(def:Definition,gap=0,obstacles:Room['obstacles']=[]):Room{
  return {instance:def.key,support:{id:def.data.supports[0],pose:origin,ancestors:[],gap:()=>gap/1000},
    required:def.data.points.map(p=>p.id),obstacles,connected:true,route:()=>true}
}
export function candidate(f:Furniture,def:Definition,r:Room,pose=origin){
  const fit=f.fit(def,pose,r)
  const penetration=fit.sockets.some(s=>def.data.bearings.includes(s.id)&&(r.support.gap(s.center as Vec)??0)<0)
  return penetration?{...fit,ok:false,reasons:['penetration']}:fit
}
export function storeFit(def:Definition,inside:Vec,grams:number){
  const {size,dryGrams}=def.data
  return size.every((n,i)=>n+5<=inside[i])&&dryGrams<=grams*.8&&volume(size)<=volume(inside)*.6
}
export function mount(stand:Definition,load:Definition,rating=stand.data.slots[0]?.grams){
  const slot=stand.data.slots[0],bounds=stand.asset.sockets.find(s=>s.id===slot?.bounds)
  return !!bounds&&load.data.supports.includes(stand.data.family)&&Math.min(slot.grams,rating)>=load.data.dryGrams&&
    load.data.size.every((n,i)=>n<=bounds.size[i]*1000+1e-6)
}
export function install(f:Furniture,data:Data){
  return data.rows.map(r=>{
    const {asset,extension}=recipe(r,data.recipe),result=f.define(asset,extension)
    if(!result.ok)throw Error(JSON.stringify(result.errors))
    return result.definition
  })
}
