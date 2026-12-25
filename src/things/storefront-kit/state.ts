import {key,panes} from './index.ts'
export type State='intact'|'marked'|'cracked'|'missing'|'detached'|'repaired'
type Change={id:string,state:State,paper:boolean,serial:number,receipt:string}
type Snapshot={key:string,revision:number,changes:Change[]}
const count=(v:number)=>Number.isSafeInteger(v)&&v>=0
export function accepts(value:unknown):value is Snapshot{
  const s=value as Snapshot
  return !!s&&s.key===key&&count(s.revision)&&Array.isArray(s.changes)&&
    new Set(s.changes.map(c=>c?.id)).size===s.changes.length&&s.changes.every(c=>c&&
      (panes.some(p=>p.id===c.id)||c.id==='hood')&&typeof c.paper==='boolean'&&typeof c.receipt==='string'&&
      count(c.serial)&&['intact','marked','cracked','missing','detached','repaired'].includes(c.state))
}
export function conditions(saved?:Snapshot){
  const rows=new Map(saved?.changes.map(c=>[c.id,structuredClone(c)]))
  let revision=saved?.revision??0
  function apply(next:number,id:string,patch:{state?:State,paper?:boolean,receipt?:string,approved?:boolean,occupied?:boolean}){
    if(!count(next)||next<=revision)return false
    const prior=rows.get(id)??{id,state:'intact',paper:false,serial:0,receipt:''}
    const state=patch.state??prior.state,repair=state==='repaired'&&patch.state!==undefined
    if(repair&&(!patch.approved||patch.occupied!==false)||!repair&&
       (prior.state==='missing'||prior.state==='detached')||
       state==='detached'&&(!patch.receipt||patch.receipt===prior.receipt))return false
    const row={id,state,paper:repair||state==='missing'||state==='detached'?false:patch.paper??prior.paper,
      serial:prior.serial+Number(repair),receipt:patch.receipt??prior.receipt}
    if(!accepts({key,revision:next,changes:[row]}))throw Error('Invalid storefront change')
    rows.set(id,row);revision=next
    return true
  }
  return {apply,read:(id:string)=>rows.get(id),save:()=>({key,revision,changes:structuredClone([...rows.values()])})}
}

type Load<T>=(signal:AbortSignal)=>Promise<T>
type Timer=(fn:()=>void,ms:number)=>()=>void
const later:Timer=(fn,ms)=>{const t=setTimeout(fn,ms);return ()=>clearTimeout(t)}
// No outstanding timers or late attachment after a superseding request.
export function staging<T extends {release():void}>(publish:(type:string,error?:unknown)=>void,timer:Timer=later){
  let current:T|undefined,cancel=()=>{},generation=0
  function start(load:Load<T>){
    cancel()
    let committed:T|undefined,active=true,abort=()=>{},clear=()=>{}
    let settle:(ok:boolean)=>void
    const ready=new Promise<boolean>(resolve=>{settle=resolve})
    function stop(){
      if(!active)return
      active=false;clear();abort();settle(false)
    }
    cancel=stop
    function attempt(retry:boolean){
      const controller=new AbortController()
      abort=()=>controller.abort()
      clear=timer(()=>{
        if(!active)return
        abort()
        if(!retry)clear=timer(()=>attempt(true),2000)
        else {stop();publish('storefrontFailed',key+' geometry timeout')}
      },8000)
      Promise.resolve().then(()=>controller.signal.aborted?undefined:load(controller.signal)).then(value=>{
        if(!value)return
        if(!active||controller.signal.aborted){value.release();return}
        active=false;clear()
        const old=current
        committed=value;current=value;generation++;old?.release();settle(true);publish('storefrontReady')
      },error=>{
        if(!active||controller.signal.aborted)return
        stop();publish('storefrontFailed',error)
      })
    }
    attempt(false)
    return {ready,release(){
      if(active)stop()
      else if(committed&&current===committed){
        current.release();current=undefined;publish('storefrontRemoved')
      }
    }}
  }
  function dispose(){
    cancel()
    if(current){current.release();current=undefined;publish('storefrontRemoved')}
  }
  return {start,stop:()=>cancel(),dispose,inspect:()=>({generation,current})}
}
