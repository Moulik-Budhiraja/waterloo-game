import type {Context} from '../feature-modules/index.ts'
import type {Equipment} from '../makerspace-equipment/thing.ts'
import type {Ui} from '../ui-framework/index.ts'
import {action} from '../localized-text-system/controls.ts'
import {literal,ref,type StaticKey} from '../localized-text-system/index.ts'
import {copy,phrase} from '../localized-text-system/screen.ts'
import {local} from '../../geo.ts'

import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Crafting,Preview} from '../crafting-system/index.ts'
import {fixture,rpc,route} from './path.ts'

type PreviewCut=(actor:string,id:string)=>{preview:Preview,stock?:string,owner?:string}|undefined
const stops=new Map<string,StaticKey>([
  ['power','laser-cutting-and-cnc.job.power'],['extraction','laser-cutting-and-cnc.job.extraction'],
  ['head','laser-cutting-and-cnc.job.head'],['guard','laser-cutting-and-cnc.job.guard'],
  ['sweep','laser-cutting-and-cnc.job.sweep'],['permission','laser-cutting-and-cnc.job.permission']
])
// Read the actual selected work offer. No input capture, synthetic E or
// separate start command for a pinned bill.
export function inspector(ctx:Context,resolver:InteractionArbitration,read:PreviewCut,craft:Crafting){
  const panel=document.createElement('aside')
  panel.dataset.cutPreview=''
  panel.style.cssText='position:fixed;pointer-events:none;right:16px;top:16px;width:min(208px,36vw);padding:9px;border-radius:8px;background:#f4f1e9;color:#183135;font:600 12px/1.23 Inter,sans-serif;box-shadow:0 3px 14px #0003;z-index:3;overflow-wrap:anywhere'
  panel.hidden=true
  const title=document.createElement('strong'),stock=document.createElement('div'),bill=document.createElement('div')
  title.style.cssText='display:block;font-size:15px;margin-bottom:3px'
  const canvas=document.createElement('canvas')
  canvas.width=360;canvas.height=152
  canvas.style.cssText='display:block;width:90%;margin:2px auto'
  const g=canvas.getContext('2d')!
  g.fillStyle='#cbd6d3';g.fillRect(51,0,258,152)
  g.fillStyle='#8acbd5';g.fillRect(75,6,210,140)
  g.fillStyle='#f4f1e9';g.fillRect(153.75,56.75,52.5,38.5)
  g.strokeStyle=g.fillStyle='#126D80';g.lineWidth=2
  g.strokeRect(153.715,56.715,52.57,38.57)
  g.beginPath();g.moveTo(185,56.715);g.lineTo(175,51);g.lineTo(175,62);g.fill()
  panel.append(title,canvas,stock,bill)
  document.body.append(panel)
  let last=''
  function update(){
    const current=resolver.current().interact
    const id=[fixture,rpc].find(id=>current?.key==='crafting-system/'+encodeURIComponent(id)+'/work')
    const fr=document.documentElement.lang==='fr-CA'
    const active=craft.machines().find(m=>(m.station===fixture||m.station===rpc)&&m.drawing&&m.actor==='player')
    const here=active&&craft.near(ctx.player).find(s=>s.id===active.station&&
      Math.hypot(ctx.player.x-s.base.x,ctx.player.z-s.base.z)<1.4&&Math.abs(ctx.player.y-s.base.y)<.45)
    const key=here&&active?[active.id,active.remaining,active.reason,fr].join('/'):id?current?.revision+'-'+fr:''
    if(last===key)return
    last=key
    panel.hidden=true
    if(here&&active){
      title.textContent=copy('laser-cutting-and-cnc.preview.title')
      canvas.hidden=true;canvas.style.display='none'
      stock.textContent=phrase(ref('laser-cutting-and-cnc.job.remaining',{seconds:active.remaining}))
      bill.textContent=active.reason?copy(stops.get(active.reason)??'laser-cutting-and-cnc.job.inspection'):''
      panel.hidden=false
      return
    }
    canvas.hidden=false;canvas.style.display='block'
    if(!id||craft.offer('player',id)?.route!==route)return
    const row=read('player',id)
    if(!row?.preview.plan)return
    const {preview:p}=row
    title.textContent=copy('laser-cutting-and-cnc.preview.title')
    stock.textContent=copy('laser-cutting-and-cnc.preview.stock')
    const detail=[
      phrase(ref('laser-cutting-and-cnc.preview.finish',{seconds:p.seconds})),
      phrase(ref(p.stolen.length?'laser-cutting-and-cnc.preview.disputed':'laser-cutting-and-cnc.preview.owner',
        {stock:literal(row.stock??''),owner:literal(row.owner??'')})),
      copy('laser-cutting-and-cnc.preview.bed'),
      copy('laser-cutting-and-cnc.preview.pass'),
      copy('laser-cutting-and-cnc.preview.waste'),
      phrase(ref('laser-cutting-and-cnc.preview.risk',{risk:p.failure})),
      phrase(ref('laser-cutting-and-cnc.preview.quality',{quality:p.quality,points:p.points}))]
    bill.replaceChildren(...detail.map(line=>{const div=document.createElement('div');div.textContent=line;return div}))
    panel.hidden=false
  }
  return {update,dispose:()=>panel.remove()}
}

export function chooser(ctx:Context,resolver:InteractionArbitration,craft:Crafting,equipment:Equipment){
  const ui=ctx.get<Ui>('ui-framework'),owner=ctx.id,page='drawings'
  let station='',revision=0
  const title=()=>copy('laser-cutting-and-cnc.menu.title')
  ctx.onCleanup(ui.register(owner,{id:page,kind:'menu',slot:'menu',title:title(),capture:'blocking',close(){station=''}}))
  function show(id:string){
    const rows=craft.list('player',id).filter((v):v is Preview=>v.status==='ready')
    const items=rows.map((p,i)=>({
      id:'drawing-'+i,label:p.route===route?copy('laser-cutting-and-cnc.menu.scraper'):p.name,
      detail:p.route===route?copy('laser-cutting-and-cnc.menu.dimensions'):p.method,
      command(){
        craft.select('player',id,p.route)
        ui.dismiss(owner,page)
      }
    }))
    if(items.length&&ui.present(owner,page,{title:title(),revision:++revision,items,selected:items[0].id,
      text:copy('laser-cutting-and-cnc.menu.instructions')}))station=id
  }
  ctx.onCleanup(resolver.register({id:owner,
    query(view){
      if(view.actor!=='player'||station)return []
      return craft.near(view.feet).flatMap(s=>{
        if(s.id!==fixture&&s.id!==rpc||craft.waiting(view.actor,s.id))return []
        const machine=equipment.read(s.id,view.actor)
        if(!machine?.permitted||!machine.free)return []
        const preview=craft.preview(view.actor,s.id,route)
        if(!preview.plan)return []
        const pinned=craft.selection(view.actor,s.id)
        const [x,z]=local(s.point.x,s.point.z,machine.yaw,pinned?-.1:0,0)
        return [{id:s.id,generation:1,slot:'interact' as const,intent:'use' as const,context:{owner:'crafting',target:s.id},
          priority:pinned?160:161,verb:'drawings',kind:'use',revision:JSON.stringify(preview.plan),...action('laser-cutting-and-cnc.menu.title'),
          space:{base:s.base,aim:{...s.point,x,z},reach:1.2+1e-9,allowance:.45+1e-9,radius:.12}}]
      })
    },
    begin(_,offer){
      queueMicrotask(()=>{if(!ctx.signal.aborted)show(offer.id)})
      return true
    }
  }))
  const close=()=>{if(station)ui.dismiss(owner,page,'interrupted')}
  const move=(e:KeyboardEvent)=>{if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code))close()}
  window.addEventListener('keydown',move,true)
  ctx.onCleanup(()=>window.removeEventListener('keydown',move,true))
  return ()=>{
    if(station&&(!equipment.read(station,'player')?.permitted||!craft.preview('player',station,route).plan))close()
  }
}
