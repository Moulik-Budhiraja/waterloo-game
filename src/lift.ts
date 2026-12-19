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
  sync(label='',adjacent='',revision:string|number=0,binding='E'){
    const identity=[this.generation,revision,!!label,binding,adjacent,this.prompt.classList.contains('petAction'),label]
    if(this.last&&identity.every((v,i)=>v===this.last![i]))return
    this.last=identity
    this.prompt.hidden=!label
    if(!label){this.prompt.replaceChildren();this.changed?.('change');return}
    const key=document.createElement('kbd')
    key.textContent=binding
    this.prompt.replaceChildren(key,document.createTextNode(' '+label))
    if(adjacent){
      const move=document.createElement('kbd')
      move.textContent=adjacent
      const hint=document.createElement('span')
      hint.className='changeSeat'
      hint.textContent='Move over'
      this.prompt.append(move,hint)
    }
    this.changed?.('change')
  }
  open(rooms:Interiors,p:Walker,selected?:Interiors["selectedLift"]) {
    const r=rooms.active
    const lift=rooms.liftAt(p,selected)
    if(this.visible||!r||!lift||!this.focus(true))return
    this.visible=true
    this.dialog.hidden=false
    document.body.classList.add('lifting')
    el('liftName').textContent=lift.name||r.l.b.name||'Elevator'
    this.stops.replaceChildren()
    const stop=(i:number,otherSide=false)=>{
      const building=otherSide?lift.peer?.owner.b.ref:r.l.b.ref
      const b=document.createElement('button')
      b.dataset.stop=otherSide?building+String(i):String(i)
      b.classList.toggle('current',!otherSide&&r.level===i)
      b.textContent=building==='STC'&&i<=0?i===-1?'B':'MB':i===0?'B':String(i)
      if(lift.peer||i===lift.home){
        const s=document.createElement('small');s.textContent=lift.peer&&building||'MAIN';b.append(s)
      }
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
    this.changed?.('open')
    this.stops.querySelector<HTMLButtonElement>('.current')?.focus({preventScroll:true})
  }
  close() {
    if(!this.visible)return
    this.focus(false)
    this.visible=false;this.dialog.hidden=true
    document.body.classList.remove('lifting')
    this.changed?.('close')
    el('scene').focus({preventScroll:true})
  }
}
