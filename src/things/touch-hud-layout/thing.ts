import type {Thing} from '../feature-modules/index.ts'
import {position,type Rect,type Ui} from '../ui-framework/index.ts'
import type {TextService,StaticKey} from '../localized-text-system/index.ts'
import type {Slot,Winner} from '../interaction-arbitration/index.ts'
import {face,look,marks,type Face,type Look,type Mark} from './actions.ts'
import {copy} from '../localized-text-system/screen.ts'
import {aim,gap,roles,safeEdges,solve,target,top,type Boxes,type Edges,type Role} from './layout.ts'

export type Mode='off'|'play'|'recovery'|'suspended'
export type TouchSnapshot=Readonly<{generation:number,revision:number,mode:Mode,enabled:boolean,row?:number,
  safe?:Readonly<Rect>,limit?:number,bounds:Readonly<Partial<Record<Role|'audio'|'pause'|'review'|'caption',Readonly<Rect>>>>,
  faces?:Readonly<Partial<Record<Slot,Face>>>}>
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
const slots:readonly Slot[]=['interact','primary'],ns='http://www.w3.org/2000/svg'
let sessions=0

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
    const {controls,player,signal,onCleanup}=ctx,ui=ctx.get<Ui>('ui-framework'),text=ctx.get<TextService>('localized-text-system')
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
    const at=(r:Rect,canvas:Rect)=>({'--x':r.x-canvas.x,'--y':r.y-canvas.y,'--w':r.width,'--h':r.height})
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
        sprint.append(glyph('M5 12l7-7 7 7M5 20l7-7 7 7'))
        const review=document.createElement('button'),variant=glyph('','touch-variant')
        review.id='review';review.type='button';review.className='touch-box';review.hidden=true
        review.append(glyph(marks.list))
        review.onclick=openReview
        const masks={interact:mask(),primary:mask()}
        const caption=document.createElement('div')
        caption.className='touch-caption';caption.hidden=true;caption.setAttribute('aria-hidden','true')
        const note=document.createElement('p'),resume=document.createElement('button')
        note.className='touch-note';note.setAttribute('role','status')
        resume.className='touch-resume';resume.type='button';resume.hidden=true
        resume.onclick=()=>{controls.clear();setMode('play');fit('resume')}
        fixed.jump!.before(sprint)
        hud.prepend(note,resume);hud.append(review,masks.interact.root,masks.primary.root,caption)
        jump.append(variant)
        undo.push(()=>{
          for(const n of [sprint,caption,note,resume,review,variant,masks.interact.root,masks.primary.root])n.remove()
          delete jump.dataset.variant
          jump.setAttribute('aria-label',copy('shell.play.jump'));jump.removeAttribute('aria-disabled')
        })
        const menu=ui.register('touch-hud-layout',{id:'review',title:words('touch-hud-layout.review.name').text,kind:'menu',slot:'menu',
          capture:'blocking'})
        undo.push(menu)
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
          place.classList.remove('touch-plain','touch-compact','touch-three')
          hud.removeAttribute('role');hud.removeAttribute('aria-label')
          for(const n of [...nodes,...floats,body]){
            n.classList.remove('touch-box','touch-float','touch-symbol','touch-timed','touch-pressed')
            for(const k of ['--x','--y','--w','--h','--touch-left','--touch-right','--touch-top','--touch-bottom'])n.style.removeProperty(k)
            if(!n.getAttribute('style'))n.removeAttribute('style')
          }
        })
        const b={claim,sprint,caption,note,resume,review,masks,nodes,release,mode:'play' as Exclude<Mode,'off'>,
          placed:new Map<string,Rect>(),canvas:undefined as Rect|undefined,language:-1,
          looks:{} as Partial<Record<Slot,Look>>,faces:{} as Partial<Record<Slot,Face>>,
          revision:0,focus:undefined as {slot:Slot,key?:string}|undefined}
        return b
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
      const review=words('touch-hud-layout.review.name')
      b.review.lang=review.locale;b.review.setAttribute('aria-label',review.text)
      if(b.mode!=='play')hud.setAttribute('aria-label',words('touch-hud-layout.recovery.name').text)
    }
    // The visible words of an action, without its key glyph or seat hint.
    function sentence(n:HTMLElement){
      return [...n.childNodes].filter(c=>!(c instanceof Element&&c.matches('kbd,progress,.changeSeat'))).map(c=>c.textContent).join('').trim()
    }
    const winner=(slot:Slot):Winner|undefined=>slot==='interact'&&controls.overridden?.()?undefined:controls.arbitration?.service.current()[slot]
    // Measure the real run in the real font. The scale applies once.
    function appearance(action:number){
      const b=bound!,scale=text.read().text,faces:Partial<Record<Slot,Face>>={}
      pen.font='600 '+14*scale+'px Inter, sans-serif'
      slots.forEach((slot,i)=>{
        const n=actions[i],w=winner(slot)
        if(n.hidden)return
        // A busy hand keeps its last look, like its last words.
        const shape=w||slot==='interact'?look(w):b.looks[slot]??look()
        b.looks[slot]=shape
        const kbd=n.querySelector('kbd')
        faces[slot]=face({full:sentence(n),short:shape.short&&words(shape.short).text,action,scale,progress:!!w?.timed||!!n.querySelector('progress'),
          taken:kbd?.offsetWidth?kbd.offsetWidth+4:0,measure:t=>pen.measureText(t).width})
      })
      return faces
    }
    const terse=(faces:Partial<Record<Slot,Face>>)=>slots.some(slot=>faces[slot]&&faces[slot]!=='words')
    // The button keeps all its words and its accessible name. Only the drawing changes.
    function draw(faces:Partial<Record<Slot,Face>>){
      const b=bound!,overflow:string[]=[]
      b.faces=faces
      slots.forEach((slot,i)=>{
        const n=actions[i],{root,mark,short}=b.masks[slot],shown=faces[slot],shape=b.looks[slot]
        if(root.hidden!==!shown)root.hidden=!shown
        toggle(n,'touch-symbol',!!shown&&shown!=='words')
        const timed=!!winner(slot)?.timed
        toggle(n,'touch-timed',timed);toggle(root,'touch-timed',timed)
        if(!shown||!shape)return
        if(root.dataset.face!==shown)root.dataset.face=shown
        ink(mark,shape.mark)
        const brief=shown==='verb'?words(shape.short!):undefined
        if(short.textContent!==(brief?.text??''))short.textContent=brief?.text??''
        if(brief&&short.lang!==brief.locale)short.lang=brief.locale
        if(shown!=='words')overflow.push(sentence(n))
      })
      const line=overflow.join('\n')
      if(b.caption.textContent!==line)b.caption.textContent=line
      if(b.caption.hidden!==!line)b.caption.hidden=!line
      if(line&&b.caption.lang!==text.read().locale)b.caption.lang=text.read().locale
    }
    // Every current action with all its terms. A row moves focus and uses nothing.
    function openReview(){
      const b=bound
      if(!b||b.mode!=='play'||blocked()||b.review.hidden)return
      const rows=slots.flatMap((slot,i)=>actions[i].hidden?[]:[{slot,key:winner(slot)?.key,full:sentence(actions[i])}])
      if(!rows.length)return
      list(rows)
    }
    function list(rows:readonly {slot:Slot,key?:string,full:string}[]){
      const b=bound!,title=words('touch-hud-layout.review.name').text
      ui.present('touch-hud-layout','review',{revision:++b.revision,title,text:words('touch-hud-layout.review.note').text,
        items:rows.map(row=>({id:row.slot,label:row.full,command(){
          ui.dismiss('touch-hud-layout','review')
          b.focus={slot:row.slot,key:row.key}
        }}))})
    }
    // Jump shows what the button does now. Its owner still decides what happens.
    function vertical(){
      const b=bound!,custom=controls.vertical
      let variant:Mark='jump',on=controls.permits('jump')
      if(custom){variant=custom.variant;on=custom.enabled()}
      else if(player.swimming){
        // Surface water dives only from a moving stroke in full depth.
        variant='dive';on&&=Math.hypot(controls.input.right,controls.input.forward)>.1&&player.swimDepth===1
      }else if(player.mantle||!player.grounded&&player.elapsed-player.lastGround>=.09)variant='grab'
      const name=variant==='jump'?{text:copy('shell.play.jump'),locale:text.read().locale}:words(('touch-hud-layout.'+variant+'.name') as StaticKey)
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
      // The review button exists only while an action cannot show all its words.
      // A blocking screen suspends the winners, so the last look waits behind it.
      const waiting=blocked()
      let three=waiting&&!b.review.hidden,fitted=choose(safe,canvas,three)
      let faces=waiting?b.faces:fitted?appearance(fitted.boxes.primary.width):{}
      if(!waiting&&fitted&&terse(faces)){
        const next=choose(safe,canvas,true)
        if(next){fitted=next;faces=appearance(next.boxes.primary.width);three=true}
        else fitted=choose(safe,canvas,false)
      }
      if(!blocked()){
        if(!fitted)setMode('recovery')
        else if(b.mode==='suspended')setMode('recovery')
      }
      translate(!!fitted)
      vertical()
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
      slots.forEach(slot=>vars(b.masks[slot].root,at(bounds[slot]!,canvas)))
      if(three)vars(b.review,at(review,canvas))
      if(b.mode!=='play'){draw({});if(!b.review.hidden)b.review.hidden=true;b.claim.set(area,{});publish(reason,b.mode,{safe:area,row:fitted.row,limit:fitted.limit,bounds:{}});return}
      if(b.review.hidden!==!three)b.review.hidden=!three
      if(!waiting)draw(faces)
      const reserve:Record<string,Rect>={}
      if(!blocked()){
        reserve.look=bounds.look!;reserve.pedal=bounds.sprint!
        if(!actions[1].hidden)reserve.primary=bounds.primary!
        const taken=[rect(place),aim(edges(canvas)),...roles.filter(k=>k!=='auxiliary'&&(k!=='primary'||!actions[1].hidden)&&(k!=='interact'||!actions[0].hidden)).map(k=>bounds[k]!),
          bounds.audio!,bounds.pause!,...three?[review]:[]]
        if(three)reserve.action=review
        const field={...area,height:fitted.limit-safe.top}
        for(const [n,slot] of [[b.caption,'caption'],[floats[0],'boundary'],[floats[1],'route']] as const){
          const size=rect(n)
          if(!size.width||!size.height)continue
          const free=position(slot,size,field,taken,bounds.radar!,bounds.interact!)
          if(n===b.caption){
            // The review keeps the terms when no strip is clear for them.
            toggle(n,'touch-nofit',!free)
            if(!free)continue
            bounds.caption=free
          }
          const spot=free??{...size,x:safe.left+(area.width-size.width)/2,y:safe.top+target+gap}
          vars(n,{'--x':spot.x-canvas.x,'--y':spot.y-canvas.y})
          taken.push(spot);reserve[slot]=spot
        }
      }
      b.claim.set(area,reserve)
      const shown={...bounds}
      delete shown.auxiliary
      if(actions[0].hidden)delete shown.interact
      if(actions[1].hidden)delete shown.primary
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
    document.fonts.addEventListener('loadingdone',()=>fit('fonts'),{signal})
    onCleanup(text.subscribe(()=>{
      if(bound&&ui.read().page==='review')ui.dismiss('touch-hud-layout','review','text')
      fit('text')
    }))
    // Same words can belong to a new winner. Redraw its symbol, and stop showing a press that has ended.
    let shown=''
    const looks=()=>{
      const next=JSON.stringify(slots.map(k=>{const w=winner(k);return w&&[w.key,w.timed]}))
      if(shown!==next){shown=next;fit('action')}
    }
    function progress(slot:Slot,value:number){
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
      read:()=>snapshot,
      subscribe(fn){if(!signal.aborted)listeners.add(fn);return ()=>{listeners.delete(fn)}}
    }
    return {service,update(){
      if(!bound)return
      const available=String(!controls.permits('run')),{sprint}=bound
      if(sprint.getAttribute('aria-disabled')!==available)sprint.setAttribute('aria-disabled',available)
      sprint.toggleAttribute('data-on',controls.sprint)
      vertical()
      const next=bound.focus
      if(next&&!blocked()&&!controls.blocked){
        // The winner returns after the menu closes. Another one under the same words is not the row chosen.
        bound.focus=undefined
        const n=fixed[next.slot]!
        if(!n.hidden&&winner(next.slot)?.key===next.key)n.focus({preventScroll:true})
      }
    }}
  }
} satisfies Thing
