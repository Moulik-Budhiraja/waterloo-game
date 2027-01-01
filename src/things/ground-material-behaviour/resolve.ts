import {Grid,bounds,distSq,inRing,type Pt} from '../../geo.ts'
import type {Area,Campus,Line} from '../../data.ts'
import {fromCode,fromTag,isKind,tagged,type Kind} from './kinds.ts'
import {clamp,combine,dry,type Condition,type Numbers} from './feel.ts'
import type {Room} from '../../room.ts'
import {roomPoint} from '../environment-state/geometry.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'

export type Source='forced'|'refined'|'room'|'face'|'row'|'area'|'bridge'|'code'
type Name={kind:Kind,source:Source,part:string|null,ready:boolean}
type Normal=Readonly<{x:number,y:number,z:number}>
// `code` is the painted ground class and `normal` the slope of the face. Both
// are null where the map gives none.
export type Feel=Readonly<Name&Numbers&{revision:number,code:number|null,normal:Normal|null}>
type Face={x:number,y:number,z:number,part:string,code:number,level:string,revision:number,material?:string,normal?:Normal}
type Indoors={l:{b:{ref?:string}}}
// Where the weather is read. Bridges and raised structures have a level of
// their own, so they never share the film of the bank below them.
export type Place={x:number,y:number,z:number,level:string,part?:string,code?:number,normal?:Normal,room?:Indoors}
type Found=Name&{level?:string,code?:number,normal?:Normal}
export type Contact={
  x:number,y?:number,z:number,level?:string,room?:Indoors|null,
  part?:string|null,code?:number,revision?:number,material?:string,normal?:Normal
  // A moving body may lose its contact for a few frames. Naming it lets
  // the last answer stand for up to a tenth of a second of its own time.
  body?:object,time?:number,moving?:boolean
}
// The row of the highest priority reader that answers is used whole. What it
// leaves out stays with the map. `soft` is 0 to 1. `drag` replaces the added
// rolling drag of the bare ground.
export type Refinement={kind?:Kind,soft?:number,drag?:number}
export type Reader=(contact:Readonly<Contact>)=>Refinement|undefined
export type Index={
  revision:number
  contactAt(x:number,z:number,y:number):Face|null
  groundAt(x:number,z:number,level?:string):Face|null
  deck(x:number,z:number):Face|null
}
type Weather=Pick<SurfaceWeather,'traction'>
// Everything that walks, rolls or slides reads its weather here, in rooms and
// on decks and bridges too.
export const weatherAt=(weather:Weather)=>({x,y,z,room,level,normal,...at}:Place):Condition|null=>{
  if(room)return weather.traction({...roomPoint({x,y,z},room as unknown as Room),normal})
  if(level==='ground'&&normal&&at.part)return weather.traction({x,y,z,level,normal,...at})
  const cell=level+'/'+Math.floor(2*x)+'/'+Math.floor(2*z)
  return weather.traction({x,y,z,level,normal,...at,...(level.startsWith('deck')?{}:{surface:cell})})
}
type World={
  index:Index
  // The painted code. It throws while the map page is not loaded.
  surface(x:number,z:number):number
  // Height of the walking surface, for telling a deck from the bank below it.
  floor?(x:number,z:number,y:number):number
  data():Campus
  // Null or a throw means the weather cannot say, and the ground counts as dry.
  weather?(place:Place):Condition|null
  report?(message:string,error:unknown):void
}

const step=.35,near=.6,hold=.1,storey=3,water=6
const up:Normal=Object.freeze({x:0,y:1,z:0})
const share=(n:unknown):n is number=>typeof n==='number'&&n>=0&&n<=1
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
  let rows:ReturnType<typeof survey>|undefined,forced:Kind|undefined,dull=false
  const readers:{owner:string,priority:number,reader:Reader}[]=[]
  let last=new WeakMap<object,{time:number,found:Found}>()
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
  function locate({x,y,z,level,part,code,revision,material,normal}:Contact):{face:Face|null,exact:boolean}{
    if(part&&code!==undefined&&revision===index.revision)
      return {face:{x,y:y??0,z,part,code,level:level??'ground',revision,material,normal},exact:true}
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
    if(prior&&c.time!==undefined&&c.time>=prior.time&&c.time-prior.time<=hold)return prior.found
  }
  function outdoors(c:Contact):Found{
    const {x,y,z}=c,{face,exact}=locate(c)
    const on=face?{level:face.level,code:face.code,normal:face.normal}:{level:'ground'}
    if(isKind(c.material))return {kind:c.material,source:'face',part:c.part??face?.part??null,ready:true,...on}
    if(face&&exact&&isKind(face.material))return {kind:face.material,source:'face',part:face.part,ready:true,...on}
    // Bridges are not in the painted index. The ground it reports there is
    // the bank or the default lawn below, so ask for the bridge first.
    if(!face||!exact||unclaimed.test(face.part)){
      const kind=fromTag(bridge(c,face)?.surface)
      // A foot over the gap between two planks is still on the same deck.
      const prior=recent(c)
      if(kind)return prior?.kind===kind?prior:{kind,source:'bridge',part:null,ready:true,level:'bridge'}
    }
    const painted=(part:string|null,n:number,survey:boolean):Found=>{
      const at={...on,code:n}
      if(survey&&[1,2,7].includes(n)){
        const kind=fromTag(map().area(x,z)?.surface,n)
        if(kind)return {kind,source:'area',part,ready:true,...at}
      }
      return {kind:fromCode(n,n===2&&map().garden(x,z)),source:'code',part,ready:true,...at}
    }
    if(face&&(exact||y===undefined||Math.abs(face.y-y)<=near)){
      const [,name,i]=/^(line|area|patch)-(\d+)$/.exec(face.part)??[]
      if(!name)return painted(face.part,face.code,face.part.startsWith('survey-'))
      const data=world.data(),row={line:data.streets,area:data.areas,patch:data.streetPlan?.patches}[name]?.[Number(i)]
      const kind=fromTag(row?.surface,face.code)
      return kind?{kind,source:'row',part:face.part,ready:true,...on}:painted(face.part,face.code,false)
    }
    const prior=recent(c)
    if(prior)return prior
    // Raised structures have no entry in the painted index either.
    if(face)return {kind:'concrete',source:'code',part:null,ready:true,level:'raised'}
    const n=code(x,z)
    if(n!==undefined)return painted(null,n,true)
    const kind=fromTag(map().area(x,z)?.surface)
    return {kind:kind??'concrete',source:kind?'area':'code',part:null,ready:false}
  }
  function refined(c:Contact){
    for(const r of readers.slice()){
      try{
        const {kind,soft,drag}=r.reader(c)??{}
        const row={kind:isKind(kind)?kind:undefined,soft:share(soft)?soft:undefined,drag:share(drag)?drag:undefined}
        if(Object.values(row).some(v=>v!==undefined))return row
      }catch(error){
        const i=readers.indexOf(r)
        if(i>=0)readers.splice(i,1)
        world.report?.('Removed ground reader '+r.owner,error)
      }
    }
  }
  function condition(c:Contact,found:Found):Condition|undefined{
    if(!world.weather)return dry
    const {x,z}=c,{level='ground',code,normal}=found
    try{
      const y=c.y??(c.room?undefined:index.groundAt(x,z,level)?.y)??top(x,z,0)??0
      const read=world.weather(c.room?{x,y,z,level:'room',normal:up,room:c.room}:
        {x,y,z,level,code,part:found.part??undefined,normal:normal??(level==='ground'&&found.part?undefined:up)})
      if(!read||![read.wetness,read.snowDepthM,read.ice].every(Number.isFinite))return
      dull=false
      const ice=clamp(read.ice)
      // Open water soaks the ground and melts snow. Ice closes it over.
      return c.room||level!=='ground'||code!==water?read:
        {wetness:1+(read.wetness-1)*ice,snowDepthM:read.snowDepthM*ice,ice,celsius:read.celsius}
    }catch(error){
      if(!dull)world.report?.('No weather at the ground',error)
      dull=true
    }
  }
  function find(c:Contact):Found{
    if(!c.room)return outdoors(c)
    const part=c.part??null
    return isKind(c.material)?{kind:c.material,source:'face',part,ready:true}:
      {kind:c.room.l.b.ref==='LIB'?'carpet':'tile',source:'room',part,ready:true}
  }
  return {
    at(contact:Contact):Feel{
      const c=Object.freeze({...contact}),revision=index.revision
      const valid=Number.isFinite(c.x)&&Number.isFinite(c.z)&&(c.y===undefined||Number.isFinite(c.y))
      const found:Found=valid?find(c):{kind:'concrete',source:'code',part:null,ready:false}
      if(valid&&!c.room&&c.body&&c.time!==undefined&&found!==last.get(c.body)?.found)last.set(c.body,{time:c.time,found})
      const own=valid&&!forced?refined(c):undefined
      const weather=valid?condition(c,found):undefined
      const [kind,source]:[Kind,Source]=forced?[forced,'forced']:own?.kind?[own.kind,'refined']:[found.kind,found.source]
      return Object.freeze({kind,source,part:found.part,revision,code:found.code??null,
        normal:found.normal?Object.freeze({x:found.normal.x,y:found.normal.y,z:found.normal.z}):null,
        ready:(found.ready||source==='forced'||source==='refined')&&!!weather,
        ...combine(kind,weather??dry,own)})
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
    stop(){forced=undefined;readers.length=0;rows=undefined;last=new WeakMap();dull=false}
  }
}
export type Resolver=ReturnType<typeof createResolver>
