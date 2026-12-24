import {Grid,bounds,distSq,inRing,type Pt} from '../../geo.ts'
import type {Area,Campus,Line} from '../../data.ts'
import {fromCode,fromTag,isKind,tagged,type Kind} from './kinds.ts'

export type Source='forced'|'refined'|'room'|'face'|'row'|'area'|'bridge'|'code'
export type Feel=Readonly<{kind:Kind,source:Source,part:string|null,revision:number,ready:boolean}>
type Face={x:number,y:number,z:number,part:string,code:number,level:string,revision:number,material?:string}
type Indoors={l:{b:{ref?:string}}}
export type Contact={
  x:number,y?:number,z:number,level?:string,room?:Indoors|null,
  part?:string|null,code?:number,revision?:number,material?:string
  // A moving body may lose its contact for a few frames. Naming it lets
  // the last answer stand for up to a tenth of a second of its own time.
  body?:object,time?:number,moving?:boolean
}
export type Reader=(contact:Readonly<Contact>)=>{kind?:Kind}|undefined
export type Index={
  revision:number
  contactAt(x:number,z:number,y:number):Face|null
  groundAt(x:number,z:number,level?:string):Face|null
  deck(x:number,z:number):Face|null
}
type World={
  index:Index
  // The painted code. It throws while the map page is not loaded.
  surface(x:number,z:number):number
  // Height of the walking surface, for telling a deck from the bank below it.
  floor?(x:number,z:number,y:number):number
  data():Campus
  report?(message:string,error:unknown):void
}

const step=.35,near=.6,hold=.1,storey=3
const unclaimed=/^(lawn$|substrate-)/
function size(a:Area){
  let s=0
  for(const [i,p] of a.p.entries()){const q=a.p[(i+1)%a.p.length];s+=p[0]*q[1]-q[0]*p[1]}
  return Math.abs(s/2)
}
const inside=(x:number,z:number,a:Area)=>inRing(x,z,a.p)&&!a.holes?.some(h=>inRing(x,z,h))
function gap(x:number,z:number,l:Line){
  let d=Infinity
  for(let i=1;i<l.p.length;i++)d=Math.min(d,distSq(x,z,l.p[i-1] as Pt,l.p[i] as Pt))
  return Math.sqrt(d)
}

function survey(data:Campus){
  const areas=new Grid<{a:Area,size:number}>(32),gardens=new Grid<Area>(32),bridges=new Grid<Line>(32)
  for(const a of data.areas){
    if(tagged(a.surface))areas.addBox({a,size:size(a)},bounds(a.p))
    if(a.type==='garden')gardens.addBox(a,bounds(a.p))
  }
  for(const l of data.streets)if(l.bridge&&tagged(l.surface))bridges.addBox(l,bounds(l.p),l.w/2)
  return {
    areas:data.areas,streets:data.streets,
    area(x:number,z:number){
      let best:{a:Area,size:number}|undefined
      for(const e of areas.at(x,z)??[])if((!best||e.size<best.size)&&inside(x,z,e.a))best=e
      return best?.a
    },
    garden:(x:number,z:number)=>!!gardens.at(x,z)?.some(a=>inside(x,z,a)),
    bridge(x:number,z:number,sky:boolean){
      let best:Line|undefined,d=Infinity
      for(const l of bridges.at(x,z)??[]){
        const e=gap(x,z,l)
        if(!!l.sky===sky&&e<=l.w/2&&e<d){best=l;d=e}
      }
      return best
    }
  }
}

export function createResolver(world:World){
  const {index}=world
  let rows:ReturnType<typeof survey>|undefined,forced:Kind|undefined
  const readers:{owner:string,priority:number,reader:Reader}[]=[]
  let last=new WeakMap<object,{time:number,feel:Feel}>()
  function map(){
    const data=world.data()
    if(rows?.areas!==data.areas||rows.streets!==data.streets)rows=survey(data)
    return rows
  }
  function code(x:number,z:number){
    try{return world.surface(x,z)}catch{/* The page is still on its way. */}
  }
  function top(x:number,z:number,y:number){
    try{return world.floor?.(x,z,y)}catch{/* Same. */}
  }
  function locate({x,y,z,level,part,code,revision,material}:Contact):{face:Face|null,exact:boolean}{
    if(part&&code!==undefined&&revision===index.revision)
      return {face:{x,y:y??0,z,part,code,level:level??'ground',revision,material},exact:true}
    if(level&&level!=='ground')return {face:index.groundAt(x,z,level),exact:true}
    if(y===undefined){
      const deck=level?null:index.deck(x,z)
      return deck?{face:deck,exact:true}:{face:index.groundAt(x,z),exact:false}
    }
    const hit=index.contactAt(x,z,y)
    if(hit)return {face:hit,exact:true}
    const deck=index.deck(x,z)
    return deck&&Math.abs(deck.y-y)<=step?{face:deck,exact:true}:{face:index.groundAt(x,z),exact:false}
  }
  function bridge({x,y,z}:Contact,face:Face|null){
    const {bridge}=map()
    if(y!==undefined&&face&&y>face.y+storey)return bridge(x,z,true)??bridge(x,z,false)
    const line=bridge(x,z,false)
    if(!line||y===undefined)return line
    const deck=top(x,z,y)
    return deck!==undefined&&y<deck-step?undefined:line
  }
  function recent(c:Contact){
    const prior=c.body&&c.moving&&last.get(c.body)
    if(prior&&c.time!==undefined&&c.time>=prior.time&&c.time-prior.time<=hold)return prior.feel
  }
  function outdoors(c:Contact):Omit<Feel,'revision'>{
    const {x,y,z}=c,{face,exact}=locate(c)
    if(isKind(c.material))return {kind:c.material,source:'face',part:c.part??face?.part??null,ready:true}
    if(face&&exact&&isKind(face.material))return {kind:face.material,source:'face',part:face.part,ready:true}
    // Bridges are not in the painted index. The ground it reports there is
    // the bank or the default lawn below, so ask for the bridge first.
    if(!face||!exact||unclaimed.test(face.part)){
      const kind=fromTag(bridge(c,face)?.surface)
      // A foot over the gap between two planks is still on the same deck.
      const prior=recent(c)
      if(kind)return prior?.kind===kind?prior:{kind,source:'bridge',part:null,ready:true}
    }
    const painted=(part:string|null,n:number,survey:boolean):Omit<Feel,'revision'>=>{
      if(survey&&[1,2,7].includes(n)){
        const kind=fromTag(map().area(x,z)?.surface,n)
        if(kind)return {kind,source:'area',part,ready:true}
      }
      return {kind:fromCode(n,n===2&&map().garden(x,z)),source:'code',part,ready:true}
    }
    if(face&&(exact||y===undefined||Math.abs(face.y-y)<=near)){
      const [,name,i]=/^(line|area|patch)-(\d+)$/.exec(face.part)??[]
      if(!name)return painted(face.part,face.code,face.part.startsWith('survey-'))
      const data=world.data(),row={line:data.streets,area:data.areas,patch:data.streetPlan?.patches}[name]?.[Number(i)]
      const kind=fromTag(row?.surface,face.code)
      return kind?{kind,source:'row',part:face.part,ready:true}:painted(face.part,face.code,false)
    }
    const prior=recent(c)
    if(prior)return prior
    // Raised structures have no entry in the painted index either.
    if(face)return {kind:'concrete',source:'code',part:null,ready:true}
    const n=code(x,z)
    if(n!==undefined)return painted(null,n,true)
    const kind=fromTag(map().area(x,z)?.surface)
    return {kind:kind??'concrete',source:kind?'area':'code',part:null,ready:false}
  }
  function refined(c:Contact){
    for(const r of readers.slice()){
      try{
        const kind=r.reader(c)?.kind
        if(isKind(kind))return kind
      }catch(error){
        const i=readers.indexOf(r)
        if(i>=0)readers.splice(i,1)
        world.report?.('Removed ground reader '+r.owner,error)
      }
    }
  }
  return {
    at(contact:Contact):Feel{
      const c=Object.freeze({...contact}),revision=index.revision
      const make=(f:Omit<Feel,'revision'>):Feel=>Object.freeze({kind:f.kind,source:f.source,part:f.part,revision,ready:f.ready})
      const part=c.part??null
      if(forced)return make({kind:forced,source:'forced',part,ready:true})
      const valid=Number.isFinite(c.x)&&Number.isFinite(c.z)&&(c.y===undefined||Number.isFinite(c.y))
      const replaced=valid?refined(c):undefined
      if(replaced)return make({kind:replaced,source:'refined',part,ready:true})
      if(c.room)return make(isKind(c.material)?{kind:c.material,source:'face',part,ready:true}:
        {kind:c.room.l.b.ref==='LIB'?'carpet':'tile',source:'room',part,ready:true})
      if(!valid)return make({kind:'concrete',source:'code',part:null,ready:false})
      const feel=outdoors(c)
      if(c.body&&c.time!==undefined&&feel!==last.get(c.body)?.feel){
        const kept=make(feel)
        last.set(c.body,{time:c.time,feel:kept})
        return kept
      }
      return make(feel)
    },
    force(kind?:Kind){forced=kind},
    refine(owner:string,priority:number,reader:Reader){
      if(!owner||!Number.isFinite(priority)||typeof reader!=='function'||readers.some(r=>r.owner===owner))
        throw Error('Invalid ground reader '+owner)
      const entry={owner,priority,reader}
      readers.push(entry)
      readers.sort((a,b)=>b.priority-a.priority||(a.owner<b.owner?-1:1))
      return ()=>{const i=readers.indexOf(entry);if(i>=0)readers.splice(i,1)}
    },
    stop(){forced=undefined;readers.length=0;rows=undefined;last=new WeakMap()}
  }
}
export type Resolver=ReturnType<typeof createResolver>
