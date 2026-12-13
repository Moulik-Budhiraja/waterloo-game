import {el} from './hud.ts'
import type {Walker} from './physics.ts'
import type {Interiors} from './interiors.ts'
export class LiftPanel{
  dialog=el('lift')
  stops=el('stops')
  prompt=el('act')
  choose:(floor:number)=>void
  visible=false
  constructor(choose:(floor:number)=>void){
    this.choose=choose
    el('closeLift').onclick=()=>this.close()
    window.addEventListener('keydown',e=>{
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
  last=''
  sync(label=''){
    if(label===this.last)return
    this.last=label
    this.prompt.hidden=!label
    if(!label)return
    const key=document.createElement('kbd')
    key.textContent='E'
    this.prompt.replaceChildren(key,document.createTextNode(' '+label))
  }
  open(rooms:Interiors,p:Walker) {
    const r=rooms.active
    const lift=rooms.liftAt(p)
    if(!r||!lift)return
    this.visible=true
    this.dialog.hidden=false
    document.body.classList.add('lifting')
    el('liftName').textContent=lift.name||r.l.b.name||'Elevator'
    this.stops.replaceChildren()
    for(const i of lift.stops){
      const b=document.createElement('button')
      b.dataset.stop=String(i);b.classList.toggle('current',r.level===i)
      b.textContent=i===0?'B':String(i)
      if(i===lift.home){
        const s=document.createElement('small');s.textContent='MAIN';b.append(s)
      }
      b.onclick=()=>{this.choose(i);this.close()}
      this.stops.append(b)
    }
    this.stops.querySelector<HTMLButtonElement>('.current')?.focus({preventScroll:true})
  }
  close() {
    this.visible=false;this.dialog.hidden=true
    document.body.classList.remove('lifting')
    el('scene').focus({preventScroll:true})
  }
}
