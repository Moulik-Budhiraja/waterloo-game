// node tools/things/lawn-grass-system/stand.mjs OUT.json
// A half metre square of each profile, seeded as in the game, for blade.py.
import {writeFileSync} from 'node:fs'
import {cell,seed,bends} from '../../../src/things/lawn-grass-system/roots.ts'
import {profiles,present,coverage} from '../../../src/things/lawn-grass-system/profiles.ts'
const plots=Object.keys(profiles).map((profile,k)=>{
  const turf=present({profile},{vigour:1,stress:0}),stem=seed('stand-'+profile,'ground'),blades=[]
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(const r of cell(stem,i,j)){
    const share=coverage(turf.density,r.rank),height=turf.height*r.factor/1000
    if(share)blades.push([r.x+(k-2)*.6-.25,r.z-.25,r.azimuth,r.width*share/1000,height,bends[r.bend]])
  }
  return {name:profile,colour:turf.colour,blades}
})
writeFileSync(process.argv[2],JSON.stringify(plots))
console.log(plots.map(p=>p.name+' '+p.blades.length).join(', '))
