import {route} from './things/player-activity-state/live.ts'
import {el} from './hud.ts'
import {clamp} from './geo.ts'
import type {Chase} from './camera.ts'
import type {Winner,Slot} from './things/interaction-arbitration/index.ts'
import type {Input} from './physics.ts'
export class Controls {
  blocked=false
  filter?:(e:KeyboardEvent)=>void
  installFilter(filter:(e:KeyboardEvent)=>void){
    if(this.filter)throw Error('Input filter already installed')
    this.filter=filter
    return ()=>{if(this.filter===filter)this.filter=undefined}
  }
  sources:import('./things/interaction-arbitration/live.ts').Sources={}
  overridden?:()=>boolean
  display?:(w?:Winner)=>void
  afterAction?:()=>void
  arbitration?:import('./things/interaction-arbitration/thing.ts').Binding
  activity?:import('./things/player-activity-state/index.ts').PlayerActivity
  binding?:{signal:AbortSignal,service:NonNullable<Controls['activity']>,sample:()=>void,update:()=>void,teardown:()=>void}
  reconcile?:()=>void
  capture?:ReturnType<typeof import('./things/player-activity-state/fixtures.ts').fixtures>['api']
  synthetic=false
  onClear?:()=>void
  permits(intent:'move'|'run'|'jump'|'look'|'interact'){return !!this.activity&&route(this.activity,intent)}
  keys=new Set<string>()
  input:Input={right:0,forward:0,run:false,jump:false}
  stickX=0;stickY=0
  lastInput=-1
  private release=()=>{}
  constructor(cam:Chase,paused:()=>boolean,toggle:()=>void,teleport:(i:number)=>void){
    const a=el('scene'),s=el('stick'),thumb=s.firstElementChild as HTMLElement
    let jumping=-1,pointer=-1,stick=-1,lastX=0,lastY=0,drag=0,start=0
    let tap:((x:number,y:number)=>void)|undefined
    let suppress=false
    const buttons=new Map<HTMLElement,number>()
    window.addEventListener('pointerdown',e=>{suppress=e.pointerType!=='mouse'||paused()||!!this.activity?.read().focus},true)
    let free=false,releasing=false,entered=false
    const cursor=(value:boolean)=>{
      free=value
      document.body.classList.toggle('free-cursor',value)
    }
    document.addEventListener('pointerlockchange',()=>{
      if(document.pointerLockElement===a&&paused())document.exitPointerLock()
      cursor(document.pointerLockElement!==a&&!releasing&&!paused())
      releasing=false
    })
    a.addEventListener('mouseleave',()=>{entered=false})
    this.relative=(x,y)=>{if(!paused()&&!free)cam.rotate(x,y)}
    document.addEventListener('mousemove',e=>{
      if(paused()||free||document.pointerLockElement!==a&&e.target!==a)return
      if(!entered&&document.pointerLockElement!==a){entered=true;return}
      this.relative(e.movementX,e.movementY)
    })
    const lock=()=>{
      cursor(false)
      if(!document.pointerLockElement&&a.requestPointerLock){
        try{a.requestPointerLock()?.catch(()=>{})}catch{/* Mouse movement still works without capture. */}
      }
    }
    a.addEventListener('mousedown',e=>{
      if(suppress||paused()||e.button!==0||(e as MouseEvent & {sourceCapabilities?:{firesTouchEvents:boolean}}).sourceCapabilities?.firesTouchEvents)return
      const reacquire=free
      lock()
      if(!reacquire&&!e.altKey&&!e.ctrlKey&&!e.metaKey)this.arbitration?.edge('primary',true,'Mouse0','mouse')
    })
    window.addEventListener('mouseup',e=>{if(e.button===0)this.arbitration?.edge('primary',false,'Mouse0','mouse')})
    this.release=()=>{
      entered=false;cursor(false)
      if(document.pointerLockElement===a){releasing=true;document.exitPointerLock()}
      if(pointer!==-1&&a.hasPointerCapture(pointer))a.releasePointerCapture(pointer)
      if(stick!==-1&&s.hasPointerCapture(stick))s.releasePointerCapture(stick)
      if(jumping!==-1&&jump.hasPointerCapture(jumping))jump.releasePointerCapture(jumping)
      for(const [b,id] of buttons)if(b.hasPointerCapture(id))b.releasePointerCapture(id)
      buttons.clear();tap=undefined
      jumping=pointer=stick=-1
      thumb.style.transform=''
    }
    window.addEventListener('keydown',e=>{
      if(e.metaKey||e.ctrlKey||e.altKey)return
      if((e.code==='Space'||e.code==='Enter')&&e.target instanceof HTMLButtonElement)return
      if(e.code==='Escape'||e.code==='KeyM'){
        e.preventDefault()
        if(!e.repeat)toggle()
        return
      }
      if(paused()){
        if(e.target instanceof HTMLInputElement||!el('weather').hidden)return
        if(this.activity?.can('menuChoice',{owner:'map'}).allowed&&/^Digit\d$/.test(e.code)&&!e.repeat)teleport((Number(e.code[5])+9)%10)
        return
      }
      if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault()
      if(!e.repeat&&/^Key[WASD]$/.test(e.code)&&!free)lock()
      if(e.repeat)return
      if(e.code==='Space'){
        if(!this.permits('jump'))return
        this.input.jump=true
      }
      if(e.code==='KeyE'&&this.arbitration?.enabled){
        if(!e.isComposing&&!(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable]')))
          this.arbitration.edge('interact',true,'KeyE')
        return
      }

      this.keys.add(e.code)
      this.lastInput=performance.now()
    })
    window.addEventListener('keyup',e=>{this.keys.delete(e.code);if(e.code==='KeyE')this.arbitration?.edge('interact',false,'KeyE')})
    window.addEventListener('blur',()=>this.clear())
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.clear()})
    a.onpointerdown=e=>{if(pointer!==-1||paused())return
      if(e.pointerType==='mouse'){a.focus();return}
      e.preventDefault()
      drag=0;start=e.timeStamp
      const b=a.getBoundingClientRect()
      tap=this.arbitration?.service.tap(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height,e.pointerType==='touch'?'finger':'pen',String(e.pointerId))
      a.focus();a.setPointerCapture(e.pointerId);pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY
    }
    a.onpointermove=e=>{
      if(paused()||e.pointerId!==pointer)return
      const f=e.pointerType==='touch'?1.42:1
      drag+=Math.hypot(e.clientX-lastX,e.clientY-lastY)
      cam.rotate((e.clientX-lastX)*f,(e.clientY-lastY)*f);lastX=e.clientX;lastY=e.clientY
    }
    a.onlostpointercapture=a.onpointercancel=e=>{if(e.pointerId===pointer)pointer=-1}
    a.onpointerup=e=>{
      if(e.pointerId!==pointer)return
      pointer=-1
      const finger=e.pointerType==='touch'
      drag+=Math.hypot(e.clientX-lastX,e.clientY-lastY)
      if(paused()||e.button!==0||drag>(finger?11:5)||e.timeStamp-start>414)return
      const b=a.getBoundingClientRect()
      tap?.(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height);tap=undefined
    }
    a.oncontextmenu=e=>e.preventDefault()
    a.addEventListener('wheel',e=>{e.preventDefault();if(!paused())cam.zoom(e.deltaY)},{passive:false})
    const move=(e:PointerEvent)=>{
      if(stick!==e.pointerId||paused())return
      const r=s.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)/(r.width*.32),y=(e.clientY-r.y-r.height/2)/(r.height*.32)
      const d=Math.max(1,Math.hypot(x,y))
      this.stickX=x/d;this.stickY=-y/d
      thumb.style.transform='translate('+x/d*r.width*.30+'px,'+y/d*r.height*.30+'px)'
    }
    s.onpointerdown=e=>{if(stick!==-1||paused())return;stick=e.pointerId;s.setPointerCapture(stick);move(e)}
    s.onpointermove=move
    s.onpointerup=s.onpointercancel=s.onlostpointercapture=e=>{
      if(stick!==e.pointerId)return
      stick=-1;this.stickX=this.stickY=0;thumb.style.transform=''
    }
    const jump=el('jump')
    jump.onpointerdown=e=>{
      e.preventDefault()
      if(paused()||jumping!==-1||!this.permits('jump'))return
      jumping=e.pointerId
      jump.setPointerCapture(e.pointerId)
      this.input.jump=true;this.touchJump=true
    }
    jump.onpointerup=jump.onpointercancel=jump.onlostpointercapture=e=>{
      if(jumping!==e.pointerId)return
      jumping=-1;this.touchJump=false
      if(e.type!=='pointerup'){this.input.jump=false;this.onClear?.()}
    }
    const button=(b:HTMLElement,slot:Slot)=>{
      b.onpointerdown=e=>{
        if(e.button!==0||paused()||buttons.has(b)||b.hidden||slot==='interact'&&this.overridden?.())return
        e.preventDefault();const id=e.pointerId;buttons.set(b,id)
        b.setPointerCapture(id)
        this.arbitration?.edge(slot,true,String(id),e.pointerType)
      }
      b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
        if(e.pointerId!==buttons.get(b))return
        buttons.delete(b)
        if(e.type!=='pointerup')this.arbitration?.cancel('pointer')
        else this.arbitration?.edge(slot,false,String(e.pointerId),e.pointerType)
      }
      b.onclick=e=>{
        if(e.detail||paused()||b.hidden)return
        this.arbitration?.edge(slot,true,b.id)
        this.arbitration?.edge(slot,false,b.id)
      }
    }
    button(el('act'),'interact')
    const primary=document.createElement('button')
    primary.id='primary';primary.hidden=true
    jump.after(primary);button(primary,'primary')
  }
  readonly relative:(x:number,y:number)=>void
  private touchJump=false
  clear(){this.onClear?.();this.input.jumpHeld=false;this.touchJump=false;this.release();this.keys.clear();this.stickX=this.stickY=0;this.input.jump=this.input.run=false;this.input.right=this.input.forward=0}
  tick(dt:number,cam:Chase){
    const down=(...k:string[])=>k.some(key=>this.keys.has(key))?1:0
    cam.yaw+=dt*2.16*(down('ArrowLeft')-down('ArrowRight'))
    cam.pitch=clamp(cam.pitch+dt*1.36*(down('ArrowUp')-down('ArrowDown')),-.38,1.22)
    this.input.jumpHeld=this.touchJump||this.keys.has('Space')
    this.input.right=down('KeyD')-down('KeyA')+this.stickX
    this.input.forward=down('KeyW')-down('KeyS')+this.stickY
    this.input.run=!!down('ShiftLeft','ShiftRight')||Math.hypot(this.stickX,this.stickY)>.91
    if(!this.permits('move'))this.input.forward=this.input.right=0
    if(!this.permits('run'))this.input.run=false
    if(!this.permits('jump'))this.input.jump=this.input.jumpHeld=false
    return this.input
  }
}
