// Refresh the consumer list and orbital inputs from the source root.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {position} from '../../../../src/things/sun-moon-ephemeris/orbits.ts'

const wishlist=load(),dependants=wishlist.filter(i=>i.deps.includes('moon-and-moonlight'))
console.log(wishlist.length,'items,',dependants.length,'direct dependants',dependants.map(i=>i.id))
for(const dir of ['src','tools','tests','public/assets']){
  for(const file of readdirSync(dir,{recursive:true}).sort()){
    const path=dir+'/'+file
    if(dir==='public/assets'){
      if(/moon|lunar/i.test(file))console.log(path)
      continue
    }
    if(!/\.(ts|mjs|js|py|glsl)$/.test(file)||file.includes('spec-moon-and-moonlight/'))continue
    const lines=readFileSync(path,'utf8').split('\n')
    const hits=lines.flatMap((line,i)=>/\b(firmament|bindMoon|moonRGB|moonStrength|toMoon|moonPhase|isolateSky|reflectionKey|rendererSky|flightPass|resolveLighting)\b|\.providers\.lunar|\.sky\.material|from .*horizon\.ts/.test(line)?[i+1]:[])
    if(hits.length)console.log(path,hits.join(','))
  }
}
for(const [x,z,dates] of [[588.2,172.3,['17T14:30','23T19:00','23T12:00']],[4207.84,2222.2,['23T19:00']]]){
  for(const date of dates){
    const t=Date.parse('2026-12-'+date+':00-05:00')
    const v=position(t,43.47-z/111110,-80.542+x/80920)
    const diameterPx=540*Math.tan(v.moonDiameterDeg*Math.PI/360)/Math.tan(28*Math.PI/180)
    console.log({x,z,date,...v,diameterPx})
  }
}
