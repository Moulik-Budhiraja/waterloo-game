import {buses,type AudioService,type Bus} from '../audio-system/index.ts'
import {silverLevel} from '../../park-lake-plan.ts'
import {ref,type TextService} from '../localized-text-system/index.ts'

export const channels=['master',...buses] as const
export type Channel=typeof channels[number]
export type Row={percent:number,muted:boolean}
export type Levels=Record<Channel,Row>
export type Patch=Partial<Levels>
export type Change='applied'|'unchanged'|'rejected'
export type Preview={confirm():Change,cancel():Change}
export type Facts={indoors:boolean,car:boolean,call:boolean,underwater:boolean,menu:boolean,paused:boolean}

export function defaults():Levels{
  return Object.fromEntries(channels.map(name=>[name,{percent:100,muted:false}])) as Levels
}
function plain(value:unknown):value is Record<string,unknown>{
  return !!value&&typeof value==='object'&&Object.getPrototypeOf(value)===Object.prototype&&
    Reflect.ownKeys(value).every(k=>typeof k==='string'&&Object.prototype.propertyIsEnumerable.call(value,k)&&
      'value' in Object.getOwnPropertyDescriptor(value,k)!)
}
function valid(input:unknown):input is Patch{
  return plain(input)&&Object.entries(input).every(([name,r])=>channels.includes(name as Channel)&&
    plain(r)&&Object.keys(r).length===2&&Object.hasOwn(r,'muted')&&Object.hasOwn(r,'percent')&&
    typeof r.muted==='boolean'&&typeof r.percent==='number'&&
    Number.isInteger(r.percent)&&r.percent>=0&&r.percent<=100)
}
export function accepts(input:unknown):input is Levels{
  return valid(input)&&Object.keys(input).length===channels.length
}
export const submerged=(swimming:boolean,ear:number)=>swimming&&ear<silverLevel
export const gain=({percent,muted}:Row)=>muted?0:(percent/100)**2
const same=(a:Levels,b:Levels)=>channels.every(k=>a[k].percent===b[k].percent&&a[k].muted===b[k].muted)

const flags=['indoors','car','call','underwater','menu','paused'] as const
const rows=[
  [1,1,1,1,1,1,.5],
  [1,.8,.4,1,1,1,1],
  [1,.8,.6,.5,.5,1,.6],
  [.5,.5,.4,.5,.25,1,.25],
  [1,.6,.5,.6,.6,1,.5],
  [0,0,0,0,0,0,0]
]
export const maskOf=(facts:Facts)=>flags.reduce((mask,k,i)=>facts[k]?mask|(1<<i):mask,0)
export const factsOf=(mask:number)=>Object.fromEntries(flags.map((k,i)=>[k,!!(mask&(1<<i))])) as Facts
const table=Array.from({length:64},(_,mask)=>Object.freeze(Object.fromEntries(buses.map((bus,i)=>
  [bus,rows.reduce((level,row,j)=>mask&(1<<j)?Math.min(level,row[i]):level,1)])) as Record<Bus,number>))
export const resolve=(facts:Facts)=>table[maskOf(facts)]
export type Snapshot=ReturnType<Mix['read']>

// Keep the user transaction independent of room, gate and device changes.
// Only the spatial service owns nodes, voices and audio-clock automation.
export class Mix {
  private audio:AudioService
  private checkpoint:()=>void
  private text:TextService
  private committed:Levels
  private draft?:Levels
  private revision=0
  private mask=0
  private stopped=false
  private listeners=new Set<(state:Snapshot)=>void>()
  private notifying=false
  private queue:(()=>void)[]=[]
  constructor(audio:AudioService,text:TextService,saved:unknown,checkpoint:()=>void,facts:Facts){
    this.audio=audio
    this.text=text
    this.checkpoint=checkpoint
    this.committed=accepts(saved)?structuredClone(saved):defaults()
    this.mask=maskOf(facts)
    this.apply()
  }
  private apply(){
    const levels=this.draft??this.committed,policy=table[this.mask]
    this.audio.batchLevels(()=>{
      this.audio.setMaster(gain(levels.master))
      for(const bus of buses)this.audio.setBus(bus,gain(levels[bus]),policy[bus],1)
    })
  }
  private changed(){
    this.notifying=true
    try{
      this.apply()
      for(const fn of [...this.listeners]){
        if(this.listeners.has(fn))try{fn(this.read())}catch{}
      }
    }finally{this.notifying=false}
    while(this.queue.length)this.queue.shift()!()
  }
  sample(facts:Facts){
    const mask=maskOf(facts)
    if(this.stopped)return
    // Queue both edges of a short interruption, even if the second one
    // currently matches the snapshot being delivered.
    if(this.notifying){this.queue.push(()=>this.sample(factsOf(mask)));return}
    if(mask===this.mask)return
    this.mask=mask
    this.changed()
  }
  save(){return structuredClone(this.committed)}
  read(){
    return {committed:this.save(),preview:structuredClone(this.draft??this.committed),revision:this.revision,
      flags:factsOf(this.mask),mask:this.mask,factors:this.audio.levels(),budget:48,counts:this.audio.stats()}
  }
  subscribe(fn:(state:Snapshot)=>void){
    if(!this.stopped)this.listeners.add(fn)
    return ()=>this.listeners.delete(fn)
  }
  configure(patch:Patch,revision=this.revision):Change{
    if(this.stopped||revision!==this.revision||!valid(patch))return 'rejected'
    const copy=structuredClone(patch)
    const next={...this.committed,...copy}
    const change=!same(next,this.committed)
    if(this.notifying){
      this.queue.push(()=>this.configure(copy,revision))
      return change?'applied':'unchanged'
    }
    const preview=this.draft
    this.draft=undefined
    if(change){
      this.committed=next
      this.revision++
      this.checkpoint()
    }
    if(change||preview&&!same(preview,next))this.changed()
    return change?'applied':'unchanged'
  }
  reset(){return this.configure(defaults())}
  preview(patch:Patch,revision=this.revision):Preview|undefined{
    if(this.stopped||revision!==this.revision||!valid(patch))return
    const draft={...this.committed,...structuredClone(patch)}
    const install=()=>{
      if(this.stopped||revision!==this.revision)return
      const different=!same(this.draft??this.committed,draft)
      this.draft=draft
      if(different)this.changed()
    }
    if(this.notifying)this.queue.push(install)
    else install()
    const finish=(commit:boolean):Change=>{
      if(this.stopped||this.draft!==draft||revision!==this.revision)return 'rejected'
      if(!this.notifying)return this.configure(commit?draft:{},revision)
      // Recheck identity at execution. A preceding queued edit may have
      // replaced the preview without changing the committed revision.
      this.queue.push(()=>finish(commit))
      return commit&&!same(draft,this.committed)?'applied':'unchanged'
    }
    return {confirm:()=>finish(true),cancel:()=>finish(false)}
  }
  settings(){
    const text=this.text,revision=this.revision
    const levels=this.draft??this.committed
    return {
      revision,
      title:text.resolve(ref('audio-mix-and-priorities.menu.title')).text,
      mute:text.resolve(ref('audio-mix-and-priorities.menu.mute')).text,
      resetTitle:text.resolve(ref('audio-mix-and-priorities.menu.reset')).text,
      rows:channels.map(key=>{
        const value=levels[key]
        const name=text.resolve(ref(`audio-mix-and-priorities.level.${key}`)).text
        return {key,name,...value,display:text.format('percent',value.percent/100),
          muteName:text.resolve(ref('audio-mix-and-priorities.menu.switch',{name:{literal:name}})).text,
          preview:(percent:number)=>this.preview({[key]:{...value,percent}},revision),
          commit:(percent:number)=>this.configure({[key]:{...value,percent}},revision),
          toggle:()=>this.configure({[key]:{...value,muted:!value.muted}},revision)}
      }),
      cancel:()=>this.configure({},revision),reset:()=>this.configure(defaults(),revision)
    }
  }
  stop(){
    if(this.stopped)return
    this.stopped=true
    this.listeners.clear();this.queue.length=0;this.draft=undefined
    this.audio.batchLevels(()=>{
      this.audio.setMaster(1)
      for(const bus of buses)this.audio.setBus(bus,1)
    })
  }
}
