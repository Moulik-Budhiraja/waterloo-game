import type {Thing} from '../feature-modules/index.ts'
import {position,type Rect,type Ui} from '../ui-framework/index.ts'
import type {TextService,StaticKey} from '../localized-text-system/index.ts'
import {aim,gap,roles,safeEdges,solve,target,top,type Boxes,type Edges,type Role} from './layout.ts'

export type Mode='off'|'play'|'recovery'|'suspended'
export type TouchSnapshot=Readonly<{generation:number,revision:number,mode:Mode,enabled:boolean,row?:number,
  safe?:Readonly<Rect>,limit?:number,bounds:Readonly<Partial<Record<Role|'audio'|'pause',Readonly<Rect>>>>}>
export type TouchListener=(event:Readonly<{previous:TouchSnapshot,current:TouchSnapshot,reason:string}>)=>void
export interface TouchLayout {
  read():TouchSnapshot
  subscribe(fn:TouchListener):()=>void
}
const media=['(pointer:coarse)','(any-pointer:coarse)','(max-width:620px)']
// These states own the screen. Their fixed controls stay in place but reserve nothing.
const blockers=['paused','in-call','lifting','flying','ui-modal','duty']
const rect=(n:Element):Rect=>{const {x,y,width,height}=n.getBoundingClientRect();return {x,y,width,height}}
const edges=(b:Rect):Edges=>({left:b.x,top:b.y,right:b.x+b.width,bottom:b.y+b.height})
const same=(a:Rect|undefined,b:Rect)=>!!a&&a.x===b.x&&a.y===b.y&&a.width===b.width&&a.height===b.height
let sessions=0

export default {
  id:'touch-hud-layout',requires:['ui-framework','localized-text-system','interaction-arbitration','hud-core-readouts'],
  setup(ctx){
    const {controls,signal,onCleanup}=ctx,ui=ctx.get<Ui>('ui-framework'),text=ctx.get<TextService>('localized-text-system')
    const node=(id:string)=>{
      const n=document.getElementById(id)
      if(!n)throw Error('touch-hud-layout: missing '+id)
      return n
    }
    const body=document.body,hud=node('hud'),game=node('game'),scene=node('scene'),place=node('place'),credit=node('credit')
    const fixed:Partial<Record<Role|'audio'|'pause',HTMLElement>>={stick:node('stick'),radar:node('map'),jump:node('jump'),phone:node('phone'),
      primary:node('primary'),interact:node('act'),audio:node('audio'),pause:node('pause')}
    const actions=[fixed.interact!,fixed.primary!],floats=[node('boundary'),node('routeHint')]
    const generation=++sessions,listeners=new Set<TouchListener>()
    const queries=media.map(q=>matchMedia(q))
    let snapshot:TouchSnapshot=Object.freeze({generation,revision:0,mode:'off',enabled:false,bounds:Object.freeze({})})
    let bound:ReturnType<typeof mount>|undefined,busy=false,again=false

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
    const words=(key:StaticKey)=>text.resolve(text.ref(key))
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
        const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
        svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true')
        path.setAttribute('d','M5 12l7-7 7 7M5 20l7-7 7 7')
        svg.append(path);sprint.append(svg)
        const caption=document.createElement('div')
        caption.className='touch-caption';caption.hidden=true;caption.setAttribute('aria-hidden','true')
        const note=document.createElement('p'),resume=document.createElement('button')
        note.className='touch-note';note.setAttribute('role','status')
        resume.className='touch-resume';resume.type='button';resume.hidden=true
        resume.onclick=()=>{controls.clear();setMode('play');fit('resume')}
        fixed.jump!.before(sprint)
        hud.prepend(note,resume);hud.append(caption)
        undo.push(()=>{for(const n of [sprint,caption,note,resume])n.remove()})
        undo.push(controls.bindSprint(sprint))
        fixed.sprint=sprint
        undo.push(()=>{delete fixed.sprint})
        const nodes=Object.values(fixed)
        body.classList.add('touch-hud')
        for(const n of nodes)n.classList.add('touch-box')
        for(const n of floats)n.classList.add('touch-float')
        undo.push(()=>{
          controls.interrupt([scene,...nodes])
          controls.suspended=false
          body.classList.remove('touch-hud','touch-recovery','touch-suspended')
          place.classList.remove('touch-plain','touch-compact')
          hud.removeAttribute('role');hud.removeAttribute('aria-label')
          for(const n of [...nodes,...floats,body]){
            n.classList.remove('touch-box','touch-float','touch-symbol','touch-pressed')
            for(const k of ['--x','--y','--w','--h','--touch-left','--touch-right','--touch-top','--touch-bottom'])n.style.removeProperty(k)
            if(!n.getAttribute('style'))n.removeAttribute('style')
          }
        })
        return {claim,sprint,caption,note,resume,nodes,release,mode:'play' as Exclude<Mode,'off'>,
          placed:new Map<string,Rect>(),canvas:undefined as Rect|undefined,labels:new Map<HTMLElement,string>(),fonts:0,language:-1}
      }catch(error){release();throw error}
    }
    function setMode(mode:Exclude<Mode,'off'>){
      const b=bound!
      if(b.mode===mode)return
      b.mode=mode
      controls.suspended=mode!=='play'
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
      const name=words('touch-hud-layout.sprint.name'),info=words(ready?'touch-hud-layout.recovery.ready':'touch-hud-layout.recovery.note')
      const back=words('map.page.resume')
      b.sprint.lang=name.locale;b.sprint.setAttribute('aria-label',name.text)
      b.note.lang=info.locale;b.note.textContent=info.text
      b.resume.lang=back.locale;b.resume.textContent=back.text
      if(b.mode!=='play')hud.setAttribute('aria-label',words('touch-hud-layout.recovery.name').text)
    }
    // Choose words or a symbol for each action. The accessible name never changes.
    function labels(){
      const b=bound!,overflow:string[]=[]
      for(const n of actions){
        const label=n.hidden?'':n.textContent!.trim(),key=[label,n.style.getPropertyValue('--w'),text.read().text,b.fonts,!!n.querySelector('progress')].join('|')
        if(!label){b.labels.delete(n);continue}
        if(b.labels.get(n)!==key){
          n.classList.remove('touch-symbol')
          // A blocked screen hides the button. Measure it on return.
          if(!n.clientWidth)continue
          b.labels.set(n,key)
          n.classList.toggle('touch-symbol',n.scrollWidth>n.clientWidth||n.scrollHeight>n.clientHeight)
        }
        if(n.classList.contains('touch-symbol'))overflow.push(n===fixed.interact&&n.querySelector('kbd')?label.replace(/^\S+\s+/,''):label)
      }
      const line=overflow.join('\n')
      if(b.caption.textContent!==line)b.caption.textContent=line
      if(b.caption.hidden!==!line)b.caption.hidden=!line
    }
    function measure(){
      const v=window.visualViewport,root=document.documentElement,[left,topInset,right,bottom]=[...probe.children].map(n=>n.getBoundingClientRect().width)
      const canvas=rect(game),layout={left:0,top:0,right:root.clientWidth,bottom:root.clientHeight}
      const visual=v?{left:v.offsetLeft,top:v.offsetTop,right:v.offsetLeft+v.width,bottom:v.offsetTop+v.height}:layout
      return {canvas,safe:canvas.width&&canvas.height?safeEdges(layout,visual,edges(canvas),{left,top:topInset,right,bottom}):undefined}
    }
    // Prefer the largest row, then the fullest title that leaves it clear.
    function choose(safe:Edges,canvas:Rect){
      const upper=top(safe),foreign=bound!.claim.others()
      const query=(obstacles:Rect[])=>({safe,credit:rect(credit),game:edges(canvas),landscape:innerWidth>innerHeight,height:innerHeight,obstacles})
      let best:{found:NonNullable<ReturnType<typeof solve>>,plain:boolean,compact:boolean}|undefined
      const had=[place.classList.contains('touch-plain'),place.classList.contains('touch-compact')]
      const set=(plain:boolean,compact:boolean)=>{toggle(place,'touch-plain',plain);toggle(place,'touch-compact',compact)}
      for(const [plain,compact] of [[false,false],[true,false],[true,true]]){
        set(plain,compact)
        const found=solve(query([upper.pause,upper.audio,rect(place),...foreign]))
        if(found&&(!best||found.row<best.found.row))best={found,plain,compact}
      }
      if(!best){
        const found=solve(query([upper.pause,upper.audio]),4)
        if(found)best={found,plain:true,compact:true}
      }
      if(best)set(best.plain,best.compact)
      else set(had[0],had[1])
      return best&&{...best.found,upper}
    }
    function publish(reason:string,mode:Mode,data:Partial<TouchSnapshot>={}){
      const next={generation,mode,enabled:mode==='play'&&!blocked(),bounds:{},...data}
      const {revision,...old}=snapshot
      if(JSON.stringify(old)===JSON.stringify(next))return
      const previous=snapshot
      snapshot=Object.freeze({...next,revision:revision+1,bounds:Object.freeze(next.bounds)})
      for(const fn of [...listeners])try{fn(Object.freeze({previous,current:snapshot,reason}))}catch{listeners.delete(fn)}
    }
    function pass(reason:string){
      if(!wanted()){
        if(bound){const b=bound;bound=undefined;b.release();publish(reason,'off')}
        return
      }
      const b=bound??=mount()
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
      const fitted=choose(safe,canvas)
      if(!blocked()){
        if(!fitted)setMode('recovery')
        else if(b.mode==='suspended')setMode('recovery')
      }
      translate(!!fitted)
      if(b.resume.hidden!==!fitted)b.resume.hidden=!fitted
      if(!fitted){b.claim.set(area,{});publish(reason,b.mode,{safe:area});return}
      const bounds:Partial<Record<Role|'audio'|'pause',Rect>>={...fitted.boxes as Boxes,...fitted.upper}
      const moved=(Object.keys(fixed) as (keyof typeof fixed)[]).filter(k=>{
        const old=b.placed.get(k)
        return !!old&&!same(old,bounds[k]!)
      }).map(k=>fixed[k]!)
      if(moved.length)controls.interrupt(moved)
      for(const [k,n] of Object.entries(fixed)){
        const r=bounds[k as Role]!
        b.placed.set(k,r)
        vars(n,{'--x':r.x-canvas.x,'--y':r.y-canvas.y,'--w':r.width,'--h':r.height})
      }
      if(b.mode!=='play'){b.claim.set(area,{});publish(reason,b.mode,{safe:area,row:fitted.row,limit:fitted.limit,bounds:{}});return}
      labels()
      const reserve:Record<string,Rect>={}
      if(!blocked()){
        reserve.look=bounds.look!;reserve.pedal=bounds.sprint!
        if(!actions[1].hidden)reserve.primary=bounds.primary!
        const taken=[rect(place),aim(edges(canvas)),...roles.filter(k=>k!=='auxiliary'&&(k!=='primary'||!actions[1].hidden)&&(k!=='interact'||!actions[0].hidden)).map(k=>bounds[k]!),
          bounds.audio!,bounds.pause!]
        const field={...area,height:fitted.limit-safe.top}
        for(const [n,slot] of [[floats[0],'boundary'],[floats[1],'route'],[b.caption,'action']] as const){
          const size=rect(n)
          if(!size.width||!size.height)continue
          const spot=position(slot,size,field,taken,bounds.radar!,bounds.interact!)??
            {...size,x:safe.left+(area.width-size.width)/2,y:safe.top+target+gap}
          vars(n,{'--x':spot.x-canvas.x,'--y':spot.y-canvas.y})
          taken.push(spot);reserve[slot]=spot
        }
      }
      b.claim.set(area,reserve)
      const shown={...bounds}
      delete shown.auxiliary
      if(actions[0].hidden)delete shown.interact
      if(actions[1].hidden)delete shown.primary
      publish(reason,'play',{safe:area,row:fitted.row,limit:fitted.limit,bounds:shown})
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
    onCleanup(()=>{const b=bound;bound=undefined;b?.release();listeners.clear()})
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
    const faces=()=>{if(bound){bound.fonts++;fit('fonts')}}
    document.fonts.addEventListener('loadingdone',faces,{signal})
    onCleanup(text.subscribe(()=>fit('text')))
    fit('start')

    const service:TouchLayout={
      read:()=>snapshot,
      subscribe(fn){if(!signal.aborted)listeners.add(fn);return ()=>{listeners.delete(fn)}}
    }
    return {service,update(){
      if(!bound)return
      const available=String(!controls.permits('run')),{sprint}=bound
      if(sprint.getAttribute('aria-disabled')!==available)sprint.setAttribute('aria-disabled',available)
      sprint.toggleAttribute('data-on',controls.sprint)
    }}
  }
} satisfies Thing
