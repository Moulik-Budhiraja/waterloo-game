import type {Hud} from '../../hud.ts'
import type {Ui} from '../ui-framework/index.ts'
import type {MapHandle,MapIcons,MapRecord,Style,Surface} from './index.ts'
import {entrances} from './campus.ts'
import {layer} from './layer.ts'
import {authorized,place,validView,type Mark} from './placement.ts'
import {chart,radar} from './views.ts'

export function maps(hud:Hud,ui:Ui,palette:ReturnType<Ui['tokens']>,style:()=>Style){
  const campus=entrances(hud.data?.blocks).records
  const layers=new Map<Surface,ReturnType<typeof layer>>()
  const owners=new Map<Surface,MapHandle&{refresh():void}>()
  const cleanup:(()=>void)[]=[]
  let stopped=false
  function install(surface:Surface,mount:HTMLElement){
    layers.get(surface)?.remove()
    const next=layer(surface,mount,palette)
    layers.set(surface,next)
    return next
  }
  function restore(surface:Surface){
    if(surface==='phone-map'||stopped)return
    install(surface,surface==='mini'?hud.mini:hud.full)
    refresh()
  }
  const attach:MapIcons['attach']=(owner,surface,mount)=>{
    if(stopped||typeof owner!=='string'||!owner.trim()||!['mini','chart','phone-map'].includes(surface)||
      owners.has(surface)||!(mount instanceof HTMLElement)||mount instanceof HTMLCanvasElement&&!mount.parentElement)return
    const drawing=install(surface,mount)
    let revision=-1,records:readonly MapRecord[]=[],marks:Mark[]=[]
    const resize=new ResizeObserver(()=>handle.refresh())
    const visibility=new MutationObserver(()=>handle.refresh())
    const handle:MapHandle&{refresh():void}={
      get records(){return records},
      refresh(){
        if(stopped||owners.get(surface)!==handle)return
        const {width,height}=mount.getBoundingClientRect()
        const hidden=document.body.classList.contains('flying')||!width||!height||
          getComputedStyle(mount).visibility!=='visible'||hud.chart.contains(mount)&&(!weather.hidden||overlay.inert)
        drawing.paint(hidden?[]:marks,style())
      },
      publish(next,rows,view){
        if(stopped||owners.get(surface)!==handle||!Number.isSafeInteger(next)||next<=revision||!Array.isArray(rows))return false
        const list=authorized(rows)
        let visible:Mark[]|undefined
        try{if(validView(view))visible=place(surface,list,view)}catch{/* Keep the last valid projection. */}
        // A projection is supplied by the owner. It may itself publish or retire.
        if(stopped||owners.get(surface)!==handle||next<=revision)return false
        if(!visible){
          // A broken projection cannot prolong access to a withdrawn record.
          // Retain only prior grants that are still present in the snapshot.
          const allowed=new Set(list.map(r=>r.id))
          records=Object.freeze(records.filter(r=>allowed.has(r.id)))
          marks=marks.filter(m=>allowed.has(m.record.id))
          handle.refresh()
          return false
        }
        revision=next
        records=list
        marks=visible
        handle.refresh()
        return true
      },
      remove(){
        if(owners.get(surface)!==handle)return
        owners.delete(surface)
        visibility.disconnect()
        resize.disconnect()
        records=[]
        marks=[]
        drawing.remove()
        layers.delete(surface)
        restore(surface)
      }
    }
    owners.set(surface,handle)
    resize.observe(mount)
    visibility.observe(mount,{attributes:true,attributeFilter:['hidden','class','style']})
    return handle
  }
  const overlay=document.getElementById('overlay')!,weather=document.getElementById('weather')!
  function refresh(snapshot?:ReturnType<Ui['read']>){
    if(stopped)return
    const p=hud.mapPose
    const outdoor=p&&!p.indoors&&!document.body.classList.contains('flying')
    const open=snapshot?snapshot.owner==='map':!overlay.hidden
    for(const handle of owners.values())handle.refresh()
    for(const surface of ['mini','chart'] as const){
      if(owners.has(surface))continue
      const drawing=layers.get(surface)
      if(!drawing)continue
      const mini=surface==='mini',canvas=mini?hud.mini:hud.full
      if(!outdoor||open===mini||open&&(!weather.hidden||overlay.inert)){
        drawing.paint([],style())
        continue
      }
      const r=canvas.getBoundingClientRect()
      if(!r.width||!r.height||getComputedStyle(canvas).visibility!=='visible'){
        drawing.paint([],style())
        continue
      }
      drawing.paint(place(surface,campus,mini?radar(hud,p,r.width):chart(hud,p,r)),style())
    }
  }
  function remove(){
    if(stopped)return
    stopped=true
    while(cleanup.length)cleanup.pop()!()
    for(const owner of owners.values())owner.remove()
    for(const layer of layers.values())layer.remove()
    layers.clear()
  }
  try{
    install('mini',hud.mini)
    install('chart',hud.full)
    cleanup.push(hud.bindMapDraw(refresh))
    cleanup.push(ui.subscribe(({type,snapshot})=>{
      if(['layout','open','close','change'].includes(type))refresh(snapshot)
    }))
    const resize=new ResizeObserver(()=>refresh()),changes=new MutationObserver(()=>refresh())
    cleanup.push(()=>resize.disconnect(),()=>changes.disconnect())
    for(const node of [hud.mini,hud.full,...document.querySelectorAll('#chart button,#pin,.ui-cursor,#scale,#travel,#credit,#resume')]){
      resize.observe(node)
      changes.observe(node,{attributes:true,attributeFilter:['style','class','hidden']})
    }
    for(const node of [document.body,overlay,weather,hud.mini.parentElement!])
      changes.observe(node,{attributes:true,attributeFilter:['class','hidden','inert']})
    refresh(ui.read())
    return {attach,remove,refreshStyle(){for(const l of layers.values())l.restyle(style())}}
  }catch(error){remove();throw error}
}
