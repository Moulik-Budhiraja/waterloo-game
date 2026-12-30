import {ref,literal} from './things/localized-text-system/index.ts'
import {copy,phrase,revision} from './things/localized-text-system/screen.ts'
import {skies,type Sky,type Waterloo} from './weather.ts'
import {el} from './hud.ts'
import './conditions.css'

import {skyText} from './things/localized-text-system/displays.ts'
const glyphs:Record<Sky,string>={
  'Clear':'<circle cx="12" cy="12" r="4.4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  'Partly cloudy':'<path d="M7 12a4 4 0 1 1 7-4M3 9h2M5 4l1 1M10 2v1m5 1 1-1M9 20h10a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 10 12a4 4 0 1 0-1 8Z"/>',
  'Overcast':'<path d="M6.5 18h11a4.5 4.5 0 0 0 .8-9 6.5 6.5 0 0 0-12.4 0 4.5 4.5 0 0 0 .6 9Z"/>',
  'Fog':'<path d="M4 7h10m3 0h3M2 12h5m3 0h12M4 17h10m3 0h3"/>',
  'Rain':'<path d="M6 14a4 4 0 0 1 .3-8 6.3 6.3 0 0 1 11.4 0A4.1 4.1 0 0 1 18 14M9 14l-2 5m7-5-3 8m7-5-1 2"/>',
  'Snow':'<path d="M12 1v22m-3-20 3 3 3-3M9 21l3-3 3 3M2.5 6.5l19 11M3 10.4l4-1-1.2-4m12.4 13.2-1.2-4 4-1M2.5 17.5l19-11M3 13.6l4 1-1.2 4M18.2 5.4l-1.2 4 4 1"/>'
}
const symbol=(s:Sky)=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+glyphs[s]+'</svg>'

export function conditionsPanel(w:Waterloo,reflow:()=>void,page?:(open:boolean)=>void,permitted=()=>true,
  solar=()=>w.value,feedback?:import('./things/ui-framework/index.ts').Ui['feedback']){
  const panel=el('weather'),button=el('conditions'),overlay=el('overlay')
  const bar=el<HTMLInputElement>('timeOfDay'),follow=el<HTMLButtonElement>('autoClock'),weather=el<HTMLButtonElement>('autoWeather')
  const back=el('returnMap')
  function show(open:boolean,focus=true){
    el('travel').hidden=open
    panel.hidden=!open
    if(open)sync()
    page?.(open)
    button.setAttribute('aria-expanded',String(open))
    overlay.classList.toggle('editing',open)
    if(focus){
      reflow()
      if(!document.body.classList.contains('ui-ready')&&(document.activeElement===button||document.activeElement===back||matchMedia('(pointer:fine)').matches))
        (open?back:button).focus({preventScroll:true})
    }
  }
  button.onclick=()=>permitted()&&show(true)
  back.onclick=()=>permitted()&&show(false)
  function time(minute?:number){
    if(!permitted())return
    const before=Math.floor(w.value.minute),manual=w.choice.minute!==undefined
    if(w.select)w.select(minute)
    else w.set({...w.choice,minute})
    if(minute===undefined)feedback?.('conditions','autoClock','toggle',manual,w.choice.minute!==undefined)
    else feedback?.('conditions','timeOfDay','slider',before,Math.floor(w.value.minute))
  }
  bar.oninput=()=>time(bar.valueAsNumber)
  follow.onclick=()=>time()
  weather.onclick=()=>{
    if(!permitted())return
    const manual=!!w.choice.sky
    w.set({...w.choice,sky:undefined},false)
    feedback?.('conditions','autoWeather','toggle',manual,!!w.choice.sky)
    if(w.status!=='live')void w.refresh()
  }
  el('dawn').onclick=()=>time(Math.round(solar().sunrise))
  el('dusk').onclick=()=>time(Math.round(solar().sunset))
  const options=skies.map(sky=>{
    const b=document.createElement('button')
    b.type='button'
    b.innerHTML=symbol(sky)
    b.append(document.createTextNode(copy(skyText[sky])))
    b.onclick=()=>{
      if(!permitted())return
      const previous=w.choice.sky
      w.set({...w.choice,sky},false)
      if(previous!==w.choice.sky)feedback?.('conditions',sky,'select')
    }
    el('skies').append(b)
    return b
  })
  let previous=''
  const sync=()=>{
    const {minute,sky}=w.value,{sunrise,sunset}=solar()
    const k=Math.floor(minute),t=w.choice.minute===undefined,auto=!w.choice.sky
    const simulated=w.value.simulated
    const actual=w.status==='live'&&w.value.reported!==false
    const temp=w.report&&w.value.reported!==false?Math.round(w.report.celsius):undefined
    const station=w.value.reported!==false&&w.report?.source==='CYKF'
    const shifted=t&&w.projection&&Math.abs(w.projection()-w.wall())>=60000
    // Walking changes the arc by fractions of a pixel. Update it when
    // visible without rebuilding the hidden panel on every step.
    const identity=JSON.stringify([revision(),k,sky,panel.hidden?null:[sunrise,sunset],t,auto,actual,station,w.status,temp,shifted,w.value.reported,simulated])
    if(previous===identity)return
    previous=identity
    const now=phrase(ref('localized-text-system.value.time',{value:k}))
    const degrees=(label:string)=>temp===undefined?label:phrase(ref('weather.report.temperature',{label:literal(label),value:temp}))
    const label=simulated?copy(auto?'weather.report.game':'weather.report.automatic'):auto?(actual?degrees(copy('weather.report.live')):w.status==='cached'?degrees(copy('weather.report.cached')):
      copy(w.status==='offline'?'weather.report.retry':'weather.report.connect')):copy('weather.report.manual')
    const skyName=copy(skyText[sky])
    const summary=simulated?skyName:auto&&!w.report?copy(w.status==='offline'?'weather.report.offline':'weather.report.connect'):auto?degrees(skyName):skyName
    const src=el<HTMLAnchorElement>('source')
    src.hidden=w.value.reported===false
    src.textContent=copy(w.status==='offline'?'weather.source.unavailable':station?'weather.source.station':'weather.source.provider')
    src.href=station?'https://aviationweather.gov/data/metar/?id=CYKF':'https://open-meteo.com/'
    follow.textContent=copy(t?'weather.time.live':'weather.time.restore')
    follow.setAttribute('aria-pressed',String(t))
    follow.setAttribute('aria-label',copy(t?'weather.time.follow':'weather.time.return'))
    weather.textContent=label
    weather.setAttribute('aria-pressed',String(auto&&(simulated||actual)))
    el('summary').textContent=phrase(ref('weather.report.summary',{time:k,label:literal(summary)}))
    el('conditionsIcon').innerHTML=symbol(sky)
    const h=panel.querySelector('output')!
    h.value=shifted?phrase(ref('weather.time.game',{time:k})):now
    h.setAttribute('aria-label',h.value)
    bar.value=String(k)
    bar.setAttribute('aria-valuetext',now)
    const a=String(8+330*sunrise/1439),b=String(8+330*sunset/1439)
    el('arc').setAttribute('d','M'+a+' 34Q'+((Number(a)+Number(b))*.5)+' -24 '+b+' 34')
    el('rise').setAttribute('cx',a);el('set').setAttribute('cx',b)
    bar.style.setProperty('--t',k/1439*100+'%')
    el('dawn').textContent=phrase(ref('weather.time.sunrise',{time:Math.round(sunrise)}))
    el('dusk').textContent=phrase(ref('weather.time.sunset',{time:Math.round(sunset)}))
    options.forEach((b,i)=>{
      b.lastChild!.nodeValue=copy(skyText[skies[i]])
      b.setAttribute('aria-pressed',String(skies[i]===sky))
    })
  }
  w.onChange=sync
  sync()
  return Object.assign(()=>show(false,false),{refreshText:sync})
}
