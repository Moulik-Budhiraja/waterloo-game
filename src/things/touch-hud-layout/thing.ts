import type {Thing} from '../feature-modules/index.ts'
import {position,type Rect,type Ui} from '../ui-framework/index.ts'
import type {Reference,TextService,StaticKey} from '../localized-text-system/index.ts'
import type {Slot,Winner} from '../interaction-arbitration/index.ts'
import {face,look,marks,type Face,type Look,type Mark} from './actions.ts'
import {copy} from '../localized-text-system/screen.ts'
import {aim,gap,roles,safeEdges,solve,target,top,type Boxes,type Edges,type Role} from './layout.ts'
import {createControls,type Cell,type ControlDefinition,type ControlHandle} from './registry.ts'
export type {ControlDefinition,ControlHandle,ControlInput,ControlMode,ControlRole,ControlState} from './registry.ts'

export type Mode='off'|'play'|'recovery'|'suspended'
// Which cells have a control now, whose it is, and what a finger is doing to it.
export type Assignment=Readonly<{owner:string,driving:boolean,roles:readonly Role[],bindings:Readonly<Partial<Record<Role,string>>>,
  pressed:readonly Role[],disabled:readonly Role[],selected?:string}>
export type TouchSnapshot=Assignment&Readonly<{generation:number,revision:number,mode:Mode,enabled:boolean,row?:number,
  safe?:Readonly<Rect>,limit?:number,bounds:Readonly<Partial<Record<Role|'audio'|'pause'|'review'|'caption',Readonly<Rect>>>>,
  faces?:Readonly<Partial<Record<Slot|'auxiliary',Face>>>}>
export type TouchListener=(event:Readonly<{previous:TouchSnapshot,current:TouchSnapshot,reason:string}>)=>void
export interface TouchLayout {
  read():TouchSnapshot
  subscribe(fn:TouchListener):()=>void
  // One control of one feature. README.md explains each role.
  register(owner:string,definition:ControlDefinition):ControlHandle
}
const media=['(pointer:coarse)','(any-pointer:coarse)','(max-width:620px)']
// These states own the screen. Their fixed controls stay in place but reserve nothing.
const blockers=['paused','in-call','lifting','flying','ui-modal','duty']
const rect=(n:Element):Rect=>{const {x,y,width,height}=n.getBoundingClientRect();return {x,y,width,height}}
const edges=(b:Rect):Edges=>({left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height})
const same=(a:Rect|undefined,b:Rect)=>!!a&&a.x===b.x&&a.y===b.y&&a.width===b.width&&a.height===b.height
type Place=Slot|'auxiliary'
type Faces=Partial<Record<Place,Face>>
const slots:readonly Slot[]=['interact','primary'],ns='http://www.w3.org/2000/svg'
let sessions=0

function put(n:Element,name:string,value?:string){
  if(value===undefined){if(n.hasAttribute(name))n.removeAttribute(name)}
  else if(n.getAttribute(name)!==value)n.setAttribute(name,value)
}
export function sprintPressed(button:HTMLButtonElement,extra:ReturnType<typeof createControls>,on:boolean){
  put(button,'aria-pressed',extra.driving||extra.cell('sprint')?undefined:String(on))
}

function glyph(d='',name=''){
  const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
  if(name)svg.setAttribute('class',name)
  if(d)path.setAttribute('d',d)
  svg.append(path)
  return svg
}
const ink=(svg:SVGElement,mark:Mark)=>{
  const path=svg.firstElementChild!
  if(path.getAttribute('d')!==marks[mark])path.setAttribute('d',marks[mark])
}
// Passive artwork above a button that keeps its own words, name and events.
function mask(){
  const root=document.createElement('div'),mark=glyph('','touch-mark'),short=document.createElement('span'),ring=glyph('M12 2a10 10 0 1 1 0 20a10 10 0 1 1 0-20','touch-ring')
  root.className='touch-face';root.setAttribute('aria-hidden','true')
  ring.firstElementChild!.setAttribute('pathLength','1')
  ring.append(ring.firstElementChild!.cloneNode())
  ring.lastElementChild!.setAttribute('stroke-dasharray','0 1')
  root.append(mark,short,ring)
  return {root,mark,short,ring}
}

export default {
  id:'touch-hud-layout',requires:['ui-framework','localized-text-system','interaction-arbitration','hud-core-readouts'],
  setup(ctx){
    const {city,controls,player,signal,onCleanup}=ctx,ui=ctx.get<Ui>('ui-framework'),text=ctx.get<TextService>('localized-text-system')
    const node=(id:string)=>{
      const n=document.getElementById(id)
      if(!n)throw Error('touch-hud-layout: missing '+id)
      return n
    }
    const body=document.body,hud=node('hud'),game=node('game'),scene=node('scene'),place=node('place'),credit=node('credit')
    const fixed:Partial<Record<Role|'audio'|'pause',HTMLElement>>={stick:node('stick'),radar:node('map'),jump:node('jump'),phone:node('phone'),
      primary:node('primary'),interact:node('act'),audio:node('audio'),pause:node('pause')}
    const actions=[fixed.interact!,fixed.primary!],jump=fixed.jump!,pen=document.createElement('canvas').getContext('2d')!
    const floats=[node('boundary'),node('routeHint')]
    const generation=++sessions,listeners=new Set<TouchListener>()
    const queries=media.map(q=>matchMedia(q))
    const none:Assignment={owner:'play',driving:false,roles:[],bindings:{},pressed:[],disabled:[]}
    let snapshot:TouchSnapshot=Object.freeze({...none,generation,revision:0,mode:'off',enabled:false,bounds:Object.freeze({})})
    let bound:ReturnType<typeof mount>|undefined,busy=false,again=false
    // Controls that other features registered. Their presses arrive through the shared input owner.
    const extra=createControls({
      say(r){const {text:s,fallback}=text.resolve(r);return fallback==='unknown'||fallback==='arguments'?undefined:s},
      changed(){if(!signal.aborted){assign();fit('control');relist()}},
      dropped:cell=>controls.interrupt([fixed[cell]!]),
      unavailable(reason){if(bound)city.notify(reason??text.ref('touch-hud-layout.control.unavailable'))}
    })

    const probe=document.createElement('div')
    probe.className='touch-probe';probe.setAttribute('aria-hidden','true')
    probe.append(...Array.from({length:4},()=>document.createElement('i')))
    game.append(probe)
    onCleanup(()=>probe.remove())

    // Write only what changed, so an unchanged publication leaves the DOM alone.
    function vars(n:HTMLElement,values:Record<string,number>){
      for(const [k,v] of Object.entries(values)){
        const value=v+'px'
        if(n.style.getPropertyValue(k)!==value)n.style.setProperty(k,value)
      }
    }
    function toggle(n:Element,name:string,on:boolean){if(n.classList.contains(name)!==on)n.classList.toggle(name,on)}
    const at=(r:Rect,canvas:Rect)=>({'--x':r.x-canvas.x,'--y':r.y-canvas.y,'--w':r.width,'--h':r.height})
    const words=(key:StaticKey|Reference)=>text.resolve(typeof key==='string'?text.ref(key):key)
    const blocked=()=>blockers.some(c=>body.classList.contains(c))
    const wanted=()=>queries[0].matches||queries[2].matches||navigator.maxTouchPoints>0&&queries[1].matches

    function mount(){
      const undo:(()=>void)[]=[]
      const release=()=>{while(undo.length)undo.pop()!()}
      try{
        const claim=ui.arrange('touch-hud-layout')
        undo.push(claim.release)
        const sprint=document.createElement('button')
        sprint.id='sprint';sprint.type='button'
        sprint.append(glyph(marks.sprint))
        const review=document.createElement('button'),variant=glyph('','touch-variant')
        review.id='review';review.type='button';review.className='touch-box';review.hidden=true
        review.append(glyph(marks.list))
        review.onclick=openReview
        const masks={interact:mask(),primary:mask(),auxiliary:mask()}
        const auxiliary=document.createElement('button'),label=document.createElement('span'),wheel=glyph(marks.wheel,'touch-wheel')
        auxiliary.id='auxiliary';auxiliary.type='button';auxiliary.hidden=true;auxiliary.append(label);masks.auxiliary.root.classList.add('touch-extra')
        const caption=document.createElement('div')
        caption.className='touch-caption';caption.hidden=true;caption.setAttribute('aria-hidden','true')
        const note=document.createElement('p'),resume=document.createElement('button')
        note.className='touch-note';note.setAttribute('role','status')
        resume.className='touch-resume';resume.type='button';resume.hidden=true
        resume.onclick=()=>{controls.clear();setMode('play');fit('resume')}
        fixed.jump!.before(sprint);jump.after(auxiliary)
        hud.prepend(note,resume);hud.append(review,masks.interact.root,masks.primary.root,masks.auxiliary.root,caption)
        jump.append(variant);fixed.stick!.append(wheel)
        undo.push(()=>{
          for(const n of [sprint,caption,note,resume,review,variant,wheel,auxiliary,...Object.values(masks).map(m=>m.root)])n.remove()
          delete jump.dataset.variant
          jump.setAttribute('aria-label',copy('shell.play.jump'));jump.removeAttribute('aria-disabled');jump.hidden=false
        })
        const menu=ui.register('touch-hud-layout',{id:'review',title:words('touch-hud-layout.review.name').text,kind:'menu',slot:'menu',
          capture:'blocking',close(){if(bound)bound.open=false}})
        undo.push(menu)
        undo.push(controls.bindSprint(sprint))
        fixed.sprint=sprint;fixed.auxiliary=auxiliary
        undo.push(()=>{delete fixed.sprint;delete fixed.auxiliary})
        const nodes=Object.values(fixed)
        body.classList.add('touch-hud')
        for(const n of nodes)n.classList.add('touch-box')
        for(const n of floats)n.classList.add('touch-float')
        undo.push(()=>{
          controls.interrupt([scene,...nodes])
          controls.suspended=false
          controls.hudFullySuspended=false
          body.classList.remove('touch-hud','touch-recovery','touch-suspended')
          place.classList.remove('touch-plain','touch-compact','touch-three')
          hud.removeAttribute('role');hud.removeAttribute('aria-label')
          for(const n of [...nodes,...floats,body]){
            n.classList.remove('touch-box','touch-float','touch-symbol','touch-timed','touch-pressed')
            for(const k of ['--x','--y','--w','--h','--touch-left','--touch-right','--touch-top','--touch-bottom'])n.style.removeProperty(k)
            if(!n.getAttribute('style'))n.removeAttribute('style')
          }
        })
        const taken=new Map<Cell,{key?:string,release:()=>void}>()
        undo.push(()=>{for(const t of taken.values())t.release();taken.clear()})
        const b={claim,sprint,auxiliary,label,taken,caption,note,resume,review,masks,nodes,release,mode:'play' as Exclude<Mode,'off'>,
          driving:false,open:false,crowded:'',
          placed:new Map<string,Rect>(),canvas:undefined as Rect|undefined,language:-1,
          looks:{} as Partial<Record<Place,Look>>,faces:{} as Faces,
          rows:[] as readonly {slot:Slot,key?:string,full:string}[],revision:0,focus:undefined as {slot:Place,key?:string}|undefined}
        return b
      }catch(error){release();throw error}
    }
    function setMode(mode:Exclude<Mode,'off'>){
      const b=bound!
      if(b.mode===mode)return
      b.mode=mode
      controls.suspended=mode!=='play'
      controls.hudFullySuspended=mode==='suspended'
      controls.arbitration?.cancel('layout')
      controls.clear()
      toggle(body,'touch-recovery',mode!=='play')
      toggle(body,'touch-suspended',mode==='suspended')
      if(mode==='play'){hud.removeAttribute('role');hud.removeAttribute('aria-label')}
      else{hud.setAttribute('role','region');hud.setAttribute('aria-label',words('touch-hud-layout.recovery.name').text)}
    }
    function translate(ready:boolean){
      const b=bound!,revision=text.read().revision*2+Number(ready)
      if(b.language===revision)return
      b.language=revision
      const info=words(ready?'touch-hud-layout.recovery.ready':'touch-hud-layout.recovery.note')
      const back=words('map.page.resume')
      b.note.lang=info.locale;b.note.textContent=info.text
      b.resume.lang=back.locale;b.resume.textContent=back.text
      const review=words('touch-hud-layout.review.name')
      b.review.lang=review.locale;b.review.setAttribute('aria-label',review.text)
      if(b.mode!=='play')hud.setAttribute('aria-label',words('touch-hud-layout.recovery.name').text)
    }
    // Give each registered control its cell. The input owner cancels a finger that is already there.
    function assign(){
      const b=bound
      if(!b)return
      const started=extra.driving&&!b.driving
      b.driving=extra.driving
      const usable=(cell:Cell)=>extra.ready(cell)&&!(extra.driving&&controls.suspended)
      for(const cell of ['stick','sprint','auxiliary'] as const){
        const own=b.taken.get(cell),want=extra.cell(cell)
        if(want&&!own)b.taken.set(cell,{release:controls.bindGrip(fixed[cell]!,
          {enabled:()=>usable(cell),refuse:()=>extra.refuse(cell),input:e=>extra.input(cell,e)})})
        else if(!want&&own){b.taken.delete(cell);own.release()}
      }
      const want=extra.cell('jump'),own=b.taken.get('jump'),key=want&&want.key+extra.driving
      if(own&&own.key!==key){b.taken.delete('jump');own.release()}
      // On foot, a body owner that already has the button keeps it.
      if(want&&!b.taken.has('jump')&&(extra.driving||!controls.vertical))b.taken.set('jump',{key,release:controls.bindVertical({id:want.key,variant:'jump',
        enabled:()=>usable('jump'),refuse:()=>extra.refuse('jump'),
        input:e=>extra.input('jump',{phase:e.phase,device:e.device,pointer:e.pointer??''})},extra.driving)})
      if(started)controls.interrupt([jump,b.sprint])
    }
    function title(n:HTMLElement,name:{text:string,locale:string}){
      if(n.getAttribute('aria-label')!==name.text)n.setAttribute('aria-label',name.text)
      put(n,'lang',name.locale)
    }
    function hide(n:HTMLElement,off:boolean){if(n.hidden!==off)n.hidden=off}
    // Names, symbols and states of the cells that a registered control can take.
    function dress(){
      const b=bound!,run=extra.cell('sprint'),aux=extra.cell('auxiliary')
      const describe=(n:HTMLElement,own:typeof run)=>put(n,'aria-description',own?.state!.reason&&!own.state!.enabled?words(own.state!.reason).text:undefined)
      title(b.sprint,words(run?.def.name??'touch-hud-layout.sprint.name'))
      ink(b.sprint.querySelector('svg')!,run?.def.mark??'sprint');describe(b.sprint,run)
      hide(b.sprint,extra.driving&&!run);hide(jump,extra.driving&&!extra.cell('jump'))
      sprintPressed(b.sprint,extra,controls.sprint)
      describe(jump,b.taken.has('jump')?extra.cell('jump'):undefined)
      toggle(fixed.stick!,'touch-steer',extra.driving)
      hide(b.auxiliary,!aux||extra.driving&&b.mode!=='play')
      if(!aux)return
      const own=words(aux.def.name)
      title(b.auxiliary,own);describe(b.auxiliary,aux)
      if(b.label.textContent!==own.text)b.label.textContent=own.text
      put(b.auxiliary,'aria-disabled',String(!extra.ready('auxiliary')));put(b.auxiliary,'aria-busy',aux.busy?'true':undefined)
      toggle(b.masks.auxiliary.root,'touch-timed',aux.state!.progress!==undefined)
      progress('auxiliary',aux.state!.progress??0)
    }
    // The visible words of an action, without its key glyph or seat hint.
    function sentence(n:HTMLElement){
      return [...n.childNodes].filter(c=>!(c instanceof Element&&c.matches('kbd,progress,.changeSeat'))).map(c=>c.textContent).join('').trim()
    }
    const winner=(slot:Slot):Winner|undefined=>slot==='interact'&&controls.overridden?.()?undefined:controls.arbitration?.service.current()[slot]
    // Measure the real run in the real font. The scale applies once.
    function appearance(action:number){
      const b=bound!,scale=text.read().text,faces:Faces={},measure=(t:string)=>pen.measureText(t).width
      pen.font='600 '+14*scale+'px Inter, sans-serif'
      slots.forEach((slot,i)=>{
        const n=actions[i],w=winner(slot)
        if(n.hidden)return
        // A busy hand keeps its last look, like its last words.
        const note=w&&extra.annotation(w.key.split('/')[0],w.verb)
        const shape=note??(w||slot==='interact'?look(w):b.looks[slot]??look())
        b.looks[slot]=shape
        const kbd=n.querySelector('kbd')
        faces[slot]=face({full:sentence(n),short:shape.short&&words(shape.short).text,action,scale,progress:!!w?.timed||!!n.querySelector('progress'),
          taken:kbd?.offsetWidth?kbd.offsetWidth+4:0,measure})
      })
      const aux=extra.cell('auxiliary')
      if(aux&&!b.auxiliary.hidden){
        const {def,state}=aux
        b.looks.auxiliary=def
        faces.auxiliary=face({full:words(def.name).text,short:def.short&&words(def.short).text,action:target,scale,progress:state!.progress!==undefined,measure})
      }
      return faces
    }
    const terse=(faces:Faces)=>slots.some(slot=>faces[slot]&&faces[slot]!=='words')
    // The button keeps all its words and its accessible name. Only the drawing changes.
    function draw(faces:Faces){
      const b=bound!,overflow:string[]=[]
      b.faces=faces
      for(const slot of [...slots,'auxiliary'] as const){
        const n=fixed[slot]!,{root,mark,short}=b.masks[slot],shown=faces[slot],shape=b.looks[slot]
        if(root.hidden!==!shown)root.hidden=!shown
        toggle(n,'touch-symbol',!!shown&&shown!=='words')
        if(slot!=='auxiliary'){
          const timed=!!winner(slot)?.timed
          toggle(n,'touch-timed',timed);toggle(root,'touch-timed',timed)
        }
        if(!shown||!shape)continue
        if(root.dataset.face!==shown)root.dataset.face=shown
        ink(mark,shape.mark)
        const brief=shown==='verb'?words(shape.short!):shown==='words'&&slot==='auxiliary'?words(extra.cell(slot)!.def.name):undefined
        if(short.textContent!==(brief?.text??''))short.textContent=brief?.text??''
        if(brief&&short.lang!==brief.locale)short.lang=brief.locale
        // A pedal keeps to its symbol and its accessible name. So does aiming while a table game has the screen.
        if(shown!=='words'&&!(slot==='auxiliary'&&(extra.driving||controls.desk)))overflow.push(slot==='auxiliary'?b.label.textContent!:sentence(n))
      }
      const line=overflow.join('\n')
      if(b.caption.textContent!==line)b.caption.textContent=line
      if(b.caption.hidden!==!line)b.caption.hidden=!line
      if(line&&b.caption.lang!==text.read().locale)b.caption.lang=text.read().locale
    }
    // Every current action with all its terms. A row moves focus and uses nothing.
    function openReview(){
      const b=bound
      if(!b||b.mode!=='play'||blocked()||b.review.hidden)return
      list(slots.flatMap((slot,i)=>actions[i].hidden?[]:[{slot,key:winner(slot)?.key,full:sentence(actions[i])}]))
      if(b.open)ui.feedback?.('touch-hud-layout','review','select')
    }
    // A blocking screen suspends the winners, so an open list keeps the ones it started with.
    function relist(){if(bound?.open)list(bound.rows)}
    function list(rows:readonly {slot:Slot,key?:string,full:string}[]){
      const b=bound!,more=extra.extras()
      if(!rows.length&&!more.length){if(b.open)ui.dismiss('touch-hud-layout','review');return}
      b.rows=rows
      const title=words('touch-hud-layout.review.name').text
      const picked=extra.cell('auxiliary')?.key
      b.open=ui.present('touch-hud-layout','review',{revision:++b.revision,title,text:words('touch-hud-layout.review.note').text,
        selected:more.length&&picked?'extra '+picked:undefined,
        items:[...rows.map(row=>({id:row.slot as string,label:row.full,command(){
          ui.dismiss('touch-hud-layout','review')
          b.focus={slot:row.slot,key:row.key}
        }})),...more.map(({key,def,state})=>({id:'extra '+key,label:words(def.name).text,detail:!state!.enabled&&state!.reason?'· '+words(state!.reason).text:undefined,
          command(){
            ui.dismiss('touch-hud-layout','review')
            if(extra.select(key))b.focus={slot:'auxiliary',key}
          }}))]})||b.open
    }
    // Jump shows what the button does now. Its owner still decides what happens.
    function vertical(){
      const b=bound!,custom=controls.vertical
      let variant:Mark='jump',on=controls.permits('jump')
      // The body's owner may have let the button go since the last change.
      if(extra.cell('jump')&&!custom)assign()
      const own=b.taken.has('jump')?extra.cell('jump'):undefined
      if(own){variant=own.def.mark;on=extra.ready('jump')}
      else if(custom){variant=custom.variant;on=custom.enabled()}
      else if(player.swimming){
        // Surface water dives only from a moving stroke in full depth.
        variant='dive';on&&=Math.hypot(controls.input.right,controls.input.forward)>.1&&player.swimDepth===1
      }else if(player.mantle||!player.grounded&&player.elapsed-player.lastGround>=.09)variant='grab'
      const name=own?words(own.def.name):variant==='jump'?{text:copy('shell.play.jump'),locale:text.read().locale}:words(('touch-hud-layout.'+variant+'.name') as StaticKey)
      if(jump.dataset.variant!==variant){
        jump.dataset.variant=variant
        ink(jump.querySelector<SVGElement>('.touch-variant')!,variant)
      }
      if(jump.getAttribute('aria-label')!==name.text)jump.setAttribute('aria-label',name.text)
      const disabled=String(!on)
      if(jump.getAttribute('aria-disabled')!==disabled)jump.setAttribute('aria-disabled',disabled)
    }
    function measure(){
      const v=window.visualViewport,root=document.documentElement,[left,topInset,right,bottom]=[...probe.children].map(n=>n.getBoundingClientRect().width)
      const canvas=rect(game),layout={left:0,top:0,right:root.clientWidth,bottom:root.clientHeight}
      const visual=v?{left:v.offsetLeft,top:v.offsetTop,right:v.offsetLeft+v.width,bottom:v.offsetTop+v.height}:layout
      return {canvas,safe:canvas.width&&canvas.height?safeEdges(layout,visual,edges(canvas),{left,top:topInset,right,bottom}):undefined}
    }
    // Prefer the largest row, then the fullest title that leaves it clear.
    function choose(safe:Edges,canvas:Rect,three:boolean){
      const upper=top(safe),foreign=bound!.claim.others(),buttons=three?Object.values(upper):[upper.pause,upper.audio]
      toggle(place,'touch-three',three)
      const query=(obstacles:Rect[])=>({safe,credit:rect(credit),game:edges(canvas),landscape:innerWidth>innerHeight,height:innerHeight,obstacles})
      let best:{found:NonNullable<ReturnType<typeof solve>>,plain:boolean,compact:boolean}|undefined
      const had=[place.classList.contains('touch-plain'),place.classList.contains('touch-compact')]
      const set=(plain:boolean,compact:boolean)=>{toggle(place,'touch-plain',plain);toggle(place,'touch-compact',compact)}
      for(const [plain,compact] of [[false,false],[true,false],[true,true]]){
        set(plain,compact)
        const found=solve(query([...buttons,rect(place),...foreign]))
        if(found&&(!best||found.row<best.found.row))best={found,plain,compact}
      }
      if(!best){
        const found=solve(query(buttons),4)
        if(found)best={found,plain:true,compact:true}
      }
      if(best)set(best.plain,best.compact)
      else set(had[0],had[1])
      return best&&{...best.found,upper}
    }
    function publish(reason:string,mode:Mode,data:Partial<TouchSnapshot>={}){
      const next={...assignment(mode),generation,mode,enabled:mode==='play'&&!blocked(),bounds:{},...data}
      const {revision,...old}=snapshot
      if(JSON.stringify(old)===JSON.stringify(next))return
      const previous=snapshot
      snapshot=Object.freeze({...next,revision:revision+1,bounds:Object.freeze(next.bounds)})
      changes.push(Object.freeze({previous,current:snapshot,reason}))
      if(telling)return
      // A change made by a listener waits until everyone has heard this one.
      telling=true
      try{while(changes.length){
        const change=changes.shift()!
        for(const fn of [...listeners])try{fn(change)}catch{listeners.delete(fn)}
      }}finally{telling=false}
    }
    const changes:Parameters<TouchListener>[0][]=[]
    let telling=false
    function assignment(mode:Mode):Assignment{
      const b=bound
      if(!b||mode==='off')return none
      const {owner}=ui.read(),{pressed,disabled,bindings}=contacts()
      return {owner,driving:extra.driving,roles:mode==='play'&&!blocked()?roles.filter(k=>!fixed[k]?.hidden):[],bindings,pressed,disabled,
        selected:extra.extras().length?extra.cell('auxiliary')?.key:undefined}
    }
    function contacts(){
      const b=bound!,on:Role[]=[],off:Role[]=[],bindings:Partial<Record<Role,string>>={}
      for(const k of ['stick','jump','sprint','primary','interact','auxiliary'] as const){
        const n=fixed[k]!
        if(n.hidden)continue
        if(n.classList.contains('touch-pressed'))on.push(k)
        if(n.getAttribute('aria-disabled')==='true')off.push(k)
        const id=k==='primary'||k==='interact'?winner(k)?.key:b.taken.has(k)?extra.cell(k)?.key:k==='jump'?controls.vertical?.id??'original':k==='auxiliary'?undefined:'original'
        if(id!==undefined)bindings[k]=id
      }
      return {pressed:on,disabled:off,bindings}
    }
    // Presses and winners change without moving anything.
    let signature=''
    function sync(){
      if(!bound)return
      const next=JSON.stringify(contacts())
      if(signature===next)return
      signature=next
      const {row,safe,limit,bounds,faces}=snapshot
      publish('input',snapshot.mode,{row,safe,limit,bounds,faces})
    }
    function pass(reason:string){
      if(!wanted()){
        if(bound){const b=bound;bound=undefined;b.release();publish(reason,'off')}
        return
      }
      const fresh=!bound,b=bound??=mount()
      if(fresh)assign()
      // The map and duty screens hide the measured HUD. Closing them fits again.
      if(['paused','duty'].some(c=>body.classList.contains(c))){publish(reason,b.mode,{row:snapshot.row,safe:snapshot.safe,limit:snapshot.limit,bounds:snapshot.bounds});return}
      const {canvas,safe}=measure()
      if(b.canvas&&!same(b.canvas,canvas))controls.interrupt([scene])
      b.canvas=canvas
      if(!safe||safe.right-safe.left<target||safe.bottom-safe.top<target){
        if(!blocked())setMode('suspended')
        translate(false)
        if(!b.resume.hidden)b.resume.hidden=true
        b.claim.set({x:canvas.x,y:canvas.y,width:0,height:0},{})
        publish(reason,b.mode);return
      }
      vars(body,{'--touch-left':safe.left-canvas.x,'--touch-top':safe.top-canvas.y,
        '--touch-right':canvas.x+canvas.width-safe.right,'--touch-bottom':canvas.y+canvas.height-safe.bottom})
      const area={x:safe.left,y:safe.top,width:safe.right-safe.left,height:safe.bottom-safe.top}
      // The review button exists only while an action cannot show all its words.
      // A blocking screen suspends the winners, so the last look waits behind it.
      const waiting=blocked()
      let three=waiting&&!b.review.hidden,fitted=choose(safe,canvas,three)
      dress()
      const many=extra.extras().length>1,tight=()=>b.crowded!==''&&b.crowded===b.caption.textContent+JSON.stringify([area,text.read().text])
      let faces=waiting?b.faces:fitted?appearance(fitted.boxes.primary.width):{}
      if(!waiting&&fitted&&(terse(faces)||many||tight())){
        const next=choose(safe,canvas,true)
        if(next){fitted=next;faces=appearance(next.boxes.primary.width);three=true}
        else fitted=choose(safe,canvas,false)
      }
      if(!blocked()){
        if(!fitted)setMode('recovery')
        else if(b.mode==='suspended')setMode('recovery')
      }
      translate(!!fitted)
      dress();vertical()
      if(b.resume.hidden!==!fitted)b.resume.hidden=!fitted
      if(!fitted){b.claim.set(area,{});publish(reason,b.mode,{safe:area});return}
      const {review,...upper}=fitted.upper
      const bounds:Partial<Record<Role|'audio'|'pause'|'review'|'caption',Rect>>={...fitted.boxes as Boxes,...upper}
      if(three)bounds.review=review
      const moved=(Object.keys(fixed) as (keyof typeof fixed)[]).filter(k=>{
        const old=b.placed.get(k)
        return !!old&&!same(old,bounds[k]!)
      }).map(k=>fixed[k]!)
      if(moved.length)controls.interrupt(moved)
      for(const [k,n] of Object.entries(fixed)){
        const r=bounds[k as Role]!
        b.placed.set(k,r)
        vars(n,at(r,canvas))
      }
      for(const slot of [...slots,'auxiliary'] as const)vars(b.masks[slot].root,at(bounds[slot]!,canvas))
      if(three)vars(b.review,at(review,canvas))
      if(b.mode!=='play'){draw({});if(!b.review.hidden)b.review.hidden=true;b.claim.set(area,{});publish(reason,b.mode,{safe:area,row:fitted.row,limit:fitted.limit,bounds:{}});return}
      if(b.review.hidden!==!three)b.review.hidden=!three
      if(!waiting)draw(faces)
      const reserve:Record<string,Rect>={}
      if(!blocked()){
        reserve.look=bounds.look!
        if(!b.sprint.hidden)reserve.pedal=bounds.sprint!
        if(!b.auxiliary.hidden)reserve.context=bounds.auxiliary!
        if(!actions[1].hidden)reserve.primary=bounds.primary!
        const taken=[rect(place),aim(edges(canvas)),...roles.filter(k=>!fixed[k]?.hidden).map(k=>bounds[k]!),
          bounds.audio!,bounds.pause!,...three?[review]:[]]
        if(three)reserve.action=review
        const field={...area,height:fitted.limit-safe.top}
        const strips=[[b.caption,'caption'],[floats[0],'boundary'],[floats[1],'route']] as const
        const lay=(order:readonly (typeof strips)[number][])=>{
          const used=[...taken],spots:{n:HTMLElement,slot:string,free?:Rect,size:Rect}[]=[]
          for(const [n,slot] of order){
            const size=rect(n)
            if(!size.width||!size.height)continue
            const free=position(slot,size,field,used,bounds.radar!,bounds.interact!)
            spots.push({n,slot,free,size})
            if(free)used.push(free)
          }
          return spots
        }
        const full=(spots:ReturnType<typeof lay>)=>spots.every(s=>s.free||s.n===b.caption)
        let spots=lay(strips)
        // A notice has no other place to be read. The terms do, in the list.
        if(!full(spots)){const other=lay([strips[1],strips[2],strips[0]]);if(full(other))spots=other}
        for(const {n,slot,free,size} of spots){
          if(n===b.caption){
            toggle(n,'touch-nofit',!free)
            if(!free){
              // The terms move into the list when no strip is clear for them.
              if(!three&&!tight()){b.crowded=n.textContent+JSON.stringify([area,text.read().text]);again=true}
              continue
            }
            bounds.caption=free
          }
          const spot=free??{...size,x:safe.left+(area.width-size.width)/2,y:safe.top+target+gap}
          vars(n,{'--x':spot.x-canvas.x,'--y':spot.y-canvas.y})
          reserve[slot]=spot
        }
      }
      b.claim.set(area,reserve)
      const shown={...bounds}
      for(const k of roles)if(fixed[k]?.hidden)delete shown[k]
      publish(reason,'play',{safe:area,row:fitted.row,limit:fitted.limit,bounds:shown,faces})
    }
    // Reservations and class changes can notify us again inside one pass.
    function fit(reason:string){
      if(signal.aborted)return
      if(busy){again=true;return}
      busy=true
      try{
        let left=3
        do{again=false;pass(reason)}while(again&&--left)
      }finally{busy=false}
    }

    const size=new ResizeObserver(()=>fit('size'))
    onCleanup(()=>size.disconnect())
    onCleanup(()=>{extra.stop();const b=bound;bound=undefined;b?.release();listeners.clear();changes.length=0})
    for(const n of [game,place,credit,...floats,...probe.children])size.observe(n)
    let state='',offers=''
    const classes=new MutationObserver(()=>{
      const next=blockers.filter(c=>body.classList.contains(c)).join()
      if(state!==next){state=next;fit('owner')}
    })
    classes.observe(body,{attributes:true,attributeFilter:['class']})
    onCleanup(()=>classes.disconnect())
    // The resolver republishes every step. Only new words or presence change the fit.
    const winners=new MutationObserver(()=>{
      const next=JSON.stringify(actions.map(n=>[n.hidden,n.textContent,!!n.querySelector('progress')]))
      if(offers!==next){offers=next;fit('action')}
    })
    for(const n of actions)winners.observe(n,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['hidden']})
    onCleanup(()=>winners.disconnect())
    let foreign=''
    onCleanup(ui.subscribe(n=>{
      if(n.type!=='layout'||!bound)return
      const next=JSON.stringify(bound.claim.others())
      if(foreign!==next){foreign=next;fit('reservation')}
    }))
    const resized=()=>fit('viewport')
    window.addEventListener('resize',resized,{signal})
    window.addEventListener('orientationchange',resized,{signal})
    for(const type of ['resize','scroll'])window.visualViewport?.addEventListener(type,resized,{signal})
    for(const q of queries)q.addEventListener('change',resized,{signal})
    document.fonts.addEventListener('loadingdone',()=>fit('fonts'),{signal})
    onCleanup(text.subscribe(()=>{
      if(bound&&ui.read().page==='review')ui.dismiss('touch-hud-layout','review','text')
      fit('text')
    }))
    // Same words can belong to a new winner. Redraw its symbol, and stop showing a press that has ended.
    let shown='',table=false
    const looks=()=>{
      const next=JSON.stringify(slots.map(k=>{const w=winner(k);return w&&[w.key,w.timed]}))
      if(shown!==next){shown=next;fit('action')}
    }
    function progress(slot:Place,value:number){
      const fill=bound?.masks[slot].ring.lastElementChild,dash=value+' 1'
      if(fill&&fill.getAttribute('stroke-dasharray')!==dash)fill.setAttribute('stroke-dasharray',dash)
    }
    onCleanup(controls.arbitration!.service.subscribe(n=>{
      if(!bound)return
      if(n.event==='selection')queueMicrotask(()=>{if(!signal.aborted)looks()})
      if(!n.slot||!['begin','progress','cancel','finish'].includes(n.event))return
      progress(n.slot,n.event==='progress'?Math.min(1,n.progress??0):0)
      if(n.event==='cancel')toggle(fixed[n.slot]!,'touch-pressed',false)
    }))
    fit('start')

    const service:TouchLayout={
      read(){sync();return snapshot},
      subscribe(fn){if(!signal.aborted)listeners.add(fn);return ()=>{listeners.delete(fn)}},
      register:extra.register
    }
    return {service,update(){
      if(!bound)return
      // A table game drops a caption without changing a button.
      if(table!==!!controls.desk){table=!!controls.desk;fit('action')}
      const {sprint}=bound,available=String(extra.cell('sprint')?!extra.ready('sprint'):!controls.permits('run'))
      if(sprint.getAttribute('aria-disabled')!==available)sprint.setAttribute('aria-disabled',available)
      sprint.toggleAttribute('data-on',controls.sprint)
      sprintPressed(sprint,extra,controls.sprint)
      vertical()
      const next=bound.focus
      if(next&&!blocked()&&!controls.blocked){
        // The winner returns after the menu closes. Another one under the same words is not the row chosen.
        bound.focus=undefined
        const n=fixed[next.slot]!
        if(!n.hidden&&(next.slot==='auxiliary'?extra.cell(next.slot):winner(next.slot))?.key===next.key)n.focus({preventScroll:true})
      }
      sync()
    }}
  }
} satisfies Thing
