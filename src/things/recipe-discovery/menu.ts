import {inspection as specimenPreview} from '../crafting-interface/preview.ts'
import {graphics} from '../material-library/bridge.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Item} from '../ui-framework/index.ts'
import type {Subpage,Workbench} from '../crafting-interface/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {RecipeDiscovery,Inspection,Quote} from './index.ts'
import type {presenter} from './presenter.ts'
import type {lessons} from './lessons.ts'
import {article,projectName,subjectField,title} from './projects.ts'
import {stock} from './trials.ts'
import {ref,literal} from '../localized-text-system/index.ts'
import {copy,nested,phrase} from '../localized-text-system/screen.ts'
import {stockName,toolNames} from '../crafting-interface/names.ts'
import type {Words} from '../crafting-interface/bill.ts'

const actor='player',owner='recipe-discovery'
export const french=()=>document.documentElement.lang==='fr-CA'
export const words:Words=(en,fr)=>french()?fr:en
type Terms=Extract<Quote,{status:'ready'}>['terms']
const identity=(p:Terms['parts'][number])=>({name:stockName(p.kind,p.name),number:p.number})
function summary(terms:Terms){
  const {operation,tools,parts,seconds,skill,failure,loss,quality,waste,destination,cents}=terms
  const part=parts[loss]
  return [
    parts.map(p=>phrase(ref('recipe-discovery.part.name',identity(p)))).join(' + '),
    phrase(ref('recipe-discovery.quote.operation',{operation:nested(subjectField(operation)),
      tools:toolNames(tools),destination,seconds,price:cents})),
    phrase(ref('recipe-discovery.quote.skill',{skill,quality,waste})),
    phrase(ref('recipe-discovery.quote.risk',{failure,...identity(part),grams:part.grams})),
    parts.some(p=>p.taken)?copy('recipe-discovery.quote.stolen'):''
  ].filter(Boolean).join('\n')
}

export function page(ctx:Context,c:Crafting,d:RecipeDiscovery,school:ReturnType<typeof lessons>,art:ReturnType<typeof presenter>){
  const workbench=ctx.get<Workbench>('crafting-interface')
  // Workbench resets its row preview on entry. Release this lease before
  // returning so only one 320 px target can be alive.
  const model=specimenPreview(graphics.get(ctx.gfx)?.renderer,words,paint,()=>{})
  ctx.onCleanup(model.reset)
  let at:Inspection|undefined,host:Parameters<Subpage['open']>[1]|undefined
  let panel:HTMLElement|undefined
  let signature='',message='',submitting=false
  let selected:string[]=[],offer:Quote|undefined
  let loading=false,session=0
  let mode:'parts'|'samples'|'journal'='parts'
  let specimen=''
  let chosen:Extract<ReturnType<RecipeDiscovery['study']>,{status:'ready'}>|undefined
  function leave(){
    session++;loading=false;model.reset()
    if(!submitting)chosen?.withdraw()
    chosen=undefined
    panel?.classList.remove('discovery-menu');panel=undefined
    if(!submitting&&!ctx.signal.aborted)d.withdraw(actor)
    selected=[];offer=at=host=undefined;signature=message=''
  }
  const close=()=>host?.dismiss()
  const previous=()=>host?.back()
  ctx.onCleanup(close)
  function inspection():Inspection|undefined{
    const point=at
    if(!point)return
    return {...point,confirm(plan,serial){
      submitting=true
      try{close()}finally{submitting=false}
      return point.confirm(plan,serial)
    }}
  }
  function submit(){
    if(!at||offer?.status!=='ready')return
    const answer=d.attempt(offer.id)
    if(answer.status==='refused'&&at){
      message=copy('recipe-discovery.menu.stale')
      paint()
    }
  }
  function parts(items:Item[],station:string){
    const rows=stock(c,actor,station)
    const locations={bench:copy('recipe-discovery.part.bench'),carried:copy('recipe-discovery.part.carried'),nearby:copy('recipe-discovery.part.nearby')}
    for(const [i,{id,part:p}] of rows.entries()){
      const index=selected.indexOf(id)
      items.push({id:'part-'+i,label:index<0?phrase(ref('recipe-discovery.part.name',identity(p))):
        phrase(ref('recipe-discovery.part.selected',{position:index+1,...identity(p)})),type:'toggle',value:index>=0,
        detail:'· '+[locations[p.source],p.condition==='intact'?copy('crafting-interface.bill.intact'):p.condition,
          phrase(ref('recipe-discovery.part.mass',{grams:p.grams})),p.taken?copy('recipe-discovery.part.stolen'):''].filter(Boolean).join(' · '),
        disabled:index<0&&selected.length>=32?copy('recipe-discovery.menu.limit'):undefined,
        command:()=>{if(index<0)selected.push(id);else selected.splice(index,1);message='';paint()}})
    }
    if(selected.some(id=>!rows.some(r=>r.id===id)))items.push({id:'reset',label:copy('recipe-discovery.menu.reset'),command:()=>{selected=[];paint()}})
    offer=d.quote(actor,station,selected)
    const reason=offer.status==='ready'?'':!rows.length?copy('recipe-discovery.reason.empty'):
      !selected.length?copy('recipe-discovery.reason.choose'):
      offer.reason==='deposit'?copy('recipe-discovery.reason.deposit'):offer.reason==='busy'?copy('recipe-discovery.reason.busy'):
      copy('recipe-discovery.reason.combination')
    items.push({id:'terms',type:'text',label:offer.status==='ready'?summary(offer.terms):reason},
      {id:'attempt',label:copy('recipe-discovery.menu.try'),disabled:reason,command:submit})
  }
  function samples(items:Item[],station:string){
    const rows=school.samples(station)
    if(rows.length&&!art.ready()){
      items.push({id:'load-study',label:loading?copy('recipe-discovery.study.loading-tools'):copy('recipe-discovery.study.retry'),
        disabled:loading?copy('recipe-discovery.study.loading'):undefined,command:load})
      return
    }
    for(const [i,v] of rows.entries()){
      const product=c.result(v.def.kind)!
      const name=phrase(ref('recipe-discovery.study.sample',{name:projectName(product,french()),number:i+1}))
      items.push({id:'sample-'+i,label:name,
        detail:copy(v.holder?'recipe-discovery.part.carried':'recipe-discovery.part.bench')+
          ' · '+phrase(ref('recipe-discovery.part.mass',{grams:v.gross})),
        command:()=>{
          specimen=name
          const offer=d.study(actor,station,v.id)
          chosen=offer.status==='ready'?offer:undefined
          message=chosen?'':copy('recipe-discovery.study.sight')
          paint()
        }})
    }
    if(!rows.length)items.push({id:'none',type:'text',label:copy('recipe-discovery.study.empty')})
    if(!chosen)model.reset()
    if(chosen){
      const current=chosen
      items.push({id:'terms',type:'text',label:phrase(ref('recipe-discovery.study.terms',
        {specimen:literal(specimen),seconds:2.4,grams:current.grams}))},
        {id:'study',label:copy('recipe-discovery.study.confirm'),command:()=>{
          if(current!==chosen||!at?.valid())return
          submitting=true
          try{close()}finally{submitting=false}
          if(current.begin().status!=='started'){
            current.withdraw()
            ctx.city.notify(ref('recipe-discovery.study.unavailable'))
          }
        }})
      items.push(...model.show(current.product))
    }
  }
  function journal(items:Item[]){
    const entries=d.journal(actor)
    for(const [i,e] of entries.entries()){
      const product=c.result(e.product)!,fr=french()
      const name=title(product,fr)
      const lines=e.transcript!==product.name?article(product,fr):[]
      items.push({id:'note-'+i,type:'text',label:[name,...lines].join('\n')})
    }
    if(!entries.length)items.push({id:'none',type:'text',label:copy('recipe-discovery.journal.empty')})
  }
  function stamp(station:string){
    return JSON.stringify([document.documentElement.lang,c.nextStart(actor),c.availability(actor,station),
      stock(c,actor,station).map(r=>[r.id,r.v.revision,r.part]),mode==='samples'&&school.samples(station).map(v=>[v.id,v.revision])])
  }
  function paint(){
    if(!at||ctx.signal.aborted)return
    if(!at.valid()){close();return}
    const {station}=at,items:Item[]=[]
    if(mode==='samples')samples(items,station)
    else if(mode==='journal')journal(items)
    else parts(items,station)
    items.push({id:'back',label:copy('recipe-discovery.menu.back'),feedback:'back',command:previous})
    signature=stamp(station)
    if(!host?.present({items,text:message,preview:chosen?model.preview(specimen):undefined,
      title:mode==='samples'?copy('recipe-discovery.menu.samples'):mode==='journal'?copy('recipe-discovery.menu.journal'):copy('recipe-discovery.menu.title'),
      localize:()=>root=>{
        panel=root;root.classList.add('discovery-menu')
        root.querySelector('[data-control="terms"]')?.setAttribute('role','status')
      }}))leave()
  }
  const css=document.createElement('style')
  css.textContent=style
  document.head.append(css);ctx.onCleanup(()=>css.remove())
  function load(){
    const generation=session
    loading=true
    paint()
    void art.load().then(()=>{
      if(ctx.signal.aborted||generation!==session||!at)return
      loading=false
      paint()
    })
  }
  const subpage:Subpage={open(point,binding){
    at=point;host=binding
    if(mode==='samples'&&!art.ready())load()
    else paint()
  },leave}
  const remove=workbench.registerPresentation(owner,1,{inspect(_product,enter){
    const open=(tab:typeof mode)=>()=>{mode=tab;enter(subpage)}
    return [{id:'parts',label:copy('recipe-discovery.menu.title'),command:open('parts')},
      {id:'samples',label:copy('recipe-discovery.menu.samples'),command:open('samples')},
      {id:'journal',label:copy('recipe-discovery.menu.journal'),command:open('journal')}]
  }})
  ctx.onCleanup(remove)
  function update(dt=0){
    if(!at)return
    if(chosen)model.tick(dt)
    if(!at.valid()){close();return}
    if(signature!==stamp(at.station)){chosen?.withdraw();chosen=undefined;paint()}
  }
  ctx.onCleanup(d.subscribe({actor},()=>{if(at)queueMicrotask(()=>update())}))
  return {update,close,remove,inspection}
}

const style=`
    .discovery-menu{width:min(462px,100% - var(--left) - var(--right))}
    .discovery-menu .ui-list{white-space:pre-line}
    .discovery-menu aside{height:116px;display:flex;justify-content:center}
    .discovery-menu canvas{width:116px;height:116px}
    .discovery-menu [data-type="toggle"]{text-align:left;padding-inline:14px}
    .discovery-menu [aria-pressed="true"]{box-shadow:inset 4px 0 var(--gold);background:#ffcf3626}
    .discovery-menu [data-control="terms"]{line-height:1.5;padding:6px 4px;font-size:.93em}
    .discovery-menu [data-control="attempt"]:enabled,.workbench [data-control="parts"]{color:var(--ink);background:var(--gold)}
  `
