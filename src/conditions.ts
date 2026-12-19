import {formatTime,skies,type Sky,type Waterloo} from './weather.ts'
import {el} from './hud.ts'
import './conditions.css'

const glyphs:Record<Sky,string>={
  'Clear':'<circle cx="12" cy="12" r="4.4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  'Partly cloudy':'<path d="M7 12a4 4 0 1 1 7-4M3 9h2M5 4l1 1M10 2v1m5 1 1-1M9 20h10a3.5 3.5 0 0 0 .5-7A5 5 0 0 0 10 12a4 4 0 1 0-1 8Z"/>',
  'Overcast':'<path d="M6.5 18h11a4.5 4.5 0 0 0 .8-9 6.5 6.5 0 0 0-12.4 0 4.5 4.5 0 0 0 .6 9Z"/>',
  'Fog':'<path d="M4 7h10m3 0h3M2 12h5m3 0h12M4 17h10m3 0h3"/>',
  'Rain':'<path d="M6 14a4 4 0 0 1 .3-8 6.3 6.3 0 0 1 11.4 0A4.1 4.1 0 0 1 18 14M9 14l-2 5m7-5-3 8m7-5-1 2"/>',
  'Snow':'<path d="M12 1v22m-3-20 3 3 3-3M9 21l3-3 3 3M2.5 6.5l19 11M3 10.4l4-1-1.2-4m12.4 13.2-1.2-4 4-1M2.5 17.5l19-11M3 13.6l4 1-1.2 4M18.2 5.4l-1.2 4 4 1"/>'
}
const symbol=(s:Sky)=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+glyphs[s]+'</svg>'

export function conditionsPanel(w:Waterloo,reflow:()=>void,page?:(open:boolean)=>void,permitted=()=>true){
  const panel=el('weather'),button=el('conditions'),overlay=el('overlay')
  const bar=el<HTMLInputElement>('timeOfDay'),follow=el<HTMLButtonElement>('autoClock'),weather=el<HTMLButtonElement>('autoWeather')
  const back=el('returnMap')
  function show(open:boolean,focus=true){
    el('travel').hidden=open
    panel.hidden=!open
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
  const time=(minute?:number)=>permitted()&&(w.select?w.select(minute):w.set({...w.choice,minute}))
  bar.oninput=()=>time(bar.valueAsNumber)
  follow.onclick=()=>time()
  weather.onclick=()=>{
    if(!permitted())return
    w.set({...w.choice,sky:undefined},false)
    if(w.status!=='live')void w.refresh()
  }
  el('dawn').onclick=()=>time(Math.round(w.value.sunrise))
  el('dusk').onclick=()=>time(Math.round(w.value.sunset))
  const options=skies.map(sky=>{
    const b=document.createElement('button')
    b.type='button'
    b.innerHTML=symbol(sky)+sky
    b.onclick=()=>permitted()&&w.set({...w.choice,sky},false)
    el('skies').append(b)
    return b
  })
  let previous=''
  const sync=()=>{
    const {minute,sky,sunrise,sunset}=w.value
    const now=formatTime(minute),t=w.choice.minute===undefined,auto=!w.choice.sky
    const actual=w.status==='live'&&w.value.reported!==false
    const temp=w.report&&w.value.reported!==false?' · '+Math.round(w.report.celsius)+'°C':''
    const label=auto?(actual?'Live'+temp:w.status==='cached'?'Last update'+temp:w.status==='offline'?'Retry live':'Connecting'):'Use live weather'
    const station=w.value.reported!==false&&w.report?.source==='CYKF'
    const identity=JSON.stringify([now,sky,sunrise,sunset,t,auto,label,station,w.status,temp])
    if(previous===identity)return
    previous=identity
    const src=el<HTMLAnchorElement>('source')
    src.hidden=w.value.reported===false
    src.textContent=w.status==='offline'?'Live weather unavailable':station?'Waterloo Airport · Aviation Weather':'Weather by Open-Meteo'
    src.href=station?'https://aviationweather.gov/data/metar/?id=CYKF':'https://open-meteo.com/'
    follow.textContent=t?'Live':'Use live time'
    follow.setAttribute('aria-pressed',String(t))
    follow.setAttribute('aria-label',t?'Following Waterloo time':'Return to live Waterloo time')
    weather.textContent=label
    weather.setAttribute('aria-pressed',String(auto&&actual))
    el('summary').textContent=now+' · '+(auto&&!w.report?(w.status==='offline'?'Offline':'Connecting'):sky+(auto?temp:''))
    el('conditionsIcon').innerHTML=symbol(sky)
    const h=panel.querySelector('output')!
    const shifted=t&&w.projection&&Math.abs(w.projection()-w.wall())>=60000
    h.value=now+(shifted?' · Game time':'')
    h.setAttribute('aria-label',h.value)
    const k=Math.floor(minute)
    bar.value=String(k)
    bar.setAttribute('aria-valuetext',now)
    const a=String(8+330*sunrise/1439),b=String(8+330*sunset/1439)
    el('arc').setAttribute('d','M'+a+' 34Q'+((Number(a)+Number(b))*.5)+' -24 '+b+' 34')
    el('rise').setAttribute('cx',a);el('set').setAttribute('cx',b)
    bar.style.setProperty('--t',k/1439*100+'%')
    el('dawn').textContent='Sunrise '+formatTime(Math.round(sunrise))
    el('dusk').textContent='Sunset '+formatTime(Math.round(sunset))
    options.forEach((b,i)=>b.setAttribute('aria-pressed',String(skies[i]===sky)))
  }
  w.onChange=sync
  sync()
  return ()=>show(false,false)
}
