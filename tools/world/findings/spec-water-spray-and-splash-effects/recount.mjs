// From the shared source root, run with Node 24. Use --live for dated city counts.
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {Group} from 'three'
import {splashPad} from '../../../../src/park-splash.ts'
import {silverFountains} from '../../../../src/park-fountains.ts'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const wish=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>json('design/wishlist/'+f))
console.log('consumers',wish.filter(x=>x.deps?.includes('water-spray-and-splash-effects')).map(x=>x.id).sort())
for(const family of ['fire-hydrants','splash-pads']){
  const manifest=json('public/assets/things/street-furniture-survey/placements/'+family+'/manifest.json')
  console.log(family,manifest.counts)
}
// Only count the two fixtures' allocated paths. No map, GPU or terrain survey.
const site={group:new Group(),plan:{terrain:{at:()=>0}},physics:{outdoor:{circle(){},box(){}}},
  gfx:{},add(){},interact:()=>({}),animate(){}}
splashPad(site)
silverFountains(site)
const pad=site.group.getObjectByName('Waterloo Park spray')
const jets=site.group.getObjectByName('Silver Lake jets and mist')
console.log('pad',pad.instanceMatrix.count,'slots',pad.instanceMatrix.count/23,'paths')
console.log('lake',jets.geometry.attributes.position.count,'slots',new Set(jets.geometry.attributes.nozzle.array).size,'paths')
if(process.argv.includes('--live')){
  const get=url=>JSON.parse(execFileSync('curl',['-fsSL','--max-time','20',url]))
  for(const [i,name] of ['Water_Distribution_Hydrants','Water_Hydrant','Pools_and_Splash_Pads'].entries()){
    const host=i?'services1.arcgis.com/qAo1OsXi67t7XgmS':'services.arcgis.com/ZpeBVw5o1kjit7LT'
    const base='https://'+host+'/arcgis/rest/services/'+name+'/FeatureServer/0'
    const date=new Date(get(base+'?f=json').editingInfo.dataLastEditDate).toISOString()
    const {count}=get(base+'/query?where=1%3D1&returnCountOnly=true&f=json')
    console.log(name,date,count)
    if(i===2){
      const {features}=get(base+'/query?where=1%3D1&outFields=CATEGORY&returnGeometry=false&f=json')
      if(features.length!==count)throw Error('Incomplete pad inventory')
      const groups=Object.groupBy(features,f=>f.attributes.CATEGORY)
      for(const [category,rows] of Object.entries(groups))console.log(category,rows.length)
    }
  }
}
