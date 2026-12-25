import {finish} from './finish.ts'
import {Mesh,Vector3,type Scene} from 'three'
import {readAsset,loadLevel,costFor,shapesFor,socketsFor,partsFor} from '../asset-pipeline/index.ts'
import type {Furniture,Room,Extension,Vec} from '../furniture-asset-contract/index.ts'
import {family,type Graph} from './index.ts'
import {fitBay,type Bay,type Button,type Fault} from './climate.ts'
import type {Unit} from './operator.ts'

export const specs={
  'electric-tank':[560,1500,560,52000,90000],'gas-tank':[560,1620,560,65000,135000],
  sump:[560,560,560,19700,37400],'pump-switch':[70,100,26,300,600],
  furnace:[356,877,737,45000,240000],boiler:[500,850,620,80000,320000],radiator:[700,460,120,24000,65000],
  strip:[1207,155,65,4500,12500],thermostat:[150,100,32,240,9000],cooler:[407,305,394,17400,22000],
  duct:[300,200,1000,5000,3500],branch:[150,100,1000,2500,1750],grille:[300,125,15,700,1600],pipe:[22,22,1000,1200,1500],wing:[196.5,305,20,0,0]
}
export type Model=keyof typeof specs
const identity:[number,number,number,number]=[0,0,0,1]
function buttons(model:Model):[Button,number,number,number,number,number][]{
  switch(model){
    case 'electric-tank':case 'gas-tank':return [['tank-enable',-80,1100,32,44,18],['feed',80,1100,62,16,10]]
    case 'pump-switch':return [['pump-enable',0,50,32,44,12]]
    case 'thermostat':return [['enable',-45,24,30,30,8],['minus',0,24,30,30,8],['plus',45,24,30,30,8]]
    case 'cooler':return [['selector',163.5,160,48,48,7]]
    case 'radiator':return [['wheel',317.5,420,65,65,16]]
    case 'boiler':case 'furnace':return [['power',0,710,32,44,12]]
    default:return []
  }
}
const metres=(...mm:number[])=>mm.map(n=>n/1000) as Vec
export function recipe(model:Model,files:unknown){
  const [w,h,d]=specs[model],bounds=metres(w,h,d),outputs=[0,1,2].map(i=>'clean-l'+i+'.glb')
  const rotation=identity
  function part(id:string,center:Vec,size:Vec){
    return {id,parent:id==='mount'?null:'mount',slots:['coat'],pivot:center,mass:0,anchor:'bolted',status:'solid',intact:id,
      replacement:null,shapes:[{id,type:'box',center,size,rotation}]}
  }
  const parts=[part('mount',metres(0,h/2,d/2),bounds)]
  if(model==='sump')parts.push(part('glass',metres(0,558,280),metres(40,3,458)),part('float',metres(0,30,342),metres(36,42,36)),part('surface',metres(0,15,280),metres(454,3,454)))
  const socket=(id:string,center:Vec,size:Vec=[.01,.01,.01],part='mount')=>({id,center,rotation,size,part})
  const sockets=[socket('bearing',[0,0,0])]
  const floor=model==='thermostat'||model==='pump-switch'?1220:model==='cooler'?1000:0
  const points:Extension['points']=buttons(model).map(([id,x,y,a,b,t])=>{
    const hand=id+'-hand',stance=id+'-stance',body=id+'-body',sweep=id+'-sweep'
    parts.push(part(id,metres(x,y,d-t/2),metres(a,b,t)))
    sockets.push(socket(hand,metres(x,y,d),metres(a,b,2),id),socket(stance,metres(x,-floor,d+460)),
      socket(body,metres(x,925-floor,d+460),[.65,1.85,.65]),socket(sweep,metres(x,y,d-t/2),[.1,.1,.1]))
    const dial=id==='feed'||id==='wheel'||id==='selector'
    return {id,part:id,socket:hand,verb:'use',handler:'climate',profiles:['adult'],entry:[body],exit:[body],
      required:['mount',id],body,spaces:['front','standing'],targets:{hand,stance,facing:hand},
      motion:{part:id,kind:'hinge',axis:dial?[0,0,1]:[1,0,0],travel:dial?Math.PI/2:.7,sweep}}
  })
  if(points.length)sockets.push(socket('clearance',metres(0,1000-floor,d+500),[.9,2,1]))
  if(model==='strip'||model==='radiator')sockets.push(socket('air',metres(0,h/2,d+150),metres(w,h,300)))
  const asset=readAsset({version:1,item:family,model,reference:'campus-bench',origin:'rear',budget:Math.max(...bounds)<=.5?'small':'prop',seed:12345,
    sources:[{date:'2026-12-25',url:'https://world.moulik.dev/',dimensions:bounds}],inputs:[],variants:[{id:'clean',outputs,tint:{}}],
    levels:outputs.map((_,i)=>({bounds,eligible:i===0,maxInstances:512})),slots:[{id:'coat'}],sockets,joints:[],clips:[],files,parts})
  return {asset,points,outputs,load:(signal:AbortSignal)=>loadLevel(asset,'clean',0,signal)}
}
export function stockEquipment(api:Furniture,model:Exclude<Model,'wing'>,files:unknown){
  const {asset,points,outputs,load}=recipe(model,files),state={instance:model}
  const [w,h,d,dryGrams,cents]=specs[model]
  const parts=partsFor(asset,state).sort((a,b)=>a.id.localeCompare(b.id))
  const weights=parts.map(p=>{const s=p.shapes[0];return s.type==='box'?s.size.reduce((a,b)=>a*b,1):0})
  const total=weights.reduce((a,b)=>a+b,0),grams=weights.map(v=>Math.floor(dryGrams*v/total))
  const spare=dryGrams-grams.reduce((a,b)=>a+b,0)
  const data:Extension={version:1,variant:'clean',revision:1,family,kind:'functional',mount:'fixed',supports:['wall','sill','floor','channel'],
    bearings:['bearing'],installation:asset.sockets.filter(s=>['air','clearance'].includes(s.id)).map(s=>s.id),
    size:[w,h,d],hands:2,dryGrams,cents,valuationRevision:1,points,grips:[{id:'service',operators:[['bearing']]}],
    roles:parts.map(({id},i)=>({id,component:id,grams:grams[i]+Number(i<spare),profile:id==='glass'?'glass':id==='mount'?'steel':'plastic',
      children:[],breakable:true,removable:false})),stores:[],slots:[],levels:outputs.map(()=>structuredClone(asset.sockets))}
  const result=api.define(asset,data)
  if(!result.ok)throw Error(model+JSON.stringify(result.errors))
  return {definition:result.definition,load,shapes:shapesFor(asset,state),sockets:socketsFor(asset,state),cost:costFor(asset,'clean',0,state,1)}
}
// The LCD is part of the moulding. Switch the authored segment vertices in place.
export function display(mesh:Mesh){
  const p=mesh.geometry.getAttribute('position'),color=mesh.geometry.getAttribute('color')
  const cells:number[][]=Array.from({length:38},()=>[])
  const v=new Vector3()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).add(mesh.position).multiplyScalar(1000)
    if(v.z<27.4)continue
    if(v.x< -54){cells[37].push(i);continue}
    if(v.x>45){cells[v.y>72?35:36].push(i);continue}
    const digit=[-48,-34,-15,19,33].findIndex(x=>Math.abs(x-v.x)<6)
    if(digit<0)continue
    const y=v.y-72,x=v.x-[-48,-34,-15,19,33][digit]
    // Classify entire bars by their authored end heights, including both bevel edges.
    const segment=Math.abs(y)<.95||Math.abs(y)>11.05?(y>6?0:y< -6?3:6):x>0?(y>0?1:2):y>0?5:4
    cells[7*digit+segment].push(i)
  }
  return (temperature:number,target:number,enabled:boolean,active:boolean)=>{
    const digits=Math.abs(Math.round(temperature*10)).toString().padStart(3,'0')+target
    const codes=[63,6,91,79,102,109,125,7,127,111]
    cells.forEach((indices,j)=>{
      const on=j===37?temperature<-.04999:j===35?enabled:j===36?active:codes[Number(digits[Math.floor(j/7)])]&(1<<(j%7))
      for(const i of indices)color.setXYZ(i,...(on?[.012,.033,.028]:[.33,.47,.39]) as Vec)
    })
    color.needsUpdate=true
  }
}
export type Equipment={model:Exclude<Model,'wing'>,zone:string,id:string,xyz:Vec,city:string,level:number,owner:string,
  permitted:string[],scene:Scene,room:()=>Room,route:(actor:string,key:Button)=>boolean,issue?:number,bay?:Bay,
  sash?:(id:string,height:number)=>undefined|(()=>void),cut?:boolean,flue?:boolean,channel?:boolean,rotation?:[number,number,number,number],fault?:Fault,terminal?:Unit['t']['terminal']}
export async function install(api:Furniture,t:Equipment,g:Graph,signal:AbortSignal){
  const {model,xyz,zone}=t,c=g.read().climate
  const bay=t.bay&&fitBay(t.bay)
  const water=g.read().water,hydro=model==='sump'||model==='pump-switch'||model.endsWith('-tank')
  if(hydro){
    if(model.endsWith('-tank')?water?.tank?.kind!==model||model==='gas-tank'&&!t.flue:!water?.pit||model==='sump'&&!t.cut)
      throw Error('Unsupported water service')
  }else if(!c?.zones.some(z=>z.id===zone&&(model!=='cooler'||z.window))||model==='cooler'&&!bay||
    (model==='furnace'||model==='boiler')&&(!t.flue||model!==c.system)||
    model==='radiator'&&c.system!=='boiler'||model==='strip'&&c.system!=='strip'||
    ['duct','branch','pipe','grille'].includes(model)&&!t.channel)throw Error('Unsupported service '+model)
  async function files(name:Model){
    const res=await fetch('/assets/things/'+family+'/'+name+'/files.json',{signal})
    const f=await res.json();signal.throwIfAborted();return f
  }
  const stock=stockEquipment(api,model,await files(model)),pose={center:xyz,rotation:t.rotation??identity}
  const fit=()=>api.fit(stock.definition,pose,t.room())
  if(!fit().ok)throw Error(model+JSON.stringify(fit().reasons))
  const loaded=await stock.load(signal),cleanup=[loaded.release]
  function release(){while(cleanup.length)cleanup.pop()!()}
  try{
    signal.throwIfAborted()
    const root=loaded.scene
    function colors(o:import('three').Object3D){
      if(o instanceof Mesh&&o.geometry.hasAttribute('color_1'))o.geometry.setAttribute('color',o.geometry.getAttribute('color_1'))
    }
    root.traverse(colors)
    finish(loaded.scene,t.id)
    root.position.fromArray(xyz);root.quaternion.fromArray(pose.rotation)
    if(model==='cooler'&&bay){
      const releaseLeaf=t.sash?.(t.id,bay.sash)
      if(!releaseLeaf)throw Error('Window leaf unavailable')
      cleanup.push(releaseLeaf)
      const wing=recipe('wing',await files('wing'))
      for(const sign of [-1,1]){
        const l=await wing.load(signal);cleanup.push(l.release);signal.throwIfAborted()
        l.scene.scale.x=bay.wing/196.5;l.scene.position.set(sign*(203.5+bay.wing/2)/1000,0,.28)
        l.scene.traverse(colors);root.add(l.scene)
      }
    }
    const support=t.room().support.id
    const h=api.bind(stock.definition,{provider:family+'/'+t.id,key:t.id,issue:t.issue,revision:1,owner:t.owner,permitted:t.permitted,
      place:{city:t.city,room:t.room().instance,level:t.level,anchor:support,support,xyz,q:pose.rotation}},
      {room:t.room,clear:()=>fit().ok,dismount:()=>{},perform:()=>true})
    cleanup.push(h.release)
    const glass=loaded.parts.get('glass')
    if(glass instanceof Mesh){
      const material=glass.material.clone()
      Object.assign(material,{transparent:true,opacity:.22,roughness:.11,depthWrite:false})
      glass.material=material
    }
    const face=loaded.parts.get('mount')!
    const lcd=model==='thermostat'&&face instanceof Mesh?display(face):undefined
    const controller=g.control(zone)
    const gauge=model.endsWith('-tank')&&face instanceof Mesh?tankDisplay(face):undefined
    function paint(){
      const state=g.read(),current=state.climate!,z=current?.zones.find(a=>a.id===zone)!
      if(hydro){
        const {tank,pit}=state.water!
        if(model==='sump'){
          const y=pit!.volume/60000000*.0075
          loaded.parts.get('surface')!.position.y=Math.max(.013,y)
          loaded.parts.get('surface')!.visible=y>0
          loaded.parts.get('float')!.position.y=Math.max(.034,y+.014)
        }else if(model==='pump-switch')loaded.parts.get('pump-enable')!.rotation.x=pit!.enabled?-.35:.35
        else{
          loaded.parts.get('feed')!.rotation.z=tank!.open?0:Math.PI/2
          loaded.parts.get('tank-enable')!.rotation.x=tank!.enabled?-.35:.35
          gauge?.(Math.floor(tank!.hot/60000000),tank!.heating)
        }
        return
      }
      lcd?.(z.temperature,z.target,z.enabled,z.heating||z.cooling)
      for(const [id] of buttons(model)){
        const o=loaded.parts.get(id)!
        if(id==='selector'||id==='wheel')o.rotation.z=(id==='selector'?z.selector:!z.valve)?-Math.PI/2:0
        if(id==='power'||id==='enable')o.rotation.x=(id==='power'?current.enabled:z.enabled)?-.35:.35
      }
    }
    const part=t.fault??({thermostat:'thermostat',radiator:'radiator',strip:'strip',cooler:'cooler',furnace:'fan',boiler:'motor',
      pipe:'loop',branch:'supply',duct:'supply',grille:'supply',sump:undefined,'pump-switch':undefined,'gas-tank':undefined,'electric-tank':undefined} as const)[model]
    const damaged=new Set<string>()
    let broken=false
    function sync(){
      const row=api.read(h.id,t.owner)
      if(!('condition' in row))return
      const next=row.condition.some(p=>p.cp===0)
      if(hydro){
        for(const p of row.condition){
          if(p.id==='surface'||p.id==='glass')continue
          const k=model==='sump'?p.id==='float'?'float':'basin':model==='pump-switch'?'pumpMotor':p.id==='feed'?'feed':p.id==='tank-enable'?'heater':'vessel'
          const failed=p.cp===0
          if(failed!==damaged.has(p.id)){
            if(failed)damaged.add(p.id);else damaged.delete(p.id)
            g.failure(k,failed)
          }
        }
        return
      }
      if(broken!==next){broken=next;if(part)g.fault(zone,part,next)}
    }
    cleanup.push(api.subscribe({id:h.id},sync),g.observe(paint))
    sync();paint();t.scene.add(root)
    const controls:Unit[]=buttons(model).map(([key,x,y,w,height])=>({key,t,control:h.id,width:w/1000,height:height/1000,
      feet:xyz[1]-(model==='thermostat'||model==='pump-switch'?1.22:model==='cooler'?1:0),allowed:id=>!broken&&t.route(id,key),
      revision:()=>g.stats().revision,verb:()=>controller.verb(key),apply:r=>controller.operate(key,r),paint,
      aim:{x:xyz[0]+x/1000,y:xyz[1]+y/1000,z:xyz[2]+specs[model][2]/1000}}))
    return {room:t.room,controls,h,release,paint,select:()=>0}
  }catch(e){release();throw e}
}

export function tankDisplay(mesh:Mesh){
  const p=mesh.geometry.getAttribute('position'),color=mesh.geometry.getAttribute('color')
  const cells:number[][]=Array.from({length:22},()=>[]),v=new Vector3()
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).add(mesh.position).multiplyScalar(1000)
    if(v.z<540.8||Math.abs(v.y-1240)>14)continue
    if(v.x>28){cells[21].push(i);continue}
    const digit=Math.round((v.x+34)/24),x=v.x+34-digit*24,y=v.y-1240
    const bar=Math.abs(y)<1.2||Math.abs(y)>10.8?(y>6?0:y< -6?3:6):x>0?(y>0?1:2):y>0?5:4
    cells[digit*7+bar].push(i)
  }
  return (litres:number,active:boolean)=>{
    const digits=String(litres).padStart(3,'0'),codes=[63,6,91,79,102,109,125,7,127,111]
    cells.forEach((indices,j)=>{
      const on=j===21?active:codes[Number(digits[Math.floor(j/7)])]&(1<<(j%7))
      for(const i of indices)color.setXYZ(i,...(on?j===21?[1,.15,.02]:[.012,.033,.028]:[.33,.47,.39]) as Vec)
    })
    color.needsUpdate=true
  }
}
