import {route} from './things/player-activity-state/live.ts'
import {analogSprint} from './things/locomotion-gaits/drive.ts'
import {el} from './hud.ts'
import type {Chase} from './camera.ts'
import type {Winner,Slot} from './things/interaction-arbitration/index.ts'
import type {Input} from './physics.ts'
// One owner may give the jump button a different meaning, such as swimming up.
// It receives the press itself. The controls add no jump of their own.
export type Vertical=Readonly<{id:string,variant:'jump'|'grab'|'dive'|'rise',enabled:()=>boolean,
  input:(e:Readonly<{phase:'down'|'up'|'cancel',device:string,control:string,pointer?:string}>)=>void,
  // Called for a press while the control is unavailable.
  refuse?:()=>void}>
// An owner that takes the pad, the sprint button or an extra button receives its raw presses.
// Only the pad moves, from -1 to 1 to the right and forward.
export type Grip=Readonly<{enabled:()=>boolean,refuse?:()=>void,
  input:(e:Readonly<{phase:'down'|'change'|'up'|'cancel',device:string,pointer:string,x?:number,y?:number}>)=>void}>
// A game played over a surface takes the pointer, the keys and stick that walk, and the jump key.
// Points run from -1 to 1 to the right and up the canvas. Space and the left button reach it as the primary action.
export type Desk=Readonly<{
  point:(x:number,y:number)=>void,
  // One fresh press of a direction key.
  step:(x:number,y:number)=>void,
  axes:(x:number,y:number,dt:number)=>void}>
const directions:Record<string,readonly [number,number]>={KeyD:[1,0],KeyA:[-1,0],KeyW:[0,1],KeyS:[0,-1],
  ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}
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
  beforePrimary?:()=>void
  arbitration?:import('./things/interaction-arbitration/thing.ts').Binding
  activity?:import('./things/player-activity-state/index.ts').PlayerActivity
  binding?:{signal:AbortSignal,service:NonNullable<Controls['activity']>,sample:()=>void,update:()=>void,teardown:()=>void}
  reconcile?:()=>void
  capture?:ReturnType<typeof import('./things/player-activity-state/fixtures.ts').fixtures>['api']
  synthetic=false
  onClear?:()=>void
  cancelPassage?:()=>boolean
  permits(intent:'move'|'run'|'jump'|'look'|'interact'){return !!this.activity&&route(this.activity,intent)}
  keys=new Set<string>()
  private dropped=new Set<string>()
  input:Input={right:0,forward:0,run:false,jump:false}
  tilt(dx:number,dy:number,width:number){
    const d=Math.max(width*.32,Math.hypot(dx,dy))
    return {x:dx/d,y:-dy/d}
  }
  private focused=document.hasFocus?.()??true
  pad?:()=>[number,number]
  padDeflection=0
  aimHold?:(held:boolean)=>void
  padReset?:()=>void
  touching=false
  stickX=0;stickY=0
  // A second run source beside Shift and the stick rim. The comfort settings may turn it into a toggle.
  sprint=false;sprintToggle=false
  // Whether play may take the mouse, and what its wheel does: 1, -1 or nothing.
  grab=true;wheel=1
  private sprintPointer=-1
  // Recovery still offers discrete actions; full suspension hides even Jump.
  suspended=false
  hudFullySuspended=false
  vertical?:Vertical
  desk?:Desk
  lastInput=-1
  pointerState=()=>"unlocked"
  private release=()=>{}
  constructor(cam:Chase,paused:()=>boolean,toggle:()=>void,teleport:(i:number)=>void){
    const a=el('scene'),s=el('stick'),thumb=s.firstElementChild as HTMLElement
    let jumping=-1,pointer=-1,stick=-1,lastX=0,lastY=0,drag=0,start=0
    let tap:((x:number,y:number)=>void)|undefined
    let suppress=false
    const buttons=new Map<HTMLElement,{id:number,slot:Slot,device:string}>()
    let held:{binding:Vertical,device:string,pointer:string}|undefined
    const taken=new Map<HTMLElement,Grip>(),grips=new Map<HTMLElement,{grip:Grip,id:number,device:string}>()
    const press=(node:HTMLElement,on:boolean)=>{node.classList.toggle('touch-pressed',on)}
    let runner:HTMLElement|undefined
    const letGo=(node:HTMLElement|undefined,id:number)=>{if(node&&id!==-1&&node.hasPointerCapture(id))node.releasePointerCapture(id)}
    let free=false,owned=false,entered=false,mouseHeld=false
    let pending:{valid:boolean,timer:number}|undefined
    window.addEventListener('pointerdown',e=>{
      suppress=e.pointerType!=='mouse'||paused()||!!this.activity?.read().focus
      // A keyboard walk can lock the mouse on a touchscreen. Chrome
      // then reports the locked cursor position even on a button release.
      if(e.pointerType==='touch'||e.pointerType==='pen'){
        if(pending)pending.valid=false
        if(document.pointerLockElement===a)document.exitPointerLock()
      }
    },true)
    const active=()=>this.focused&&!paused()&&!document.hidden&&innerWidth>0&&innerHeight>0&&!cam.views.active&&cam.camera.aspect>0&&(!cam.follow||this.permits('look'))
    this.pointerState=()=>owned?'locked':free?'free':pending?.valid?'pending':'unlocked'
    const cursor=(value:boolean)=>{
      free=value
      document.body.classList.toggle('free-cursor',value)
    }
    const finish=()=>{
      if(pending)clearTimeout(pending.timer)
      pending=undefined;entered=false
    }
    const reject=()=>{
      if(pending?.valid)cursor(false)
      finish()
    }
    document.addEventListener('pointerlockerror',reject)
    document.addEventListener('pointerlockchange',()=>{
      if(document.pointerLockElement===a){
        if(owned)return
        owned=!!pending?.valid&&active()
        finish()
        if(!owned)document.exitPointerLock()
        else cursor(false)
      }else if(owned){
        owned=false;entered=false
        if(mouseHeld)this.arbitration?.cancel('unlock')
        mouseHeld=false
        if(!paused())cursor(true)
      }
    })
    a.addEventListener('mouseleave',()=>{entered=false})
    const aim=(e:MouseEvent)=>{
      const b=a.getBoundingClientRect()
      this.desk?.point(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height)
    }
    const playing=()=>!!this.desk&&this.focused&&!paused()&&!document.hidden
    this.bindDesk=desk=>{
      if(this.desk)throw Error('Desk already bound')
      // A locked pointer stays free afterwards. The next click takes it back.
      const was=free||owned||!!pending?.valid
      if(pending)pending.valid=false
      if(document.pointerLockElement===a)document.exitPointerLock()
      this.interrupt([a])
      this.desk=desk;cursor(true)
      document.body.classList.toggle('at-table',true)
      return ()=>{
        if(this.desk!==desk)return
        this.desk=undefined
        document.body.classList.toggle('at-table',false)
        // Nothing held during the game may move the player after it.
        for(const key of [...Object.keys(directions),'Space']){this.keys.delete(key);this.dropped.delete(key)}
        this.interrupt([a,s]);this.padReset?.()
        cursor(was)
      }
    }
    this.relative=(x,y)=>{if(active()&&!free)cam.rotate(x,y)}
    document.addEventListener('mousemove',e=>{
      if(playing()&&e.target===a&&!(e as MouseEvent & {sourceCapabilities?:{firesTouchEvents:boolean}}).sourceCapabilities?.firesTouchEvents)aim(e)
      if(!active()||free||(!owned&&e.target!==a)||
        (e as MouseEvent & {sourceCapabilities?:{firesTouchEvents:boolean}}).sourceCapabilities?.firesTouchEvents)return
      if(!entered&&!owned){entered=true;return}
      this.relative(e.movementX,e.movementY)
    })
    const lock=()=>{
      if(!this.grab){cursor(false);return}
      if(!active()||document.pointerLockElement||pending?.valid)return
      if(pending||!a.requestPointerLock){cursor(false);return}
      const attempt=pending={valid:true,timer:0}
      attempt.timer=window.setTimeout(()=>{
        if(pending===attempt&&pending.valid){pending.valid=false;entered=false;cursor(false)}
      },1000)
      try{a.requestPointerLock()?.catch(()=>{if(pending===attempt)reject()})}catch{reject()}
    }
    a.addEventListener('mousedown',e=>{
      if(!suppress&&playing()&&e.button===0&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
        aim(e);mouseHeld=true
        this.arbitration?.edge('primary',true,'Mouse0','mouse')
        return
      }
      if(!suppress&&active()&&e.button===2)this.aimHold?.(true)
      if(suppress||!active()||e.button!==0||e.altKey||e.ctrlKey||e.metaKey||(e as MouseEvent & {sourceCapabilities?:{firesTouchEvents:boolean}}).sourceCapabilities?.firesTouchEvents)return
      const reacquire=free
      lock()
      if(!reacquire){
        mouseHeld=true
        this.beforePrimary?.()
        this.arbitration?.edge('primary',true,'Mouse0','mouse')
      }
    })
    window.addEventListener('mouseup',e=>{
      if(e.button===2)this.aimHold?.(false)
      if(e.button!==0||!mouseHeld)return
      mouseHeld=false
      // Letting go away from the surface takes nothing.
      if(this.desk&&e.target!==a)this.arbitration?.service.cancelControl('primary','mouse','Mouse0','outside')
      else this.arbitration?.edge('primary',false,'Mouse0','mouse')
    })
    window.addEventListener('focus',()=>{this.focused=true})
    window.addEventListener('pageshow',()=>{this.focused=document.hasFocus?.()??true})
    for(const event of ['pointercancel','lostpointercapture'] as const)
      document.addEventListener(event,e=>{
        if(e.pointerType!=='mouse')return
        if(event==='pointercancel'&&mouseHeld){
          mouseHeld=false
          this.arbitration?.service.cancelControl('primary','mouse','Mouse0','pointer')
        }
        this.aimHold?.(false)
      })
    document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)this.aimHold?.(false)})
    window.addEventListener('pagehide',()=>this.clear())
    this.release=()=>{
      entered=owned=mouseHeld=false
      if(pending)pending.valid=false
      cam.interrupt()
      if(document.pointerLockElement===a)document.exitPointerLock()
      if(pointer!==-1&&a.hasPointerCapture(pointer))a.releasePointerCapture(pointer)
      if(stick!==-1&&s.hasPointerCapture(stick))s.releasePointerCapture(stick)
      letGo(jump,jumping);letGo(runner,this.sprintPointer)
      for(const n of [...grips.keys()])endGrip(n,'cancel')
      dropButtons();tap=undefined
      jumping=pointer=stick=this.sprintPointer=-1
      dropVertical('cancel')
      thumb.style.transform=''
      for(const n of [s,jump,runner])if(n)press(n,false)
    }
    const dropButton=(b:HTMLElement)=>{
      const own=buttons.get(b)
      if(!own)return
      buttons.delete(b);press(b,false);letGo(b,own.id)
      this.arbitration?.service.cancelControl(own.slot,own.device,String(own.id),'pointer')
    }
    const dropButtons=()=>{for(const b of [...buttons.keys()])dropButton(b)}
    const dropVertical=(phase:'up'|'cancel')=>{
      const own=held
      held=undefined
      own?.binding.input({phase,device:own.device,control:'jump',pointer:own.pointer})
      return !!own
    }
    const endGrip=(n:HTMLElement,phase:'up'|'cancel')=>{
      const own=grips.get(n)
      if(!own)return
      grips.delete(n);press(n,false);letGo(n,own.id)
      if(n===s)thumb.style.transform=''
      own.grip.input({phase,device:own.device,pointer:String(own.id)})
    }
    // True when an owner has taken this control, whether or not it accepts the press.
    const startGrip=(n:HTMLElement,e:PointerEvent,axes?:{x:number,y:number})=>{
      const grip=taken.get(n)
      if(!grip)return false
      if(e.button!==0)return true
      e.preventDefault()
      if(paused()||grips.has(n))return true
      if(!grip.enabled()){grip.refuse?.();return true}
      grips.set(n,{grip,id:e.pointerId,device:e.pointerType})
      n.setPointerCapture(e.pointerId);press(n,true)
      grip.input({phase:'down',device:e.pointerType,pointer:String(e.pointerId),...axes})
      return true
    }
    this.bindGrip=(node,grip)=>{
      if(taken.has(node))throw Error('Control already taken')
      // A finger already on the control belongs to its old meaning.
      this.interrupt([node])
      taken.set(node,grip)
      const extra=node!==s&&node!==runner
      if(extra){
        node.onpointerdown=e=>{startGrip(node,e)}
        node.onpointerup=node.onpointercancel=node.onlostpointercapture=e=>{
          if(grips.get(node)?.id===e.pointerId)endGrip(node,e.type==='pointerup'?'up':'cancel')
        }
        node.onclick=e=>{if(!e.detail)tapGrip(node)}
      }
      return ()=>{
        if(taken.get(node)!==grip)return
        endGrip(node,'cancel')
        taken.delete(node)
        if(extra)node.onpointerdown=node.onpointerup=node.onpointercancel=node.onlostpointercapture=node.onclick=null
      }
    }
    // Keyboard and assistive activation has no finger, so it presses and releases at once.
    const tapGrip=(n:HTMLElement)=>{
      const grip=taken.get(n)
      if(!grip)return false
      if(paused()||grips.has(n))return true
      if(!grip.enabled())grip.refuse?.()
      else for(const phase of ['down','up'] as const)grip.input({phase,device:'keyboard',pointer:n.id})
      return true
    }
    // Drop only the contacts whose control or coordinate frame has moved.
    this.interrupt=nodes=>{
      if(nodes.includes(a)&&pointer!==-1){const id=pointer;pointer=-1;tap=undefined;letGo(a,id)}
      if(nodes.includes(s)&&stick!==-1){const id=stick;endStick();letGo(s,id)}
      if(nodes.includes(jump)&&jumping!==-1){const id=jumping;endJump(true);letGo(jump,id)}
      if(runner&&nodes.includes(runner))endSprint(true)
      for(const b of [...buttons.keys()])if(nodes.includes(b))dropButton(b)
      for(const n of [...grips.keys()])if(nodes.includes(n))endGrip(n,'cancel')
    }
    const endSprint=(reset:boolean)=>{
      const id=this.sprintPointer
      this.sprintPointer=-1
      if(reset||!this.sprintToggle)this.sprint=false
      if(runner){press(runner,false);letGo(runner,id)}
    }
    this.bindSprint=node=>{
      if(runner)throw Error('Sprint control already bound')
      runner=node
      const suppressRepeat=(e:KeyboardEvent)=>{
        if(e.repeat&&(e.code==='Enter'||e.code==='NumpadEnter'))e.preventDefault()
      }
      node.addEventListener('keydown',suppressRepeat)
      node.onpointerdown=e=>{
        if(startGrip(node,e)||e.button!==0)return
        e.preventDefault()
        if(paused()||this.sprintPointer!==-1||!this.permits('run'))return
        this.sprintPointer=e.pointerId
        node.setPointerCapture(this.sprintPointer)
        this.sprint=this.sprintToggle?!this.sprint:true
        press(node,true)
      }
      node.onpointerup=node.onpointercancel=node.onlostpointercapture=e=>{
        if(this.sprintPointer===e.pointerId)endSprint(e.type!=='pointerup')
        else if(grips.get(node)?.id===e.pointerId)endGrip(node,e.type==='pointerup'?'up':'cancel')
      }
      // Assistive activation has no hold, so it switches the run on or off.
      node.onclick=e=>{if(!e.detail&&!tapGrip(node)&&!paused()&&this.permits('run'))this.sprint=!this.sprint}
      return ()=>{
        if(runner!==node)return
        endSprint(true)
        runner=undefined
        node.removeEventListener('keydown',suppressRepeat)
        node.onpointerdown=node.onpointerup=node.onpointercancel=node.onlostpointercapture=node.onclick=null
      }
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
      // Some browsers resume keyboard delivery before dispatching focus.
      if(!e.repeat&&document.hasFocus())this.focused=true
      if(!this.focused||e.isComposing||e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable]'))return
      if(['Space','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.code))e.preventDefault()
      if(!e.repeat&&/^Key[WASD]$/.test(e.code)&&!free)lock()
      if(e.repeat){if(this.dropped.delete(e.code))this.keys.add(e.code);return}
      const direction=directions[e.code]
      if(this.desk&&(direction||e.code==='Space')){
        this.keys.add(e.code)
        if(direction)this.desk.step(...direction)
        else this.arbitration?.edge('primary',true,'Space')
        return
      }
      if(e.code==='Space'&&this.cancelPassage?.())return
      if(cam.follow&&['KeyX','BracketLeft','BracketRight'].includes(e.code)){
        if(!e.shiftKey&&!e.defaultPrevented&&active()&&!this.keys.has(e.code)){
          this.keys.add(e.code)
          cam.preference(e.code==='KeyX'?0:e.code==='BracketLeft'?-1:1)
          e.preventDefault()
        }
        return
      }
      if(e.code==='Space'){
        if(this.hudFullySuspended||!this.permits('jump'))return
        this.input.jump=this.spaceEdge=true
      }
      if(e.code==='KeyE'&&this.arbitration?.enabled){
        if(!e.isComposing&&!(e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,[contenteditable]')))
          this.arbitration.edge('interact',true,'KeyE')
        return
      }

      if(this.sprintToggle&&/^Shift(Left|Right)$/.test(e.code)&&this.permits('run'))this.sprint=!this.sprint
      this.keys.add(e.code)
      this.lastInput=performance.now()
    })
    // Release gameplay keys before the UI suppresses a keyup on a newly focused button.
    window.addEventListener('keyup',e=>{
      this.keys.delete(e.code);this.dropped.delete(e.code)
      // macOS reports no keyup for a key released while Command is down, so let go of them all with it.
      const command=e.key==='Meta'
      if(command)for(const k of this.keys)if(!k.startsWith('Shift')){this.keys.delete(k);this.dropped.add(k)}
      if(command||e.code==='KeyE')this.arbitration?.edge('interact',false,'KeyE')
      // A knock held through Command is lifted, not played.
      if(command&&this.desk)this.arbitration?.service.cancelControl('primary','keyboard','Space','command')
      if(e.code==='Space')this.arbitration?.edge('primary',false,'Space')
    },true)
    window.addEventListener('blur',()=>{this.focused=false;this.clear()})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)this.clear()})
    a.onpointerdown=e=>{if(pointer!==-1||paused())return
      if(e.pointerType==='mouse'){a.focus();return}
      e.preventDefault()
      if(this.suspended)return
      drag=0;start=e.timeStamp
      const b=a.getBoundingClientRect()
      if(this.desk)aim(e)
      else tap=this.arbitration?.service.tap(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height,e.pointerType==='touch'?'finger':'pen',String(e.pointerId))
      a.focus();a.setPointerCapture(e.pointerId);pointer=e.pointerId;lastX=e.clientX;lastY=e.clientY
    }
    a.onpointermove=e=>{
      if(paused()||e.pointerId!==pointer)return
      const f=e.pointerType==='touch'?1.42:1
      drag+=Math.hypot(e.clientX-lastX,e.clientY-lastY)
      if(this.desk)aim(e)
      else if(active())cam.rotate((e.clientX-lastX)*f,(e.clientY-lastY)*f,cam.options.touch)
      lastX=e.clientX;lastY=e.clientY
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
    a.addEventListener('wheel',e=>{
      if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.deltaX||!e.deltaY||!Number.isFinite(e.deltaY)||e.deltaMode>2)return
      e.preventDefault()
      if(free||!active()||!this.wheel)return
      const by=e.deltaY*this.wheel
      if(cam.follow)cam.preference(by*[1,16,innerHeight][e.deltaMode],true)
      else cam.zoom(by)
    },{passive:false})
    const tilt=(e:PointerEvent)=>{
      const r=s.getBoundingClientRect(),v=this.tilt(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2,r.width)
      thumb.style.transform='translate('+v.x*r.width*.30+'px,'+-v.y*r.height*.30+'px)'
      return v
    }
    const move=(e:PointerEvent)=>{
      if(paused())return
      const own=grips.get(s)
      if(own?.id===e.pointerId)own.grip.input({phase:'change',device:own.device,pointer:String(own.id),...tilt(e)})
      else if(stick===e.pointerId){const {x,y}=tilt(e);this.stickX=x;this.stickY=y}
    }
    s.onpointerdown=e=>{
      if(e.button!==0)return
      if(taken.has(s)){
        startGrip(s,e,!grips.has(s)&&!paused()&&taken.get(s)!.enabled()?tilt(e):undefined)
        return
      }
      if(stick!==-1||paused())return
      this.touching=true;stick=e.pointerId;s.setPointerCapture(stick);press(s,true);move(e)
    }
    const endStick=()=>{this.touching=false;stick=-1;this.stickX=this.stickY=0;thumb.style.transform='';press(s,false)}
    s.onpointermove=move
    s.onpointerup=s.onpointercancel=s.onlostpointercapture=e=>{
      if(stick===e.pointerId)endStick()
      else if(grips.get(s)?.id===e.pointerId)endGrip(s,e.type==='pointerup'?'up':'cancel')
    }
    const jump=el('jump')
    jump.onpointerdown=e=>{
      if(e.button!==0)return
      e.preventDefault()
      const binding=this.vertical
      if(paused()||jumping!==-1)return
      if(!(binding?binding.enabled():this.permits('jump'))){binding?.refuse?.();return}
      jumping=e.pointerId
      jump.setPointerCapture(e.pointerId)
      press(jump,true)
      if(binding){
        held={binding,device:e.pointerType,pointer:String(jumping)}
        binding.input({phase:'down',device:e.pointerType,control:'jump',pointer:String(jumping)})
      }else this.input.jump=this.touchJump=true
    }
    const endJump=(cancelled:boolean)=>{
      jumping=-1;press(jump,false)
      if(dropVertical(cancelled?'cancel':'up'))return
      this.touchJump=false
      // A Space edge from the same step is not the finger's to withdraw.
      if(cancelled){this.input.jump=this.spaceEdge;this.onClear?.()}
    }
    jump.onpointerup=jump.onpointercancel=jump.onlostpointercapture=e=>{
      if(jumping===e.pointerId)endJump(e.type!=='pointerup')
    }
    jump.onclick=e=>{
      if(e.detail||paused())return
      const binding=this.vertical
      if(!binding){if(this.permits('jump'))this.input.jump=true;return}
      if(jumping!==-1)return
      if(!binding.enabled())binding.refuse?.()
      else for(const phase of ['down','up'] as const)binding.input({phase,device:'keyboard',control:'jump',pointer:'jump'})
    }
    let under:Vertical|undefined,top=false
    this.bindVertical=(binding,over=false)=>{
      if(this.vertical&&(over===top||under))throw Error('Vertical control already bound')
      // A finger already on the button belongs to the old meaning.
      const swap=(next?:Vertical)=>{
        const id=jumping
        if(id!==-1){endJump(true);letGo(jump,id)}
        this.vertical=next
      }
      if(top)under=binding
      else{under=this.vertical;top=over;swap(binding)}
      return ()=>{
        if(under===binding)under=undefined
        else if(this.vertical===binding){const next=under;under=undefined;top=false;swap(next)}
      }
    }
    const button=(b:HTMLElement,slot:Slot)=>{
      b.onpointerdown=e=>{
        if(e.button!==0||paused()||buttons.has(b)||b.hidden||slot==='interact'&&this.overridden?.())return
        e.preventDefault();const id=e.pointerId;buttons.set(b,{id,slot,device:e.pointerType})
        b.setPointerCapture(id);press(b,true)
        if(slot==='primary')this.beforePrimary?.()
        this.arbitration?.edge(slot,true,String(id),e.pointerType)
      }
      b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>{
        if(e.pointerId!==buttons.get(b)?.id)return
        if(e.type!=='pointerup'){dropButton(b);return}
        buttons.delete(b);press(b,false)
        this.arbitration?.edge(slot,false,String(e.pointerId),e.pointerType)
      }
      b.onclick=e=>{
        if(e.detail||paused()||b.hidden)return
        if(slot==='primary')this.beforePrimary?.()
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
  readonly bindSprint:(node:HTMLElement)=>()=>void
  readonly interrupt:(nodes:readonly Element[])=>void
  // A vehicle may take the button over the body's own meaning, which returns afterwards.
  readonly bindVertical:(binding:Vertical,over?:boolean)=>()=>void
  readonly bindGrip:(node:HTMLElement,grip:Grip)=>()=>void
  readonly bindDesk:(desk:Desk)=>()=>void
  private touchJump=false
  private spaceEdge=false
  clear(){this.touching=false;this.padDeflection=0;this.padReset?.();this.onClear?.();this.input.jumpHeld=false;this.touchJump=this.spaceEdge=this.sprint=false;this.release();this.keys.clear();this.dropped.clear();this.stickX=this.stickY=0;this.input.jump=this.input.run=this.input.explicit=false;this.input.right=this.input.forward=0}
  tick(dt:number,cam:Chase){
    const down=(...k:string[])=>k.some(key=>this.keys.has(key))?1:0
    const look=!cam.follow||!cam.views.active&&cam.camera.aspect>0&&this.permits('look')
    cam.arrows(dt,look?down('ArrowLeft')-down('ArrowRight'):0,look?down('ArrowUp')-down('ArrowDown'):0)
    this.input.jumpHeld=this.touchJump||this.keys.has('Space')
    const x=this.desk?down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'):down('KeyD')-down('KeyA')
    const y=this.desk?down('KeyW','ArrowUp')-down('KeyS','ArrowDown'):down('KeyW')-down('KeyS')
    const touch=this.touching||this.stickX||this.stickY
    // Only a focused pad sample may clear the neutral latch set on blur.
    const [sx,sy]=touch?[this.stickX,this.stickY]:this.focused===false?[0,0]:this.pad?.()??[0,0]
    if(!this.suspended)this.desk?.axes(x+sx,y+sy,dt)
    this.input.right=x+sx
    this.input.forward=y+sy
    // An anchored action can listen for cancellation while walking is disabled.
    this.padDeflection=touch||this.suspended?0:Math.max(Math.abs(sx),Math.abs(sy))
    this.input.source=x||y?'keyboard':touch?'touch':'pad'
    this.input.explicit=!this.sprintToggle&&!!down('ShiftLeft','ShiftRight')||this.sprint
    this.input.runAllowed=!this.suspended&&this.permits('run')
    if(this.activity?.read().support?.role==='rider'&&!this.suspended&&this.permits('move')){
      this.input.bicycle={pedal:Math.max(down('KeyW'),sy),brake:Math.max(down('KeyS'),-sy),
        steer:Math.max(down('KeyD'),sx)-Math.max(down('KeyA'),-sx)}
    }else this.input.bicycle=undefined
    this.input.run=this.input.explicit||analogSprint(Math.hypot(sx,sy))
    if(!this.permits('move'))this.input.forward=this.input.right=0
    if(this.suspended)this.input.forward=this.input.right=0
    if(!this.input.runAllowed){
      this.input.run=false
      // A finger still holding the button may resume. A toggle may not.
      if(this.sprintToggle||this.sprintPointer===-1)this.sprint=false
    }
    this.spaceEdge=false
    if(this.desk)this.input.right=this.input.forward=0
    if(this.desk||this.hudFullySuspended||!this.permits('jump'))this.input.jump=this.input.jumpHeld=false
    return this.input
  }
}
