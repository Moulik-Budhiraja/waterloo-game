import type {Context} from '../feature-modules/index.ts'
import type {Item} from '../ui-framework/index.ts'
import type {Subpage,Workbench} from '../crafting-interface/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {RecipeDiscovery,Inspection,Quote} from './index.ts'
import {stock} from './trials.ts'
import type {Words} from '../crafting-interface/bill.ts'

const actor='player',owner='recipe-discovery'
export const words:Words=(en,fr)=>document.documentElement.lang==='fr-CA'?fr:en

function summary(terms:Extract<Quote,{status:'ready'}>['terms'],t:Words){
  const {operation,tools,parts,seconds,skill,failure,loss,quality,waste,destination,cents}=terms
  const price=(cents/100).toLocaleString(t('en-CA','fr-CA'),{style:'currency',currency:'CAD'})
  const name=(p:typeof parts[number])=>p.name+' '+p.number
  const where=destination==='tray'?t('output tray','bac de sortie'):t('bay','aire de montage')
  const part=parts[loss]
  return [parts.map(name).join(' + '),operation+' · '+tools.join(' + ')+' · '+where+' · '+seconds+' s · '+price,
    t('Skill ','Niveau ')+skill+' · '+t('Quality ','Qualité ')+quality+'/100 · '+waste+t(' g waste',' g de déchets'),
    failure+t('% failure · Lose ',' % d’échec · Perte de ')+name(part)+' ('+part.grams+' g)',
    parts.some(p=>p.taken)?t('Stolen parts · The owner keeps their claim','Pièces volées · Droits du propriétaire maintenus'):''].filter(Boolean).join('\n')
}

export function page(ctx:Context,c:Crafting,d:RecipeDiscovery){
  const workbench=ctx.get<Workbench>('crafting-interface'),t=words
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
      message=t('Terms changed. Review the parts.','Conditions modifiées. Vérifiez les pièces.')
      paint()
    }
  }
  function parts(items:Item[],station:string){
    const rows=stock(c,actor,station)
    const locations={bench:t('Bench','Établi'),carried:t('Carried','Sur soi'),nearby:t('Nearby','À proximité')}
    for(const [i,{id,part:p}] of rows.entries()){
      const index=selected.indexOf(id)
      items.push({id:'part-'+i,label:(index<0?'':(index+1)+' · ')+p.name+' '+p.number,type:'toggle',value:index>=0,
        detail:'· '+[locations[p.source],p.condition,p.grams+' g',p.taken?t('Stolen','Volé'):''].filter(Boolean).join(' · '),
        disabled:index<0&&selected.length>=32?t('32 parts maximum','32 pièces maximum'):undefined,
        command:()=>{if(index<0)selected.push(id);else selected.splice(index,1);message='';paint()}})
    }
    if(selected.some(id=>!rows.some(r=>r.id===id)))items.push({id:'reset',label:t('Unavailable part · Clear selection','Pièce indisponible · Effacer'),command:()=>{selected=[];paint()}})
    offer=d.quote(actor,station,selected)
    const reason=offer.status==='ready'?'':!rows.length?t('No accessible parts','Aucune pièce accessible'):
      !selected.length?t('Choose the pieces to risk.','Choisissez les pièces à risquer.'):
      offer.reason==='deposit'?t('Deposit required','Dépôt requis'):offer.reason==='busy'?t('Station in use','Poste occupé'):
      t('This combination won’t work here.','Cette combinaison ne fonctionne pas ici.')
    items.push({id:'terms',type:'text',label:offer.status==='ready'?summary(offer.terms,t):reason},
      {id:'attempt',label:t('Try','Essayer'),disabled:reason,command:submit})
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
    items.push({id:'back',label:t('Back to designs','Retour aux modèles'),feedback:'back',command:previous})
    signature=stamp(station)
    if(!host?.present({items,text:message,
      title:t('Try parts','Essayer des pièces'),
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
    return [{id:'parts',label:t('Try parts','Essayer des pièces'),command:()=>enter(subpage)}]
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
