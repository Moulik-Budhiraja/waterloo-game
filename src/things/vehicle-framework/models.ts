import {widths,lengths,roofs} from '../../road-contact.ts'
import {readCompatibility} from '../asset-pipeline/index.ts'

export type Vec=[number,number,number]
type Frame={position:Vec,rotation:[number,number,number,number]}
type Part=Frame & {key:string,parent:string|null,mass:number}
type Socket=Frame & {key:string,part:string}
export type Definition={
  version:1,model:string,revision:number,owner:string,family:string,asset:string,sha256:string,
  units:'m',bounds:Vec,parts:Part[],sockets:Socket[],wheels:{key:string,center:string,radius:number}[],
  places:{key:string,support:string,pose:string,passage:string}[],
  passages:{key:string,hinge:string,handle:string,landing:string,travel:number}[],
  source:{date:string,url:string,inferred:string[]}
}

// Reproduced single-mesh shells. The compatibility catalogue has no independently
// removable selectors. Use the original batches with local masks at the door and trim seams.
export const shells=immutable([
  {path:'assets/sedan.glb',sha256:'24dfaf9ea2e94dea3297c307a25f243ffefda7d1a919658d7388d84b9a188224'},
  {path:'assets/utility.glb',sha256:'5684aac37a35ea48251c8652d96e0c85e242f8e1e8bbb98da49db4b07f15e26d'},
  {path:'assets/hatch.glb',sha256:'c7381d078de97fa3ab9466ddff77a3cb5546e2b0288ffa82d0c6b3ffc6cee3f3'},
  {path:'assets/sport.glb',sha256:'a1f844bab2235c4808d8d991846372a961842b93453caf531f184fb378f7b8d3'}
].map(file=>({...file,status:'reproduced',records:[],collision:[]})))
const frame=(x=0,y=0,z=0):Frame=>({position:[x,y,z],rotation:[0,0,0,1]})

export function roadRow(body:number):Definition{
  const half=widths[body],roof=roofs[body],shell=shells[body]
  const row:Definition={version:1,model:['sedan','utility','hatch','sport'][body],revision:1,owner:'vehicle-framework',
    family:'road',asset:shell.path,sha256:shell.sha256,units:'m',bounds:[2*half,roof,2*lengths[body]],
    source:{date:'2026-12-25',url:'https://github.com/Moulik-Budhiraja/waterloo-game/blob/main/tools/vehicles.py',
      inferred:['passenger mirror','nominal mass','seat support','low beam socket','store capacity','pane and trim collision']},
    parts:[{key:'body',parent:null,mass:[1480,1980,1150,1380][body],...frame()}],sockets:[],wheels:[],places:[],passages:[]}
  const part=(key:string,parent='body',pose=frame())=>row.parts.push({key,parent,mass:0,...pose})
  const socket=(key:string,part:string,pose:Frame)=>row.sockets.push({key,part,...pose})
  for(const key of ['hood','trunk','bumper-front','bumper-rear','windscreen','glass-rear','power'])part(key)
  for(const side of [-1,1]){
    const end=side<0?'left':'right',front='front-'+end
    for(const prefix of ['mirror','lamp-low','lamp-tail'])part(prefix+'-'+end)
    socket('low-'+end,'lamp-low-'+end,frame(side*.624,[.73,.88,.75,.71][body],-lengths[body]-.02))
    for(const sign of [-1,1]){
      const at=(sign<0?'front-':'rear-')+end,wheel='wheel-'+at,r=[.337,.375,.323,.349][body]
      part('door-'+at)
      part('glass-'+at,'door-'+at)
      part(wheel,'body',frame(side*(half-.042),r,sign*[1.408,1.447,1.284,1.404][body]))
      socket('center-'+at,wheel,frame())
      row.wheels.push({key:wheel,center:'center-'+at,radius:r})
    }
    const hinge='hinge-'+front,handle='handle-'+front,landing='landing-'+front
    socket(hinge,'body',frame(side*half,0,-.92))
    socket(handle,'door-'+front,frame(side*(half+.113),[.944,1.089,.972,.917][body]-.029,.033))
    socket(landing,'body',frame(side*1.61,0,.16))
    row.passages.push({key:front,hinge,handle,landing,travel:side*1.14})
    const support='seat-'+front,pose='actor-'+front
    part(support)
    socket(pose,support,frame(side*.374,.12+.79*(roof-1.46),.04))
    row.places.push({key:side<0?'driver':'passenger',support,pose,passage:front})
  }
  return row
}

export function immutable<T>(value:T):T{
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const item of Object.values(value))immutable(item)
    Object.freeze(value)
  }
  return value
}

export function validate(input:Definition){
  const row=structuredClone(input)
  function check(ok:unknown,field:string):asserts ok{if(!ok)throw Error(row.model+' '+field)}
  function index<T extends {key:string}>(list:T[],field:string){
    const map=new Map<string,T>()
    for(const item of list){
      check(typeof item.key==='string'&&item.key&&!map.has(item.key),field+'.'+item.key)
      map.set(item.key,item)
    }
    return map
  }
  check(row.version===1&&row.model&&row.owner&&Number.isSafeInteger(row.revision)&&row.revision>0,'revision')
  check(row.units==='m'&&row.bounds.length===3&&row.bounds.every(n=>Number.isFinite(n)&&n>0),'bounds')
  try{readCompatibility({version:1,files:shells},row.asset,row.sha256)}catch{check(false,'asset')}
  const template=roadRow(shells.findIndex(s=>s.path===row.asset))
  check(template.bounds.every((n,i)=>row.bounds[i]===n),'asset bounds')
  check(row.family&&row.source.url.startsWith('https://')&&Number.isFinite(Date.parse(row.source.date)),'source')
  const parts=index(row.parts,'parts'),sockets=index(row.sockets,'sockets'),passages=index(row.passages,'passages')
  const places=index(row.places,'places')
  const wheels=index(row.wheels,'wheels')
  for(const p of [...row.parts,...row.sockets]){
    check(p.position.length===3&&p.rotation.length===4&&[...p.position,...p.rotation].every(Number.isFinite)&&
      Math.abs(Math.hypot(...p.rotation)-1)<1e-6,p.key+'.transform')
  }
  let mass=0
  for(const p of row.parts){
    check(Number.isFinite(p.mass)&&p.mass>=0,p.key+'.mass')
    mass+=p.mass
    const seen=new Set<string>()
    let node=p
    while(node.parent!==null){
      check(!seen.has(node.key)&&parts.has(node.parent),node.key+'.parent')
      seen.add(node.key)
      node=parts.get(node.parent)!
    }
    check(node.key==='body',p.key+'.parent')
  }
  check(mass>0&&Number.isFinite(mass),'mass')
  for(const s of row.sockets)check(parts.has(s.part),s.key+'.part')
  for(const w of row.wheels)check(sockets.get(w.center)?.part===w.key&&Number.isFinite(w.radius)&&w.radius>0,w.key+'.center')
  for(const p of row.passages)check([p.hinge,p.handle,p.landing].every(k=>sockets.has(k))&&Number.isFinite(p.travel),p.key+'.passage')
  for(const p of row.places){
    check(parts.has(p.support)&&sockets.get(p.pose)?.part===p.support,p.key+'.support')
    check(passages.has(p.passage),p.key+'.passage')
  }
  // The reproduced assets have fixed fittings. A different model key
  // may reorder these lists but cannot silently omit an authored fitting.
  for(const p of template.parts)check(parts.has(p.key),'parts.'+p.key)
  for(const s of template.sockets)check(sockets.has(s.key),'sockets.'+s.key)
  for(const p of template.places)check(places.has(p.key),'places.'+p.key)
  for(const w of template.wheels)check(wheels.has(w.key),'wheels.'+w.key)
  check(wheels.size===template.wheels.length&&places.size===template.places.length,'legacy capacity')
  return immutable(row)
}
