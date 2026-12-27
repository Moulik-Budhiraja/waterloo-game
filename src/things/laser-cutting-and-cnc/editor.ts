import {local} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Equipment} from '../makerspace-equipment/thing.ts'
import type {Ui} from '../ui-framework/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Crafting,Preview} from '../crafting-system/index.ts'
import {original,caption} from '../localized-text-system/controls.ts'
import {grid} from './grid.ts'
import {design,key,layout,product,square,stations,stocks,triangle,type Design,type Loop,type Stock} from './stencil.ts'
import type {Library} from './library.ts'
import {route} from './path.ts'

const style=`
.ui-menu:has(.cut-editor){width:min(768px,100%);padding:16px;background:#13383b;color:#fff}
.ui-menu:has(.cut-editor)>:not(aside){display:none}
.cut-editor{display:grid;grid-template-columns:480px 240px;gap:16px;text-align:left;font:600 13px/1.4 Inter,sans-serif}
.cut-editor button{background:#275255;color:white;border-radius:6px;min-height:44px;min-width:44px;padding:6px 9px;font:inherit;cursor:pointer}
.cut-editor button[aria-pressed=true],.cut-editor button:hover{background:#d3ebe4;color:#10404a}
.cut-editor button:disabled{opacity:.45;cursor:default}
.cut-editor button[data-cut=run]{background:#ffcf36;color:#183135;flex:1}
.cut-editor .cut-tools{display:flex;gap:5px;align-items:center;flex-wrap:wrap}
.cut-editor .cut-pane{height:300px;background:#F4F1E9;overflow:auto;border-radius:6px;margin:8px 0;touch-action:pan-x pan-y}
.cut-editor canvas{display:block;max-width:none;cursor:crosshair}
.cut-editor .cut-inspector{overflow:auto;max-height:404px;display:flex;flex-direction:column;gap:5px;padding-right:4px}
.cut-inspector button{display:flex;align-items:center;gap:9px;flex:none;text-align:left}
.cut-inspector output{display:block;white-space:pre-line;background:#f4f1e9;border-radius:6px;color:#173a3c;padding:10px;overflow-wrap:anywhere}
.cut-editor [role=status]{color:#ffcf87;margin-left:auto}
@media(max-width:767px){.cut-editor{grid-template-columns:minmax(0,1fr)}.cut-editor .cut-inspector{max-height:none}}
`
const words:Record<string,[string,string]>={
  birch:['Birch','Bouleau'],card:['Card','Carton'],acrylic:['Acrylic','Acrylique'],
  limit:['Eight corners maximum','Huit sommets maximum'],open:['Join the first point','Rejoindre le premier point'],
  border:['Leave 20 mm at edges','Laisser 20 mm au bord'],short:['Edge under 20 mm','Segment de moins de 20 mm'],
  duplicate:['Duplicate corner','Sommet répété'],cross:['Edges cross','Segments croisés'],
  convex:['Keep corners convex','Garder les angles convexes'],angle:['Use 45–135° corners','Angles de 45 à 135°'],
  bed:['Sheet too large · Try CPH','Feuille trop grande · Essayer CPH'],stock:['Missing sheet','Feuille manquante'],
  tools:['Check tool size or power','Vérifier outil ou alimentation'],permission:['Access required','Accès requis'],
  hands:['Free your hands','Libérer les mains'],authority:['Check owner','Vérifier le propriétaire'],
  material:['Material not approved','Matériau non approuvé'],power:['Restore power','Rétablir le courant'],
  floor:['Wrong floor','Mauvais étage'],reach:['Move closer','Approchez-vous'],blocked:['Blocked','Accès bloqué'],
  actor:['Hands busy','Mains occupées'],mass:['Insufficient stock','Matière insuffisante'],
  sweep:['Obstructed path','Trajectoire bloquée'],guard:['Close lid','Fermer le capot'],
  extraction:['Extraction stopped','Aspiration arrêtée'],output:['Clear the shelf','Libérer la tablette'],
  busy:['Machine busy','Machine occupée'],closed:['Check access','Vérifier l’accès'],save:['Save failed','Échec de sauvegarde'],
  stale:['Review new terms','Vérifier les changements'],invalid:['Check drawing','Vérifier le dessin']
}
function thumbnail(loop:Loop){
  const c=document.createElement('canvas')
  c.width=48;c.height=30
  const g=c.getContext('2d')!
  g.fillStyle='#84beba';g.beginPath();g.rect(0,0,48,30)
  loop.forEach(([x,y],i)=>i?g.lineTo(x*.3,y*.3):g.moveTo(x*.3,y*.3))
  g.closePath();g.fill('evenodd')
  return c
}
export function chooser(ctx:Context,resolver:InteractionArbitration,craft:Crafting,equipment:Equipment,book:Library,inventory:Inventory){
  const ui=ctx.get<Ui>('ui-framework'),owner=ctx.id,page='drawings',actor='player'
  const msg=(en:string,fr:string)=>document.documentElement.lang==='fr-CA'?fr:en
  const word=(k:string)=>msg(...(words[k]??words.invalid))
  const title=()=>msg('Laser drawings','Dessins de découpe')
  const sheet=document.createElement('style')
  sheet.textContent=style;document.head.append(sheet)
  let revision=0,station='',active:ReturnType<typeof grid>|undefined,root:HTMLElement|undefined
  let pointer:number|undefined
  const dismiss=()=>ui.dismiss(owner,page)
  const end=(e:PointerEvent)=>{if(pointer===e.pointerId){pointer=undefined;e.stopImmediatePropagation();e.preventDefault()}}
  for(const type of ['pointercancel','pointerup'] as const)window.addEventListener(type,end,{capture:true,signal:ctx.signal})
  ctx.onCleanup(()=>{sheet.remove();active?.dispose()})
  ctx.onCleanup(ui.register(owner,{id:page,kind:'menu',slot:'menu',title:title(),capture:'blocking',
    close(){station='';active?.dispose();active=undefined;root=undefined},
    keys(e){
      if(!active||!root)return false
      const {code}=e
      if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){if(!e.repeat)dismiss();return true}
      if(!(code==='Backspace'||code==='Enter'||code.startsWith('Arrow')))return false
      e.stopImmediatePropagation();e.preventDefault()
      if(e.repeat)return true
      if(code==='Backspace')active.undo()
      else if(document.activeElement===active.canvas)active.key(code)
      else if(code==='Enter')(document.activeElement as HTMLElement)?.click()
      else{
        const rows=[...root.querySelectorAll('button:not(:disabled)')] as HTMLButtonElement[]
        const at=rows.indexOf(document.activeElement as HTMLButtonElement)
        rows[Math.max(0,Math.min(rows.length-1,at+(['ArrowUp','ArrowLeft'].includes(code)?-1:1)))]?.focus()
      }
      return true
    }}))
  function show(id:string){
    const rows=craft.list(actor,id).filter((v):v is Preview=>v.status!=='seen')
    if(!rows.length)return
    const first=rows.find(r=>r.route===craft.selection(actor,id))??rows.find(r=>r.plan)??rows[0]
    let bill=first.route,s=stocks.find(s=>key(s)===bill),slot:Design|undefined,replace=false
    const node=document.createElement('div'),left=document.createElement('div'),header=document.createElement('div')
    const side=document.createElement('div'),bar=document.createElement('div'),detail=document.createElement('output')
    const note=document.createElement('span'),zoom=document.createElement('span')
    node.className='cut-editor';header.className=bar.className='cut-tools';side.className='cut-inspector'
    note.setAttribute('role','status')
    function begin(e:PointerEvent){
      if(!e.isPrimary||pointer!==undefined||e.button!==0)return false
      pointer=e.pointerId
      return true
    }
    const pad=grid(()=>{slot=undefined;refresh()},begin)
    node.append(left,side);left.append(header,pad.pane,bar);side.append(detail)
    function button(parent:HTMLElement,name:string,label:string,action:()=>void,opening?:Loop){
      const b=document.createElement('button')
      b.type='button';b.dataset.cut=name;b.textContent=label;b.setAttribute('aria-label',label)
      if(opening)b.prepend(thumbnail(opening))
      b.onpointerdown=e=>{
        e.preventDefault()
        if(b.disabled||!begin(e))return
        b.focus({preventScroll:true});action()
      }
      b.onclick=e=>{if(!e.detail&&!b.disabled)action()}
      parent.append(b)
      return b
    }
    const {bed,feed}=layout(id)
    const materialButtons=new Map<Stock,HTMLButtonElement>()
    function choose(stock:Stock){
      if(!s)pad.load(square)
      s=stock;bill=key(stock);refresh()
    }
    for(const stock of stocks)if(rows.some(p=>p.route===key(stock)))
      materialButtons.set(stock,button(header,stock.id,word(stock.id),()=>choose(stock)))
    header.append(note)
    const undo=button(bar,'undo',msg('Undo','Annuler'),()=>pad.undo())
    const blank=button(bar,'new',msg('New','Nouveau'),()=>{slot=undefined;pad.load([]);refresh();pad.canvas.focus()})
    function store(n?:number){
      if(!s||pad.issue)return
      if(n===undefined&&book.drawings(actor).length===32){replace=true;list();return}
      const result=book.saveDrawing(actor,id,s,pad.opening,n)
      if(!result){note.textContent=word('save');return}
      slot=result;replace=false;refresh();list()
    }
    const save=button(bar,'save',msg('Save','Garder'),()=>store())
    let preview:Preview
    function accept(start:boolean){
      const expected=preview.plan
      if(!expected)return
      if(s&&!book.select(actor,id,s,pad.opening,slot?.slot)){note.textContent=word('stale');return}
      const now=craft.preview(actor,id,bill)
      if(JSON.stringify(now.plan)!==JSON.stringify(expected)){refresh();note.textContent=word(now.reason??'stale');return}
      craft.select(actor,id,bill)
      dismiss()
      if(start)craft.start(expected,craft.nextStart(actor))
    }
    const pin=button(bar,'pin',msg('Pin','Fixer'),()=>accept(false))
    const run=button(bar,'run',msg('Run','Lancer'),()=>accept(true))
    button(bar,'back',msg('Back','Retour'),dismiss)
    button(bar,'out','−',()=>{zoom.textContent=pad.scale(-1)+'×'})
    zoom.textContent='1×';bar.append(zoom)
    button(bar,'in','+',()=>{zoom.textContent=pad.scale(1)+'×'})
    function refresh(){
      const issue=s&&pad.issue
      const d=s&&!issue?design(id,s,pad.opening,slot?.slot?{slot:slot.slot,revision:slot.revision!}:undefined):undefined
      preview=s&&d?book.preview(actor,id,s,d):craft.preview(actor,id,bill)
      const p=preview,unit=p.units[0]?.id
      const oversize=s&&(s.size[0]>bed[0]||s.size[1]>bed[1]||s.size[0]>feed[0]||s.size[1]>feed[1])
      const reason=issue??(oversize?'bed':p.reason)
      note.textContent=reason?word(reason):slot?'№ '+slot.slot+' · v'+slot.revision:''
      pin.disabled=run.disabled=!!reason||!p.plan||replace
      save.disabled=!s||!!issue||replace;undo.disabled=!s||!pad.opening.length||replace;blank.disabled=!s||replace
      for(const [row,b] of materialButtons)b.setAttribute('aria-pressed',String(row===s))
      const fmt=(n:number)=>n.toLocaleString(msg('en-CA','fr-CA'))
      const size=(dims:readonly number[])=>dims.map(fmt).join(' × ')+' mm'
      const stock=s??(bill===route?stocks[1]:undefined)
      detail.textContent=[
        s?msg('Layout stencil','Pochoir')+' · '+word(s.id):p.name,
        stock&&size(stock.size)+' · '+stock.mass+' g',
        msg('Bed ','Lit ')+size(bed),msg('Tray ','Bac ')+size(feed),
        stock&&(s?'160 × 100 × 4 mm · 10 g':'150 × 110 × 20 mm · 90 g'),
        stock&&msg('Kerf ','Trait ')+fmt(.2)+' mm · '+(s?msg('Inside first','Intérieur en premier'):msg('One pass','Un tour')),
        s&&[msg('Toasted rim','Bord bruni'),msg('Polished rim','Bord poli'),msg('Dark flutes','Cannelures foncées')][stocks.indexOf(s)],
        ...p.units.map(u=>msg('Sheet ID ','ID feuille ')+u.id+' · '+inventory.get(u.id)?.owner),
        p.stolen.length?msg('Disputed','Contesté'):'',
        !unit&&p.shortages.map(v=>v.name+' · '+v.source).join('\n'),
        fmt(p.seconds)+' s · '+fmt(p.waste)+' g '+msg('waste','de déchets'),
        msg('Risk ','Risque ')+p.failure+' % · '+msg('loss ','perte ')+(stock?stock.mass+' g':p.loss),
        msg('Quality ','Qualité ')+p.quality+' · '+msg('practice ','pratique ')+p.points
      ].filter(Boolean).join('\n')
    }
    function list(){
      side.replaceChildren(detail)
      if(replace){
        side.prepend(msg('Replace a drawing','Remplacer un dessin'))
        button(side,'cancel',msg('Cancel','Annuler'),()=>{replace=false;list()})
        refresh()
      }
      const pick=(p:Loop,d?:Design)=>{
        const material=s??stocks.find(t=>t.id===d?.route)??stocks[0]
        if(!materialButtons.has(material))return
        choose(material);pad.load(p);slot=d;refresh();side.scrollTop=0
      }
      for(const d of book.drawings(actor))button(side,'slot-'+d.slot,'№ '+d.slot+' · '+msg('Stencil','Pochoir')+' · v'+d.revision,
        ()=>replace?store(d.slot):pick(d.opening,d),d.opening)
      if(replace)return
      if(materialButtons.size){
        button(side,'square',msg('Square','Carré'),()=>pick(square),square)
        button(side,'triangle','Triangle',()=>pick(triangle),triangle)
      }
      for(const r of rows)if(r.product!==product)button(side,r.route===route?'scraper':r.route,r.route===route?msg('Dough scraper','Coupe-pâte'):r.name+' · '+r.method,()=>{
        slot=undefined;bill=r.route;s=undefined;pad.load([],false);refresh()
      })
    }
    pad.load(s?book.current(actor,id,s).opening:[],!!s)
    refresh();list()
    if(ui.present(owner,page,{title:title(),revision:++revision,preview(mount){
      if(!mount.contains(node)){mount.replaceChildren(node);(s&&materialButtons.get(s)||run).focus({preventScroll:true})}
    }})){station=id;active=pad;root=node}
    else pad.dispose()
  }
  ctx.onCleanup(resolver.register({id:owner,
    query(view){
      if(view.actor!==actor||station)return []
      return craft.near(view.feet).flatMap(s=>{
        if(!stations.includes(s.id)||craft.waiting(view.actor,s.id))return []
        const machine=equipment.read(s.id,view.actor)
        if(!machine?.permitted||!machine.free)return []
        const pinned=craft.selection(actor,s.id)
        const [x,z]=local(s.point.x,s.point.z,machine.yaw,pinned?-.1:0,0)
        return [{id:s.id,generation:1,slot:'interact' as const,intent:'use' as const,context:{owner:'crafting',target:s.id},
          priority:pinned?160:161,verb:'drawings',kind:'use',revision:pinned??'list',...caption(original(title())),
          space:{base:s.base,aim:{...s.point,x,z},reach:1.2+1e-9,allowance:.45+1e-9,radius:.12}}]
      })
    },
    begin(_,offer){queueMicrotask(()=>{if(!ctx.signal.aborted)show(offer.id)});return true}
  }))
  return ()=>{
    if(!station)return
    const machine=equipment.read(station,actor)
    if(!machine?.permitted||!machine.free||ctx.controls.activity?.read().status.down||
      !craft.near(ctx.player).some(s=>s.id===station)||['closed','floor','reach','blocked','permission','unavailable'].includes(craft.preview(actor,station,route).reason??''))dismiss()
  }
}
