import {recipe} from './generated.ts'
import type {Finish} from './catalogue.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'

export type Meal='breakfast'|'lunch'|'dinner'
type Ware=keyof typeof recipe.settings
export function meal(minute:number):Meal{
  if(!Number.isInteger(minute)||minute<0||minute>=1440)throw Error('Invalid civil minute')
  return minute<300||minute>=1020?'dinner':minute<660?'breakfast':'lunch'
}
export function preset(f:Finish,m:Meal,self=false):Ware[]{
  if(f==='quick'||self&&f==='cafe')return []
  if(f==='pub')return m==='breakfast'?['coaster']:m==='lunch'?['coaster','napkin']:['coaster','napkin','fork','knife']
  if(f==='cafe')return m==='breakfast'?['saucer','napkin']:m==='lunch'?['napkin']:['saucer','napkin','spoon']
  return m==='breakfast'?['saucer','napkin','spoon']:m==='lunch'?['plate','fork','knife','tumbler']:
    ['plate','fork','knife','tumbler','spoon']
}
export function offsets(names:Ware[],round=false){
  const pair=names.includes('knife')&&names.includes('spoon')
  return names.map(name=>{
    switch(name){
      case 'plate':case 'saucer':return [round?-50:-40,0]
      case 'napkin':return round?[135,-35]:[-210,0]
      case 'tumbler':case 'coaster':return round?[140,102]:[200,110]
      case 'fork':return round?[pair?93:95,-35]:names.includes('plate')?[-210,0]:[115,-40]
      case 'knife':return round?[pair?127:130,-35]:[names.includes('fork')&&!names.includes('plate')?145:pair?115:130,-40]
      case 'spoon':return round?[pair?161:90,-35]:[pair?145:130,-40]
      default:return [0,0]
    }
  })
}
type Item={id:string,name:Ware|'serving',grams:number}
type State={key:string,revision:number,dirty:boolean,items:Item[],period?:Meal,pending?:Meal,order?:string}
export type Decision={key:string,producer:string,serial:number,actor:string,expected:number,
  op:'programme'|'reset'|'deliver'|'consume'|'lift'|'wipe',ids:string[],order?:string}
export type Owner={
  status:()=>{use:'empty'|'reserved'|'occupied',open:boolean,clear:boolean,finish:Finish,period:Meal,self?:boolean},
  stock:(id:string)=>Item|undefined,
  // The handler checks role, grip, access, order and sweep, then transfers the
  // specified units atomically. A declined or cancelled grip leaves no receipt.
  commit:(decision:Decision,after:State)=>boolean
}
type Receipt={terms:string,result:State}
export type Saved={places:State[],receipts:[string,Receipt][]}
export function serviceBook(saved?:Saved,changed:()=>void=()=>{},signal?:AbortSignal){
  const states=new Map(saved?.places.map(s=>[s.key,freeze(s)]))
  const receipts=new Map(saved?.receipts.map(([key,value])=>[key,freeze(value)] as const))
  const owners=new Map<string,Owner>()
  const listeners=new Set<(s:State,cause:Decision['op'])=>void>()
  function onService(fn:(s:State,cause:Decision['op'])=>void){
    signal?.throwIfAborted()
    listeners.add(fn)
    return ()=>listeners.delete(fn)
  }
  signal?.addEventListener('abort',()=>{owners.clear();listeners.clear()},{once:true})
  let busy=false
  function bindService(key:string,owner:Owner){
    signal?.throwIfAborted()
    if(!key||owners.has(key))throw Error('Duplicate service place')
    owners.set(key,owner)
    return ()=>{if(owners.get(key)===owner)owners.delete(key)}
  }
  function surface(key:string){
    const s:State=states.get(key)??{key,revision:0,dirty:false,items:[]}
    return freeze({...s,grams:s.items.reduce((n,i)=>n+i.grams,0),use:owners.get(key)?.status().use})
  }
  function service(d:Decision){
    if(signal?.aborted)return
    const k=JSON.stringify([d.producer,d.serial])
    const terms=JSON.stringify([d.key,d.actor,d.expected,d.op,d.ids,d.order]),prior=receipts.get(k)
    if(prior)return prior.terms===terms?prior.result:undefined
    const owner=owners.get(d.key)
    if(!owner||busy||!d.actor||!d.producer||!Number.isSafeInteger(d.serial)||d.serial<1||new Set(d.ids).size!==d.ids.length)return
    const s:State=structuredClone(states.get(d.key)??{key:d.key,revision:0,dirty:false,items:[]})
    if(s.revision!==d.expected)return
    const {use,clear,open,finish,period,self}=owner.status()
    if(!['breakfast','lunch','dinner'].includes(period)||!Object.hasOwn(recipe.finishes,finish))return
    const empty=use==='empty',id=d.ids[0]
    if(d.op!=='programme'&&(!open||!clear))return
    if(d.op==='reset'||d.op==='deliver'){
      const names:(Ware|'serving')[]=d.op==='reset'?preset(finish,period,self):['serving']
      if(d.op==='reset'?(!empty||s.dirty||s.items.length):(!d.order||s.dirty||s.order||use!=='occupied'||!s.period))return
      if(names.length!==d.ids.length)return
      for(const [j,key] of d.ids.entries()){
        const item=owner.stock(key)
        if(!item||item.id!==key||item.name!==names[j]||!Number.isSafeInteger(item.grams)||item.grams<=0||
          item.name!=='serving'&&item.grams!==recipe.settings[item.name][3]||
          [...states.values()].some(p=>p.items.some(i=>i.id===key)))return
        s.items.push({...item})
      }
      if(s.items.reduce((n,i)=>n+i.grams,0)>5000)return
      if(d.op==='reset'){s.period=period;delete s.pending}
      else s.order=d.order
    }else if(d.op==='lift'){
      if(d.ids.length!==1||!empty||s.order||!s.items.some(i=>i.id===id))return
      s.items=s.items.filter(i=>i.id!==id)
    }else if(d.op==='consume'){
      if(!s.order||s.order!==d.order||d.ids.length!==1||!s.items.some(i=>i.id===id&&i.name==='serving'))return
      s.items=s.items.filter(i=>i.id!==id);delete s.order;s.dirty=true
    }else if(d.op==='wipe'){
      if(!empty||s.items.length||d.ids.length)return
      s.dirty=false;delete s.period
    }else if(d.op==='programme'&&!d.ids.length)s.pending=period
    else return
    s.revision++
    busy=true
    try{
      if(!owner.commit(freeze(structuredClone(d)),freeze(s)))return
      states.set(s.key,s);receipts.set(k,freeze({terms,result:s}));changed()
      for(const fn of [...listeners])try{fn(s,d.op)}catch{/* independent observers */}
      return s
    }finally{busy=false}
  }
  return {bindService,onService,surface,service,save:():Saved=>({places:[...states.values()],receipts:[...receipts]})}
}
export function accepts(value:unknown):value is Saved{
  const data=value as Saved
  if(!Array.isArray(data?.places)||!Array.isArray(data.receipts))return false
  const valid=(s:State)=>!!s&&typeof s.key==='string'&&!!s.key&&Number.isSafeInteger(s.revision)&&s.revision>0&&
    typeof s.dirty==='boolean'&&[s.period,s.pending].every(m=>m===undefined||['breakfast','lunch','dinner'].includes(m))&&
    Array.isArray(s.items)&&s.items.every(i=>i&&typeof i.id==='string'&&i.id&&Number.isSafeInteger(i.grams)&&i.grams>0&&
      (i.name==='serving'||Object.hasOwn(recipe.settings,i.name)&&recipe.settings[i.name][3]===i.grams))&&
    s.items.reduce((n,i)=>n+i.grams,0)<=5000
  if(!data.places.every(valid)||!data.receipts.every(r=>Array.isArray(r)&&typeof r[0]==='string'&&
    typeof r[1]?.terms==='string'&&valid(r[1].result)))return false
  const ids=data.places.flatMap(p=>p.items.map(i=>i.id))
  return new Set(ids).size===ids.length&&new Set(data.places.map(p=>p.key)).size===data.places.length&&
    new Map(data.receipts).size===data.receipts.length
}
