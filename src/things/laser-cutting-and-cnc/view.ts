import type {Context} from '../feature-modules/index.ts'

import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import type {Crafting,Preview} from '../crafting-system/index.ts'
import {route} from './path.ts'
import {stations,product,options,router,panel as panelKind,jig,bores,key as stockKey,type Loop} from './stencil.ts'

type PreviewCut=(actor:string,id:string,slot?:number,material?:string)=>{
  preview:Preview,stock?:string,owner?:string,drawing:{width:number,depth:number,opening:Loop},bed:readonly number[]
}|undefined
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
  panel.append(title,canvas,stock,bill)
  document.body.append(panel)
  let last=''
  function name(id:string,kind:string,fr:boolean){
    if(!router(id))return kind===product?(fr?'Pochoir · laser':'Stencil · laser'):fr?'Coupe-pâte · laser':'Dough scraper · laser'
    return (kind===panelKind?(fr?'Panneau':'Panel'):kind===jig?(fr?'Gabarit':'Drill template'):(fr?'Pochoir':'Stencil'))+' · CNC'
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
      const reasons:Record<string,[string,string]>={
        power:['Restore power','Rétablir le courant'],extraction:['Extraction stopped','Aspiration arrêtée'],
        head:['Repair the head','Réparer la tête'],guard:['Close the lid','Fermer le capot'],
        sweep:['Obstructed path','Trajectoire bloquée'],inspection:['Check drawing','Vérifier le dessin'],
        permission:['Check access and equipment','Vérifier l’accès et la machine']
      }
      const known=craft.result(active.product)?.routes.some(r=>craft.requirement(active.actor,JSON.stringify([active.product,r.id]))?.known==='known')
      title.replaceChildren(known?name(active.station,active.product,fr):(fr?'Essai':'Trial')+(router(active.station)?' · CNC':' · laser'))
      canvas.hidden=true;canvas.style.display='none'
      stock.replaceChildren(active.remaining.toLocaleString(fr?'fr-CA':'en-CA',{minimumFractionDigits:1})+' s')
      bill.replaceChildren(active.reason?(reasons[active.reason]??reasons.inspection)[Number(fr)]:'')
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
    const fmt=(n:number)=>n.toLocaleString(fr?'fr-CA':'en-CA')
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
    const i=options.indexOf(stockRow)
    title.replaceChildren(name(id,p.product,fr))
    stock.replaceChildren((i>=4?(fr?'Contreplaqué':'Plywood'):(fr?['Bouleau','Acrylique','Carton']:['Birch','Acrylic','Card'])[i%3])+' · '+size.join(' × ')+' mm · '+mass+' g')
    const finish=router(id)?(fr?'plis clairs':'pale plies'):(fr?['bord bruni','bord poli','bord foncé']:['toasted rim','polished edge','dark flutes'])[i]
    const detail=[fmt(p.seconds)+' s · '+finish,
      row.stock+' · '+row.owner+(p.stolen.length?(fr?' · contesté':' · disputed'):''),
      (fr?'Lit ':'Bed ')+bed.map(fmt).join(' × ')+' mm',
      (picked?(fr?'Intérieur en premier':'Inside first'):(fr?'1 tour':'1 pass'))+' · '+width+' × '+depth+' mm · '+(fr?'trait ':'kerf ')+fmt(router(id)?10:.2)+' mm',
      (mass-p.waste)+' g · '+p.waste+(fr?' g de déchets':' g waste'),
      (fr?'Risque ':'Risk ')+p.failure+(fr?' % · perte de ':'% · lose ')+mass+' g',
      (fr?'Qualité ':'Quality ')+p.quality+'/100 · '+(fr?'pratique ':'practice ')+p.points+'/100']
    bill.replaceChildren(...detail.map(line=>{const div=document.createElement('div');div.replaceChildren(line);return div}))
    panel.hidden=false
  }
  return {update,dispose:()=>panel.remove()}
}
