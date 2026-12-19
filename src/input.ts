import {el} from './hud.ts'
import {clamp} from './geo.ts'
import type {Chase} from './camera.ts'
import type {Aim} from './life.ts'
import type {Input} from './physics.ts'
export class Controls {
  keys=new Set<string>()
  input:Input={right:0,forward:0,run:false,jump:false}
  stickX=0;stickY=0
  lastInput=-1
  private release=()=>{}
  constructor(cam:Chase,paused:()=>boolean,toggle:()=>void,teleport:(i:number)=>void,action:()=>void,select:(aim:Aim,time?:number)=>void,up:(time:number)=>void,cancel:(time:number)=>void){
    const a=el('scene'),s=el('stick'),thumb=s.firstElementChild as HTMLElement
    let pointer=-1,stick=-1,lastX=0,lastY=0,drag=0,start=0
    let free=false,releasing=false,entered=false
    let mouse=-1,primary=false
    const interrupt=(time:number)=>{
      primary=false;mouse=-1
      cancel(time)
    }
    const cursor=(value:boolean)=>{
      free=value
      document.body.classList.toggle('free-cursor',value)
    }
    document.addEventListener('pointerlockchange',e=>{
      if(document.pointerLockElement===a&&paused())document.exitPointerLock()
      if(!document.pointerLockElement&&!releasing)interrupt(e.timeStamp)
      cursor(document.pointerLockElement!==a&&!releasing&&!paused())
      releasing=false
    })
    a.addEventListener('mouseleave',()=>{entered=false})
    document.addEventListener('mousemove',e=>{
      if(paused()||free||document.pointerLockElement!==a&&e.target!==a)return
      if(!entered&&document.pointerLockElement!==a){entered=true;return}
      cam.rotate(e.movementX,e.movementY)
    })
    const lock=()=>{
      cursor(false)
      if(!document.pointerLockElement&&a.requestPointerLock){
        try{a.requestPointerLock()?.catch(()=>{})}catch{/* Mouse movement still works without capture. */}
      }
    }
    a.addEventListener('mousedown',e=>{
      if(primary||paused()||e.button!==0||(e as MouseEvent & {sourceCapabilities?:{firesTouchEvents:boolean}}).sourceCapabilities?.firesTouchEvents)return
      const reacquire=free
      lock()
      if(!reacquire){
        primary=true
        select({x:0,y:0,pad:6/a.clientHeight},e.timeStamp)
      }
    })
    window.addEventListener('mouseup',e=>{
      if(primary&&e.button===0){
        primary=false
        up(e.timeStamp)
      }
    })
    window.addEventListener('pointercancel',e=>{
      if(e.pointerType==='mouse'&&e.pointerId===mouse)interrupt(e.timeStamp)
    })
    window.addEventListener('pagehide',e=>interrupt(e.timeStamp))
    this.release=()=>{
      interrupt(performance.now())
      entered=false;cursor(false)
      if(document.pointerLockElement===a){releasing=true;document.exitPointerLock()}
      if(pointer!==-1&&a.hasPointerCapture(pointer))a.releasePointerCapture(pointer)
      if(stick!==-1&&s.hasPointerCapture(stick))s.releasePointerCapture(stick)
      pointer=stick=-1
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
        if(/^Digit\d$/.test(e.code)&&!e.repeat)teleport((Number(e.code[5])+9)%10)
        return
      }
      if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault()
      if(!e.repeat&&/^Key[WASD]$/.test(e.code)&&!free)lock()
      if(e.code==='Space'&&!e.repeat)this.input.jump=true
      if(e.code==='KeyE'&&!e.repeat){action();return}
      this.keys.add(e.code)
      this.lastInput=performance.now()
    })
    window.addEventListener('keyup',e=>this.keys.delete(e.code))
    window.addEventListener('blur',()=>this.clear())
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.clear()})
    a.onpointerdown=e=>{if(pointer!==-1||paused())return
      if(e.pointerType==='mouse'){if(e.button===0)mouse=e.pointerId;a.focus();return}
      e.preventDefault()
      drag=0;start=e.timeStamp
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
      if(paused()||e.button!==0||drag>(finger?11:5)||e.timeStamp-start>414)return
      const b=a.getBoundingClientRect()
      select({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height,pad:(finger?28:6)/b.height})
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
      if(paused())return
      jump.setPointerCapture(e.pointerId)
      this.input.jump=true;this.touchJump=true
    }
    jump.onpointerup=jump.onpointercancel=jump.onlostpointercapture=()=>{this.touchJump=false}
    el('act').onclick=action
  }
  private touchJump=false
  clear(){this.touchJump=false;this.release();this.keys.clear();this.stickX=this.stickY=0;this.input.jump=this.input.run=false;this.input.right=this.input.forward=0}
  tick(dt:number,cam:Chase){
    const down=(...k:string[])=>k.some(key=>this.keys.has(key))?1:0
    cam.yaw+=dt*2.16*(down('ArrowLeft')-down('ArrowRight'))
    cam.pitch=clamp(cam.pitch+dt*1.36*(down('ArrowUp')-down('ArrowDown')),-.38,1.22)
    this.input.jumpHeld=this.touchJump||this.keys.has('Space')
    this.input.right=down('KeyD')-down('KeyA')+this.stickX
    this.input.forward=down('KeyW')-down('KeyS')+this.stickY
    this.input.run=!!down('ShiftLeft','ShiftRight')||Math.hypot(this.stickX,this.stickY)>.91
    return this.input
  }
}
