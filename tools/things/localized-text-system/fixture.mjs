// Injected only into the isolated loopback QA catalogue.
import {cueRecords,cueLine} from '../../../src/things/localized-text-system/cues.ts'
import {remember} from '../../../src/things/localized-text-system/city.ts'
import {setup} from '../../../src/things/localized-text-system/thing.ts'
import {literal,ref,resolver} from '../../../src/things/localized-text-system/index.ts'
import {messages} from '../../../src/things/localized-text-system/messages.ts'
import {validateImport} from './validation.mjs'
import {descriptor,selectors} from './vectors.mjs'

const qa=()=>['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
let rules,fail=false,omit=false,providers=0
const wallet={title:ref('wallet-and-id-cards.account.title'),text:ref('wallet-and-id-cards.account.balance'),
  items:[{id:'pay',label:ref('wallet-and-id-cards.transfer.pay'),detail:ref('wallet-and-id-cards.transfer.amount'),
    disabled:ref('wallet-and-id-cards.transfer.unavailable')}]}
const key='messaging-backend.inbox.unread'

function instrument(ctx){
  const normal=resolver(),missing=resolver(messages.map(row=>row.id===key?{...row,status:'untranslated','fr-CA':null}:row))
  rules=normal.forLocale
  const ui=ctx.get('ui-framework')
  let acquired=false
  const adapter={...ui,bind(kind,fn){
    const off=ui.bind(kind,fn)
    providers++
    acquired=true
    return ()=>{off();providers--}
  }}
  return setup({...ctx,get:id=>id==='ui-framework'?adapter:ctx.get(id),onCleanup(fn){
    ctx.onCleanup(fn)
    if(acquired&&fail){fail=false;throw Error('text provider rollback')}
  }},{...normal,resolve:(...args)=>(omit?missing:normal).resolve(...args),
    diagnostics:()=>({normal:normal.diagnostics(),missing:missing.diagnostics()}),
    clear(){normal.clear();missing.clear()}})
}

const probe={
  id:'probe-text',requires:['ui-framework','localized-text-system'],
  setup(ctx){
    const text=ctx.get('localized-text-system')
    const menu=text.register(ctx.id,{id:'wallet',title:'Wallet',kind:'menu',slot:'menu',capture:'blocking'})
    ctx.onCleanup(menu.remove)
    const handles=[],trace=[]
    let revision=0,original,finish
    const record=(event,detail)=>trace.push({time:Date.now(),event,detail,revision:text.read().revision})
    ctx.onCleanup(text.subscribe((next,roles)=>record('change',{next,roles,heading:document.querySelector('.ui-menu strong')?.textContent})))
    const state=()=>document.querySelector('.ui-menu')
    function snapshot(){
      const panel=state(),q=s=>panel?.querySelector(s),pay=q('[data-control="pay"]'),close=q(':scope > button')
      const p=q('p'),style=p&&getComputedStyle(p)
      const game=()=>({
        owner:walk.ui.read().owner,page:walk.ui.read().page,focus:walk.ui.read().focus,level:walk.rooms.active?.level,
        phone:ctx.city.open?ctx.city.panel.outerHTML:undefined,caption:document.querySelector('[data-slot=caption]')?.outerHTML,
        fields:['act','lift','overlay','audio','primary','place','boundary'].map(id=>document.getElementById(id)?.outerHTML),
        position:[walk.p.x,walk.p.y,walk.p.z],winner:ctx.controls.arbitration.service.current().interact?.key
      })
      return {screen:panel?undefined:game(),settings:text.read(),document:document.documentElement.lang,title:document.title,providers,
        menu:!!panel,heading:q('strong')?.textContent,dialog:panel?.getAttribute('aria-label'),line:p?.textContent,
        pay:pay?.textContent,name:pay?.getAttribute('aria-label'),description:pay?.getAttribute('aria-description'),
        close:close?.getAttribute('aria-label'),sameFocus:!!close&&close===original&&close===document.activeElement,
        size:p&&[parseFloat(style.fontSize),parseFloat(style.lineHeight)],lang:pay?.lang,
        revision:panel?.dataset.textRevision,diagnostics:text.diagnostics(),dom:panel?.outerHTML,
        overflow:panel&&panel.scrollWidth>panel.clientWidth,commits:walk.ui.trace().filter(e=>e.type==='commit'||e.type==='world').length}
    }
    function publish(kind='wallet',value){
      const fields={...wallet}
      let result,category
      if(kind==='literal'||kind==='unknown'){
        fields.items=[{id:'pay',label:kind==='literal'?ref('messaging-backend.message.body',{body:literal(value)}):{key:'missing.key.example',args:{}}}]
      }else if(kind==='mixed'){
        fields.items=[{id:'pay',label:wallet.items[0].label,detail:literal('menu/1/close','en-CA')}]
      }else if(kind==='fields'){
        fields.items=[{id:'draft',label:wallet.text,placeholder:wallet.items[0].detail,type:'field',value:'J’ai 2 $'},
          {id:'range',type:'range',min:0,max:1,step:.1,value:.5,label:wallet.text,valueText:ref('localized-text-system.value.percent',{value:.5})},
          {id:'image',label:wallet.title,type:'image',icon:'map:wallet'},{id:'pending',label:wallet.items[0].label,icon:'map:wallet',command:()=>new Promise((yes,no)=>{finish=no})}]
        fields.icon='map:wallet';fields.selected='pending';fields.progress=.5
      }else if(kind!=='wallet'){
        const message=descriptor(kind,value)
        fields.items=[{id:'pay',label:message}]
        result=text.resolve(message)
        const profile=selectors[kind]
        if(profile&&!result.fallback)category=rules(text.read().locale).plural(profile,value)
      }
      const accepted=menu.present({...fields,revision:++revision})
      original=state()?.querySelector(':scope > button')
      record('publish',{kind,value,accepted,result,category})
      return {accepted,result,category}
    }
    let savedCamera
    const captions=cueRecords(),ui=ctx.get('ui-framework')
    const caption=text.register(ctx.id,{id:'source',title:'Speech',slot:'caption',kind:'hud',capture:'passive'})
    ctx.onCleanup(caption.remove)
    let starts=0
    function cue(phase,key='speech',sequence=1,time=0,name,sounds=true){
      const speech=key==='speech'
      if(phase==='clear')captions.clear()
      else if(sounds||speech){
        const event={phase,owner:'probe-ui',key,sequence,time:time/1000,bus:speech?'speech':'effects',language:'en-CA',
          gain:1,right:0,elevation:0,forward:1,active:phase!=='end',
          textKey:speech?'subtitles-and-captions.speech.arrival':'subtitles-and-captions.sound.bark'}
        const applied=captions.accept(event,{name})
        record('cue',{event,applied})
        if(applied&&phase==='start')starts++
        if(!applied)return
      }
      const lines=captions.read().map(c=>()=>cueLine(text,c))
      if(lines.length)caption.present({revision:++revision,title:lines[0],text:lines[1]})
      else ui.dismiss(ctx.id,'source')
    }
    function history(mode){
      const {state}=ctx.city,d=state.data
      if(mode==='seed'){
        d.history=['Archive · {name} <ancien>'];delete d.historyText
        remember(d,'Job for Alex',ref('wallet.history.job',{name:literal('Alex')}))
        state.save()
      }
      if(mode==='clear'){d.history=[];delete d.historyText;state.save()}
      return {cash:d.cash,history:d.history,payments:d.paymentSequence,receipts:d.phoneReceipts,
        inbox:d.devices?.inbox,messages:ctx.city.devices.conversations?.qa?.snapshot()}
    }
    // Use the display slot with local bounds. No scene placement or extra texture.
    function screens(){
      const container=document.createElement('div')
      document.getElementById('game').append(container)
      const mount=text.register(ctx.id,{id:'examples',title:'Displays',kind:'display',slot:'display',capture:'passive',container})
      try{
        const examples=[
          ['hud',ref('map.radar.north')],
          ['lecture',ref('display.lecture.number',{slide:3})],
          ['m3-lab',ref('display.lab.rate',{rate:.36})],
          ['optics-lesson',ref('display.optics-lesson.screen')],
          ['park-crossings',ref('display.transit.wait',{count:7})],
          ['public-lecture',ref('display.public-lecture.spacetime')],
          ['reading',ref('field-guides.campus.spread-1-copy')],
          ['shift',ref('bus.sign.ring')],
          ['west-office-screen',ref('localized-text-system.value.date',{value:'2026-12-19'})],
          ['west-tv',ref('display.west-tv.waterloo-park')]
        ]
        return examples.map(([owner,title])=>{
          const result=text.resolve(title)
          if(!mount.present({revision:++revision,title}))throw Error('Rejected display '+owner)
          const node=container.querySelector('strong')
          const label=container.querySelector('.ui-display').getAttribute('aria-label')
          if(!node.isConnected||node.textContent!==result.text||node.lang!==result.locale||label!==result.text||
            result.fallback&&result.fallback!=='translation')throw Error('Stale display '+owner)
          return {owner,title,label,locale:node.lang}
        })
      }finally{mount.remove();container.remove()}
    }
    window.textProbe={snapshot,publish,validateImport,cue,history,screens,
      captions:()=>({starts,records:captions.read()}),
      camera(wide){
        const c=walk.chase.camera,p=walk.p
        if(wide){
          savedCamera=c.clone(false)
          c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2);c.position.y+=.35
          c.fov=76;c.lookAt(p.x,p.y+1.2,p.z)
        }else c.copy(savedCamera,false)
        c.updateProjectionMatrix();c.updateMatrixWorld()
        walk.render()
        record('camera',{eye:c.position.toArray(),fov:c.fov})
      },
      revoke(){
        ctx.controls.arbitration.cancel('revoked')
        record('revoked')
      },
      sizes(){
        const displays=['status','caption'].map(slot=>text.register(ctx.id,{id:slot,kind:'hud',slot,title:slot,capture:'passive'}))
        try{
          const handle=text.preview({text:1.5,subtitle:2})
          const readings=displays.map((display,i)=>{
            display.present({title:wallet.text,revision:1})
            const n=document.querySelector('.ui-value[data-slot="'+(i?'caption':'status')+'"]')
            const style=getComputedStyle(n)
            return [parseFloat(style.fontSize),parseFloat(style.lineHeight)]
          })
          handle.cancel()
          return readings
        }finally{for(const display of displays)display.remove()}
      },
      stable(){
        const observer=new MutationObserver(()=>{}),undo=[]
        const counts={mutations:0,canvas:0,formatters:0}
        observer.observe(state()??document.getElementById('game'),{childList:true,characterData:true,attributes:true,subtree:true})
        const watch=(owner,key,handler)=>{
          const prior=owner[key]
          owner[key]=new Proxy(prior,handler)
          undo.push(()=>owner[key]=prior)
        }
        try{
          for(const key of ['NumberFormat','DateTimeFormat','PluralRules'])
            watch(Intl,key,{construct(target,args){counts.formatters++;return Reflect.construct(target,args)}})
          for(const key of ['fillText','strokeText','drawImage','putImageData'])
            watch(CanvasRenderingContext2D.prototype,key,{apply(target,context,args){counts.canvas++;return Reflect.apply(target,context,args)}})
          for(const key of ['texImage2D','texSubImage2D'])
            watch(WebGL2RenderingContext.prototype,key,{apply(target,context,args){counts.canvas++;return Reflect.apply(target,context,args)}})
          for(let i=0;i<10;i++){
            window.at+=40
            if(state()&&menu.present({...wallet,revision}))throw Error('Repeated model accepted')
            if(!state()){
              walk.waterloo.onChange()
              const panel=walk.lift
              if(panel.visible&&panel.last){
                const [,revision,visible,binding,adjacent,,label]=panel.last
                panel.sync(visible?label:'',adjacent,revision,binding)
              }
            }
            if(text.configure({locale:text.read().locale})!=='unchanged')throw Error('Repeated preferences accepted')
          }
          counts.mutations=observer.takeRecords().length
          return counts
        }finally{observer.disconnect();for(const restore of undo)restore()}
      },
      reset(){
        omit=fail=false;starts=0;cue('clear')
        ctx.get('ui-framework').dismiss(ctx.id,'wallet')
        handles.length=trace.length=0
        text.configure({locale:'en-CA',text:1,subtitle:1})
        walk.ui.resetTrace()
      },
      configure(patch){const result=text.configure(patch);record('configure',{patch,result});return result},
      preview(patch,index){return typeof patch==='string'?handles[index][patch]():handles.push(text.preview(patch))-1},
      fault(kind){omit=kind==='omit';fail=kind==='setup'},
      reject(){finish(Error('private failure'))},
      trace:()=>({events:trace,ui:walk.ui.trace()}),
      async settled(revision=text.read().revision){
        await document.fonts.ready
        await walk.streaming.drain()
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
        if(text.read().revision!==revision||state()&&Number(state().dataset.textRevision)!==revision)throw Error('Stale field')
      }}
    ctx.onCleanup(()=>{delete window.textProbe})
    return {}
  }
}

export function inject(entries){
  if(!qa())return entries
  const features=entries.map(item=>item.id==='localized-text-system'?{...item,setup:instrument}:item)
  return [...features,probe]
}
