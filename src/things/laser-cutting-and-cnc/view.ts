import type {Context} from '../feature-modules/index.ts'
import {literal,ref,type StaticKey} from '../localized-text-system/index.ts'
import {copy,phrase} from '../localized-text-system/screen.ts'
import {ownerName} from '../crafting-interface/names.ts'
import type {Residents} from '../resident-model/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Crafting,Preview} from '../crafting-system/index.ts'
import {route} from './path.ts'
import {stations,product,options,router,panel as panelKind,jig,bores,key as stockKey,type Loop} from './stencil.ts'

export function bedLabel([width,depth,height]:readonly number[]){
  return height===undefined?phrase(ref('laser-cutting-and-cnc.preview.bed',{width,depth})):
    phrase(ref('laser-cutting-and-cnc.preview.bed-height',{width,depth,height}))
}

type PreviewCut=(actor:string,id:string,slot?:number,material?:string)=>{
  preview:Preview,stock?:string,owner?:string,drawing:{width:number,depth:number,opening:Loop},bed:readonly number[]
}|undefined
const stops=new Map<string,StaticKey>([
  ['power','laser-cutting-and-cnc.job.power'],['extraction','laser-cutting-and-cnc.job.extraction'],
  ['head','laser-cutting-and-cnc.job.head'],['guard','laser-cutting-and-cnc.job.guard'],
  ['sweep','laser-cutting-and-cnc.job.sweep'],['permission','laser-cutting-and-cnc.job.permission']
])
// Read the actual selected work offer. No input capture, synthetic E or
// separate start command for a pinned bill.
export function inspector(ctx:Context,resolver:InteractionArbitration,read:PreviewCut,craft:Crafting){
  const residents=ctx.get<Residents>('resident-model')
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
  panel.append(title,canvas,stock,bill)
  document.body.append(panel)
  let last=''
  function name(id:string,kind:string){
    if(!router(id))return copy(kind===product?'laser-cutting-and-cnc.preview.stencil':'laser-cutting-and-cnc.preview.title')
    return copy(kind===panelKind?'laser-cutting-and-cnc.preview.panel':
      kind===jig?'laser-cutting-and-cnc.preview.jig':'laser-cutting-and-cnc.preview.router')
  }
  function update(){
    const current=resolver.current().interact
    const id=stations.find(id=>current?.key==='crafting-system/'+encodeURIComponent(id)+'/work')
    const fr=document.documentElement.lang==='fr-CA'
    const active=craft.machines().find(m=>stations.includes(m.station)&&m.drawing&&m.actor==='player')
    const here=active&&craft.near(ctx.player).find(s=>s.id===active.station&&
      Math.hypot(ctx.player.x-s.base.x,ctx.player.z-s.base.z)<1.4&&Math.abs(ctx.player.y-s.base.y)<.45)
    const key=here&&active?[active.id,active.remaining,active.reason,fr].join('/'):id?current?.revision+'-'+fr:''
    if(last===key)return
    last=key
    panel.hidden=true
    if(here&&active){
      const known=craft.result(active.product)?.routes.some(r=>
        craft.requirement(active.actor,JSON.stringify([active.product,r.id]))?.known==='known')
      title.textContent=known?name(active.station,active.product):copy(router(active.station)?
        'laser-cutting-and-cnc.job.router-trial':'laser-cutting-and-cnc.job.laser-trial')
      canvas.hidden=true;canvas.style.display='none'
      stock.textContent=phrase(ref('laser-cutting-and-cnc.job.remaining',{seconds:active.remaining}))
      bill.textContent=active.reason?copy(stops.get(active.reason)??'laser-cutting-and-cnc.job.inspection'):''
      panel.hidden=false
      return
    }
    canvas.hidden=false;canvas.style.display='block'
    if(!id)return
    const selected=craft.offer('player',id)?.route
    const picked=options.find(v=>stockKey(v)===selected)
    if(!picked&&selected!==route)return
    const row=read('player',id,undefined,picked?.id)
    if(!row?.preview.plan)return
    const {preview:p,bed,drawing:{width,depth,opening}}=row
    const stockRow=picked??options[1],{size,mass}=stockRow
    const scale=Math.min(350/bed[0],150/bed[1])
    g.clearRect(0,0,360,152)
    g.save()
    g.translate(180,76);g.scale(scale,scale)
    g.fillStyle='#cbd6d3';g.fillRect(-bed[0]/2,-bed[1]/2,bed[0],bed[1])
    g.fillStyle='#'+stockRow.face.toString(16);g.fillRect(-size[0]/2,-size[1]/2,size[0],size[1])
    g.translate(-width/2,-depth/2)
    g.fillStyle='#f4f1e9';g.strokeStyle='#126D80';g.lineWidth=1.6/scale
    g.beginPath();g.rect(0,0,width,depth)
    opening.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v))
    if(picked?.id===jig)for(const [x,y] of bores){g.moveTo(x+8,y);g.arc(x,y,8,0,Math.PI*2)}
    g.closePath();g.fill('evenodd');g.stroke();g.restore()
    title.textContent=name(id,p.product)
    const sheet={width:size[0],depth:size[1],thickness:size[2],mass}
    const material=stockRow.id==='birch-route'?'birch':stockRow.id
    const plywood=material===jig||material===panelKind
    stock.textContent=plywood?phrase(ref('laser-cutting-and-cnc.preview.plywood',sheet)):
      phrase(ref('laser-cutting-and-cnc.preview.stock',{...sheet,material}))
    const detail=[
      router(id)||plywood?phrase(ref('laser-cutting-and-cnc.preview.plies',{seconds:p.seconds})):
        phrase(ref('laser-cutting-and-cnc.preview.finish',{seconds:p.seconds,material})),
      phrase(ref(p.stolen.length?'laser-cutting-and-cnc.preview.disputed':'laser-cutting-and-cnc.preview.owner',
        {stock:literal(row.stock??''),owner:ownerName(row.owner??'',residents)})),
      bedLabel(bed),
      phrase(ref(picked?'laser-cutting-and-cnc.preview.inside':'laser-cutting-and-cnc.preview.pass',{width,depth,kerf:router(id)?10:.2})),
      phrase(ref('laser-cutting-and-cnc.preview.waste',{part:mass-p.waste,waste:p.waste})),
      phrase(ref('laser-cutting-and-cnc.preview.risk',{risk:p.failure,mass})),
      phrase(ref('laser-cutting-and-cnc.preview.quality',{quality:p.quality,points:p.points}))]
    bill.replaceChildren(...detail.map(line=>{const div=document.createElement('div');div.textContent=line;return div}))
    panel.hidden=false
  }
  return {update,dispose:()=>panel.remove()}
}
