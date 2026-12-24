import type {Reference} from '../localized-text-system/index.ts'
import {marks,type Mark} from './actions.ts'

export const controlRoles=['vertical','sprint','steering','pedal','auxiliary','annotation'] as const
export type ControlRole=typeof controlRoles[number]
// Transport replaces the foot controls while its steering is active. Body controls come before extensions.
export type ControlMode='transport'|'body'|'extension'
// The play cell that a control takes. Two controls never share one.
export type Cell='stick'|'jump'|'sprint'|'auxiliary'
export type Press=Readonly<{phase:'down'|'change'|'up'|'cancel',device:string,pointer:string,x?:number,y?:number}>
export type ControlInput=Readonly<{device:string,pointer:string,serial:number,role:ControlRole,revision:number,
  phase:Press['phase'],pressed:boolean,x:number,y:number}>
export type ControlDefinition=Readonly<{
  id:string,role:ControlRole,mode:ControlMode,name:Reference,short?:Reference,mark:Mark,
  // The input that already does this without touch, such as Space.
  binding:string,
  pedal?:'throttle'|'brake',
  // An annotation dresses the resolver's own winner and has no input.
  verb?:string,provider?:string,
  // A promise keeps the control busy until it settles.
  input?:(e:ControlInput)=>unknown
}>
// A changed target or changed terms end a press. Changed words do not.
export type ControlState=Readonly<{active:boolean,enabled:boolean,reason?:Reference,target?:string,terms?:string,progress?:number}>
export type ControlHandle=Readonly<{
  publish(revision:number,state:ControlState):boolean,clear(revision:number):boolean,remove():boolean}>
export type Control={readonly key:string,readonly owner:string,readonly def:ControlDefinition,
  readonly revision:number,readonly state?:ControlState,readonly busy:boolean}
type Entry={key:string,owner:string,def:ControlDefinition,revision:number,state?:ControlState,busy:boolean,pending?:symbol}
type Held={entry:Entry,serial:number,revision:number,device:string,pointer:string}
export type Hooks={
  // Undefined when the reference has no words of its own.
  say:(r:Reference)=>string|undefined,
  changed:(reason:string)=>void,
  // The control ended a press itself, so its finger has to let go.
  dropped:(cell:Cell)=>void,
  unavailable:(reason?:Reference)=>void
}
const modes:readonly ControlMode[]=['transport','body','extension']
const named=(s:unknown):s is string=>typeof s==='string'&&s.trim().length>0
const ascii=(a:string,b:string)=>a<b?-1:a>b?1:0

export function createControls({say,changed,dropped,unavailable}:Hooks){
  const entries=new Map<string,Entry>(),held=new Map<Cell,Held>()
  let cells:Partial<Record<Cell,Entry>>={},extras:Entry[]=[],driving=false
  let chosen:string|undefined,serial=0,stopped=false

  const plain=(r:Reference|undefined)=>{
    try{const s=r&&say(r);return named(s)&&!/<[a-z!/]/i.test(s)}catch{return false}
  }
  function check(owner:string,d:ControlDefinition){
    const note=d.role==='annotation',vehicle=d.role==='steering'||d.role==='pedal'
    if(!named(owner)||!named(d.id)||!controlRoles.includes(d.role)||!modes.includes(d.mode)||!named(d.binding)||
      typeof d.mark!=='string'||!Object.hasOwn(marks,d.mark)||!plain(d.name)||d.short!==undefined&&!plain(d.short)||
      vehicle&&d.mode!=='transport'||(d.role==='pedal')!==(d.pedal==='throttle'||d.pedal==='brake')||
      note!==named(d.verb)||d.provider!==undefined&&!(note&&named(d.provider))||note===(typeof d.input==='function'))
      throw Error('Invalid touch control')
  }
  function checked(s:ControlState):ControlState|undefined{
    if(!s||typeof s!=='object')return
    const {active,enabled,reason,target,terms,progress}=s
    if(typeof active!=='boolean'||typeof enabled!=='boolean'||reason!==undefined&&!plain(reason)||
      [target,terms].some(v=>v!==undefined&&typeof v!=='string')||
      progress!==undefined&&!(Number.isFinite(progress)&&progress>=0&&progress<=1))return
    return Object.freeze({active,enabled,reason,target,terms,progress})
  }
  const live=()=>[...entries.values()].filter(e=>e.state?.active)
    .sort((a,b)=>modes.indexOf(a.def.mode)-modes.indexOf(b.def.mode)||ascii(a.owner,b.owner)||ascii(a.def.id,b.def.id))

  function assign(){
    const all=live(),wheel=all.find(e=>e.def.role==='steering')
    driving=!!wheel
    const fits=all.filter(e=>wheel?e.def.mode==='extension'||e.owner===wheel.owner&&e.def.mode==='transport':e.def.mode!=='transport')
    // The feet are busy in a vehicle, so only its own controls may take their cells.
    const first=(role:ControlRole,pedal?:string)=>fits.find(e=>e.def.role===role&&e.def.pedal===pedal&&(!wheel||e.def.mode==='transport'))
    const brake=first('pedal','brake')
    extras=brake?[]:fits.filter(e=>e.def.role==='auxiliary')
    if(chosen!==undefined&&!extras.some(e=>e.key===chosen))chosen=undefined
    const keep=chosen??held.get('auxiliary')?.entry.key
    cells={stick:wheel,jump:first('vertical'),sprint:wheel?first('pedal','throttle'):first('sprint'),
      auxiliary:brake??extras.find(e=>e.key===keep)??extras[0]}
    for(const [cell,h] of [...held])if(cells[cell]!==h.entry)cancel(cell)
  }
  function send(h:Held,press:Press){
    const {entry}=h,down=press.phase==='down'||press.phase==='change'
    let result:unknown
    try{
      result=entry.def.input!(Object.freeze({device:h.device,pointer:h.pointer,serial:h.serial,role:entry.def.role,revision:h.revision,
        phase:press.phase,pressed:down,x:press.x??0,y:press.y??0}))
    }catch{fail(entry);return}
    if(!result||typeof (result as Promise<unknown>).then!=='function')return
    const pending=entry.pending=Symbol()
    entry.busy=true
    const settle=(failed:boolean)=>{
      if(stopped||entries.get(entry.key)!==entry||entry.pending!==pending)return
      entry.busy=false
      if(failed)unavailable(entry.state?.reason)
      changed('result')
    }
    ;(result as Promise<unknown>).then(()=>settle(false),()=>settle(true))
  }
  function cancel(cell:Cell){
    const h=held.get(cell)
    if(!h)return
    held.delete(cell)
    send(h,{phase:'cancel',device:h.device,pointer:h.pointer})
    dropped(cell)
  }
  function drop(entry:Entry){for(const [cell,h] of [...held])if(h.entry===entry)cancel(cell)}
  // A client that throws loses its control, after one cancellation if it was pressed.
  function fail(entry:Entry){
    if(entries.get(entry.key)!==entry)return
    entries.delete(entry.key)
    drop(entry);assign();unavailable(entry.state?.reason);changed('failure')
  }
  function register(owner:string,definition:ControlDefinition):ControlHandle{
    if(stopped||!definition)throw Error('Invalid touch control')
    const def=Object.freeze({...definition})
    check(owner,def)
    const key=JSON.stringify([owner,def.id])
    if(entries.has(key))throw Error('Duplicate touch control '+key)
    const entry:Entry={key,owner,def,revision:-1,busy:false}
    entries.set(key,entry)
    const accepts=(r:number)=>!stopped&&entries.get(key)===entry&&Number.isSafeInteger(r)&&r>entry.revision
    function put(revision:number,state?:ControlState){
      const old=entry.state
      entry.revision=revision;entry.state=state
      if(old&&(!state?.active||!state.enabled||state.target!==old.target||state.terms!==old.terms))drop(entry)
      assign()
      changed(state?'publish':'clear')
      return true
    }
    return Object.freeze({
      publish(revision:number,state:ControlState){
        const next=accepts(revision)?checked(state):undefined
        return !!next&&put(revision,next)
      },
      clear:(revision:number)=>accepts(revision)&&put(revision),
      remove(){
        if(entries.get(key)!==entry)return false
        drop(entry)
        // The cancellation may already have failed and removed it.
        if(entries.get(key)===entry){entries.delete(key);assign();changed('remove')}
        return true
      }
    })
  }
  return {
    register,
    cell:(cell:Cell):Control|undefined=>cells[cell],
    extras:():readonly Control[]=>extras,
    get driving(){return driving},
    ready(cell:Cell){const e=cells[cell];return !!e&&e.state!.enabled&&!e.busy},
    refuse(cell:Cell){const e=cells[cell];if(e&&!e.busy)unavailable(e.state!.reason)},
    // One stream for each cell. A press stays with the control that received its down.
    input(cell:Cell,press:Press){
      if(stopped)return
      if(press.phase==='down'){
        const entry=cells[cell]
        if(!entry||held.has(cell)||!entry.state!.enabled||entry.busy)return
        const h={entry,serial:++serial,revision:entry.revision,device:press.device,pointer:press.pointer}
        held.set(cell,h);send(h,press)
        return
      }
      const h=held.get(cell)
      if(!h||h.pointer!==press.pointer)return
      if(press.phase!=='change')held.delete(cell)
      send(h,press)
      // The extra button waits for the finger before it returns to the first action.
      if(cell==='auxiliary'&&press.phase!=='change'){assign();changed('release')}
    },
    // Moves a control into the extra button and uses nothing.
    select(key:string){
      if(stopped||!extras.some(e=>e.key===key))return false
      chosen=key;assign();changed('select')
      return true
    },
    annotation(provider:string,verb:string){
      return live().find(({def:d})=>d.role==='annotation'&&d.verb===verb&&(d.provider===undefined||d.provider===provider))?.def
    },
    stop(){
      if(stopped)return
      for(const cell of [...held.keys()])cancel(cell)
      stopped=true
      entries.clear();cells={};extras=[];driving=false;chosen=undefined
    }
  }
}
