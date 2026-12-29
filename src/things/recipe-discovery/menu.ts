import {inspection as specimenPreview} from '../crafting-interface/preview.ts'
import {original} from '../localized-text-system/city.ts'
import {graphics} from '../material-library/bridge.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Item} from '../ui-framework/index.ts'
import type {Subpage,Workbench} from '../crafting-interface/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import type {RecipeDiscovery,Inspection,Quote} from './index.ts'
import type {presenter} from './presenter.ts'
import type {lessons} from './lessons.ts'
import {article,title} from './projects.ts'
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

export function page(ctx:Context,c:Crafting,d:RecipeDiscovery,school:ReturnType<typeof lessons>,art:ReturnType<typeof presenter>){
  const workbench=ctx.get<Workbench>('crafting-interface'),t=words
  // Workbench resets its row preview on entry. Release this lease before
  // returning so only one 320 px target can be alive.
  const model=specimenPreview(graphics.get(ctx.gfx)?.renderer,t,paint,()=>{})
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
  function samples(items:Item[],station:string){
    const rows=school.samples(station)
    if(rows.length&&!art.ready()){
      items.push({id:'load-study',label:loading?t('Loading tools…','Chargement des outils…'):t('Retry','Réessayer'),
        disabled:loading?t('Loading','Chargement'):undefined,command:load})
      return
    }
    for(const [i,v] of rows.entries()){
      items.push({id:'sample-'+i,label:title(c.result(v.def.kind)!,t('en','fr')==='fr')+' '+(i+1),
        detail:(v.holder?t('Carried','Sur soi'):t('Bench','Établi'))+' · '+v.gross+' g',
        command:()=>{
          specimen=title(c.result(v.def.kind)!,t('en','fr')==='fr')+' '+(i+1)
          const offer=d.study(actor,station,v.id)
          chosen=offer.status==='ready'?offer:undefined
          message=chosen?'':t('Bring the intact sample into view.','Gardez le objet intact en vue.')
          paint()
        }})
    }
    if(!rows.length)items.push({id:'none',type:'text',label:t('No accessible intact sample. Keep both hands free.','Aucun objet intact accessible. Libérez les deux mains.')})
    if(!chosen)model.reset()
    if(chosen){
      const current=chosen
      items.push({id:'terms',type:'text',label:specimen+' · '+t('Insulated probe · Power isolated · 2.40 s\nThe sample will be destroyed. All '+current.grams+' g become waste. No parts returned.',
        'Sonde isolée · Hors tension · 2,40 s\nL’objet sera détruit. '+current.grams+' g de déchets. Aucune pièce récupérée.')},
        {id:'study',label:t('Take apart this sample','Démonter cet objet'),command:()=>{
          if(current!==chosen||!at?.valid())return
          submitting=true
          try{close()}finally{submitting=false}
          if(current.begin().status!=='started'){
            current.withdraw()
            ctx.city.notify(original(t('The sample or bench is no longer available.','L’objet ou le poste n’est plus disponible.')))
          }
        }})
      items.push(...model.show(current.product))
    }
  }
  function journal(items:Item[]){
    const entries=d.journal(actor)
    for(const [i,e] of entries.entries()){
      const taught=e.transcript!==c.result(e.product)!.name
      items.push({id:'note-'+i,type:'text',label:title(c.result(e.product)!,t('en','fr')==='fr')+(taught?'\n'+article(c.result(e.product)!,t('en','fr')==='fr').join('\n'):'')})
    }
    if(!entries.length)items.push({id:'none',type:'text',label:t('No designs learned yet.','Aucun modèle appris.')})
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
    items.push({id:'back',label:t('Back to designs','Retour aux modèles'),feedback:'back',command:previous})
    signature=stamp(station)
    if(!host?.present({items,text:message,preview:chosen?model.preview(specimen):undefined,
      title:mode==='samples'?t('Take apart','Démonter'):mode==='journal'?t('Design journal','Carnet de modèles'):t('Try parts','Essayer des pièces'),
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
    return [{id:'parts',label:t('Try parts','Essayer des pièces'),command:open('parts')},
      {id:'samples',label:t('Take apart','Démonter'),command:open('samples')},
      {id:'journal',label:t('Design journal','Carnet de modèles'),command:open('journal')}]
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
