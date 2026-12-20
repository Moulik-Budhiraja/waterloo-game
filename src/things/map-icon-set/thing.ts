import type {Thing} from '../feature-modules/index.ts'
import {updateMapImage} from '../ui-framework/panels.ts'
import type {Ui} from '../ui-framework/index.ts'
import {list,lookup,validate} from './catalogue.ts'
import {draw,glyph,recolour,validStyle} from './draw.ts'
import {maps} from './maps.ts'
import type {MapIcons,Style} from './index.ts'

export default {
  id:'map-icon-set',
  requires:['ui-framework'],
  setup(ctx){
    let live=false,style:Style='standard',diagnostic:string|undefined
    const owned=new WeakSet<SVGSVGElement>()
    const images=new Map<string,string>()
    const cleanup:(()=>void)[]=[]
    let refreshPhone:(()=>void)|undefined
    let surfaces:ReturnType<typeof maps>|undefined
    let palette:ReturnType<Ui['tokens']>
    function source(request:string,selected=false){
      if(!live||!request.startsWith('map:'))return
      const item=lookup(request.slice(4))
      if(!item)return
      const id=style+'/'+item.key+(selected?'/selected':'')
      let url=images.get(id)
      if(!url){
        const svg=draw(item,16,style,selected,palette)
        url='data:image/svg+xml,'+encodeURIComponent(svg.outerHTML)
        images.set(id,url)
      }
      return url
    }
    // Only the decoration is replaced. Old decode events target detached
    // images, and controls, focus and the current model revision survive.
    function refresh(){
      refreshPhone?.()
      surfaces?.refreshStyle()
      if(typeof document==='undefined')return
      for(const svg of document.querySelectorAll<SVGSVGElement>('svg[data-map-drawing]')){
        if(!owned.has(svg))continue
        if(live)recolour(svg,style,palette)
        else svg.remove()
      }
      if(!images.size)return
      const generated=new Set(images.values())
      for(const old of document.querySelectorAll<HTMLImageElement>('img[data-map-icon]')){
        if(!generated.has(old.src))continue
        const url=source(old.dataset.mapIcon!,!!old.closest('.ui-selected'))
        if(url!==old.src)updateMapImage(old,url)
      }
    }
    function teardown(){
      const installed=live
      live=false
      refreshPhone=undefined
      surfaces=undefined
      while(cleanup.length)cleanup.pop()!()
      if(installed)refresh()
      images.clear()
    }
    const service:MapIcons={
      get available(){return live},
      get diagnostic(){return diagnostic},
      lookup(key){return live?lookup(key):undefined},
      list(tag){return live?list(tag):[]},
      attach(owner,surface,mount){return live?surfaces?.attach(owner,surface,mount):undefined},
      render(key,size,mode,selected){
        const icon=live&&lookup(key)
        if(!icon||![16,20,32].includes(size)||!validStyle(mode)||typeof selected!=='boolean')return
        const svg=draw(icon,size,mode,selected,palette)
        owned.add(svg)
        return svg
      },
      setStyle(next){
        if(!live||!validStyle(next)||next===style)return false
        style=next
        refresh()
        return true
      }
    }
    try{
      validate()
      ctx.signal.throwIfAborted()
      const ui=ctx.get<Ui>('ui-framework')
      palette=ui.tokens()
      cleanup.push(ui.bind('icon',source))
      const apps=list('phone')
      const phone=ctx.city.bindHandsetIcons(index=>{
        if(live&&apps[index])return {svg:glyph(apps[index],32),background:style==='contrast'?'#000000':undefined}
      })
      cleanup.push(phone.remove)
      refreshPhone=phone.refresh
      if(ctx.hud){
        surfaces=maps(ctx.hud,ui,palette,()=>style)
        cleanup.push(surfaces.remove)
      }
      ctx.signal.addEventListener('abort',teardown,{once:true})
      cleanup.push(()=>ctx.signal.removeEventListener('abort',teardown))
      ctx.onCleanup(teardown)
      live=true
      refreshPhone()
    }catch(error){
      diagnostic='map-icon-set: '+String(error)
      teardown()
    }
    return {service,teardown}
  }
} satisfies Thing
