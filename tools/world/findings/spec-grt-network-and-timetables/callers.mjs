// Run at the source root. Direct readers, test fixtures, assets and operational probes.
import {readFileSync,readdirSync} from 'node:fs'

const imports=/\/(?:ion-day|ion|transit|shift|duty|boarding|terminal|terminal-plan|terminal-models|buses|bus-interior)\.ts['"]/
const bindings=/\b(?:route13|reader13|terminalStops|layovers|onboardBus|boardingFloor|busCeiling|busArea|busDuty|transitPass|coachGroup|installTerminalModels|pickups|EasyGO)\b|\.transit\.shift|\bshift\.(?:platform|boarding|connection|aboard|service|now)|\b(?:grt|stop|bench|equipment)\.(?:glb|py)|[?&](?:shift|ion)=|(?:bus|ion|rail)-shift/
const roots=['src','tests','tools','public/assets']
const files=[]
for(const root of roots){
  for(const name of readdirSync(root,{recursive:true}).sort()){
    if(name.includes('spec-grt-network-and-timetables/')||!(/\.(?:ts|mjs|js|py)$/.test(name)||
       /^world\/(?:pilot|routines\/[^/]+)\.json$/.test(name)))continue
    const path=root+'/'+name
    const source=readFileSync(path,'utf8')
    if(imports.test(source)||bindings.test(source))files.push(path)
  }
}
console.log(files.length+' source and QA matches')
console.log(files.join('\n'))
