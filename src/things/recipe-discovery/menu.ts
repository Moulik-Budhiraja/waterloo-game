import type {Context} from '../feature-modules/index.ts'
import type {Item} from '../ui-framework/index.ts'
import type {Subpage,Workbench} from '../crafting-interface/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {RecipeDiscovery,Inspection,Quote} from './index.ts'
import {stock} from './trials.ts'
import {ref,literal} from '../localized-text-system/index.ts'
import {copy,phrase} from '../localized-text-system/screen.ts'

const actor='player',owner='recipe-discovery'
type Terms=Extract<Quote,{status:'ready'}>['terms']
const identity=(p:Terms['parts'][number])=>({name:literal(p.name,'en-CA'),number:p.number})
function summary(terms:Terms){
  const {operation,tools,parts,seconds,skill,failure,loss,quality,waste,destination,cents}=terms
  const part=parts[loss]
  return [
    parts.map(p=>phrase(ref('recipe-discovery.part.name',identity(p)))).join(' + '),
    phrase(ref('recipe-discovery.quote.operation',{operation:literal(operation,'en-CA'),
      tools:literal(tools.join(' + '),'en-CA'),destination,seconds,price:cents})),
    phrase(ref('recipe-discovery.quote.skill',{skill,quality,waste})),
    phrase(ref('recipe-discovery.quote.risk',{failure,...identity(part),grams:part.grams})),
    parts.some(p=>p.taken)?copy('recipe-discovery.quote.stolen'):''
  ].filter(Boolean).join('\n')
}

export function page(ctx:Context,c:Crafting,d:RecipeDiscovery){
  const workbench=ctx.get<Workbench>('crafting-interface')
  let at:Inspection|undefined,host:Parameters<Subpage['open']>[1]|undefined
  let panel:HTMLElement|undefined
  let signature='',message='',submitting=false
  let selected:string[]=[],offer:Quote|undefined
  function leave(){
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
  function stamp(station:string){
    return JSON.stringify([document.documentElement.lang,c.nextStart(actor),c.availability(actor,station),
      stock(c,actor,station).map(r=>[r.id,r.v.revision,r.part])])
  }
  function paint(){
    if(!at||ctx.signal.aborted)return
    if(!at.valid()){close();return}
    const {station}=at,items:Item[]=[]
    parts(items,station)
    items.push({id:'back',label:copy('recipe-discovery.menu.back'),feedback:'back',command:previous})
    signature=stamp(station)
    if(!host?.present({items,text:message,
      title:copy('recipe-discovery.menu.title'),
      localize:()=>root=>{
        panel=root;root.classList.add('discovery-menu')
        root.querySelector('[data-control="terms"]')?.setAttribute('role','status')
      }}))leave()
  }
  const css=document.createElement('style')
  css.textContent=style
  document.head.append(css);ctx.onCleanup(()=>css.remove())
  const subpage:Subpage={open(point,binding){at=point;host=binding;paint()},leave}
  const remove=workbench.registerPresentation(owner,1,{inspect(_product,enter){
    return [{id:'parts',label:copy('recipe-discovery.menu.title'),command:()=>enter(subpage)}]
  }})
  ctx.onCleanup(remove)
  function update(){
    if(!at)return
    if(!at.valid()){close();return}
    if(signature!==stamp(at.station))paint()
  }
  ctx.onCleanup(d.subscribe({actor},()=>{if(at)queueMicrotask(()=>update())}))
  return {update,close,remove,inspection}
}

const style=`
    .discovery-menu{width:min(462px,100% - var(--left) - var(--right))}
    .discovery-menu .ui-list{white-space:pre-line}
    .discovery-menu [data-type="toggle"]{text-align:left;padding-inline:14px}
    .discovery-menu [aria-pressed="true"]{box-shadow:inset 4px 0 var(--gold);background:#ffcf3626}
    .discovery-menu [data-control="terms"]{line-height:1.5;padding:6px 4px;font-size:.93em}
    .discovery-menu [data-control="attempt"]:enabled,.workbench [data-control="parts"]{color:var(--ink);background:var(--gold)}
  `
