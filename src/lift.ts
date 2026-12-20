import {layoutLabel,layoutCode,roomCaption} from './things/campus-building-registry/presentation.ts'
import {ref,literal,type Reference} from './things/localized-text-system/index.ts'
import {copy,phrase,revision as textRevision} from './things/localized-text-system/screen.ts'
import {controlText,type Caption} from './things/localized-text-system/controls.ts'
import {el} from './hud.ts'
import type {Walker} from './physics.ts'
import type {Interiors} from './interiors.ts'
export class LiftPanel{
  dialog=el('lift')
  stops=el('stops')
  prompt=el('act')
  choose:(floor:number,otherSide?:boolean)=>void
  focus=(open:boolean)=>true
  allowed=()=>true
  visible=false
  filter?:(event:KeyboardEvent)=>boolean
  changed?:(event:'open'|'close'|'change')=>void
  override?:()=>boolean
  generation=0
  constructor(choose:(floor:number,otherSide?:boolean)=>void){
    this.choose=choose
    el('closeLift').onclick=()=>this.close()
    window.addEventListener('keydown',e=>{
      if(this.filter?.(e))return
      if(!this.visible||e.altKey||e.metaKey||e.ctrlKey)return
      if(!e.repeat&&/^Digit\d$/.test(e.code)){
        const n=Number(e.code[5])
        const target=this.stops.querySelector<HTMLButtonElement>('[data-stop="'+n+'"]')||this.stops.querySelector<HTMLButtonElement>('[data-stop="'+(n||10)+'"]')
        target?.click()
      }
      if(['KeyE','KeyM','Escape'].includes(e.code)&&!e.repeat)this.close()
      e.stopImmediatePropagation()
    },true)
    el('scene').addEventListener('pointerdown',()=>{if(this.visible)this.close()})
  }
  last?:readonly unknown[]
  private offer?:Caption
  private painted=-1
  private floorLabels:(()=>void)[]=[]
  private paintPrompt(){
    if(!this.offer)return
    const {label,lang,runs}=controlText(this.offer)
    this.prompt.lang=lang
    const previous=this.prompt.childNodes[1]
    if(runs.length>1&&runs.some(run=>run.isolate)){
      const words=document.createElement('span')
      words.append(' ')
      for(const run of runs){
        if(!run.isolate){words.append(run.text);continue}
        const part=document.createElement('bdi')
        part.lang=run.lang
        part.textContent=run.text
        words.append(part)
      }
      previous.replaceWith(words)
    }else if(previous.nodeType===Node.TEXT_NODE)previous.nodeValue=' '+label
    else previous.replaceWith(document.createTextNode(' '+label))
    const hint=this.prompt.querySelector('.changeSeat')
    if(hint)hint.textContent=copy('interaction.action.move')
    this.prompt.ariaLabel=hint?label+' '+hint.textContent:label
    this.painted=textRevision()
  }
  refreshText(){
    if(!this.override?.())this.paintPrompt()
    if(this.visible)for(const paint of this.floorLabels)paint()
  }
  sync(label='',adjacent='',revision:string|number=0,binding='E',text?:Reference){
    const identity=[this.generation,revision,!!label,binding,adjacent,this.prompt.classList.contains('petAction'),label]
    if(this.last&&identity.every((v,i)=>v===this.last![i])&&(!text||text.key===this.offer?.text?.key)){
      if(this.painted!==textRevision())this.paintPrompt()
      return
    }
    this.last=identity
    this.prompt.hidden=!label
    this.offer=label?{label,text}:undefined
    if(!label){
      this.prompt.replaceChildren()
      this.prompt.removeAttribute('aria-label')
      this.prompt.removeAttribute('lang')
      this.changed?.('change')
      return
    }
    const key=document.createElement('kbd')
    key.textContent=binding
    this.prompt.replaceChildren(key,document.createTextNode(' '+label))
    if(adjacent){
      const move=document.createElement('kbd')
      move.textContent=adjacent
      const hint=document.createElement('span')
      hint.className='changeSeat'
      this.prompt.append(move,hint)
    }
    this.paintPrompt()
    this.changed?.('change')
  }
  open(rooms:Interiors,p:Walker,selected?:Interiors["selectedLift"]) {
    const r=rooms.active
    const lift=rooms.liftAt(p,selected)
    if(this.visible||!r||!lift||!this.focus(true))return
    this.visible=true
    this.dialog.hidden=false
    document.body.classList.add('lifting')
    const name=lift.name?roomCaption(r.l.b,lift.name):layoutLabel(r.l.b.ref)?.short??r.l.b.name
    this.floorLabels=[()=>{el('liftName').textContent=name?phrase(ref('map.location.name',{name:literal(name)})):copy('lift.picker.name')}]
    this.stops.replaceChildren()
    const stop=(i:number,otherSide=false)=>{
      const building=otherSide?lift.peer?.owner.b.ref:r.l.b.ref
      const b=document.createElement('button')
      b.dataset.stop=otherSide?building+String(i):String(i)
      b.classList.toggle('current',!otherSide&&r.level===i)
      b.textContent=building==='STC'&&i<=0?i===-1?'B':'MB':i===0?'B':String(i)
      const code=lift.peer&&building&&layoutCode(building),stop=literal(b.textContent)
      const small=lift.peer||i===lift.home?document.createElement('small'):undefined
      if(small)b.append(small)
      const name=code?ref('lift.picker.peer',{stop,code:literal(code)}):ref(small?'lift.picker.lobby':'lift.picker.floor',{stop})
      this.floorLabels.push(()=>{
        if(small)small.textContent=code||copy('lift.picker.main')
        b.ariaLabel=phrase(name)
      })
      if(b.classList.contains('current'))b.setAttribute('aria-current','true')
      b.onclick=()=>{
        if(!this.visible||!this.stops.contains(b)||b.disabled||!this.allowed())return
        rooms.selectedLift=lift
        try{this.choose(i,otherSide)}finally{rooms.selectedLift=undefined;this.close()}
      }
      this.stops.append(b)
    }
    // Keep the same row order whichever door the player entered by.
    const peer=lift.peer?.stops||[]
    const peerFirst=peer.length>lift.stops.length
    if(peerFirst)for(const i of peer)stop(i,true)
    for(const i of lift.stops)stop(i)
    if(!peerFirst)for(const i of peer)stop(i,true)
    for(const paint of this.floorLabels)paint()
    this.changed?.('open')
    this.stops.querySelector<HTMLButtonElement>('.current')?.focus({preventScroll:true})
  }
  close() {
    if(!this.visible)return
    this.focus(false)
    this.floorLabels=[]
    this.visible=false;this.dialog.hidden=true
    document.body.classList.remove('lifting')
    this.changed?.('close')
    el('scene').focus({preventScroll:true})
  }
}
