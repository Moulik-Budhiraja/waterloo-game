// Reproduce the pre-localization migration checklist. Hits are candidates, not message counts.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'

const read=path=>readFileSync(path,'utf8')
const html=read('index.html')
const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
const selectors=new RegExp('(?:#|[\'"])(?:'+ids.join('|')+'|primary)\\b|\\b(?:data-place|data-stop|phonePanel|ui-pages|ui-menu|ui-ready|aria-valuetext|formatTime|conditionsPanel|refreshClock|LiftPanel|handset|CityState|Hud|Connections)\\b|waterloo\\.(?:atmosphere\\.v1|city\\.1)|\\b(?:game|walk|w)\\.(?:ui|hud|lift|city|waterloo)\\b')
const routes={
  dom:/\.innerText|\.innerHTML|\.textContent|\.ariaLabel|\.setAttribute\(.aria-(label|valuetext)|createTextNode|insertAdjacentHTML|\.title\s*=/,
  canvas:/\b(fillText|strokeText)\(/,
  interaction:/activity\.interact\(/,
  prompts:/\.(?:interact|serve|sync|show|notify|record|actionOffer)\(|\b(?:ActionPoint|actionOffer|PlayNote|Choice)\b|\blabel\s*[:=]/,
  history:/\bhistory\.(?:push|unshift|slice|join)|\b(?:history|textKey)\s*[:=]|\b(?:message|caption)\(/,
  imports:/from ['"][^'"]*\/(?:hud|connections|lift|handset|sound|weather|conditions|shift|cycles|actions|city-state|ui-framework\/(?:index|thing|panels|map))\.ts['"]/,
  consumers:selectors
}
const hits=Object.fromEntries(Object.keys(routes).map(key=>[key,{}]))
for(const root of ['src','tests','tools/things','tools/world/findings','tools']){
  for(const path of readdirSync(root,{recursive:root!=='tools'}).sort()){
    if(!/\.(?:ts|js|mjs|css|html)$/.test(path)||path.startsWith('spec-localized-text-system/'))continue
    const file=root+'/'+path
    const lines=read(file).split('\n')
    for(const [kind,pattern] of Object.entries(routes)){
      if(root!=='src'&&kind!=='consumers'&&kind!=='imports')continue
      const refs=[]
      lines.forEach((line,i)=>{if(pattern.test(line))refs.push(i+1)})
      if(refs.length)hits[kind][file]=refs
    }
  }
}
const summary={
  shell:{ids:ids.length,labels:html.match(/ aria-label="[^"]+"/g).length,titles:html.match(/ title="[^"]+"/g).length},
  dependants:load().filter(i=>i.deps.includes('localized-text-system')).map(i=>i.id).sort(),
  files:Object.fromEntries(Object.entries(hits).map(([k,v])=>[k,Object.keys(v).length]))
}
console.log(JSON.stringify(process.argv.includes('--lines')?{summary,hits}:summary,null,2))
