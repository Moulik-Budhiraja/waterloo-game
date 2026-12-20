// Only the isolated view catalogue imports this file.
import {handset} from '../../../src/handset.ts'
import item from '../../../src/things/map-icon-set/thing.ts'

export const instrumented={...item,setup(ctx){
  if(window.iconFault!=='after-bind')return item.setup(ctx)
  return item.setup({...ctx,onCleanup(){throw Error('probe after bind')}})
}}

export default {
  id:'probe-icons',requires:['ui-framework','map-icon-set'],
  setup(ctx){
    const ui=ctx.get('ui-framework'),icons=ctx.get('map-icon-set')
    const container=document.createElement('div')
    container.id='icon-proof'
    container.style.cssText='position:absolute;inset:0;z-index:10;pointer-events:none;display:grid;place-items:center'
    const rules=document.createElement('style')
    rules.textContent=`
      #icon-proof .ui-display {width:400px;padding:0;border-radius:0;scrollbar-width:none;will-change:opacity}
      @media(min-width:900px){
        #icon-proof [data-slot=preview] {justify-self:end;margin-right:36px;width:424px;padding:12px;border-radius:14px}
      }
      #icon-proof .ui-display>strong {display:none}
      #icon-proof aside {height:min(320px,100dvh - 80px);overflow-y:auto;scrollbar-width:none;background:black}
      #icon-proof aside>div {display:grid;grid-template-columns:repeat(10,40px);grid-auto-rows:40px;place-items:center}
      #icon-proof aside>div.standard {background:#344746}
      #icon-proof [data-slot=display] {padding:12px;width:300px;border-radius:14px}
      #icon-proof [data-slot=display]>strong {display:block}
    `
    container.append(rules)
    document.getElementById('game').append(container)
    const register=slot=>ui.register(ctx.id,{id:slot,slot,kind:'display',title:'Map legend',capture:'passive',container})
    const release=[register('preview'),register('display')]
    let mode='standard',revision=0,last,previous
    function show(keys=icons.list().map(i=>i.key),size=16,selected=false){
      // Size trials use distinct preview mounts. Style changes stay on the
      // same publication and exercise the live renderer without remounting.
      if(last?.[0]==='preview')ui.dismiss(ctx.id,'preview')
      const model={revision:++revision,title:'Map legend',preview(mount){
        const sheet=document.createElement('div')
        sheet.className=mode
        for(const key of keys)sheet.append(icons.render(key,size,mode,selected))
        sheet.dataset.revision=String(model.revision)
        mount.append(sheet)
        return ()=>sheet.remove()
      }}
      last=['preview',model]
      return ui.present(ctx.id,...last)
    }
    function style(value){
      if(!icons.setStyle(value))return false
      mode=value
      const sheet=container.querySelector('aside>div')
      if(sheet)sheet.className=mode
      return true
    }
    function panel(rev,icon='map:cafe',extra=false){
      const items=[
        {id:'image',type:'image',label:'Coffee counter',icon},
        {id:'button',label:'Café',icon,detail:'Campus',binding:'C'},
        {id:'unknown',type:'image',label:'No picture',icon:'map:missing'},
        {id:'empty',type:'text',label:'<svg>',icon:''}
      ]
      if(extra)items.push({id:'closed',label:'Library',disabled:'Closed',icon:'map:library'})
      const model={revision:rev,title:'Map legend',items,selected:'button',icon:extra?'map:map':undefined}
      if(last?.[1].revision!==rev)previous=container.querySelector('button img')
      last=['display',model]
      return ui.present(ctx.id,...last)
    }
    function read(){
      const {occupied,owner,focus}=ui.read()
      const boxes=[...container.querySelectorAll('svg[data-map-drawing],img[data-map-icon]')].map(n=>{
        const {x,y,width,height}=n.getBoundingClientRect()
        return {id:n.dataset.mapDrawing??n.dataset.mapIcon,centre:[x+width/2,y+height/2],width,height}
      })
      return {owner,focus,boxes,exclusions:occupied,revision:last?.[1].revision,mode}
    }
    function fail(stage){
      if(stage==='after-bind'||stage===null){window.iconFault=stage;return}
      const img=stage==='previous'?previous:container.querySelector(stage==='button'?'button img':'img[data-control]')
      img.dispatchEvent(new Event('error'))
    }
    function repeat(){
      const observer=new MutationObserver(()=>{})
      observer.observe(container,{subtree:true,attributes:true,childList:true,characterData:true})
      for(let i=0;i<10;i++){
        if(last&&ui.present(ctx.id,...last))throw Error('Repeated revision accepted')
        if(icons.setStyle(mode))throw Error('Repeated style accepted')
      }
      const count=observer.takeRecords().length
      observer.disconnect()
      return count
    }
    function reset(){
      for(const id of ['preview','display'])ui.dismiss(ctx.id,id)
      style('standard')
      previous=last=undefined
      container.style.opacity=''
      container.querySelector('[data-reference]')?.remove()
    }
    function reference(){
      const original=document.createElement('section')
      original.innerHTML='<div><button>Wallet</button><button>Map</button></div>'
      handset(original,720,true)
      const row=document.createElement('div')
      row.dataset.reference=''
      row.style.cssText='display:grid;grid-template-columns:repeat(4,64px);place-items:center;padding:12px;background:#172222;border-radius:14px'
      for(const b of original.querySelectorAll('button')){
        const tile=b.querySelector('span')
        for(const mark of [tile.querySelector('svg'),icons.render(b.textContent.toLowerCase(),32,'standard',false)]){
          const cell=document.createElement('div')
          cell.style.cssText='display:grid;place-items:center;width:54px;height:54px;border-radius:15px;background:'+tile.style.backgroundColor
          cell.append(mark)
          row.append(cell)
        }
      }
      container.append(row)
    }
    window.iconProbe={icons,show,style,panel,read,fail,repeat,reset,reference,hide(v){container.style.opacity=v?'0':''}}
    ctx.onCleanup(()=>{reset();release.reverse().forEach(fn=>fn());container.remove();delete window.iconProbe})
    return {}
  }
}
