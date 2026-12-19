import {validateRights,type Rights,type Credential} from './rights.ts'
export type Box=[number,number,number]
export type Bin={inside:Box,opening:Box,grams:number,volume:number,count:number,rotations?:number[],separate?:boolean}
export type Definition={kind:string,mass:number,size:Box,hands?:1|2,socket?:string,bins?:Record<string,Bin>,fixed?:boolean,use?:string,condition?:string,locks?:string[],credentials?:Credential[],closure?:"sealed"|"locked"|"openable",portions?:number,refill?:boolean,authorization?:string}
export type Place={parent:string,slot:string,position?:string}|{actor:string,slot:string}|{anchor:string,offsite:true}|{
  anchor:string,city:string,room:string,level:number,xyz:Box,q:number[],support?:string}
export type Unit=Rights&{id:string,owner:string,def:Definition,place:Place,revision:number,version:number,permitted?:string[]}
export const key=(...parts:(string|number)[])=>JSON.stringify(parts)
export function check(v:unknown,reason='invalid'):asserts v{if(!v)throw Error(reason)}
export const valid=(v:string)=>typeof v==='string'&&!!v.trim()&&!Object.hasOwn(Object.prototype,v)
export function integer(n:number,min=0){check(Number.isSafeInteger(n)&&n>=min,'range');return n}
export function freeze<T>(v:T):T{
  if(v&&typeof v==='object'&&!Object.isFrozen(v)){Object.freeze(v);for(const x of Object.values(v))freeze(x)}
  return v
}
export function volume(size:Box){
  check(Array.isArray(size)&&size.length===3)
  return size.reduce((p,n)=>integer(p*integer(n,1)),1)
}
export function bin(inside:Box,grams:number,count:number):Bin{return {inside,opening:inside,grams,count,volume:volume(inside)}}
const pocket=bin([170,100,35],500,2)
export const profiles=freeze<Record<string,Definition>>({
  wallet:{kind:'wallet',mass:120,size:[110,85,20],bins:{insert:bin([95,65,12],100,12)}},
  key:{kind:'key',mass:20,size:[60,25,5]},card:{kind:'card',mass:5,size:[86,54,1]},
  phone:{kind:'phone',mass:180,size:[150,75,10]},
  satchel:{kind:'satchel',mass:400,size:[340,260,120],socket:'shoulder',bins:{main:bin([300,220,100],5000,8)}},
  pack:{kind:'pack',mass:600,size:[450,300,180],socket:'back',bins:{main:bin([400,260,150],10000,12)}},
  books:{kind:'books',mass:1500,size:[250,190,70],hands:2},
  car:{kind:'car',mass:1500000,size:[4500,1800,1500]}
})
const rotations=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
function fits(b:Bin,size:Box){
  return rotations.some((axes,i)=>(!b.rotations||b.rotations.includes(i))&&
    axes.every((axis,j)=>size[axis]<=b.inside[j]&&size[axis]<=b.opening[j]))
}
type Load={mass:number,volume:number,count:number,free:number,remaining:number,slots:number}
export type View=Unit&{root:Place,path:string[],holder:string|null,gross:number,loads:Record<string,Load>,grip:number}
export function graph(units:Map<string,Unit>){
  const children=new Map<string,string[]>(),owners=new Map<string,string[]>(),holders=new Map<string,string[]>(),
    anchors=new Map<string,string[]>(),locks=new Map<string,string[]>(),views=new Map<string,View>()
  function add(index:Map<string,string[]>,k:string,id:string){
    const list=index.get(k)??[];list.push(id);index.set(k,list)
  }
  const order:string[]=[],positions=new Set<string>(),loads=new Map<string,Record<string,Load>>()
  function occupy(k:string){check(!positions.has(k),'occupied');positions.add(k)}
  function storage(parent:string,slot:string,b:Bin,u:Unit,gross:number){
    check(b&&fits(b,u.def.size),'size')
    const bins=loads.get(parent)??{}
    loads.set(parent,bins)
    const l=bins[slot]??={mass:0,volume:0,count:0,free:b.volume,remaining:b.grams,slots:b.count}
    l.mass=integer(l.mass+gross);l.volume=integer(l.volume+volume(u.def.size));l.count++
    l.free=b.volume-l.volume;l.remaining=b.grams-l.mass;l.slots=b.count-l.count
    check(l.free>=0&&l.remaining>=0&&l.slots>=0,'capacity')
  }
  for(const id of [...units.keys()].sort()){
    const u=units.get(id)!,d=u.def,p=u.place
    check(valid(u.owner)&&valid(d.kind)&&u.id===id)
    integer(u.revision);integer(u.version,1);integer(d.mass,1);volume(d.size)
    check(d.hands===undefined||d.hands===1||d.hands===2)
    for(const f of [d.socket,d.use,d.condition])check(f===undefined||valid(f))
    check(d.fixed===undefined||typeof d.fixed==='boolean')
    for(const [slot,b] of Object.entries(d.bins??{})){
      check(valid(slot));volume(b.inside);volume(b.opening);integer(b.count);integer(b.volume);integer(b.grams)
      check(!b.rotations||b.rotations.every(i=>integer(i)<6))
      const bins=loads.get(id)??{}
      bins[slot]={mass:0,volume:0,count:0,free:b.volume,remaining:b.grams,slots:b.count}
      loads.set(id,bins)
    }
    add(owners,u.owner,id)
    validateRights(u)
    for(const lock of new Set([...d.locks??[],...d.credentials?.map(c=>c.lock)??[]])){check(valid(lock));add(locks,lock,id)}
    check(Number('parent' in p)+Number('actor' in p)+Number('anchor' in p)===1)
    if('parent' in p){
      check(valid(p.slot)&&units.has(p.parent),'parent')
      add(children,p.parent,id)
    }else{
      order.push(id)
      if('actor' in p)check(valid(p.actor)&&valid(p.slot))
      else{
        check(valid(p.anchor))
        if('offsite' in p)check(p.offsite===true)
        else check(valid(p.city)&&valid(p.room)&&Number.isSafeInteger(p.level)&&p.xyz.length===3&&p.xyz.every(Number.isFinite)
          &&p.q.length===4&&p.q.every(Number.isFinite)&&Math.abs(Math.hypot(...p.q)-1)<1e-6)
      }
    }
  }
  // Each child has one parent. Anything unreachable from a root belongs to a cycle.
  for(const id of order){
    const u=units.get(id)!,p=u.place,parent='parent' in p?views.get(p.parent):undefined
    const root=parent?.root??p,holder='actor' in root?root.actor:null
    if(holder)add(holders,holder,id)
    if('anchor' in root)add(anchors,root.anchor,id)
    views.set(id,{...u,root,holder,path:parent?[parent.id,...parent.path]:[],gross:u.def.mass,loads:loads.get(id)??{},grip:0})
    for(const child of children.get(id)??[])order.push(child)
  }
  check(order.length===units.size,'cycle')
  const carried=new Map<string,number>()
  for(const id of order.reverse()){
    const u=views.get(id)!,p=u.place
    if('parent' in p){
      const parent=views.get(p.parent)!,b=parent.def.bins?.[p.slot]
      check(b,'slot')
      if(b.separate){check(p.position&&valid(p.position));occupy(key(p.parent,p.slot,p.position))}
      storage(p.parent,p.slot,b,u,u.gross)
      parent.gross=integer(parent.gross+u.gross)
    }else if('actor' in p){
      const {actor,slot}=p
      if(slot==='control'&&u.def.kind==='car'){
        occupy(key(actor,slot))
        freeze(u)
        continue
      }
      const total=integer((carried.get(actor)??0)+u.gross)
      check(total<=20000,'carried');carried.set(actor,total)
      if(slot==='pocket1'||slot==='pocket2')storage(key(actor),slot,pocket,u,u.gross)
      else{
        occupy(key(actor,slot))
        if(slot==='right'||slot==='left'){
          const length=Math.max(...u.def.size)
          check(length<=1200,'grip')
          u.grip=length>600||u.gross>5000||u.def.hands===2?2:1
          if(u.grip===2)occupy(key(actor,slot==='right'?'left':'right'))
        }else check(slot===u.def.socket,'socket')
      }
    }
    freeze(u)
  }
  return {views,children,owners,holders,anchors,locks,carried,loads}
}
